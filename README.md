# Ceres Browser Use

Connect an MCP client to your existing browser session through the [Chrome extension](https://chromewebstore.google.com/detail/aihinngjfokcpfnlndlpdhgmibohknaf). The four tools only read browser data.

## Set up Antigravity

Install Node.js with npm and Git. Enable the browser extension, then install the plugin from GitHub with the Antigravity CLI.

```sh
agy plugin install https://github.com/libandreas/ceres-browser-use
```

The plugin registers the `browser-use` MCP server through `mcp_config.json`. Its tools appear under `ceres-browser-use_browser-use`. You only need one registration.

## Other MCP clients

Use the stdio settings in [.mcp.json](.mcp.json) or configure the client to run this command.

```sh
npx -y github:libandreas/ceres-browser-use
```

The launcher starts the server on port 3219 if needed. For HTTP clients, use [mcp.json](mcp.json) with the server running at `http://127.0.0.1:3219/mcp`. To start from a local checkout, run `node launcher.js` in the repository root.

## Tools

| Tool | Result |
| --- | --- |
| `read_open_tabs` | Open HTTP and HTTPS tabs, IDs and active status |
| `read_page_controls` | Controls and links in an open tab identified by its exact URL |
| `read_browser_history` | Latest 20 distinct pages by default, or a positive integer `limit` |
| `read_browser_bookmarks` | Full bookmark tree including folder names and URLs |

History, bookmarks and form values can contain private information. Only connect trusted clients. Check `http://127.0.0.1:3219/health` for the extension connection status.
