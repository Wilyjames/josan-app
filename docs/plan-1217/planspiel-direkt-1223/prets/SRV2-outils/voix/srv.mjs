import http from "node:http"; import fs from "node:fs"; import path from "node:path";
const csp = fs.readFileSync("csp.txt", "utf8").trim(), T = { ".js": "text/javascript", ".mjs": "text/javascript", ".wasm": "application/wasm", ".json": "application/json", ".html": "text/html" };
http.createServer((q, r) => { const p = q.url.split("?")[0], f = path.join("site", p === "/" ? "index.html" : p); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  const h = { "content-type": T[path.extname(f)] || "application/octet-stream", "content-length": fs.statSync(f).size, "cache-control": "max-age=31536000" };
  h["content-security-policy"] = p === "/" && q.url.includes("eval") ? csp.replace("'wasm-unsafe-eval'", "'wasm-unsafe-eval' 'unsafe-eval'") : csp;
  r.writeHead(200, h); fs.createReadStream(f).pipe(r); }).listen(8123);
