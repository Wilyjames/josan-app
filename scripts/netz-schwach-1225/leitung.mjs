// Die schwache Leitung (eigener Faden, damit die Bank sie nicht bremst) : Dateien über HTTP/2 mit gzip wie im Betrieb, und davor eine Leitung mit fester
// Breite und Laufzeit, die Dateien und Server SICH TEILEN. workerData : { dist, key, cert, api, kbit, ms }.
import { parentPort, workerData as W } from "node:worker_threads"; import http2 from "node:http2"; import net from "node:net"; import fs from "node:fs"; import path from "node:path"; import { gzipSync } from "node:zlib";
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2", ".wasm": "application/wasm", ".webp": "image/webp" };
const gz = new Map(), dateien = [], DIST = path.resolve(W.dist);
// 26.12.2026 : wie ein echter Server hält dieser nur UNTERWEGS Bytes in der Leitung. Vorher schrieb er jede Datei ganz in den Puffer des Kernels : lud man neu, mussten bis zu 5 MB abgebrochener Dateien noch
// durch die 400 kbit/s, die neue Seite wartete 45 s. Ein abgebrochener Strom schickt nichts mehr.
const UNTERWEGS = 131072, STUECK = 16384, wartend = []; let geschrieben = 0, weiter = 0;
function schicken(a, k, z) { let i = 0; a.on("error", () => {}); a.on("close", () => { z.zu = true; });
  const zug = () => { if (z.zu || a.destroyed || a.stream?.destroyed) return false; const t = k.subarray(i, i + STUECK); i += t.length; geschrieben += t.length; if (i >= k.length) { a.end(t, () => { z.fertig = Date.now(); }); return false; } a.write(t); return true; };
  if (k.length) wartend.push(zug); else a.end(); }
setInterval(() => { if (weiter > geschrieben) geschrieben = weiter; while (wartend.length && geschrieben - weiter < UNTERWEGS) { const zug = wartend.shift(); if (zug()) wartend.push(zug); } }, 4);
const statisch = http2.createSecureServer({ key: W.key, cert: W.cert, allowHTTP1: true }, (q, a) => {
  const pfad = decodeURIComponent(new URL(q.url, "http://x").pathname); let f = path.join(DIST, pfad); if (f !== DIST && fs.existsSync(path.join(f, "index.html"))) f = path.join(f, "index.html");
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  if (!gz.has(f)) gz.set(f, /\.(woff2|png|jpg|webp|mp4|bin)$/.test(f) ? null : gzipSync(fs.readFileSync(f))); const g = gz.get(f), k = g || fs.readFileSync(f), z = { t: Date.now(), pfad, n: k.length, fertig: null }; dateien.push(z);
  if (W.halt && new RegExp(W.halt).test(pfad)) return;   // --halt : diese Datei kommt nie ; was dann trotzdem steht, braucht sie nicht
  a.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "content-length": k.length, ...(g ? { "content-encoding": "gzip" } : {}), "cache-control": /^\/assets\//.test(pfad) ? "public, max-age=31536000, immutable" : "no-cache" }); schicken(a, k, z);
});
// Eine Richtung : `kbit` für alle Verbindungen zusammen, reihum je 1400 Bytes, `ms`/2 Laufzeit. Pro Verbindung wartet höchstens 64 KB (Puffer der Funkstrecke).
const VOLL = 65536; let hinab = 0; const kurve = [];
function richtung(zaehlt) {
  const reihe = new Set(); let guthaben = 0, zuletzt = performance.now();
  setInterval(() => {
    const t = performance.now(); guthaben = Math.min(guthaben + ((t - zuletzt) * W.kbit) / 8, (W.kbit / 8) * 60); zuletzt = t;
    while (guthaben > 0 && reihe.size) for (const k of [...reihe]) { if (guthaben <= 0) break;
      if (k.ziel.writableLength > VOLL) { reihe.delete(k); k.ziel.once("drain", () => { if (k.n) reihe.add(k); }); continue; }   // der Browser liest nicht weiter
      reihe.delete(k); reihe.add(k);   // ans Ende : sonst bekäme die erste Verbindung alles
      const s = k.stuecke[0], teil = s.length > 1400 ? s.subarray(0, 1400) : s; if (s.length > 1400) k.stuecke[0] = s.subarray(1400); else k.stuecke.shift(); k.n -= teil.length; guthaben -= teil.length; if (zaehlt) hinab += teil.length; if (k.datei) weiter += teil.length;
      setTimeout(() => { if (!k.ziel.destroyed) k.ziel.write(teil); }, W.ms / 2); if (k.n < VOLL && k.quelle.isPaused()) k.quelle.resume(); if (!k.n) { reihe.delete(k); if (k.zu) setTimeout(() => k.ziel.end(), W.ms / 2 + 5); } }
  }, 5);
  return (quelle, ziel, datei = false) => { const k = { datei, quelle, ziel, stuecke: [], n: 0, zu: false }; quelle.on("data", (d) => { k.stuecke.push(d); k.n += d.length; reihe.add(k); if (k.n > VOLL) quelle.pause(); }); quelle.on("end", () => { k.zu = true; if (!k.n) ziel.end(); }); quelle.on("error", () => ziel.destroy()); ziel.on("error", () => quelle.destroy()); quelle.on("close", () => { if (!k.n) ziel.destroy(); }); };
}
const hin = richtung(false), her = richtung(true);
const leitung = (port) => net.createServer({ allowHalfOpen: true }, (c) => { const s = net.connect({ port, host: "127.0.0.1", allowHalfOpen: true }); c.setNoDelay(true); s.setNoDelay(true); hin(c, s); her(s, c, port === pStat); });
const lauschen = (s) => new Promise((r) => s.listen(0, "127.0.0.1", () => r(s.address().port)));
const pStat = await lauschen(statisch), app = await lauschen(leitung(pStat)), api = await lauschen(leitung(W.api)); setInterval(() => kurve.push([Date.now(), hinab]), 250);
parentPort.on("message", (m) => { if (m && m.kbit) Object.assign(W, m); if (m === "stand") parentPort.postMessage({ kurve, dateien }); if (m === "null") { hinab = 0; kurve.length = 0; dateien.length = 0; } }); parentPort.postMessage({ app, api });
