// ROUGE VOULU : trois fautes d'écran du parcours 032 (Disposition · LN-Management, téléphone 390×844), jouées dans le vrai build — à verdir par les corrections dans src/modules/ln/components/LnManagementView.jsx (l.164, 488, 497, 505, 947, 970, 1000, 1032, 1064) et le chemin « Erledigen » (src/legacy/App.jsx:5726/6140 + LnManagementView.jsx:310)
//
//  ① P032-1 — Zuordnung › box (LN déposé) › « 🗓 Manuell zuordnen » : le panneau
//     « Leistungszeitraum anpassen » s'ouvre SOUS les sept boutons, hors de la
//     zone défilante de la carte (.sec-b, 506 px) et hors de l'écran : le tap
//     semble sans effet. Attendu : le panneau est à l'écran après le tap.
//  ② P032-3 — bande « Josan denkt mit » sur l'écran LN : « Erledigen » de
//     « Rücklauf liegt vor — Prüfung durch den Manager steht aus » (et des
//     autres phrases LN) ne change rien : ni onglet, ni défilement.
//     Attendu : l'onglet qui porte la tâche s'ouvre (Postfach).
//  ③ P032-5 — double tap sur « 📨 LN anfordern » : la demande est créée PUIS
//     relancée 40 ms plus tard — `mahnungen: 1`, la cloche du Sakra dit
//     « Leistungsnachweis — Erinnerung » (kritisch) au lieu de la demande.
//     Attendu : une demande, `mahnungen: 0`.
//
//  Local seulement : build de prod servi sur 127.0.0.1, monde de banc PGlite
//  (scripts/r33/boot-bank), Supabase doublé (PgRest), tout autre hôte coupé.
//  Usage : TZ=UTC node src/__tests__/parcours-032-1111/schirm-032.rouge.mjs --dist <dossier du build> --pdf <un PDF>
//  (build : VITE_SUPABASE_URL_STAGING=https://bank.supabase.co VITE_SUPABASE_KEY_STAGING=sb_publishable_bank
//   VITE_MA_SCHLANK=aus npx vite build --outDir <dossier>, puis `__BUILD__` remplacé dans sw.js ; PDF : dist/assets/lnw-fwd-*.pdf).
//  TZ=UTC : le monde de banc compte les lundis en millisecondes (welt.mjs:103, P031 F7).
//  Code : 0 vert ; 1 rouge ; 2 banc cassé.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, PASSWORT, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../scripts/r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const DIST = path.resolve(arg("dist", ""));
const PDF = path.resolve(arg("pdf", ""));
const kaputt = (w, e) => { console.error(`BANC CASSÉ (${w}): ${e && e.message ? e.message : e}`); process.exit(2); };
if (!fs.existsSync(path.join(DIST, "index.html"))) kaputt("dist", "index.html introuvable — --dist <build>");
if (!fs.existsSync(PDF)) kaputt("pdf", "--pdf <fichier>");
if (process.env.TZ !== "UTC") kaputt("tz", "lancer avec TZ=UTC");
const FAKE = "https://bank.supabase.co"; const HOST = "bank.staging.localhost";
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm", ".pdf": "application/pdf" };
const server = http.createServer((req, res) => {
  let f = path.join(DIST, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
  res.end(fs.readFileSync(f));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://${HOST}:${server.address().port}/`;

let db; try { ({ db } = await weltBauen({})); } catch (e) { kaputt("welt", e); }
const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
let browser; try { browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] }); } catch (e) { kaputt("chromium", e); }
const fremd = [];
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
await ctx.routeWebSocket(/.*/, (ws) => ws.onMessage((roh) => {
  let m; try { m = JSON.parse(String(roh)); } catch { return; }
  const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
  const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
  if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
  else antwort({});
}));
await ctx.route("**/*", async (route) => {
  const r = route.request(); const url = r.url();
  if (url.startsWith(APP.slice(0, -1))) return route.continue();
  if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 80)); return route.abort(); }
  let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
  catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
  return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
});
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const kv = async (k) => { const r = await db.query("select value from public.app_state where key = $1", [k]); return r.rows[0] ? JSON.parse(r.rows[0].value) : null; };

let rot = 0;
try {
  const page = await ctx.newPage();
  await page.goto(APP); await page.waitForSelector("input[type=email]", { timeout: 120000 });
  const tab = page.getByRole("button", { name: "Disposition", exact: true }); if (await tab.count()) await tab.first().click();
  await page.fill("input[type=email]", "p-rolle-lnb@bank.test"); await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForSelector(".side button", { state: "attached", timeout: 120000 }); await warten(4000);
  await page.evaluate(() => { const b = [...document.querySelectorAll(".side button")].find((x) => x.innerText.trim().split("\n")[0].trim() === "Leistungsnachweise"); if (!b) throw new Error("menu LN"); b.click(); });
  await warten(4000);
  const reiter = async (n) => { await page.evaluate((n) => { const b = [...document.querySelectorAll(".ln-reiter button")].find((x) => x.innerText.trim().startsWith(n)); if (!b) throw new Error("reiter " + n); b.click(); }, n); await warten(1500); };
  await reiter("Ohne LN (Zeitraum)");

  // ③ double tap « LN anfordern » (box BÜ Wiesloch, sans LN)
  const anf = page.locator('[data-anker="lnb-ln-anfordern"]').last();
  const boxKey = await anf.getAttribute("data-id");
  await anf.dblclick(); await warten(3000);
  const a = ((await kv("state:lnanfragen")) || []).find((x) => x.key === boxKey);
  const glocke = ((await kv("state:notifv2")) || []).filter((n) => a && String(n.id).startsWith("ln-anfrage:" + a.id));
  const ok3 = !!a && (a.mahnungen || 0) === 0 && !glocke.some((n) => /Erinnerung/.test(n.titel || ""));
  console.log(`③ double tap « LN anfordern » : mahnungen ${a ? a.mahnungen : "?"} ; cloche « ${glocke.map((n) => n.titel).join(" | ")} » → ${ok3 ? "VERT" : "ROUGE (attendu : une demande, mahnungen 0)"}`);
  if (!ok3) rot++;

  // ① « Manuell zuordnen » : le panneau à l'écran
  const box1 = page.locator('[data-anker="lnb-ln-hochladen"]').first();
  const [fc] = await Promise.all([page.waitForEvent("filechooser", { timeout: 15000 }), box1.click()]);
  await fc.setFiles(PDF); await warten(4000);
  // le geste réel : on fait défiler la carte jusqu'au bouton, qui arrive au BAS de la zone visible, puis on le tape
  const manuell = page.locator('[data-anker="lnb-box-manuell"]').first();
  await manuell.evaluate((b) => b.scrollIntoView({ block: "end" })); await warten(500);
  await manuell.tap(); await warten(1500);
  const lage = await page.evaluate(() => {
    const t = [...document.querySelectorAll(".ln-panel-t")].find((x) => /Leistungszeitraum anpassen/.test(x.innerText));
    if (!t) return null;
    const r = t.getBoundingClientRect(); const sec = t.closest(".sec-b"); const s = sec ? sec.getBoundingClientRect() : { top: 0, bottom: innerHeight };
    return { top: Math.round(r.top), bottom: Math.round(r.bottom), secBottom: Math.round(s.bottom), vh: innerHeight };
  });
  if (!lage) kaputt("geste", "le panneau « Leistungszeitraum anpassen » ne s'est pas ouvert du tout");
  const ok1 = lage.top >= 0 && lage.bottom <= Math.min(lage.secBottom, lage.vh);
  console.log(`① « Manuell zuordnen » : panneau à y=${lage.top}–${lage.bottom}, zone visible jusqu'à ${Math.min(lage.secBottom, lage.vh)} → ${ok1 ? "VERT" : "ROUGE (le panneau s'ouvre hors de l'écran)"}`);
  if (!ok1) rot++;

  // ② « Erledigen » de la bande sur l'écran LN
  const zustand = () => page.evaluate(() => ({ seg: ((document.querySelector(".ln-reiter button.on") || {}).innerText || "").split("\n")[0].trim(), y: Math.round(scrollY),
    sc: [...document.querySelectorAll(".sec-b")].map((s) => s.scrollTop).join(",") }));
  const erl = page.getByRole("button", { name: "Erledigen" });
  for (let i = 0; i < 20 && !(await erl.count()); i++) {   // la bande est repliée au téléphone : on l'ouvre comme l'utilisateur
    const kopf = page.locator('[data-anker="josan-band-ende"] button, [data-anker="josan-band-ende"] [role=button]').first();
    if (await kopf.count()) await kopf.click().catch(() => {});
    await warten(1500);
  }
  const n = await erl.count();
  if (!n) kaputt("geste", "aucune phrase « Erledigen » dans la bande de l'écran LN");
  const tot = [];
  for (let i = 0; i < n; i++) {
    const b = erl.nth(i); await b.scrollIntoViewIfNeeded();
    const satz = await b.evaluate((x) => { const li = x.closest("li.jd-satz"); return li ? `${li.getAttribute("data-regel")} (« ${(li.querySelector(".jd-text") || {}).innerText} »)` : "?"; });
    const vor = await zustand(); await b.click(); await warten(1500); const nach = await zustand();
    if (JSON.stringify(vor) === JSON.stringify(nach)) tot.push(satz);
    await reiter("Ohne LN (Zeitraum)");
  }
  console.log(`② « Erledigen » sur l'écran LN : ${tot.length}/${n} sans aucun effet${tot.length ? " — " + tot.join(" ‖ ") : ""} → ${tot.length ? "ROUGE" : "VERT"}`);
  if (tot.length) rot++;
} catch (e) { await browser.close(); server.close(); kaputt("geste", e); }
await browser.close(); server.close(); await db.close();
if (fremd.length) kaputt("réseau", "requêtes vers l'extérieur : " + fremd.slice(0, 3).join(" "));
process.exit(rot ? 1 : 0);
