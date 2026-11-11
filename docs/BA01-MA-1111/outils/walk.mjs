// M1.ba-01 · parcours local de l'app Mitarbeiter : console, réseau, textes, temps. Local seulement (tout hors 127.0.0.1 abandonné).
import fs from "node:fs"; import http from "node:http"; import path from "node:path";
import { chromium } from "/home/user/josan-app/node_modules/playwright/index.mjs";
import { weltBauen, KONTEN, PASSWORT } from "/home/user/josan-app/scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "/home/user/josan-app/scripts/r33/boot-bank/pgrest.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const DIST = path.resolve(arg("dist")); const SORTIE = path.resolve(arg("sortie")); fs.mkdirSync(SORTIE, { recursive: true });
const FAKE = "https://bank.supabase.co";
const GROESSEN = String(arg("groessen", "390x844,820x1180,1440x900")).split(",").map((s) => s.split("x").map(Number));
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".pdf": "application/pdf", ".wasm": "application/wasm", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => { const p = decodeURIComponent(new URL(req.url, "http://x").pathname); let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res); });
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://bank.staging.localhost:${server.address().port}`;
const { db } = await weltBauen({ groessen: {}, log: () => {} });
const nutzer = new Map(KONTEN.map((k) => [k.email, k])); const konto = KONTEN.find((k) => k.drole === (arg("rolle", "mitarbeiter")));
const rest = new PgRest(db, nutzer); const fremd = new Set();
const browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
const ENGLISCH = /\b(Loading|Cancel|Save|Submit|Delete|Error|Failed|Close|Choose File|No file chosen|undefined|null|NaN|Invalid Date|\[object Object\]|Something went wrong|Unknown|Retry|Back|Next|Settings)\b/;
async function lauf([w, h]) {
  const mobil = w < 700;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, serviceWorkers: "block", hasTouch: mobil, isMobile: mobil, locale: "de-DE", timezoneId: "Europe/Berlin" });
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((x, i) => ({ ...x, id: i + 1 })) }); else antwort({}); }); });
  const netz = []; let ecran = "boot";
  await ctx.route("**/*", async (route) => { const r = route.request(); const url = r.url();
    if (url.startsWith(APP)) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.add(url.slice(0, 100)); return route.abort(); }
    const t0 = Date.now(); let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    netz.push({ ecran, m: r.method(), u: url.replace(FAKE, "").slice(0, 140), s: a.status, ms: Date.now() - t0, q: String(r.postData() || "").slice(0, 160), body: a.status >= 400 ? String(a.body).slice(0, 200) : undefined });
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }); });
  const page = await ctx.newPage(); const kons = [];
  page.on("console", (m) => { if (["error", "warning"].includes(m.type())) kons.push({ ecran, t: m.type(), x: m.text().slice(0, 300) }); });
  page.on("pageerror", (e) => kons.push({ ecran, t: "pageerror", x: String(e).slice(0, 300) }));
  const t0 = Date.now();
  await page.goto(APP + "/", { waitUntil: "domcontentloaded" }); await page.waitForSelector("input[type=email]", { timeout: 90000 });
  await page.click("[data-welt=mitarbeiter]").catch(() => {});
  await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT);
  const tLogin = Date.now(); await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForSelector(".maapp .macontent", { timeout: 120000 }); const msBisApp = Date.now() - tLogin; await page.waitForTimeout(2000);
  const res = { groesse: `${w}x${h}`, msBisApp, ecrans: {} };
  const tabs = await page.evaluate(() => [...document.querySelectorAll('[data-anker^="ma-tab-"]')].map((b) => b.getAttribute("data-anker").slice(7)));
  res.tabs = [...new Set(tabs)];
  for (const t of [...new Set(["heute", ...res.tabs])]) {
    ecran = t; const n0 = netz.length; const ta = Date.now();
    const ok = await page.evaluate((id) => { const b = document.querySelector(`[data-anker="ma-tab-${id}"]`); if (!b) return false; b.click(); return true; }, t);
    if (!ok) { res.ecrans[t] = { fehlt: true }; continue; }
    await page.waitForTimeout(2500);
    const lese = await page.evaluate((re) => { const rx = new RegExp(re); const se = document.scrollingElement;
      const c = document.querySelector(".macontent"); const txt = c ? c.innerText : "";
      const leer = !c || txt.trim().length < 30; const eng = [...new Set((txt.match(new RegExp(rx.source, "g")) || []))];
      const skel = document.querySelectorAll(".mx-skel, [aria-busy=true]").length;
      const fehlerTexte = [...new Set((txt.match(/[^\n]*(konnte nicht|nicht geladen|Fehler|fehlgeschlagen|nicht gespeichert)[^\n]*/gi) || []).map((s) => s.slice(0, 120)))];
      const iso = [...new Set((txt.match(/\b20\d\d-\d\d-\d\d\b/g) || []))];
      const tote = [...document.querySelectorAll(".macontent button")].filter((b) => b.getBoundingClientRect().width > 0 && !b.disabled && !b.onclick && !(b.__reactProps || null)).length;
      return { hscroll: se.scrollWidth > innerWidth + 1, scrollW: se.scrollWidth, leer, eng, skel, fehlerTexte, iso, h: se.scrollHeight, nKnoepfe: document.querySelectorAll(".macontent button").length }; }, ENGLISCH.source);
    res.ecrans[t] = { ...lese, ms: Date.now() - ta, req: netz.length - n0, req4xx: netz.slice(n0).filter((x) => x.s >= 400) };
    await page.screenshot({ path: path.join(SORTIE, `${t}-${w}.png`) });
  }
  res.netz = netz; res.kons = kons; res.netzFehler = netz.filter((x) => x.s >= 400); res.netzN = netz.length;
  res.langsam = netz.filter((x) => x.ms > 300).slice(0, 20);
  // doublons : même GET lancé plusieurs fois par écran
  const zaehl = {}; for (const x of netz) if (x.m === "GET" || /rpc/.test(x.u)) { const k = x.ecran + " " + x.m + " " + x.u.split("?")[0]; zaehl[k] = (zaehl[k] || 0) + 1; }
  res.doppelt = Object.entries(zaehl).filter(([, n]) => n >= 3).map(([k, n]) => `${n}× ${k}`);
  await ctx.close(); return res;
}
const out = []; for (const g of GROESSEN) { try { out.push(await lauf(g)); } catch (e) { out.push({ groesse: g.join("x"), fehler: String(e).slice(0, 300) }); } }
fs.writeFileSync(path.join(SORTIE, "walk.json"), JSON.stringify({ fremd: [...fremd], out }, null, 1));
console.log("fertig; fremd:", fremd.size); await browser.close(); server.close(); process.exit(0);
