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
const DIST = path.join(S, "dist"); const OUT = path.join(S, "szenario"); fs.mkdirSync(OUT, { recursive: true });
const FAKE = "https://bank.supabase.co";
const server = http.createServer((req, res) => { const p = decodeURIComponent(new URL(req.url, "http://x").pathname); let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": ({ ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".wasm": "application/wasm" })[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res); });
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const PORT = server.address().port; const APP = `http://bank.staging.localhost:${PORT}/`;
const { db } = await weltBauen({ log: () => {} });
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
const log = []; const L = (s) => { log.push(s); console.error(s); };

async function login(drole, vp) {
  const konto = KONTEN.find((k) => k.drole === drole); const rest = new PgRest(db, nutzer);
  const ctx = await browser.newContext({ viewport: { width: vp, height: vp < 500 ? 844 : 900 }, serviceWorkers: "block" });
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const a = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") a({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) }); else a({}); }); });
  const st = { fehl: [], konsole: [], schreib: [] };
  await ctx.route("**/*", async (route) => { const r = route.request(); const url = r.url();
    if (url.startsWith(`http://bank.staging.localhost:${PORT}`)) return route.continue();
    if (!url.startsWith(FAKE)) return route.abort();
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: String(e) }; }
    const u = new URL(url); if (r.method() !== "GET") st.schreib.push(`${a.status} ${r.method()} ${decodeURIComponent(u.pathname)} ${String(r.postData() || "").slice(0, 90)}`);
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
const T1 = "BA09-Frage-" + Date.now() % 100000; const R1 = "BA09-Antwort-" + Date.now() % 100000;

// A. MA écrit à la Disposition, double clic
const ma = await login("mitarbeiter", 390);
L("A1 Team " + await klick(ma.page, "nav.tabbar button, .ma-nav button, nav button", "^Team")); await ma.page.waitForTimeout(1200);
L("A2 Chat Disposition " + await klick(ma.page, "button, [role=button], a", "^Disposition|Chat Disposition")); await ma.page.waitForTimeout(1500);
const inp = ma.page.locator("input[aria-label='Nachricht an die Disposition']");
L("A3 Eingabe da " + await inp.count());
if (await inp.count()) {
  await inp.fill(T1);
  await ma.page.evaluate(() => { const b = document.querySelector(".mx-sendb[aria-label=Senden]"); b.click(); b.click(); });
  await ma.page.waitForTimeout(2500);
  L(`A4 MA DOM ${T1}: ${await zaehle(ma.page, T1)} · DB ${JSON.stringify(await msgsDb(T1))} · Eingabe leer: ${(await inp.inputValue()) === ""}`);
  // Enter + clic au même instant
  await inp.fill(T1 + "b"); await inp.press("Enter"); await ma.page.evaluate(() => document.querySelector(".mx-sendb[aria-label=Senden]").click()); await ma.page.waitForTimeout(2500);
  L(`A5 Enter+Klick DOM: ${await zaehle(ma.page, T1 + "b")} · DB ${JSON.stringify(await msgsDb(T1 + "b"))}`);
}
await ma.page.screenshot({ path: path.join(OUT, "A-ma-dispo.png") });
L("A konsole " + JSON.stringify(ma.st.konsole) + " fehl " + JSON.stringify(ma.st.fehl));
L("A schreib " + JSON.stringify(ma.st.schreib.slice(-8)));
await ma.ctx.close();

// B. La Disposition reçoit et répond
for (const [drole, vp] of [["einsatzleiter", 1440], ["einsatzleiter", 390], ["lohn", 1440], ["statistiker", 1440]]) {
  const d = await login(drole, vp);
  await klick(d.page, "nav.side-nav button, nav button, button", "^Kommunikation$"); await d.page.waitForTimeout(1200);
  await klick(d.page, "button", "^Team$"); await d.page.waitForTimeout(2000);
  let n = await zaehle(d.page, T1);
  L(`B ${drole}-${vp} sieht ${T1} im Team: ${n}`);
  await d.page.screenshot({ path: path.join(OUT, `B-${drole}-${vp}.png`) });
  if (drole === "einsatzleiter" && vp === 1440) {
    // ouvrir le fil du MA et répondre
    const offen = await d.page.evaluate((t) => { const el = [...document.querySelectorAll("button, [role=button], li, .row, div")].filter((x) => (x.innerText || "").includes(t) && x.children.length < 12).pop(); if (el) { el.click(); return el.className || el.tagName; } return null; }, T1);
    await d.page.waitForTimeout(1500);
    const eing = await d.page.evaluate(() => [...document.querySelectorAll("textarea, input[type=text], input:not([type])")].filter((x) => x.offsetParent).map((x) => x.getAttribute("aria-label") || x.placeholder || "?"));
    L(`B1 Faden geöffnet ${offen} · Eingaben ${JSON.stringify(eing)}`);
    await d.page.screenshot({ path: path.join(OUT, "B1-el-faden.png") });
    const ziel = d.page.locator("textarea:visible, input[placeholder*='Antwort' i]:visible, input[placeholder*='Nachricht' i]:visible").last();
    if (await ziel.count()) { await ziel.fill(R1); await ziel.press("Enter"); await d.page.waitForTimeout(800);
      await klick(d.page, "button", "^(Senden|Antworten|➤)"); await d.page.waitForTimeout(2000);
      L(`B2 Antwort DB ${JSON.stringify(await msgsDb(R1))} DOM ${await zaehle(d.page, R1)}`); }
  }
  L(`B ${drole}-${vp} konsole ${JSON.stringify(d.st.konsole)} fehl ${JSON.stringify(d.st.fehl)}`);
  await d.ctx.close();
}
// C. Le MA lit la réponse
const ma2 = await login("mitarbeiter", 390);
await klick(ma2.page, "nav.tabbar button, nav button", "^Team"); await ma2.page.waitForTimeout(1500);
L(`C Liste zeigt Antwort: ${await zaehle(ma2.page, R1)} · Badge-Text: ${await ma2.page.evaluate(() => (document.querySelector("nav.tabbar") || document.body).innerText.replace(/\n/g, " ").slice(0, 80))}`);
await klick(ma2.page, "button, [role=button], a", "^Disposition|Chat Disposition"); await ma2.page.waitForTimeout(1500);
L(`C Faden zeigt Antwort: ${await zaehle(ma2.page, R1)}, Frage: ${await zaehle(ma2.page, T1)}`);
await ma2.page.screenshot({ path: path.join(OUT, "C-ma.png") });
L("C konsole " + JSON.stringify(ma2.st.konsole));
fs.writeFileSync(path.join(OUT, "log.txt"), log.join("\n"));
await browser.close(); server.close(); process.exit(0);
