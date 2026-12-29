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

## Tools

- `check_public_surface(headers, source?)` — score pasted headers + optional source snippet.
- `check_url_headers(url)` — fetch one public URL's headers and score them.

Example result: score, blockers, warnings, findings with fixes, verdict, next steps.

## More

- Free Launch Lab (19 browser checkers): https://launch.utilvexa.com/lab
- Free public-surface checker in the browser: https://launch.utilvexa.com/lab-ai-built-public-surface-checker.html
- $49 AI-Built App Launch Check (human-reviewed, live URL, auth/RLS/billing): https://launch.utilvexa.com/app-check.html

Disclosure: this is our own free tool; the paid check above is our product. MIT licensed.
