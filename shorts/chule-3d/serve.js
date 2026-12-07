// servidor estático mínimo (módulos ES não carregam por file://)
const http = require("http"), fs = require("fs"), path = require("path");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".png": "image/png", ".ttf": "font/ttf", ".wav": "audio/wav" };
module.exports = function serve(root) {
  return new Promise((res) => {
    const srv = http.createServer((req, rsp) => {
      const f = path.join(root, decodeURIComponent(req.url.split("?")[0]));
      fs.readFile(f, (err, data) => {
        if (err) { rsp.writeHead(404); rsp.end(); return; }
        rsp.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" });
        rsp.end(data);
      });
    }).listen(0, "127.0.0.1", () => res({ srv, port: srv.address().port }));
  });
};
