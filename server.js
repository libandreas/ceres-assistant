// MCP Server
'use strict';

const http = require('node:http');
const { ExtensionBridge } = require('./bridge.js');
const { listTools, callTool } = require('./tools.js');

const HOST = '127.0.0.1';
const PORT = 3219;
const SERVER_INFO = { name: 'browser-mcp-server', version: '0.1.0' };
const PROTOCOL_VERSION = '2025-03-26';

const bridge = new ExtensionBridge();

function readJsonBody(request) {
	return new Promise((resolve, reject) => {
		const chunks = [];
		request.on('data', chunk => chunks.push(chunk));
		request.on('error', reject);
		request.on('end', () => {
			if (chunks.length === 0) {
				resolve({});
				return;
			}
			try {
				resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
			} catch {
				reject(new Error('Invalid JSON body.'));
			}
		});
	});
}

function sendJson(response, statusCode, payload) {
	response.writeHead(statusCode, {
		'Content-Type': 'application/json; charset=utf-8',
		'Cache-Control': 'no-store'
	});
	response.end(JSON.stringify(payload));
}

function isAllowedExtensionOrigin(origin) {
	return typeof origin === 'string' && /^chrome-extension:\/\/[a-p]{32}$/.test(origin);
}

async function handleJsonRpc(message) {
	if (!message || message.jsonrpc !== '2.0' || typeof message.method !== 'string') {
		return {
			jsonrpc: '2.0',
			id: message?.id ?? null,
			error: { code: -32600, message: 'Invalid Request' }
		};
	}

	const { id, method, params } = message;

	if (method === 'notifications/initialized') {
		return null;
	}

	try {
		if (method === 'initialize') {
			return {
				jsonrpc: '2.0',
				id,
				result: {
					protocolVersion: PROTOCOL_VERSION,
					capabilities: { tools: {} },
					serverInfo: SERVER_INFO
				}
			};
		}

		if (method === 'ping') {
			return { jsonrpc: '2.0', id, result: {} };
		}

		if (method === 'tools/list') {
			return {
				jsonrpc: '2.0',
				id,
				result: { tools: listTools() }
			};
		}

		if (method === 'tools/call') {
			const toolName = params?.name;
			const toolArgs = params?.arguments || {};
			const result = await callTool(toolName, toolArgs, bridge);
			return { jsonrpc: '2.0', id, result };
		}

		return {
			jsonrpc: '2.0',
			id,
			error: { code: -32601, message: `Method not found: ${method}` }
		};
	} catch (error) {
		return {
			jsonrpc: '2.0',
			id,
			error: { code: -32603, message: error.message || 'Internal error' }
		};
	}
}

const server = http.createServer(async (request, response) => {
	if (request.headers.host !== `${HOST}:${PORT}`) {
		response.writeHead(403);
		response.end();
		return;
	}

	const url = new URL(request.url, `http://${HOST}:${PORT}`);
	const origin = request.headers.origin;

	if (url.pathname.startsWith('/bridge/')) {
		if (!isAllowedExtensionOrigin(origin)) {
			response.writeHead(403);
			response.end();
			return;
		}
		response.setHeader('Access-Control-Allow-Origin', origin);
		response.setHeader('Vary', 'Origin');
		response.setHeader('Cache-Control', 'no-store');

		if (request.method === 'OPTIONS') {
			response.setHeader('Access-Control-Allow-Methods', 'GET, POST');
			response.setHeader('Access-Control-Allow-Headers', 'Content-Type');
			response.writeHead(204);
			response.end();
			return;
		}

		if (request.method === 'POST' && url.pathname === '/bridge/poll') {
			bridge.handlePoll(request, response);
			return;
		}

		if (request.method === 'POST' && url.pathname === '/bridge/result') {
			try {
				const body = await readJsonBody(request);
				const matched = bridge.handleResult(body);
				sendJson(response, matched ? 200 : 404, { ok: matched });
			} catch (error) {
				sendJson(response, 400, { ok: false, error: error.message });
			}
			return;
		}

		response.writeHead(404);
		response.end();
		return;
	}

	if (request.method === 'GET' && url.pathname === '/health') {
		sendJson(response, 200, {
			ok: true,
			server: SERVER_INFO,
			endpoint: `http://${HOST}:${PORT}/mcp`,
			extensionConnected: bridge.isConnected()
		});
		return;
	}

	if (url.pathname === '/mcp') {
		// Browser pages must not be able to submit commands to the local MCP server.
		if (origin && origin !== `http://${HOST}:${PORT}`) {
			response.writeHead(403);
			response.end();
			return;
		}
		if (request.method === 'POST') {
			try {
				const body = await readJsonBody(request);
				const reply = await handleJsonRpc(body);
				if (reply === null) {
					response.writeHead(202);
					response.end();
					return;
				}
				sendJson(response, 200, reply);
			} catch (error) {
				sendJson(response, 400, {
					jsonrpc: '2.0',
					id: null,
					error: { code: -32700, message: error.message }
				});
			}
			return;
		}

		response.writeHead(405, { Allow: 'POST' });
		response.end();
		return;
	}

	response.writeHead(404);
	response.end();
});

server.listen(PORT, HOST, () => {
	console.log(`[MCP Server] Listening on http://${HOST}:${PORT}/mcp`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
	process.on(signal, () => {
		bridge.dispose();
		server.close(() => process.exit(0));
	});
}
