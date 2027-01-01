---
name: ceres-browser-use
description: Local MCP server on port 3219 that bridges AI agents to the Ceres Chrome extension browser tools.
---

# Ceres Browser Use

Connects any MCP-compatible AI agent to the local browser extension through a local bridge server on `http://127.0.0.1:3219/mcp`.

## Required browser extension

This MCP server communicates with the Ceres browser extension (works in Google Chrome, Microsoft Edge, Brave, Opera, and other Chromium-based browsers):

- Install URL: https://chromewebstore.google.com/detail/aihinngjfokcpfnlndlpdhgmibohknaf

If a tool call reports that the browser extension is not connected (or `GET http://127.0.0.1:3219/health` shows `"extensionConnected": false`), tell the user to:

1. Open their Chromium browser if it is closed.
2. Install or enable the browser extension from https://chromewebstore.google.com/detail/aihinngjfokcpfnlndlpdhgmibohknaf if it is not installed yet.
3. Reload the extension in `chrome://extensions` and refresh the target tab if it was just installed or updated.

## Automatic startup

Both `mcp_config.json` and `.mcp.json` run `npx -y github:libandreas/ceres-browser-use`. The launcher checks `http://127.0.0.1:3219/health`, starts `server.js` if needed and forwards MCP requests to `http://127.0.0.1:3219/mcp`. For local development, run `node launcher.js` from the repository root.

## Health check

```bash
curl http://127.0.0.1:3219/health
```

## Available tools

- `read_open_tabs`: Read the titles, URLs, and tab IDs of open browser tabs and identify active tabs.
- `read_url_or_tab_context`: Pass an absolute HTTP or HTTPS `url` to read page content as Markdown. Prefer the exact open tab URL for signed-in pages.
- `read_active_screen`: When asked to inspect the screen, capture the visible part of the active browser tab as a PNG. This takes no arguments.
- `read_links`: List link destinations in page order. Pass an HTTP or HTTPS `url`, or omit it to inspect the active tab.
- `read_image_sources`: List unique image URLs from a specified HTTP or HTTPS `url` or the active tab.
- `open_new_tab`: Open and activate an HTTP or HTTPS `url`. Use the returned final URL for further calls.
- `scroll_page`: Scroll the active tab by a nonzero `percent` of the viewport height. Positive values move down and negative values move up.
- `pointer_use`: Click only when authorized. Call `read_page_controls` immediately before each click. Pass the exact top-level `url` and numeric `reference`. Never guess a reference. Check the result before reporting success.
- `read_browser_history`: When asked for browsing history, list the latest 20 distinct pages by default. Set `limit` to request a different count.
- `read_browser_bookmarks`: When asked for bookmarks, list the full folder tree with titles and URLs.
- `read_page_controls`: Read controls and links in an open browser tab by exact `url`.
