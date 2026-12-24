// GELESEN-2 (24.12.2026) — « keine … », « 0 », « alles erledigt » vor einer echten Lesung, sur l'app montée.
// Monde INVENTÉ (scripts/r33/boot-bank/welt.mjs + c2-nicht-gelesen/weltKomplett.mjs), rien ne sort de 127.0.0.1, aucune écriture réelle.
// Chaque page s'ouvre par son adresse, dans un navigateur sans mémoire (la session seule) :
//   normal : tout répond ;  lent : chaque lecture attend --warten-ms ;  haengt : après l'ouverture plus aucune lecture ne répond ;
//   panne : chaque lecture de données rend 503 dès le départ ;  panne2 : seulement après l'ouverture (compte, droits et clés répondent toujours).
// Rend chaque phrase vide VISIBLE avant la fin des lectures (lent) ou pendant la panne, et dit si le serveur qui répond la montre aussi.
//   node scripts/gelesen-2-1224/bank.mjs --dist <dir> --cles <liste> [--rollen a,b] [--seiten a,b] [--modi normal,lent,panne] [--breite 1280] [--warten-ms 5000] [--json f] [--bilder dir]
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";
import { weltErgaenzen } from "../c2-nicht-gelesen/weltKomplett.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const liste = (n, d) => String(arg(n, d) || "").split(",").map((x) => x.trim()).filter(Boolean);
const FAKE = "https://bank.supabase.co", HOST = "bank.staging.localhost", DIST = path.resolve(arg("dist", "dist"));
const ROLLEN = liste("rollen", "chefin,einsatzleiter,verwaltung"), BREITE = Number(arg("breite", 1280)), WARTEN = Number(arg("warten-ms", 5000));
const SEITEN = liste("seiten", "abwesenheiten,urlaubverw,stamm,koord,todos,tagesbericht,tagesberichte_team,tagesbericht_stand,konto,medizinisch");
const MODI = liste("modi", "normal,haengt,panne,panne2"), BILDER = arg("bilder", null);
const warten = (ms) => new Promise((r) => setTimeout(r, ms)), log = (s) => console.error(s);
if (BILDER) fs.mkdirSync(BILDER, { recursive: true });
if (fs.readdirSync(path.join(DIST, "assets")).filter((f) => f.endsWith(".js")).some((f) => /https:\/\/(?!bank\.)[a-z0-9]+\.supabase\.co/.test(fs.readFileSync(path.join(DIST, "assets", f), "utf8")))) { log("hôte Supabase réel dans le build ; arrêt."); process.exit(2); }

const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm", ".mjs": "text/javascript", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => {
  let f = path.join(DIST, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://${HOST}:${server.address().port}`;
const { db } = await weltBauen({ log: (s) => log("[welt] " + s) });
await weltErgaenzen(db, { log: (s) => log("[welt+] " + s) });
const rf = ((await db.query("select value from public.app_config where key = 'read_from'")).rows[0] || {}).value || {};
const neu = { ...rf }; if (arg("cles")) for (const z of fs.readFileSync(arg("cles"), "utf8").split("\n").map((x) => x.trim())) if (z && !z.startsWith("#")) neu[z] = "an";
await db.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify(neu)]);
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const browser = await chromium.launch({ ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}), args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });

// ce qui répond toujours : la session, le profil, les clés et les droits (sans eux il n'y a pas de page à juger)
const GRUND = /\/auth\/v1\/|\/rest\/v1\/(profiles|app_config|role_permissions|rechte_katalog)\b|\/rpc\/[a-z_]*(rechte|profil|konto|anmeld|session)[a-z_]*/;
const SAMMELN = () => {
  const RX = /(^|[\s:·—✓(])(kein(e|en|er|em)?|nichts|niemand|alles (erledigt|gut|ruhig|klar|in Ordnung|gelesen)|alle (erledigt|bestätigt|da)|nicht mehr vorhanden|frei)(?=[\s.,·)]|$)|(^|[\s(·])0([.,]0+)?(?=$|[\s)·%€])/i;
  const sicht = (e) => { for (let x = e; x && x !== document.documentElement; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === "none" || s.visibility === "hidden" || s.opacity === "0") return false; } return e.getClientRects().length > 0; };
  const raus = new Map(), tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = tw.nextNode(); n; n = tw.nextNode()) {
    const roh = n.nodeValue.replace(/\s+/g, " ").trim(); if (!roh || !RX.test(roh)) continue;
    const e = n.parentElement; if (!e || e.closest("script,style,noscript,template,option,nav,[data-anker^=menue]") || (e.closest("header") && !e.closest("header").closest("main,section")) || !sicht(e)) continue;
    const b = e.closest("button,li,p,tr,label,h2,h3,h4") || e.parentElement || e, a = e.closest("[data-anker],[id]");
    const t = b.textContent.replace(/\s+/g, " ").trim().slice(0, 130);
    raus.set(roh.slice(0, 110) + " | " + t, { roh: roh.slice(0, 110), block: t, anker: a ? a.getAttribute("data-anker") || "#" + a.id : "", cls: String(e.className || "").slice(0, 40) });
  }
  return [...raus.values()];
};

async function anmelden(konto) {
  const ctx = await browser.newContext(); const page = await ctx.newPage(); await netz(ctx, { modus: "normal" });
  await page.goto(APP + "/", { waitUntil: "domcontentloaded" }); await page.waitForSelector("input[type=email]", { timeout: 120000 });
  await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForFunction(() => !document.querySelector("input[type=email]") && !document.querySelector(".boot"), null, { timeout: 120000 });
  const alles = await page.evaluate(() => Object.entries(localStorage)); await ctx.close();
  return alles.filter(([k]) => /auth|session|sb-/i.test(k));
}
async function netz(ctx, z) {
  const rest = new PgRest(db, nutzer); Object.assign(z, { imFlug: 0, letzte: performance.now(), rot: new Set(), haengend: new Set(), nach: false }); z.zu = new Promise((ok) => { z.loesen = ok; });
  await ctx.routeWebSocket(/.*/, (ws) => ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m), [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const r = event === "phx_join" ? { postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) } : {};
    ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: r }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: r } })); }));
  await ctx.route("**/*", async (route) => {
    const rq = route.request(), url = rq.url();
    if (url.startsWith(APP)) { z.letzte = performance.now(); return route.continue(); }
    if (!url.startsWith(FAKE)) return route.abort();
    const pf = new URL(url).pathname, grund = GRUND.test(pf) || rq.method() === "OPTIONS"; z.imFlug++; let a;
    if (!grund && (z.modus === "lent" || (z.modus === "haengt" && !z.nach))) await warten(z.modus === "lent" ? WARTEN : 1500);
    if (!grund && z.modus === "haengt" && z.nach) { z.haengend.add(pf); await z.zu; z.imFlug--; return route.abort().catch(() => {}); }
    if (!grund && (z.modus === "panne" || (z.modus === "panne2" && z.nach))) { a = { status: 503, body: JSON.stringify({ message: "panne de banc" }) }; z.rot.add(pf); }
    else try { a = await rest.behandeln({ method: rq.method(), url, headers: rq.headers(), body: rq.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e).slice(0, 200) }) }; }
    await route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }).catch(() => {});
    z.imFlug--; z.letzte = performance.now();
  });
}

async function seite(drole, sitzung, s, modus) {
  const z = { modus }, ctx = await browser.newContext({ viewport: { width: BREITE, height: 1000 }, serviceWorkers: "block", reducedMotion: "reduce", timezoneId: "Europe/Berlin", locale: "de-DE" });
  await ctx.addInitScript((l) => { try { for (const [k, v] of l) localStorage.setItem(k, v); } catch { /* */ } }, sitzung);
  await netz(ctx, z); const page = await ctx.newPage(); const fehler = []; page.on("pageerror", (e) => fehler.push(String(e.message).slice(0, 160)));
  const frueh = new Map(), t0 = performance.now(), sek = () => Math.round((performance.now() - t0) / 100) / 10;
  try {
    await page.goto(`${APP}/`, { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => !document.querySelector(".boot") && document.querySelector("[data-anker^=menue]"), null, { timeout: 90000 });
    z.nach = true;   // ab hier : « haengt » antwortet nicht mehr, « panne2 » fällt
    if (modus === "normal") { while (z.imFlug || performance.now() - z.letzte < 1500) await warten(100); }
    await page.evaluate((o) => { history.pushState({ josanOrt: o }, "", o); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: o } })); }, "/" + s); await warten(250);
    let wo = "";
    const beobachten = async (max) => { const ende = performance.now() + max; let ruhig = 0;
      while (performance.now() < ende) {
        for (const r of await page.evaluate(SAMMELN).catch(() => [])) { const k = wo + "|" + r.roh + "|" + r.block; if (!frueh.has(k)) frueh.set(k, { ...r, wo, ab: sek(), offen: z.imFlug }); }
        if (modus === "haengt" ? performance.now() - z.letzte > 1800 : !z.imFlug && performance.now() - z.letzte > (modus.startsWith("panne") ? 3500 : 1200)) { ruhig += 1; if (ruhig > 2) break; } else ruhig = 0;
        await warten(400);
      }
      for (const r of await page.evaluate(SAMMELN).catch(() => [])) amEnde.set(wo + "|" + r.roh + "|" + r.block, { ...r, wo }); };
    const amEnde = new Map(); await beobachten(modus === "normal" ? 25000 : 60000);
    if (BILDER) await page.screenshot({ path: path.join(BILDER, `${drole}-${s}-${modus}.png`), fullPage: false }).catch(() => {});
    // chaque onglet de la page, un seul niveau
    const REITER = () => [...document.querySelectorAll('[role=tab], .seg > button, .jt-segs button' + (location.pathname.startsWith("/tagesberichte_team") ? ', [data-anker^="zentrale."] button' : ""))].filter((e) => e.getClientRects().length && (e.closest("[data-anker^=zentrale]") || !e.closest("nav,header,[data-anker^=menue]")) && !e.disabled).map((e) => e.textContent.replace(/[\d\s]+/g, " ").trim()).filter(Boolean);
    const reiter = [...new Set(await page.evaluate(REITER).catch(() => []))].slice(0, 20);
    for (const r of reiter) { wo = r;
      const ok = await page.evaluate((w) => { const e = [...document.querySelectorAll('[role=tab], .seg > button, .jt-segs button' + (location.pathname.startsWith("/tagesberichte_team") ? ', [data-anker^="zentrale."] button' : ""))].find((x) => x.getClientRects().length && (x.closest("[data-anker^=zentrale]") || !x.closest("nav,header,[data-anker^=menue]")) && x.textContent.replace(/[\d\s]+/g, " ").trim() === w); if (e) e.click(); return !!e; }, r).catch(() => false);
      if (ok) { await warten(150); await beobachten(20000); if (BILDER) await page.screenshot({ path: path.join(BILDER, `${drole}-${s}-${modus}-${r.replace(/[^a-zA-ZäöüÄÖÜß]+/g, "-").slice(0, 24)}.png`), fullPage: false }).catch(() => {}); } }
    const schluss = [...amEnde.values()], text = await page.evaluate(() => document.body.innerText.slice(0, 6000)).catch(() => "");
    return { reiter, pfad: new URL(page.url()).pathname, sek: sek(), frueh: [...frueh.values()], schluss, text, fehler, rot: [...z.rot], haengend: [...z.haengend] };
  } finally { z.loesen(); await ctx.close(); }
}

const aus = {};
for (const drole of ROLLEN) {
  const sitzung = await anmelden(KONTEN.find((k) => k.drole === drole)); aus[drole] = {};
  log(`[${drole}] session : ${sitzung.map((x) => x[0]).join(", ")}`);
  for (const s of SEITEN) { aus[drole][s] = {};
    await Promise.all(MODI.map(async (m) => { try { aus[drole][s][m] = await seite(drole, sitzung, s, m); } catch (e) { aus[drole][s][m] = { fehler: [String(e).slice(0, 200)], frueh: [], schluss: [] }; } }));
    const n = aus[drole][s]; log(`[${drole} /${s}] ${MODI.map((m) => `${m} ${n[m].sek || "?"}s → ${n[m].pfad || n[m].fehler[0]} : ${m === "lent" ? n[m].frueh.filter((x) => x.offen).length : n[m].schluss.length}`).join(" ; ")}`);
    if (arg("json", null)) fs.writeFileSync(arg("json"), JSON.stringify(aus, null, 1)); }
}
await browser.close(); server.close(); process.exit(0);
