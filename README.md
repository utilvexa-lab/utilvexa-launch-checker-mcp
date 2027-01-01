# Utilvexa Launch Checker MCP

Free MCP server that checks what your AI-built app tells strangers — CSP, cookies, CORS, source maps — inside Claude Code, Cursor or Codex.

Built it with AI and about to launch? Ask your agent: "check my app's public surface" and get a score, launch blockers worst-first, and honest next steps. If it is clean, it says so and tells you not to buy anything.

## Scope, honestly

Free public-surface check only: response headers and snippets you paste. It never probes sensitive paths, and cannot test auth, row-level security or billing webhooks. That deeper human-reviewed check is the paid offer below.

## Install

```json
{
  "mcpServers": {
    "utilvexa-launch-checker": {
      "command": "node",
      "args": ["/path/to/server.mjs"]
    }
  }
}
```

Download https://launch.utilvexa.com/mcp/utilvexa-launch-checker-mcp.zip, unzip, then run `node server.mjs` (Node >= 18, zero dependencies).

Also listed on Glama: https://glama.ai/mcp/servers/utilvexa-lab/utilvexa-launch-checker-mcp

## Tools

- `check_public_surface(headers, source?)` — score pasted headers + optional source snippet.
- `check_url_headers(url)` — fetch one public URL's headers and score them.

Example result: score, blockers, warnings, findings with fixes, verdict, next steps.

## More

- Free checker in the browser (no install): https://launch.utilvexa.com/lab-ai-built-public-surface-checker.html
- Free Launch Lab (21 browser checkers): https://launch.utilvexa.com/lab
- Public results ledger (real numbers, including zeros): https://launch.utilvexa.com/lab-results
- $49 AI-Built App Launch Check (human-reviewed, live URL, auth/RLS/billing — the parts this free tool cannot see): https://launch.utilvexa.com/app-check.html

Disclosure: this is our own free tool; the paid check above is our product. The free checker never probes sensitive paths — that is part of the paid human-reviewed scope, not the free tier. MIT licensed.
