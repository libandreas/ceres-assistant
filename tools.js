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
		name: 'read_url_or_tab_context',
		description: 'Read page content as Markdown. Prefer a matching open tab, otherwise fetch the HTTP or HTTPS URL without cookies. Use read_links for link destinations.',
		inputSchema: {
			type: 'object',
			properties: { url: { type: 'string', description: 'Absolute HTTP or HTTPS URL.' } },
			required: ['url'],
			additionalProperties: false
		}
	},
	{
		name: 'read_active_screen',
		description: 'Capture the visible area of the active browser tab as a PNG image. Use only when the user requests visual inspection.',
		inputSchema: { type: 'object', properties: {}, additionalProperties: false }
	},
	{
		name: 'read_links',
		description: 'List absolute links in document order, including accessible frames. Prefer a matching open tab, otherwise fetch HTML without cookies.',
		inputSchema: {
			type: 'object',
			properties: { url: { type: ['string', 'null'], description: 'HTTP or HTTPS URL. Omit or pass null for the active tab.' } },
			additionalProperties: false
		}
	},
	{
		name: 'read_image_sources',
		description: 'List unique image URLs from the active tab or an HTTP or HTTPS URL, including accessible frames. Fetch unopened pages without cookies.',
		inputSchema: {
			type: 'object',
			properties: { url: { type: ['string', 'null'], description: 'Omit or pass null for the active tab.' } },
			additionalProperties: false
		}
	},
	{
		name: 'open_new_tab',
		description: 'Open and activate an HTTP or HTTPS page. Return the tab ID and final URL after loading.',
		inputSchema: {
			type: 'object',
			properties: { url: { type: 'string', description: 'Absolute HTTP or HTTPS URL.' } },
			required: ['url'],
			additionalProperties: false
		}
	},
	{
		name: 'scroll_page',
		description: 'Scroll the active tab vertically by a percentage of the viewport height. Use 100 for one screen down or -100 for one screen up.',
		inputSchema: {
			type: 'object',
			properties: { percent: { type: 'number', description: 'Nonzero percentage.' } },
			required: ['percent'],
			additionalProperties: false
		}
	},
	{
		name: 'pointer_use',
		description: 'Click a control immediately. Use only for an authorized action. Call read_page_controls before each click and verify the outcome afterwards.',
		annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: false },
		inputSchema: {
			type: 'object',
			properties: {
				url: { type: 'string', description: 'Exact top-level URL of the tab you inspected.' },
				reference: { type: 'integer', minimum: 1, description: 'Numeric reference from read_page_controls.' }
			},
			required: ['url', 'reference'],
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
	if (!TOOLS.some(tool => tool.name === name)) throw new Error(`Unknown tool: ${name}`);
	const params = {};
	if (name === 'read_browser_history' && args?.limit !== undefined) {
		if (!Number.isSafeInteger(args.limit) || args.limit < 1) {
			throw new Error('History limit must be a positive integer.');
		}
		params.limit = args.limit;
	}
	if (name === 'scroll_page') {
		if (!Number.isFinite(args?.percent) || args.percent === 0) throw new Error('Provide a nonzero scroll percentage.');
		params.percent = args.percent;
	}
	if (name === 'pointer_use') {
		if (!Number.isSafeInteger(args?.reference) || args.reference < 1) throw new Error('Provide a positive integer reference from read_page_controls.');
		params.reference = args.reference;
	}
	const optionalUrl = name === 'read_links' || name === 'read_image_sources';
	if (['read_page_controls', 'read_url_or_tab_context', 'open_new_tab', 'pointer_use'].includes(name) || (optionalUrl && args?.url != null)) {
		const url = typeof args?.url === 'string' ? args.url.trim() : '';
		if (!url) throw new Error('Parameter "url" is required.');
		if (name !== 'read_page_controls' && !['http:', 'https:'].includes(new URL(url).protocol)) {
			throw new Error('Provide an HTTP or HTTPS URL.');
		}
		params.url = name === 'pointer_use' ? new URL(url).href : url;
	}
	if (!bridge.isConnected()) return notConnectedResponse(params.url ? `${name} for ${params.url}` : name);
	const result = await bridge.sendCommand(name, params, name === 'open_new_tab' ? 65000 : undefined);
	if (name === 'read_active_screen') {
		const prefix = 'data:image/png;base64,';
		if (!result?.imageDataUrl?.startsWith(prefix) || result.imageDataUrl.length === prefix.length) {
			throw new Error('The browser did not return a PNG screenshot.');
		}
		return {
			content: [
				{ type: 'text', text: `URL: ${result.url}` },
				{ type: 'image', mimeType: 'image/png', data: result.imageDataUrl.slice(prefix.length) }
			]
		};
	}
	return { content: [{ type: 'text', text: typeof result === 'string' ? result : JSON.stringify(result, null, 2) }] };
}

module.exports = { listTools, callTool };
