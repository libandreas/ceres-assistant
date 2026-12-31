// MCP Server
'use strict';

class ExtensionBridge {
	constructor() {
		this.pendingRequests = new Map();
		this.waitingPolls = [];
		this.queuedCommands = [];
		this.lastSeenAt = 0;
		this.nextId = 1;
	}

	isConnected() {
		return this.waitingPolls.length > 0 || (Date.now() - this.lastSeenAt) < 15000;
	}

	handlePoll(request, response) {
		this.lastSeenAt = Date.now();
		if (this.queuedCommands.length > 0) {
			const command = this.queuedCommands.shift();
			response.writeHead(200, { 'Content-Type': 'application/json' });
			response.end(JSON.stringify({ command }));
			return;
		}

		const entry = { response, timer: null };
		const cleanup = () => {
			clearTimeout(entry.timer);
			const index = this.waitingPolls.indexOf(entry);
			if (index !== -1) this.waitingPolls.splice(index, 1);
		};

		entry.timer = setTimeout(() => {
			cleanup();
			if (!response.writableEnded) {
				response.writeHead(204);
				response.end();
			}
		}, 25000);

		request.once('close', cleanup);
		this.waitingPolls.push(entry);
	}

	handleResult(body) {
		this.lastSeenAt = Date.now();
		const { requestId, ok, result, error } = body || {};
		const pending = this.pendingRequests.get(requestId);
		if (!pending) return false;

		this.pendingRequests.delete(requestId);
		clearTimeout(pending.timer);

		if (ok) pending.resolve(result);
		else pending.reject(new Error(error || 'Extension command failed.'));
		return true;
	}

	sendCommand(toolName, args, timeoutMs = 30000) {
		const requestId = `req_${Date.now()}_${this.nextId++}`;
		const command = { requestId, toolName, args: args || {} };

		return new Promise((resolve, reject) => {
			const timer = setTimeout(() => {
				this.pendingRequests.delete(requestId);
				const queuedIndex = this.queuedCommands.findIndex(item => item.requestId === requestId);
				if (queuedIndex !== -1) this.queuedCommands.splice(queuedIndex, 1);
				reject(new Error(`Timed out waiting for Chrome extension response for ${toolName}.`));
			}, timeoutMs);

			this.pendingRequests.set(requestId, { resolve, reject, timer });

			const waiter = this.waitingPolls.shift();
			if (waiter && !waiter.response.writableEnded) {
				clearTimeout(waiter.timer);
				waiter.response.writeHead(200, { 'Content-Type': 'application/json' });
				waiter.response.end(JSON.stringify({ command }));
			} else {
				this.queuedCommands.push(command);
			}
		});
	}

	dispose() {
		for (const waiter of this.waitingPolls) {
			clearTimeout(waiter.timer);
			if (!waiter.response.writableEnded) {
				waiter.response.writeHead(503);
				waiter.response.end();
			}
		}
		this.waitingPolls.length = 0;

		for (const pending of this.pendingRequests.values()) {
			clearTimeout(pending.timer);
			pending.reject(new Error('MCP server shutting down.'));
		}
		this.pendingRequests.clear();
		this.queuedCommands.length = 0;
	}
}

module.exports = { ExtensionBridge };
