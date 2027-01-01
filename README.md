# Ceres Browser Use MCP Server

Connect your Chrome browser to computer agents and MCP clients using the tabs you already have open. Read pages, compare options, click controls and apply AI suggestions directly inside your signed-in session.

## Why Ceres Browser Use

- **Works with your existing Chrome session:** No separate browser, script or Chrome remote debugging (CDP) required.
- **Fewer steps for everyday tasks:** Reads dropdown choices without opening them and finds links below the fold without scrolling, returning labels and destinations directly.
- **Apply AI Suggestions:** Fill text fields, select dropdown options, click controls and attach local files in one ordered request.

> [!IMPORTANT]
> **Clicks and form changes take effect immediately.** Review the page and files before authorizing them. Some sites upload files as soon as they are selected.

## Connect the Chrome Extension to Computer Agents

1. Install and enable **[Ceres Assistant for Chrome](https://chromewebstore.google.com/detail/aihinngjfokcpfnlndlpdhgmibohknaf)** in the Chrome profile you use and keep Chrome running.
2. Install [Node.js](https://nodejs.org/) and [Git](https://git-scm.com/downloads) on the same computer.
3. Clone this repository locally:

```sh
git clone https://github.com/libandreas/ceres-browser-use.git
cd ceres-browser-use
```

4. Register the MCP server in your client using `node /path/to/ceres-browser-use/launcher.js`.

<details>
<summary><strong>Antigravity</strong></summary>

Install the GitHub plugin with the Antigravity CLI:

```sh
agy plugin install https://github.com/libandreas/ceres-browser-use
```

Look for `ceres-browser-use_browser-use` in the tool list.

</details>

<details>
<summary><strong>Claude Code</strong></summary>

Run this in your project folder (add `--scope user` before `--transport` for all projects):

```sh
claude mcp add --transport stdio browser-use -- node /path/to/ceres-browser-use/launcher.js
```

Type `/mcp` in Claude Code to verify the connection.

</details>

<details>
<summary><strong>Codex in ChatGPT Desktop or Codex CLI</strong></summary>

In **Settings → MCP servers → Add server**, select **STDIO**:

| Field | Value |
| --- | --- |
| Name | `browser-use` |
| Command | `node` |
| First argument | `/path/to/ceres-browser-use/launcher.js` |

Or from the terminal:

```sh
codex mcp add browser-use -- node /path/to/ceres-browser-use/launcher.js
```

</details>

<details>
<summary><strong>Other MCP clients · JSON and HTTP</strong></summary>

Add this entry to your client’s `mcpServers` configuration (see [.mcp.json](.mcp.json)):

```json
{
  "mcpServers": {
    "browser-use": {
      "command": "node",
      "args": ["/path/to/ceres-browser-use/launcher.js"]
    }
  }
}
```

For HTTP, start the server with `node launcher.js` and connect to `http://127.0.0.1:3219/mcp` (see [mcp.json](mcp.json)).

</details>

## Apply AI Suggestions to Forms

Ask your agent to run `read-page-controls` first. It uses the exact tab URL and numbered references from that reading to send a single `apply-browser-changes` call.

For file attachments, create a `Browser Attachments` folder in your home directory (or set `BROWSER_USE_ATTACHMENT_DIR` to an absolute path before starting the server) and place only files you want to share there.

```json
{
  "url": "https://example.com/listing",
  "changes": [
    { "action": "write", "reference": 2, "text": "Oak desk" },
    { "action": "select", "reference": 3, "values": ["used"] },
    { "action": "attach", "reference": 5, "path": "front.jpg" }
  ]
}
```

## Connection Check

With the server running, open [http://127.0.0.1:3219/health](http://127.0.0.1:3219/health) and confirm `"extensionConnected": true`. If it is `false`, check that Ceres Assistant is enabled at `chrome://extensions` in the active profile and refresh open tabs.
