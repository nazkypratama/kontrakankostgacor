const http = require("http");
const fs = require("fs");
const path = require("path");

const rootDir = __dirname;
const dataPath = path.join(rootDir, "data", "listings.json");
const port = process.env.PORT || 3000;

const contentTypes = {
	".html": "text/html; charset=utf-8",
	".css": "text/css; charset=utf-8",
	".js": "application/javascript; charset=utf-8",
	".json": "application/json; charset=utf-8",
	".svg": "image/svg+xml; charset=utf-8"
};

function sendResponse(response, statusCode, body, contentType) {
	response.writeHead(statusCode, { "Content-Type": contentType });
	response.end(body);
}

function serveStatic(request, response, filePath) {
	fs.readFile(filePath, (error, data) => {
		if (error) {
			sendResponse(response, 404, "File not found", "text/plain; charset=utf-8");
			return;
		}

		const extension = path.extname(filePath).toLowerCase();
		sendResponse(response, 200, data, contentTypes[extension] || "application/octet-stream");
	});
}

const server = http.createServer((request, response) => {
	const requestUrl = new URL(request.url, `http://${request.headers.host}`);

	if (requestUrl.pathname === "/api/listings") {
		fs.readFile(dataPath, "utf8", (error, data) => {
			if (error) {
				sendResponse(response, 500, JSON.stringify({ error: "Failed to read listings data" }), "application/json; charset=utf-8");
				return;
			}

			sendResponse(response, 200, data, "application/json; charset=utf-8");
		});
		return;
	}

	const safePath = requestUrl.pathname === "/" ? "/index.html" : requestUrl.pathname;
	const filePath = path.join(rootDir, safePath);

	if (!filePath.startsWith(rootDir)) {
		sendResponse(response, 403, "Forbidden", "text/plain; charset=utf-8");
		return;
	}

	fs.stat(filePath, (error, stats) => {
		if (error || !stats.isFile()) {
			sendResponse(response, 404, "Not found", "text/plain; charset=utf-8");
			return;
		}

		serveStatic(request, response, filePath);
	});
});

server.listen(port, () => {
	console.log(`RuangNumpang server running at http://localhost:${port}`);
});