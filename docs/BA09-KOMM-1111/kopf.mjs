// M1.ba-09 — scénario LOCAL bout en bout : MA écrit à la Disposition (double clic), la Dispo le reçoit et répond, le MA lit.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
const { chromium } = createRequire(process.cwd() + "/package.json")("playwright");
const ROOT = process.cwd();
const { weltBauen, KONTEN, PASSWORT } = await import(path.join(ROOT, "scripts/r33/boot-bank/welt.mjs"));
const { PgRest } = await import(path.join(ROOT, "scripts/r33/boot-bank/pgrest.mjs"));
const S = path.dirname(new URL(import.meta.url).pathname);
const DIST = path.join(S, "dist"); const OUT = path.join(S, "gesten"); fs.mkdirSync(OUT, { recursive: true });
const FAKE = "https://bank.supabase.co";
const server = http.createServer((req, res) => { const p = decodeURIComponent(new URL(req.url, "http://x").pathname); let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": ({ ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".wasm": "application/wasm" })[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res); });
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const PORT = server.address().port; const APP = `http://bank.staging.localhost:${PORT}/`;
const { db } = await weltBauen({ log: () => {} });
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const browser = await chromium.launch({ args: ["--no-sandbox", "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
const log = []; const L = (s) => { log.push(s); console.error(s); };

async function login(drole, vp) {
  const konto = KONTEN.find((k) => k.drole === drole); const rest = new PgRest(db, nutzer);
  const ctx = await browser.newContext({ viewport: { width: vp, height: vp < 500 ? 844 : 900 }, serviceWorkers: process.env.SW ? "allow" : "block", permissions: ["microphone", "notifications"], hasTouch: vp < 500, isMobile: vp < 500 });
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const a = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") a({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) }); else a({}); }); });
  const st = { fehl: [], konsole: [], schreib: [] };
  await ctx.route("**/*", async (route) => { const r = route.request(); const url = r.url();
    if (url.startsWith(`http://bank.staging.localhost:${PORT}`)) return route.continue();
    if (!url.startsWith(FAKE)) return route.abort();
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: String(e) }; }
    const u = new URL(url); if (/anschlag_lesungen/.test(url + (r.postData() || ""))) (st.les = st.les || []).push(`${a.status} ${r.method()} ${decodeURIComponent(u.pathname + u.search).slice(0, 120)} ${String(r.postData() || "").slice(0, 120)} => ${(() => { try { const b = JSON.parse(a.body); const z = (Array.isArray(b) ? b : [b]).find((x) => x && x.key === "state:anschlag_lesungen"); return z ? JSON.stringify(z).slice(0, 500) : "KEIN anschlag_lesungen in der Antwort: " + String(a.body).length; } catch { return String(a.body).slice(0, 300); } })()}`); if (r.method() !== "GET") st.schreib.push(`${a.status} ${r.method()} ${decodeURIComponent(u.pathname)} ${String(r.postData() || "").slice(0, process.env.LANG_POST ? 400 : 90)}`);
    if (a.status >= 400) st.fehl.push(`${a.status} ${r.method()} ${decodeURIComponent(u.pathname + u.search).slice(0, 100)} ${String(a.body).slice(0, 120)}`);
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }); });
  const page = await ctx.newPage();
  page.on("console", (c) => { if (c.type() === "error") st.konsole.push(c.text().slice(0, 200)); });
  page.on("pageerror", (e) => st.konsole.push("[pageerror] " + String(e).slice(0, 200)));
  await page.goto(APP, { waitUntil: "domcontentloaded" }); await page.waitForSelector("input[type=email]", { timeout: 60000 });
  if (drole !== "mitarbeiter") { await page.getByText("Disposition", { exact: true }).first().click().catch(() => {}); await page.waitForTimeout(300); }
  await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForFunction(() => !document.querySelector(".boot") && document.querySelector("nav"), null, { timeout: 90000 }).catch(() => {});
  await page.waitForTimeout(2500);
  return { page, ctx, st };
}
const klick = (page, sel, re) => page.evaluate(({ sel, re }) => { const el = [...document.querySelectorAll(sel)].find((x) => new RegExp(re).test((x.innerText || x.getAttribute("aria-label") || "").trim().split("\n")[0].trim())); if (el) { el.click(); return true; } return false; }, { sel, re });
const zaehle = (page, t) => page.evaluate((t) => (document.body.innerText.match(new RegExp(t, "g")) || []).length, t);
const msgsDb = async (t) => { const r = await db.query("select key, value::text v from public.app_state where value::text like $1", ["%" + t + "%"]); return r.rows.map((x) => `${x.key}×${(x.v.match(new RegExp(t, "g")) || []).length}`); };



export { db, browser, login, klick, zaehle, msgsDb, L, log, OUT, server };
