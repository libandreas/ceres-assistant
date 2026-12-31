---
name: ceres-browser-use
description: Local MCP server on port 3219 that bridges AI agents to the Ceres Chrome extension browser tools.
---

# Ceres Browser Use

Connects any MCP-compatible AI agent to the local Ceres Chrome extension through a local bridge server on `http://127.0.0.1:3219/mcp`.

## Automatic startup

Run `node launcher.js` (configured in `mcp_config.json` and `.mcp.json`). The launcher checks `http://127.0.0.1:3219/health`, starts `server.js` in the background if it is not already running, and forwards MCP requests to `http://127.0.0.1:3219/mcp`.

## Health check

```bash
curl http://127.0.0.1:3219/health
```

## Available tools

- `read_page_controls`: Read controls and links in an open browser tab by exact `url`.
