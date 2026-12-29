#!/usr/bin/env node
// Utilvexa Launch Checker MCP server (stdio, zero dependencies).
// Free public-surface check only: headers/cookies/CORS/source-map signals.
// It never probes sensitive paths; that is the paid $49 human-reviewed check.
import readline from "node:readline";

const LAB = "https://launch.utilvexa.com/lab";
const CHECKER = "https://launch.utilvexa.com/lab-ai-built-public-surface-checker.html";
const AUDIT = "https://launch.utilvexa.com/app-check.html";

export function analyze(headers = "", source = "") {
  const F = []; let ok = 0;
  const has = n => new RegExp("^" + n + "\\s*:", "im").test(headers);
  const val = n => { const m = headers.match(new RegExp("^" + n + "\\s*:\\s*(.+)$", "im")); return m ? m[1].trim() : ""; };
  const add = (severity, title, fix) => F.push({ severity, title, fix });
  if (headers.trim()) {
    if (has("strict-transport-security")) ok++; else add("warn", "No HSTS header", "Add Strict-Transport-Security so browsers refuse plain HTTP.");
    const csp = val("content-security-policy");
    if (csp) { ok++; if (/unsafe-inline/.test(csp)) add("warn", "CSP allows unsafe-inline scripts", "Tighten script-src."); }
    else add("bad", "No Content-Security-Policy", "Add a CSP; without one injected scripts run with full page trust.");
    if (/nosniff/i.test(val("x-content-type-options"))) ok++; else add("warn", "No X-Content-Type-Options: nosniff", "Stops MIME-sniffing uploads into executable content.");
    if ((csp && /frame-ancestors/.test(csp)) || has("x-frame-options")) ok++; else add("warn", "No clickjacking protection", "Set frame-ancestors in CSP or X-Frame-Options.");
    if (has("referrer-policy")) ok++; else add("warn", "No Referrer-Policy", "Set strict-origin-when-cross-origin.");
    if (has("permissions-policy")) ok++; else add("warn", "No Permissions-Policy", "Disable camera/microphone/geolocation unless used.");
    const acao = val("access-control-allow-origin"), acac = /true/i.test(val("access-control-allow-credentials"));
    if (acao === "*" && acac) add("bad", "CORS wildcard with credentials", "Reflect an allowlist instead of *.");
    else if (acao === "*") add("warn", "CORS allows any origin", "Fine for public APIs; dangerous with user data.");
    else if (acao) ok++;
    for (const c of headers.split(/\r?\n/).filter(l => /^set-cookie:/i.test(l))) {
      const name = ((c.match(/set-cookie:\s*([^=;]+)/i) || [])[1] || "cookie").trim();
      if (!/;\s*secure/i.test(c)) add("bad", `Cookie "${name}" lacks Secure`, "Add Secure.");
      if (!/;\s*httponly/i.test(c)) add("warn", `Cookie "${name}" lacks HttpOnly`, "Session cookies should not be JS-readable.");
      if (!/;\s*samesite/i.test(c)) add("warn", `Cookie "${name}" lacks SameSite`, "Set SameSite=Lax or Strict.");
      if (/;\s*secure/i.test(c) && /;\s*httponly/i.test(c) && /;\s*samesite/i.test(c)) ok++;
    }
    if (has("x-powered-by") || /^server:\s*\S+\/[\d.]+/im.test(headers)) add("warn", "Server/framework version disclosed", "Drop version banners.");
  }
  const s = source.toLowerCase();
  if (source.trim()) {
    if (/sourcemappingurl=/i.test(source)) add("warn", "Source map referenced in production", "Remove maps from prod or gate them.");
    if (/service_role/.test(s)) add("bad", "service_role mentioned in client code", "That key bypasses RLS; rotate if real.");
    if (/todo[^\n]*(rls|auth|security|password)/i.test(source) || /enable rls/i.test(s)) add("bad", "Security TODO left in shipped code", "Fix before traffic.");
    if (/localhost|127\.0\.0\.1/.test(s)) add("warn", "localhost reference in shipped code", "Dev endpoints break in prod.");
    if (/console\.log\([^)]*(user|token|password|session)/i.test(source)) add("warn", "Sensitive data logged to console", "Remove debug logging.");
    if (/anon[_-]?key|anonkey/.test(s)) add("info", "Supabase anon key present — fine alone", "Verify RLS policies, not the key.");
  }
  const blockers = F.filter(f => f.severity === "bad").length;
  const warnings = F.filter(f => f.severity === "warn").length;
  const score = Math.max(0, 100 - blockers * 22 - warnings * 7);
  const order = { bad: 0, warn: 1, info: 2 };
  F.sort((a, b) => order[a.severity] - order[b.severity]);
  return {
    score, blockers, warnings, checks_passed: ok, findings: F,
    verdict: blockers ? `${blockers} launch blocker(s) visible to any stranger.` :
      warnings >= 4 ? "No blockers, but warnings say AI-built and never hardened." :
      "Clean public surface. Honestly, do not buy a check for headers alone.",
    scope: "Free public-surface check only. No sensitive-path probing, no auth/RLS/billing testing.",
    next_steps: { free_lab: LAB, free_checker: CHECKER, paid_human_review_49usd: AUDIT },
  };
}

async function checkUrl(url) {
  const u = new URL(url);
  if (!/^https?:$/.test(u.protocol)) throw new Error("Only http/https URLs.");
  const res = await fetch(u, { method: "GET", redirect: "follow", signal: AbortSignal.timeout(10000), headers: { "user-agent": "utilvexa-launch-checker-mcp/0.1 (public headers only)" } });
  let lines = [`HTTP ${res.status}`];
  res.headers.forEach((v, k) => { if (k === "set-cookie") { for (const c of res.headers.getSetCookie?.() || [v]) lines.push(`set-cookie: ${c}`); } else lines.push(`${k}: ${v}`); });
  return { url: res.url, status: res.status, ...analyze(lines.join("\n"), "") };
}

const tools = [
  { name: "check_public_surface", description: "Score pasted response headers + optional source snippet for launch blockers (CSP, cookies, CORS, source maps). Free; no sensitive-path probing.", inputSchema: { type: "object", properties: { headers: { type: "string" }, source: { type: "string" } }, required: ["headers"] } },
  { name: "check_url_headers", description: "Fetch one public URL's response headers and score them. Homepage only; never probes sensitive paths.", inputSchema: { type: "object", properties: { url: { type: "string" } }, required: ["url"] } },
];

const rl = readline.createInterface({ input: process.stdin });
rl.on("line", async line => {
  let msg; try { msg = JSON.parse(line); } catch { return; }
  const send = obj => process.stdout.write(JSON.stringify(obj) + "\n");
  if (msg.method === "initialize") send({ jsonrpc: "2.0", id: msg.id, result: { protocolVersion: msg.params?.protocolVersion || "2024-11-05", capabilities: { tools: {} }, serverInfo: { name: "utilvexa-launch-checker", version: "0.1.0" } } });
  else if (msg.method === "tools/list") send({ jsonrpc: "2.0", id: msg.id, result: { tools } });
  else if (msg.method === "tools/call") {
    try {
      const a = msg.params?.arguments || {};
      const r = msg.params.name === "check_url_headers" ? await checkUrl(a.url) : analyze(a.headers || "", a.source || "");
      send({ jsonrpc: "2.0", id: msg.id, result: { content: [{ type: "text", text: JSON.stringify(r, null, 2) }] } });
    } catch (e) { send({ jsonrpc: "2.0", id: msg.id, result: { content: [{ type: "text", text: "Error: " + e.message }], isError: true } }); }
  } else if (msg.id !== undefined) send({ jsonrpc: "2.0", id: msg.id, result: {} });
});
