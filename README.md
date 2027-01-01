# Ceres Browser Use

Use your AI assistant with the Chrome tabs you already have open. Find a page, compare options or follow a link without leaving your signed-in session.

> “Find the two hotel tabs I have open, compare their cancellation policies and open the map for the cheaper one.”

### Why everyday tasks take fewer steps

The extension can read the choices in a standard dropdown without opening it, or find a link below the fold without scrolling. Your assistant gets the labels and destinations directly. You don’t need a separate browser, a script or Chrome remote debugging (CDP).

## Get started

**The plugin requires [Ceres Assistant for Chrome](https://chromewebstore.google.com/detail/aihinngjfokcpfnlndlpdhgmibohknaf).** Enable the extension in the profile you use and keep Chrome running. Install [Node.js with npm](https://nodejs.org/) and [Git](https://git-scm.com/downloads) on the same computer.

If your assistant asks for an MCP startup command, use this to run the server directly from GitHub.

```sh
npx -y github:libandreas/ceres-browser-use
```

For app-specific setup, expand one of the guides below. You only need to register the server once per client.

<details>
<summary><strong>Antigravity</strong></summary>

Install the [GitHub plugin](https://github.com/libandreas/ceres-browser-use) with the Antigravity CLI.

```sh
agy plugin install https://github.com/libandreas/ceres-browser-use
```

The plugin sets up MCP automatically. Look for `ceres-browser-use_browser-use` in the tool list.

</details>

<details>
<summary><strong>Claude Code</strong></summary>

Run this in your project folder. For access across projects, add `--scope user` before `--transport`.

```sh
claude mcp add --transport stdio browser-use -- npx -y github:libandreas/ceres-browser-use
```

Open Claude Code in that folder and type `/mcp` to check the connection. [Claude Code MCP guide](https://code.claude.com/docs/en/mcp)

</details>

<details>
<summary><strong>Codex in ChatGPT Desktop or Codex CLI</strong></summary>

In **Settings → MCP servers → Add server**, select **STDIO**.

| Field | Value |
| --- | --- |
| Name | `browser-use` |
| Command | `npx` |
| First argument | `-y` |
| Second argument | `github:libandreas/ceres-browser-use` |

Save, select **Restart** and type `/mcp` in the chat box.

Prefer the terminal? The desktop app and CLI [share MCP settings](https://learn.chatgpt.com/docs/extend/mcp), so you can use this command instead.

```sh
codex mcp add browser-use -- npx -y github:libandreas/ceres-browser-use
```

</details>

<details>
<summary><strong>Other MCP clients · JSON and HTTP</strong></summary>

Copy the `browser-use` entry from [the stdio configuration](.mcp.json) into your client’s `mcpServers` settings.

```json
{
  "mcpServers": {
    "browser-use": {
      "command": "npx",
      "args": ["-y", "github:libandreas/ceres-browser-use"]
    }
  }
}
```

For HTTP, start the server with the `npx` command above and use [mcp.json](mcp.json) to connect to `http://127.0.0.1:3219/mcp`. From a local checkout, you can start it with `node launcher.js`.

</details>

## Try it in Chrome

| Ask your assistant | What it can do |
| --- | --- |
| “Where did I save that recipe?” | Find pages in open tabs, recent history and bookmark folders. |
| “List the photo URLs from this listing.” | List the image URLs on the page, including images in accessible frames. |
| “What are my delivery options?” | Read page text, links and form choices, or inspect a screenshot. |
| “Open the guide, scroll down half a screen and click Next.” | Open a tab, scroll in either direction and click a specific control. |
| “Fill in the title, choose the category and attach these two photos.” | Apply several changes to one form and report each result. |

> [!IMPORTANT]
> **Clicks and form changes take effect immediately.** Check the page and files before authorizing them. Some sites upload files as soon as they are selected. Your assistant may send screenshots, form values and browsing data to its model provider.

<details>
<summary><strong>Fill a form and attach local files</strong></summary>

Ask your assistant to run `read-page-controls` first. It uses the exact tab URL and numbered fields from that reading for one `apply-browser-changes` call. MCP edits bypass the sidebar’s Apply and Reject buttons.

For attachments, create a folder named `Browser Attachments` in your home directory and place only files you want to share there. To use a different folder, set `BROWSER_USE_ATTACHMENT_DIR` to an absolute directory before starting the local server. Restart the server if it is already running. All clients connected to that server share this setting.

The assistant sends a path relative to that folder or an absolute path inside it. The local server reads each file separately and sends its name, type, modification time and Base64 data to the extension. The tool result contains the status, without the file contents.

```json
{
  "url": "https://example.com/listing",
  "changes": [
    { "action": "write", "reference": 2, "text": "Oak desk" },
    { "action": "select", "reference": 3, "values": ["used"] },
    { "action": "attach", "reference": 5, "path": "front.jpg" },
    { "action": "attach", "reference": 5, "path": "side.jpg" }
  ]
}
```

Write replaces the whole field. Select takes exact option values. Repeat Attach on the same input only if it accepts multiple files. A successful selection or drop does not confirm upload completion. Review the individual results before retrying failed changes.

</details>

<details>
<summary><strong>All 12 tools · 8 for reading and 4 for actions</strong></summary>

| Tool | What it does |
| --- | --- |
| `read-open-tabs` | Lists web tabs with titles, URLs, IDs and active status. |
| `read-browser-history` | Returns the latest 20 distinct pages by default. Change `limit` to request more or fewer. |
| `read-browser-bookmarks` | Returns the entire bookmark tree, including folders. |
| `read-url-or-tab-context` | Reads a specified URL as Markdown. |
| `read-page-controls` | Lists numbered buttons, fields, links and choices in an open tab. |
| `read-active-screen` | Captures the visible area of the active tab as a PNG. |
| `read-links` | Lists link destinations in page order. |
| `read-image-sources` | Lists unique image URLs. |
| `read-file-sources` | Lists likely download links, embedded files and media URLs using page markup. Returns unique URLs without checking filename extensions or starting downloads. |
| `open-new-tab` | Opens and activates a web page, then returns its tab ID and final URL. |
| `scroll-page` | Scrolls the active tab by a percentage of its visible height. Use `50` for half a screen down or `-50` for up. |
| `pointer-use` | Clicks a numeric reference from a fresh `read-page-controls` call for the exact tab URL. Check the page after each click. |
| `apply-browser-changes` | Writes text, selects choices and attaches local files in order on one page. |

For links and images, omit `url` to use the active tab. When given a URL, the text, link and image tools prefer an open tab. Otherwise they fetch the page without cookies. Open signed-in pages in Chrome first.

MCP skips the extension’s chat length limit. Your client may apply its own limits.

</details>

<details>
<summary><strong>Connection troubleshooting</strong></summary>

With your assistant running, open the [local connection status](http://127.0.0.1:3219/health) and look for `"extensionConnected": true`. If it says `false`, check that Ceres Assistant is enabled at `chrome://extensions` in the right profile. After installing or reloading the extension, refresh any tabs you already had open.

</details>
