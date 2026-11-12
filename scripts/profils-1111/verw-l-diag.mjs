// PROFILS-1111 · verw-l · DIAGNOSTIC : pile d appel (asynchrone, build NON minifié : vite build --minify false) des requêtes qui correspondent à --re.
//   node scripts/profils-1111/verw-l-diag.mjs --dist <build clair> --rolle fuhrpark --re "state:dokumente" [--views fzliste,fzkosten] [--saat 50]
import fs from "node:fs"; import http from "node:http"; import path from "node:path"; import zlib from "node:zlib";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";
import { saeen } from "./verw-l-saat.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const DIST = arg("dist"); const RE = new RegExp(arg("re")); const ROLLE = arg("rolle"); const VIEWS = String(arg("views", "")).split(",").filter(Boolean);
const FAKE = "https://bank.supabase.co"; const HOST = "bank.staging.localhost";
const server = http.createServer((req, res) => { const p = decodeURIComponent(new URL(req.url, "http://x").pathname); let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  const M = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png" };
  res.writeHead(200, { "content-type": M[path.extname(f)] || "application/octet-stream", "content-encoding": "gzip" }); res.end(zlib.gzipSync(fs.readFileSync(f), { level: 1 })); });
await new Promise((r) => server.listen(0, "127.0.0.1", r)); const PORT = server.address().port;
const { db } = await weltBauen({ ma: 66 }); await saeen(db, Number(arg("saat", 50)));
const nutzer = new Map(KONTEN.map((k) => [k.email, k])); const rest = new PgRest(db, nutzer);
const browser = await chromium.launch({ args: ["--no-sandbox", "--disable-component-update", "--disable-sync", "--disable-default-apps", "--disable-background-networking", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block", locale: "de-DE" }); const page = await ctx.newPage();
const cdp = await ctx.newCDPSession(page); await cdp.send("Network.enable"); await cdp.send("Debugger.enable"); await cdp.send("Debugger.setAsyncCallStackDepth", { maxDepth: 48 });
let phase = "boot";
const kette = (st) => { const f = []; for (let x = st; x; x = x.parent) { for (const c of x.callFrames) f.push((c.functionName || "?") + "@" + c.url.split("/").pop().replace(/-[A-Za-z0-9_-]{8}\.js/, ".js") + ":" + (c.lineNumber + 1)); if (x.parent) f.push("  ~async~"); } return f; };
cdp.on("Network.requestWillBeSent", (e) => { const u = decodeURIComponent(e.request.url) + " " + (e.request.postData || "").slice(0, 200); if (RE.test(u)) console.log(`\n### [${phase}] ${u.slice(-170)}\n   ` + kette(e.initiator && e.initiator.stack).filter((x) => !/vendor|rolldown/.test(x)).slice(0, Number(arg("tiefe", 28))).join("\n   ")); });
await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; } const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
  const a = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
  if (event === "phx_join") a({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) }); else if (["heartbeat", "access_token", "phx_leave"].includes(event)) a({}); }); });
await ctx.route("**/*", async (route) => { const r = route.request(); const url = r.url(); if (url.startsWith(`http://${HOST}:${PORT}`) || url.startsWith("data:") || url.startsWith("blob:")) return route.continue(); if (!url.startsWith(FAKE)) return route.abort();
  let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
  return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }); });
await page.goto(`http://${HOST}:${PORT}/`); await page.waitForSelector("input[type=email]"); await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
const k = KONTEN.find((x) => x.drole === ROLLE); await page.fill("input[type=email]", k.email); await page.fill("input[type=password]", PASSWORT); await page.evaluate(() => document.querySelector("form button[type=submit]").click());
await page.waitForSelector("nav.side-nav", { timeout: 60000 }); await page.waitForTimeout(Number(arg("warte", 6000)));
// --profil : profil CPU (temps propre par fonction) pendant l'ouverture de chaque écran de --views ; --retour <vue> : y revenir entre deux (mesure « à chaud »).
const PROFIL = process.argv.includes("--profil");
if (PROFIL) { await cdp.send("Profiler.enable"); await cdp.send("Profiler.setSamplingInterval", { interval: 250 }); }
for (const v of VIEWS) { phase = v; if (PROFIL) await cdp.send("Profiler.start"); for (let i = 0; i < 8 && !(await page.evaluate((x) => !!document.querySelector(`nav.side-nav button[data-view="${x}"]`), v)); i++) { await page.evaluate(() => { const h = [...document.querySelectorAll("nav.side-nav .side-grp:not(.gopen) button.side-grp-h")]; const n = (window.__g = ((window.__g ?? -1) + 1) % Math.max(1, h.length)); if (h[n]) h[n].click(); }); await page.waitForTimeout(150); }
  const t = Date.now(); await page.evaluate((x) => document.querySelector(`nav.side-nav button[data-view="${x}"]`)?.click(), v); await page.waitForTimeout(Number(arg("pause", 5000))); console.log(`--- ${v} joué (${Date.now() - t} ms)`);
  if (PROFIL) { const { profile } = await cdp.send("Profiler.stop"); const selbst = new Map(); const dt = profile.timeDeltas || []; const kn = new Map(profile.nodes.map((n) => [n.id, n]));
    (profile.samples || []).forEach((id, i) => { const n = kn.get(id); const k = (n.callFrame.functionName || "(anon)") + " " + n.callFrame.url.split("/").pop().replace(/-[A-Za-z0-9_-]{8}\.js/, ".js") + ":" + (n.callFrame.lineNumber + 1); selbst.set(k, (selbst.get(k) || 0) + (dt[i] || 0) / 1000); });
    console.log([...selbst].filter(([k]) => !/^\(idle\)|^\(program\)/.test(k)).sort((x, y) => y[1] - x[1]).slice(0, Number(arg("top", 22))).map(([k, w]) => w.toFixed(0).padStart(7) + " ms  " + k).join("\n")); } }
await browser.close(); server.close(); process.exit(0);
