#!/usr/bin/env node
// M2.p-verw-f (1111) — démon LOCAL : sert le build (dist) et le double PostgREST du monde de banc
// (scripts/r33/boot-bank : PGlite, toutes les migrations, RLS par compte) sur 127.0.0.1.
// Les sondes (verw-f-lib.mjs) redirigent https://bank.supabase.co/* vers /__sb/* ; tout le reste est coupé.
//   node scripts/profils-1111/verw-f-welt.mjs --dist <dir> [--port 4611]
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { weltBauen, KONTEN } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const DIST = path.resolve(arg("dist", "/tmp/josan-bank-dist"));
const PORT = Number(arg("port", 4611));
const FAKE = "https://bank.supabase.co";
const { db } = await weltBauen({ log: (s) => console.error("[welt] " + s) });
const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".pdf": "application/pdf", ".wasm": "application/wasm" };
http.createServer(async (req, res) => {
  const u = new URL(req.url, "http://x");
  if (u.pathname.startsWith("/__sb/")) {
    const teile = []; for await (const c of req) teile.push(c);
    const body = Buffer.concat(teile).toString("utf8");
    let a;
    try { a = await rest.behandeln({ method: req.method, url: FAKE + u.pathname.slice(5) + u.search, headers: req.headers, body: body || null }); }
    catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    res.writeHead(a.status, { "content-type": "application/json", ...(a.headers || {}) });
    return res.end(a.body || "");
  }
  if (u.pathname === "/__fremd") { res.writeHead(200, { "content-type": "application/json" }); return res.end(JSON.stringify(rest.fremd)); }
  if (u.pathname === "/__sql") {   // lecture de contrôle (relire en base ce que l'écran a écrit)
    const teile = []; for await (const c of req) teile.push(c);
    try { const r = await db.query(Buffer.concat(teile).toString("utf8")); res.writeHead(200, { "content-type": "application/json" }); return res.end(JSON.stringify(r.rows, (_k, x) => (typeof x === "bigint" ? Number(x) : x))); }
    catch (e) { res.writeHead(500); return res.end(String(e)); }
  }
  let f = path.join(DIST, decodeURIComponent(u.pathname));
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
}).listen(PORT, "127.0.0.1", () => console.error("[welt] prêt sur 127.0.0.1:" + PORT));
