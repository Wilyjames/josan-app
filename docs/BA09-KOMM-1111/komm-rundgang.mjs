// M1.ba-09 — parcours LOCAL des écrans Kommunikation (banc PGlite, réseau bloqué hors 127.0.0.1).
// node komm-rundgang.mjs [--rollen a,b] [--vp 390,820,1440] [--out dir]   (cwd = racine du dépôt)
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
const { chromium } = createRequire(process.cwd() + "/package.json")("playwright");
const ROOT = process.cwd();
const { weltBauen, KONTEN, PASSWORT } = await import(path.join(ROOT, "scripts/r33/boot-bank/welt.mjs"));
const { PgRest } = await import(path.join(ROOT, "scripts/r33/boot-bank/pgrest.mjs"));
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const S = path.dirname(new URL(import.meta.url).pathname);
const DIST = arg("dist", path.join(S, "dist"));
const OUT = arg("out", path.join(S, "rundgang"));
fs.mkdirSync(OUT, { recursive: true });
const ROLLEN = arg("rollen", "mitarbeiter,einsatzleiter,teamleiter,lohn,chefin,master,verwaltung,statistiker").split(",");
const VPS = arg("vp", "390,820,1440").split(",").map(Number);
const FAKE = "https://bank.supabase.co";
const KOMM = /^(Kommunikation$|Mitteilung|Notation|Stellungnahme|Brett|Schwarzes|Anschl|Aushang|Chat|Posteingang|Nachricht|WhatsApp|Team|Heute)/i;

const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const PORT = server.address().port;
const APP = `http://bank.staging.localhost:${PORT}/`;
const { db } = await weltBauen({ log: (s) => console.error("[welt] " + s) });
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });

const ENGLISCH = /\b(Loading|Submit|Cancel|Save|Delete|undefined|null|NaN|Invalid Date|Error:|Something went wrong|No data|Send)\b/;
async function pruefe(page, wo) {
  return page.evaluate(({ re }) => {
    const W = window.innerWidth; const rx = new RegExp(re);
    const ueber = [];
    for (const el of document.querySelectorAll("body *")) {
      const r = el.getBoundingClientRect();
      if (r.width && r.height && r.right > W + 2 && getComputedStyle(el).position !== "fixed") {
        let p = el.parentElement, clip = false;
        while (p && p !== document.body) { const o = getComputedStyle(p); if (/(auto|scroll|hidden)/.test(o.overflowX)) { clip = true; break; } p = p.parentElement; }
        if (!clip) ueber.push((el.className && String(el.className).slice(0, 40)) || el.tagName);
      }
    }
    const txt = document.body.innerText || "";
    const engl = []; for (const l of txt.split("\n")) if (rx.test(l)) engl.push(l.slice(0, 80));
    return { scrollW: document.documentElement.scrollWidth, W, ueber: [...new Set(ueber)].slice(0, 6), engl: [...new Set(engl)].slice(0, 6), leer: txt.trim().length < 40, laenge: txt.length };
  }, { re: ENGLISCH.source }).then((x) => ({ wo, ...x })).catch((e) => ({ wo, fehler: String(e).slice(0, 120) }));
}

const ergebnis = [];
for (const drole of ROLLEN) for (const vp of VPS) {
  const konto = KONTEN.find((k) => k.drole === drole);
  const rest = new PgRest(db, nutzer);
  const ctx = await browser.newContext({ viewport: { width: vp, height: vp < 500 ? 844 : vp < 1000 ? 1180 : 900 }, serviceWorkers: "block" });
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const a = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") a({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) }); else a({}); }); });
  const fehlReq = []; const fremd = []; let aktion = "boot";
  await ctx.route("**/*", async (route) => {
    const r = route.request(); const url = r.url();
    if (url.startsWith(`http://bank.staging.localhost:${PORT}`)) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 80)); return route.abort(); }
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    if (a.status >= 400) fehlReq.push(`${aktion} ${a.status} ${r.method()} ${decodeURIComponent(new URL(url).pathname + new URL(url).search).slice(0, 110)} ${String(a.body).slice(0, 120)}`);
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
  });
  const page = await ctx.newPage();
  const konsole = [];
  page.on("console", (c) => { if (c.type() === "error" || c.type() === "warning") konsole.push(`${aktion} [${c.type()}] ${c.text().slice(0, 200)}`); });
  page.on("pageerror", (e) => konsole.push(`${aktion} [pageerror] ${String(e).slice(0, 200)}`));
  const t0 = Date.now();
  await page.goto(APP, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 60000 });
  if (drole !== "mitarbeiter") { await page.getByText("Disposition", { exact: true }).first().click().catch(() => {}); await page.waitForTimeout(300); }
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForFunction(() => !document.querySelector(".boot") && document.querySelector("nav"), null, { timeout: 90000 }).catch(() => {});
  await page.waitForTimeout(2500);
  const bootMs = Date.now() - t0;
  const tag = `${drole}-${vp}`;
  const ansichten = [];
  const NAV = "nav.side-nav button, nav.side-nav a, .ma-nav button, nav.tabbar button, nav button";
  // groupes repliés : ouvrir chaque en-tête « … n› »
  await page.evaluate((sel) => { for (const el of document.querySelectorAll(sel)) { const t = (el.innerText || "").trim(); if (/›$/.test(t) && !el.getAttribute("aria-expanded")?.startsWith("t")) el.click(); } }, NAV).catch(() => {});
  await page.waitForTimeout(600);
  const punkte = await page.evaluate((sel) => [...new Set([...document.querySelectorAll(sel)].map((el) => (el.innerText || el.getAttribute("aria-label") || "").trim().split("\n")[0]).filter(Boolean))], NAV).catch(() => []);
  const komm = punkte.filter((t) => KOMM.test(t));
  for (const t of komm) {
    aktion = "ansicht:" + t;
    const ts = Date.now();
    await page.evaluate(({ sel, t }) => { const el = [...document.querySelectorAll(sel)].find((x) => (x.innerText || x.getAttribute("aria-label") || "").trim().split("\n")[0] === t); if (el) el.click(); }, { sel: NAV, t }).catch(() => {});
    await page.waitForTimeout(1800);
    const p = await pruefe(page, t); p.ms = Date.now() - ts;
    await page.screenshot({ path: path.join(OUT, `${tag}-${t.replace(/[^\wäöüÄÖÜß-]+/g, "_")}.png`) }).catch(() => {});
    ansichten.push(p);
    // sous-onglets de la vue (segments)
    const segs = await page.evaluate(() => [...new Set([...document.querySelectorAll("main [role=tab], .seg button, .segment button, .ma-seg button, .tabs button, .pill-tabs button, [class*=seg] > button"), ...[...document.querySelectorAll("button")].filter((b) => { const r = b.getBoundingClientRect(); return !b.closest("nav.side-nav") && r.top > 50 && r.top < 160 && r.height < 50 && r.height > 15; })].map((b) => (b.innerText || "").trim().split("\n")[0]).filter((x) => x && x.length < 30))]).catch(() => []);
    for (const sg of segs.filter((x) => /Team|Nachricht|Erfassen|Bewertung|Posteingang|Brett|Aushang|Anschl|Chat|Mitteil|Archiv|Gruppe|Kanal|Disposition|Für dich|Gesendet|Schicht/i.test(x) && !/Suchen/.test(x)).slice(0, 12)) {
      aktion = "ansicht:" + t + "/" + sg;
      await page.evaluate((sg) => { const b = [...document.querySelectorAll("main [role=tab], .seg button, .segment button, .ma-seg button, .tabs button, .pill-tabs button, [class*=seg] > button"), ...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim().split("\n")[0] === sg); if (b) b.click(); }, sg).catch(() => {});
      await page.waitForTimeout(1200);
      const q = await pruefe(page, t + "/" + sg); ansichten.push(q);
      await page.screenshot({ path: path.join(OUT, `${tag}-${(t + "_" + sg).replace(/[^\wäöüÄÖÜß-]+/g, "_")}.png`) }).catch(() => {});
      await page.keyboard.press("Escape").catch(() => {}); await page.waitForTimeout(200);
    }
  }
  // la cloche
  aktion = "glocke";
  const glocke = await page.evaluate(() => { const b = document.querySelector("[aria-label*='Benachrichtig' i], .notif-bell, button.bell, [data-glocke]"); if (b) { b.click(); return b.getAttribute("aria-label") || b.className; } return null; }).catch(() => null);
  if (glocke) { await page.waitForTimeout(1500); const p = await pruefe(page, "Glocke"); ansichten.push(p); await page.screenshot({ path: path.join(OUT, `${tag}-Glocke.png`) }).catch(() => {}); }
  ergebnis.push({ tag, bootMs, punkte, menue: punkte.length, komm, glocke: !!glocke, ansichten, konsole: [...new Set(konsole)].slice(0, 25), fehlReq: [...new Set(fehlReq)].slice(0, 25), fremd: fremd.length });
  console.error(`${tag}: menü ${punkte.length}, komm [${komm.join(" | ")}], konsole ${konsole.length}, fehlReq ${fehlReq.length}`);
  await ctx.close();
}
fs.writeFileSync(path.join(OUT, "ergebnis.json"), JSON.stringify(ergebnis, null, 1));
await browser.close(); server.close(); await db.close?.();
process.exit(0);
