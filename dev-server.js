// Tiny dev server with no dependencies: serves this folder on http://localhost:5500
// and forwards every /api/... request to the Java backend on http://localhost:8080.
// Because the browser only ever talks to port 5500, no CORS is needed.
//
// Run:  node dev-server.js        (optional: BACKEND_PORT=8080 PORT=5500)

const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT || 5500);
const BACKEND_HOST = process.env.BACKEND_HOST || "127.0.0.1";
const BACKEND_PORT = Number(process.env.BACKEND_PORT || 8080);
const ROOT = __dirname;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

http
  .createServer(function (req, res) {
    if (req.url.startsWith("/api/") || req.url === "/api") {
      const proxy = http.request(
        {
          host: BACKEND_HOST,
          port: BACKEND_PORT,
          path: req.url,
          method: req.method,
          headers: Object.assign({}, req.headers, { host: BACKEND_HOST + ":" + BACKEND_PORT }),
        },
        function (backendRes) {
          res.writeHead(backendRes.statusCode, backendRes.headers);
          backendRes.pipe(res);
        },
      );
      proxy.on("error", function () {
        res.writeHead(502, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Cannot reach the Java backend on port " + BACKEND_PORT + "." }));
      });
      req.pipe(proxy);
      return;
    }

    const urlPath = decodeURIComponent(req.url.split("?")[0]);
    const file = path.join(ROOT, urlPath === "/" ? "index.html" : urlPath);
    if (!file.startsWith(ROOT + path.sep) || file.includes(path.sep + ".")) {
      res.writeHead(403);
      return res.end("Forbidden");
    }
    fs.readFile(file, function (err, data) {
      if (err) {
        res.writeHead(404);
        return res.end("Not found");
      }
      res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
      res.end(data);
    });
  })
  .listen(PORT, function () {
    console.log("Frontend: http://localhost:" + PORT + "   (proxying /api -> http://" + BACKEND_HOST + ":" + BACKEND_PORT + ")");
  });
