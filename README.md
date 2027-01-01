# Ceres Browser Use

**Requires [Ceres Assistant for Chrome](https://chromewebstore.google.com/detail/aihinngjfokcpfnlndlpdhgmibohknaf).** Install the extension, enable it in the Chrome profile you want to use and keep Chrome running. The MCP plugin needs the extension to reach your browser.

Ask your AI assistant to find a tab you lost, look up a bookmark or check which options a form offers before you fill it in.

> “I have a dozen travel tabs open. Which ones are hotel booking pages, and what room types can I choose on each one?”

Your assistant can find the booking tabs, read the room descriptions and list the choices in each form. **All seven tools are read-only.** They can inspect the page and take a screenshot, but they can't click buttons, change fields or submit a booking.

## Why use the browser extension?

Some browser automation tools ask you to start a separate browser, enable remote debugging or write a script that tells the browser where to click. Ceres Browser Use connects to your existing tabs through the extension. You keep your signed-in session and can ask a question in plain language.

The extension reads links, buttons and form fields directly from the page. For example, it can report the choices in a dropdown even when the dropdown is closed, or find a link further down the page without scrolling. Your assistant gets the labels and values as text, so it doesn't have to guess from a screenshot.

## Get started

1. Open `chrome://extensions` in Chrome and check that Ceres Assistant is on.
2. Install [Node.js](https://nodejs.org/) with npm and [Git](https://git-scm.com/downloads) on the same computer.
3. Follow the instructions for your assistant below. MCP lets your assistant ask the extension for information from Chrome.

### Antigravity

Install the plugin from [the GitHub repository](https://github.com/libandreas/ceres-browser-use). If you use the Antigravity CLI, run this command once.

```sh
agy plugin install https://github.com/libandreas/ceres-browser-use
```

The plugin sets up the MCP server automatically. Look for `ceres-browser-use_browser-use` in Antigravity's tool list.

### Claude Code

Run this command in your project folder to make the browser tools available in that project.

```sh
claude mcp add --transport stdio browser-use -- npx -y github:libandreas/ceres-browser-use
```

Open Claude Code in the same folder and type `/mcp`. Check that `browser-use` is connected. To use it across all projects, add `--scope user` before `--transport` when you register it. See the [Claude Code MCP guide](https://code.claude.com/docs/en/mcp).

### Codex in ChatGPT Desktop

1. Open **Settings → MCP servers → Add server**.
2. Choose **STDIO** and enter the values below. Add each argument separately and keep them in this order.

   | Field | Value |
   | --- | --- |
   | Name | `browser-use` |
   | Command | `npx` |
   | First argument | `-y` |
   | Second argument | `github:libandreas/ceres-browser-use` |

3. Save the server and select **Restart**.
4. Type `/mcp` in the chat box and look for `browser-use`.

If you prefer the Codex CLI, run this command instead. The desktop app and CLI [share the same MCP settings](https://learn.chatgpt.com/docs/extend/mcp), so you only need to set it up once.

```sh
codex mcp add browser-use -- npx -y github:libandreas/ceres-browser-use
```

### Other AI assistants with MCP support

If your assistant asks for a startup command, use this to run the server directly from GitHub.

```sh
npx -y github:libandreas/ceres-browser-use
```

If it asks for JSON, add the `browser-use` entry to your existing `mcpServers` settings.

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

Your assistant starts the server when needed. There’s no need to run the command in a separate terminal as well.

## Try it

Start with **“Which tabs do I have open?”** Then try one of these questions.

| Ask your assistant | Tool | What it reads |
| --- | --- | --- |
| “Which of my open tabs are on GitHub?” | `read_open_tabs` | Titles, URLs, tab IDs and active status for open web pages |
| “Summarize the article in this tab.” | `read_url_or_tab_context` | Page content as Markdown from the URL you specify |
| “Can you see the error message on my screen?” | `read_active_screen` | A PNG screenshot of the visible area of the active tab |
| “List the links on this page.” | `read_links` | Link destinations in page order, including accessible frames. Omit the URL to use the active tab. |
| “What delivery options are on the checkout page?” | `read_page_controls` | Links, buttons, form values and available choices in the open tab |
| “Find the recipe I saw in the last 50 pages I visited.” | `read_browser_history` | The 20 most recent distinct pages by default. Set `limit` to request more or fewer. |
| “Which folder did I save the train timetable in?” | `read_browser_bookmarks` | The full bookmark tree, including folder names, titles and URLs |

For page text and links, the extension looks for a matching open tab first. If the page isn't open, it fetches the URL without cookies. Open the page in Chrome first if it needs a login or loads its content with JavaScript.

**Privacy:** The MCP server sends the results to your assistant without applying the extension's chat length limit. Your assistant may have its own limits and may send results to its model provider. Screenshots, form fields and bookmarks can contain private information. Only connect an assistant you trust.

## If the browser doesn't connect

With your assistant running, open the [local connection status](http://127.0.0.1:3219/health). Look for `"extensionConnected": true`. If it says `false`, check that the extension is enabled in the right browser profile. Refresh any tabs that were open before you installed the extension.

For an HTTP client, use [mcp.json](mcp.json) with the server running at `http://127.0.0.1:3219/mcp`. To run a local checkout, use `node launcher.js` from the repository root.
