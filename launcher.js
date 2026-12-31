#!/usr/bin/env node
// MCP Server
'use strict';

const http = require('node:http');
const path = require('node:path');
const readline = require('node:readline');
const { spawn } = require('node:child_process');

const HOST = '127.0.0.1';
const PORT = 3219;
const SERVER_PATH = path.join(__dirname, 'server.js');

function checkHealth() {
	return new Promise(resolve => {
		const request = http.get({ host: HOST, port: PORT, path: '/health', timeout: 500 }, response => {
			response.resume();
			resolve(response.statusCode === 200);
		});
		request.on('timeout', () => {
			request.destroy();
			resolve(false);
		});
		request.on('error', () => resolve(false));
	});
}

let startingPromise = null;

async function ensureServerRunning() {
	if (await checkHealth()) return;
	if (startingPromise) return startingPromise;

	startingPromise = (async () => {
		const child = spawn(process.execPath, [SERVER_PATH], {
			detached: true,
			stdio: 'ignore',
			windowsHide: true
		});
		child.unref();

		for (let attempt = 0; attempt < 30; attempt++) {
			await new Promise(resolve => setTimeout(resolve, 100));
			if (await checkHealth()) return;
		}
		throw new Error(`MCP server did not start on http://${HOST}:${PORT}`);
	})().finally(() => {
		startingPromise = null;
	});

	return startingPromise;
}

function forwardToMcp(payloadText) {
	return new Promise((resolve, reject) => {
		const body = Buffer.from(payloadText, 'utf8');
		const request = http.request({
			host: HOST,
			port: PORT,
			path: '/mcp',
			method: 'POST',
			headers: {
				'Content-Type': 'application/json; charset=utf-8',
				'Content-Length': body.length
			}
		}, response => {
			const chunks = [];
			response.on('data', chunk => chunks.push(chunk));
			response.on('end', () => {
				if (response.statusCode === 202) {
					resolve(null);
					return;
				}
				const text = Buffer.concat(chunks).toString('utf8').trim();
				resolve(text || null);
			});
		});
		request.on('error', reject);
		request.write(body);
		request.end();
	});
}

async function handleLine(line) {
	const trimmed = line.trim();
	if (!trimmed) return;

	let parsedId = null;
	let hasId = false;
	try {
		const parsed = JSON.parse(trimmed);
		if (parsed && Object.prototype.hasOwnProperty.call(parsed, 'id')) {
			parsedId = parsed.id;
			hasId = true;
		}
	} catch {
		process.stdout.write(JSON.stringify({
			jsonrpc: '2.0',
			id: null,
			error: { code: -32700, message: 'Parse error' }
		}) + '\n');
		return;
	}

	try {
		await ensureServerRunning();
		const reply = await forwardToMcp(trimmed);
		if (reply) process.stdout.write(reply + '\n');
	} catch (error) {
		if (hasId) {
			process.stdout.write(JSON.stringify({
				jsonrpc: '2.0',
				id: parsedId,
				error: { code: -32603, message: error?.message || String(error) }
			}) + '\n');
		}
	}
}

void ensureServerRunning().catch(error => {
	process.stderr.write(`[MCP Launcher] ${error?.message || error}\n`);
});

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', line => {
	void handleLine(line);
});
