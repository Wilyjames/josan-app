// Proxy-piège LOCAL : il refuse tout (HTTP et CONNECT, donc websockets wss compris) et note chaque tentative (hôte seul).
// Usage : node proxy-piege.mjs <port> <journal> ; puis HTTPS_PROXY=HTTP_PROXY=http://127.0.0.1:<port>, NO_PROXY=127.0.0.1,localhost,.localhost
// 12.11.2026 (relecture chef-serveur-2 R2) : une fois À L'ÉCOUTE, il écrit « <journal>.pret » = son PID (preuve que
// c'est NOTRE piège sur ce port) ; port pris ou erreur d'écoute → code 3, sans fichier prêt (le lanceur refuse).
import http from "node:http"; import fs from "node:fs";
const [port, log] = [Number(process.argv[2] || 18999), process.argv[3] || "/tmp/proxy-piege.log"];
const note = (k, h) => fs.appendFileSync(log, `${new Date().toISOString()} ${k} ${String(h).replace(/[?#].*$/, "").slice(0, 120)}\n`);
const s = http.createServer((q, r) => { note("HTTP", q.headers.host || q.url); r.writeHead(403); r.end(); });
s.on("connect", (q, sock) => { note("CONNECT", q.url); sock.end("HTTP/1.1 403 Forbidden\r\n\r\n"); });
s.on("upgrade", (q, sock) => { note("UPGRADE", q.headers.host || q.url); sock.destroy(); });
s.on("error", (e) => { console.error(`proxy-piège : écoute impossible sur 127.0.0.1:${port} (${e.code || e.message})`); process.exit(3); });
s.listen(port, "127.0.0.1", () => { fs.writeFileSync(log + ".pret", String(process.pid)); console.log("proxy-piège sur 127.0.0.1:" + port); });
