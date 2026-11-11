// Rundgang M1.ba-02 : écrans de disposition, local seulement (PGlite + double PostgREST, réseau bloqué hors 127.0.0.1).
// node rundgang-dispo.mjs --dist <dir> [--rollen einsatzleiter,teamleiter] [--breiten 390,820,1440] [--ansichten regex] [--json out]
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module"; const { chromium } = createRequire(new URL("../../package.json", import.meta.url))("playwright");
const R = new URL("../../scripts/r33/boot-bank/", import.meta.url).href;
const { weltBauen, KONTEN, PASSWORT } = await import(R + "welt.mjs");
const { PgRest } = await import(R + "pgrest.mjs");

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const DIST = path.resolve(arg("dist"));
const FAKE = "https://bank.supabase.co";
const ROLLEN = String(arg("rollen", "einsatzleiter,teamleiter,chefin,master,lohn")).split(",");
const BREITEN = String(arg("breiten", "390,820,1440")).split(",").map(Number);
const S_SHOTS = arg("shots", "/tmp"); const ANS = new RegExp(arg("ansichten", "."), "i");
const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".wasm": "application/wasm", ".webmanifest": "application/manifest+json" };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const PORT = server.address().port;
const APP = `http://bank.staging.localhost:${PORT}/`;
const { db } = await weltBauen({ groessen: {}, log: () => {} });
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const NAV = "nav.side-nav button, nav.side-nav a, .ma-nav button, nav.tabbar button, .mx-tabbar button, .mx-side button";
const ENG = /\b(Loading|Error|Save|Cancel|Delete|Submit|undefined|NaN|null|\[object Object\]|Something went wrong|Settings|Search\.\.\.)\b/;
const browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
const alle = [];
let LAUF = -1; let OFFLINE = false;
for (const drole of ROLLEN) for (const w of BREITEN) {
  LAUF++;
  const konto = KONTEN.find((k) => k.drole === drole);
  const rest = new PgRest(db, nutzer);
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 500 ? 844 : w < 1000 ? 1180 : 900 }, serviceWorkers: "block" });
  const page = await ctx.newPage();
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const a = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") a({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) }); else a({}); }); });
  let ansicht = "boot"; const schreib = []; const fehler = []; const konsole = []; const fremd = [];
  await ctx.route("**/*", async (route) => {
    const r = route.request(); const url = r.url();
    if (url.startsWith(`http://bank.staging.localhost:${PORT}`)) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 80)); return route.abort(); }
    if (OFFLINE) { schreib.push({ ansicht, t0: Date.now(), t: Date.now(), st: "OFFLINE", w: r.method() + " " + new URL(url).pathname.replace("/rest/v1/", "").slice(0, 60) }); return route.abort("internetdisconnected"); }
    let an; try { an = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { an = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    const tReq = Date.now(); if (r.method() !== "GET" && r.method() !== "HEAD") { const u = new URL(url); let k = ""; try { const bd = JSON.parse(r.postData() || "null"); const z = Array.isArray(bd) ? bd[0] : bd; k = z ? String(z.key || z.p_key || (Array.isArray(z.p_keys) ? z.p_keys.slice(0, 2).join("+") : "")) : ""; } catch { k = ""; }
      schreib.push({ ansicht, t0: tReq, t: Date.now(), st: an.status, w: (u.pathname.replace("/rest/v1/", "") + (k ? "[" + k + "]" : "")).slice(0, 90) }); }
    if (an.status >= 400) { const u = new URL(url); fehler.push({ ansicht, st: an.status, m: r.method(), p: decodeURIComponent(u.pathname.replace("/rest/v1/", "") + (u.search || "")).slice(0, 110), b: String(an.body).slice(0, 120) }); }
    return route.fulfill({ status: an.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(an.headers || {}) }, body: an.body });
  });
  page.on("console", (c) => { if (c.type() === "error") konsole.push({ ansicht, t: c.text().slice(0, 200) }); });
  page.on("pageerror", (e) => konsole.push({ ansicht, t: "PAGEERROR " + String(e.message).slice(0, 200) }));
  await page.goto(APP, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 60000 });
  if (drole !== "mitarbeiter") { await page.getByText("Disposition", { exact: true }).first().click().catch(() => {}); await page.waitForTimeout(300); }
  await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT);
  const t0 = Date.now();
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForFunction(() => !document.querySelector(".boot") && document.querySelectorAll("nav button, nav a, .mx-tabbar button").length > 2, null, { timeout: 90000 }).catch(() => {});
  const bootMs = Date.now() - t0;
  await page.waitForTimeout(1500);
  // menu burger au téléphone
  const oeffneMenu = async () => { await page.evaluate(() => { const b = document.querySelector("[aria-label*='Menü' i], [aria-label*='menu' i], .burger, .hamburger"); if (b && !document.querySelector("nav.side-nav.offen, nav.side-nav.open")) b.click(); }).catch(() => {}); await page.waitForTimeout(250); };
  await oeffneMenu();
  const punkte = await page.evaluate((sel) => [...new Set([...document.querySelectorAll(sel)].map((el) => (el.innerText || el.getAttribute("aria-label") || "").trim().split("\n")[0]).filter((t) => t && !/abmelden|logout/i.test(t)))], NAV).catch(() => []);
  if (arg("schritte")) {
    const alleSchritte = JSON.parse(fs.readFileSync(arg("schritte"), "utf8"));
    const schritte = Array.isArray(alleSchritte) ? alleSchritte : (alleSchritte[String(LAUF)] || alleSchritte[drole] || []);
    const log = [];
    for (const st of schritte) {
      ansicht = st.name || st.klick || st.shot || "schritt";
      if (st.offline !== undefined) { OFFLINE = !!st.offline; await ctx.setOffline(!!st.offline); log.push({ offline: !!st.offline }); }
      if (st.menu) await oeffneMenu();
      if (st.klick) { const ok = await page.evaluate(({ t, sel, nth }) => { const els = [...document.querySelectorAll(sel || "button, a, [role=tab], [role=button], li, .tab, summary")].filter((x) => { const r = x.getBoundingClientRect(); return r.width > 0 && r.height > 0; });
          const tr = els.filter((x) => (x.innerText || x.getAttribute("aria-label") || x.getAttribute("title") || "").trim().split("\n")[0].trim() === t);
          let el = tr[nth || 0] || els.find((x) => (x.innerText || "").trim().startsWith(t));
          if (!el) { const alle = [...document.querySelectorAll("body *")].filter((x) => { const r = x.getBoundingClientRect(); return r.width > 0 && r.height > 0 && (x.innerText || "").trim().split("\n")[0].trim() === t; }); el = alle[alle.length - 1]; if (el) el = el.closest("button, a, [role], [onclick], li, label") || el; } if (el) { el.scrollIntoView({ block: "center" }); el.click(); return (el.innerText || "").slice(0, 40); } return false; }, { t: st.klick, sel: st.sel, nth: st.nth }).catch((e) => "ERR " + e.message);
        log.push({ klick: st.klick, ok }); }
      if (st.eval) log.push({ eval: await page.evaluate(st.eval).catch((e) => "ERR " + e.message) });
      if (st.fill) { await page.fill(st.fill, st.wert).catch((e) => log.push({ fill: st.fill, err: e.message.slice(0, 80) })); }
      await page.waitForTimeout(st.warte || 900);
      if (st.shot) await page.screenshot({ path: path.join(S_SHOTS, `${drole}-${w}-${st.shot}.png`) }).catch(() => {});
      if (st.text) log.push({ text: (await page.evaluate((sel) => (document.querySelector(sel) || document.body).innerText, st.text === true ? "body" : st.text).catch(() => "")).slice(0, st.max || 1500) });
      if (st.mass) log.push({ mass: await page.evaluate(() => { const de = document.documentElement; const breit = [...document.querySelectorAll("body *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > innerWidth + 2; }).slice(0, 6).map((e) => e.tagName + "." + String(e.className).slice(0, 50) + " r=" + Math.round(e.getBoundingClientRect().right)); return { sw: de.scrollWidth, iw: innerWidth, breit }; }) });
    }
    alle.push({ drole, w, log, fehler, konsole, schreib }); await ctx.close(); continue;
  }
  const je = [];
  for (const t of punkte) {
    if (!ANS.test(t)) continue;
    ansicht = t; await oeffneMenu();
    const s = Date.now();
    const ok = await page.evaluate(({ sel, t }) => { const el = [...document.querySelectorAll(sel)].find((x) => (x.innerText || x.getAttribute("aria-label") || "").trim().split("\n")[0] === t); if (el) { el.click(); return true; } return false; }, { sel: NAV, t }).catch(() => false);
    await page.waitForTimeout(1200);
    if (arg("shots")) { fs.mkdirSync(arg("shots"), { recursive: true }); await page.screenshot({ path: path.join(arg("shots"), `${drole}-${w}-${t.replace(/[^\wäöüÄÖÜß-]+/g, "_")}.png`), fullPage: false }).catch(() => {}); }
    const z = await page.evaluate(() => {
      const de = document.documentElement; const main = document.querySelector("main, .main, .content, #root") || document.body;
      const breit = [...document.querySelectorAll("body *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > innerWidth + 2 && getComputedStyle(e).position !== "fixed"; })
        .filter((e) => !e.closest(".table-scroll, .tbl-wrap, [style*='overflow'], .scroll-x, .woche-scroll") ).slice(0, 4).map((e) => (e.className && String(e.className).slice(0, 40)) || e.tagName);
      return { sw: de.scrollWidth, iw: innerWidth, txt: (main.innerText || "").length, breit, text: (document.body.innerText || "").slice(0, 20000) };
    }).catch(() => ({}));
    const eng = (z.text || "").split("\n").filter((l) => ENG.test(l)).slice(0, 3);
    je.push({ ansicht: t, ok, ms: Date.now() - s, ueberlauf: z.sw > z.iw + 1 ? `${z.sw}>${z.iw}` : "", breit: z.breit, leer: z.txt < 40, eng });
    await page.keyboard.press("Escape").catch(() => {});
  }
  alle.push({ drole, w, bootMs, punkte: punkte.length, je, fehler, konsole: konsole.slice(0, 40), fremd: [...new Set(fremd)].slice(0,8) });
  console.error(`${drole} ${w}px boot ${bootMs}ms, ${punkte.length} menus, ${je.length} vus, ${fehler.length} req>=400, ${konsole.length} console`);
  await ctx.close();
}
await browser.close(); server.close();
fs.writeFileSync(arg("json", "/dev/stdout"), JSON.stringify(alle, null, 1));
process.exit(0);
