// ============================================================
//  HOTFIX-NAV (11.11.2026) · l'INSTRUMENT DE LA BARRE LATÉRALE DU BUREAU.
//  App bâtie localement (vite build, Supabase factice bank.supabase.co), double pgrest sur PGlite
//  (scripts/r33/boot-bank), comptes p-rolle-<drole>@bank.test ; tout appel hors 127.0.0.1 abandonné.
//  Par rôle et par taille : entrées de la liste (nombre, hauteur, police), vide entre la dernière
//  entrée et le pied, défilement de la liste, cibles < 44 px au doigt, + capture PNG de la barre
//  (comparée au pixel entre deux builds par HOTFIX-NAV/outils/vergleich.mjs).
//    node HOTFIX-NAV/outils/nav.mjs --dist <dir> --sortie <dir> [--marque avant|apres] [--rollen …] [--tailles …]
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../scripts/r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const DIST = path.resolve(arg("dist", "/tmp/josan-bank-dist"));
const SORTIE = path.resolve(arg("sortie", "/tmp/hotfix-nav"));
const MARQUE = arg("marque", "");
const FAKE = "https://bank.supabase.co";
const ROLLEN = String(arg("rollen", "master,chefin,einsatzleiter,teamleiter,verwaltung,kraftstoff,material,lohn,unterkunft")).split(",");
const TAILLES = String(arg("tailles", "1366x768,1440x900,1920x1080,1024x768t,1180x820t")).split(",").map((s) => { const t = s.endsWith("t"); const [w, h] = s.replace(/t$/, "").split("x").map(Number); return { w, h, t, n: s }; });
fs.mkdirSync(SORTIE, { recursive: true });

const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };
const server = http.createServer((req, res) => { const p = decodeURIComponent(new URL(req.url, "http://x").pathname); let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res); });
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const PORT = server.address().port; const APP = `http://bank.staging.localhost:${PORT}/`;
const { db } = await weltBauen({ groessen: {}, log: () => {} });
const nutzer = new Map(KONTEN.map((k) => [k.email, k])); const fremd = [];

const MESSEN = String.raw`(() => {
  const side = document.querySelector("aside.side"); const nav = side.querySelector(".side-nav"); const foot = side.querySelector(".side-foot");
  const r = (e) => { const b = e.getBoundingClientRect(); return { y: Math.round(b.top), u: Math.round(b.bottom), h: Math.round(b.height), w: Math.round(b.width) }; };
  const sicht = (e) => { const c = getComputedStyle(e); const b = e.getBoundingClientRect(); return c.display !== "none" && c.visibility !== "hidden" && b.height > 0; };
  const eintraege = [...nav.querySelectorAll(".side-grp-items>button, .nav-fav-zeile>button:first-child, :scope>.tut-tor")].filter(sicht).filter((e) => !e.closest(".mvs-grp"));
  const alle = [...nav.querySelectorAll("button")].filter(sicht);
  const letzte = [...nav.children].filter(sicht).map((e) => e.getBoundingClientRect().bottom).reduce((a, b) => Math.max(a, b), 0);
  const fb = foot ? foot.getBoundingClientRect() : null;
  const hs = eintraege.map((e) => e.getBoundingClientRect().height);
  const fs = eintraege.length ? parseFloat(getComputedStyle(eintraege[0]).fontSize) : 0;
  const coarse = matchMedia("(pointer:coarse)").matches;
  const klein = coarse ? [...side.querySelectorAll("button, select, input, a[href]")].filter(sicht).filter((e) => { const b = e.getBoundingClientRect(); return Math.min(b.width, b.height) < 43.5; }).map((e) => (e.className || e.tagName) + " " + Math.round(e.getBoundingClientRect().width) + "x" + Math.round(e.getBoundingClientRect().height)) : [];
  const navScroll = nav.scrollHeight - nav.clientHeight; const sideScroll = side.scrollHeight - side.clientHeight;
  return { W: innerWidth, H: innerHeight, coarse, mvs: !!side.querySelector(".mvs-grp"), side: r(side), nav: r(nav), foot: fb && { y: Math.round(fb.top), h: Math.round(fb.height) },
    eintraege: eintraege.length, knoepfe: alle.length, zeileMin: Math.round(Math.min(...hs)), zeileMax: Math.round(Math.max(...hs)), schrift: fs,
    vide: fb ? Math.round(fb.top - letzte) : null,
    ...(() => { const gr = eintraege.filter((e) => !e.classList.contains("tut-tor")).map((e) => e.getBoundingClientRect()).sort((a, b) => a.top - b.top);
      const ab = gr.slice(1).map((b, i) => b.top - gr[i].bottom), pa = gr.slice(1).map((b, i) => b.top - gr[i].top);
      return { ecartMin: ab.length ? Math.round(Math.min(...ab)) : null, ecartMax: ab.length ? Math.round(Math.max(...ab)) : null, pasMax: pa.length ? Math.round(Math.max(...pa)) : null }; })(),
    navScroll, sideScroll, klein: klein.slice(0, 8), kleinN: klein.length };
})()`;

const aus = { meta: { marque: MARQUE, le: new Date().toISOString() }, mesures: {} };
const browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
for (const t of TAILLES) for (const drole of ROLLEN) {
  const konto = KONTEN.find((k) => k.drole === drole); if (!konto) continue;
  const rest = new PgRest(db, nutzer);
  const ctx = await browser.newContext({ viewport: { width: t.w, height: t.h }, deviceScaleFactor: 1, serviceWorkers: "block", hasTouch: t.t, isMobile: false,
    ...(t.t ? { userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15" } : {}) });
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
    else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({}); }); });
  await ctx.route("**/*", async (route) => { const r = route.request(); const url = r.url();
    if (url.startsWith(`http://bank.staging.localhost:${PORT}`)) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 100)); return route.abort(); }
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }); });
  const page = await ctx.newPage();
  try {
    await page.goto(APP, { waitUntil: "domcontentloaded" }); await page.waitForSelector("input[type=email]", { timeout: 90000 });
    await page.getByText("Disposition", { exact: true }).first().click().catch(() => {}); await page.waitForTimeout(300);
    await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT);
    await page.evaluate(() => document.querySelector("form button[type=submit]").click());
    await page.waitForSelector("aside.side .side-nav", { timeout: 120000 }); await page.waitForTimeout(3500);
    await page.mouse.move(t.w - 5, t.h - 5);
    const m = await page.evaluate(MESSEN); if (process.env.SONDE) m.sonde = await page.evaluate(process.env.SONDE);
    const bild = `nav-${drole}-${t.n}${MARQUE ? "-" + MARQUE : ""}.png`;
    await page.locator("aside.side").screenshot({ path: path.join(SORTIE, bild) }); m.bild = bild;
    aus.mesures[`${t.n}:${drole}`] = m;
    console.error(`[${t.n}] ${drole} : ${m.eintraege} entrées, ligne ${m.zeileMin}-${m.zeileMax} px, police ${m.schrift} px, vide ${m.vide} px, écart ${m.ecartMin}-${m.ecartMax} px, pas ${m.pasMax} px, défile nav ${m.navScroll} / barre ${m.sideScroll}${m.coarse ? ", < 44 : " + m.kleinN : ""}${m.mvs ? " (Mitarbeiter-Ansicht)" : ""}`);
  } catch (e) { aus.mesures[`${t.n}:${drole}`] = { abbruch: String(e).slice(0, 200) }; console.error(`[${t.n}] ${drole} ABBRUCH ${String(e).slice(0, 150)}`); }
  await ctx.close();
}
await browser.close(); aus.fremd = [...new Set(fremd)];
fs.writeFileSync(path.join(SORTIE, "mesures" + (MARQUE ? "-" + MARQUE : "") + ".json"), JSON.stringify(aus, null, 1));
console.error("hors 127.0.0.1 abandonnés : " + aus.fremd.length); server.close(); process.exit(0);
