// MCP Server
'use strict';

const TOOLS = [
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

async function callTool(name, args, bridge) {
	if (name !== 'read_page_controls') {
		throw new Error(`Unknown tool: ${name}`);
	}

	const url = typeof args?.url === 'string' ? args.url.trim() : '';
	if (!url) {
		throw new Error('Parameter "url" is required.');
	}

	if (!bridge.isConnected()) {
		return {
			content: [
				{
					type: 'text',
					text: `Browser extension is not connected. Open your Chromium browser and make sure the extension is installed and enabled (https://chromewebstore.google.com/detail/aihinngjfokcpfnlndlpdhgmibohknaf), then retry read_page_controls for ${url}.`
				}
			],
			isError: true
		};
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

module.exports = { listTools, callTool };
