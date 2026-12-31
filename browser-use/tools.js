// MCP Server
'use strict';

const EXTENSION_INSTALL_URL = 'https://chromewebstore.google.com/detail/aihinngjfokcpfnlndlpdhgmibohknaf';

const TOOLS = [
	{
		name: 'read_open_tabs',
		description: 'Read the titles, URLs and tab IDs of tabs currently open in the user browser and identify active tabs. Does not return page contents.',
		inputSchema: {
			type: 'object',
			properties: {},
			required: [],
			additionalProperties: false
		}
	},
	{
		name: 'read_browser_history',
		description: 'List recent distinct HTTP and HTTPS pages with visit times, titles and URLs, newest first. Use only when the user requests browsing history.',
		inputSchema: {
			type: 'object',
			properties: {
				limit: { type: 'integer', minimum: 1, default: 20, description: 'Number of distinct pages to return.' }
			},
			additionalProperties: false
		}
	},
	{
		name: 'read_browser_bookmarks',
		description: 'Read the full browser bookmark tree in folder order with titles and URLs. Use only when the user requests bookmarks.',
		inputSchema: {
			type: 'object',
			properties: {},
			additionalProperties: false
		}
	},
	{
		name: 'read_page_controls',
		description: 'Read controls and links in an open browser tab, including offscreen elements and accessible frames. Returns numbered references, link destinations, editable values, exact choices and visible file inputs.',
		inputSchema: {
			type: 'object',
			properties: {
				url: {
					type: 'string',
					description: 'Exact URL of the target open tab.'
				}
			},
			required: ['url'],
			additionalProperties: false
		}
	}
];

function listTools() {
	return TOOLS;
}

function notConnectedResponse(detail) {
	return {
		content: [
			{
				type: 'text',
				text: `Browser extension is not connected. Open your Chromium browser and make sure the extension is installed and enabled (${EXTENSION_INSTALL_URL}), then retry ${detail}.`
			}
		],
		isError: true
	};
}

async function callTool(name, args, bridge) {
	if (name === 'read_open_tabs' || name === 'read_browser_history' || name === 'read_browser_bookmarks') {
		const params = {};
		if (name === 'read_browser_history' && args?.limit !== undefined) {
			if (!Number.isSafeInteger(args.limit) || args.limit < 1) {
				throw new Error('History limit must be a positive integer.');
			}
			params.limit = args.limit;
		}
		if (!bridge.isConnected()) {
			return notConnectedResponse(name);
		}
		const result = await bridge.sendCommand(name, params);
		return {
			content: [
				{
					type: 'text',
					text: typeof result === 'string' ? result : JSON.stringify(result, null, 2)
				}
			]
		};
	}

	if (name === 'read_page_controls') {
		const url = typeof args?.url === 'string' ? args.url.trim() : '';
		if (!url) {
			throw new Error('Parameter "url" is required.');
		}
		if (!bridge.isConnected()) {
			return notConnectedResponse(`read_page_controls for ${url}`);
		}
		const result = await bridge.sendCommand('read_page_controls', { url });
		return {
			content: [
				{
					type: 'text',
					text: typeof result === 'string' ? result : JSON.stringify(result, null, 2)
				}
			]
		};
	}

	throw new Error(`Unknown tool: ${name}`);
}

module.exports = { listTools, callTool };
