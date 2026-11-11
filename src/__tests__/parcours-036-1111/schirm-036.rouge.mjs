// ROUGE VOULU : trois fautes d'écran du parcours 036 (Disposition · Sperre au Wochenplan), jouées dans le vrai build — à verdir par les corrections dans src/styles.js (l.14327, l.14335), src/modules/einsatzsteuerung/namenKern.js (listenLage, l.575-581) + components/NamensWahl.jsx (l.224), src/modules/einsatzsteuerung/logic.js (l.894, l.1228) + src/legacy/App.jsx (l.10992)
//
//  Compte Disposition à double profil (Einsatzleitung + Teamleiter), profil
//  « Einsatzleitung », bureau 1366×768. Une personne du monde de banc porte un
//  Pflicht-Nachweis échu le 01.11.2026 (DONNÉES INVENTÉES).
//
//  ① Kasten › « gemeldet als » › frappe « Dor » : la liste de choix s'ouvre,
//     mais le NOM y a 0 px de large (`.nwahl-nam` flex 1 1 auto, min-width 0,
//     écrasé par « NOCH NICHT EINGEORDNET » et les puces Σ / ★, qui ne
//     rétrécissent pas) : la ligne fait 348 px dans 258 px, on choisit sans
//     lire le nom. Attendu : le nom lisible (largeur > 0, pas tronqué à rien).
//  ② Même geste avec le champ en bas de l'écran : la liste bascule vers le
//     haut (`listenLage`, richtung « oben ») et se pose à `oben − maxHoehe`
//     (280 px réservés) quelle que soit sa vraie hauteur : une liste d'UNE
//     ligne flotte à ~220 px au-dessus du champ, sur les boutons du Kasten.
//     Attendu : le bas de la liste touche le haut du champ (écart ≤ 12 px).
//  ③ Le panneau « ⛔ Nicht möglich » du Kasten où la personne bloquée est
//     planifiée dit « Testschein Pflicht » seul ; le refus sous le champ dit
//     « Testschein Pflicht (abgelaufen · 01.11.26) ». Attendu : le panneau
//     dit « abgelaufen » (S35 : le type ET depuis quand).
//
//  Local seulement : build de prod servi sur 127.0.0.1, monde de banc PGlite
//  (scripts/r33/boot-bank), Supabase doublé (PgRest), tout autre hôte coupé.
//  Usage : TZ=UTC node src/__tests__/parcours-036-1111/schirm-036.rouge.mjs --dist <dossier du build>
//  (build : VITE_SUPABASE_URL_STAGING=https://bank.supabase.co VITE_SUPABASE_KEY_STAGING=sb_publishable_bank
//   VITE_MA_SCHLANK=aus, vite build --outDir <dossier>, puis `__BUILD__` remplacé dans sw.js).
//  TZ=UTC : le monde de banc compte les lundis en millisecondes (welt.mjs:103, voir parcours 031 F7).
//  Code : 0 vert ; 1 rouge ; 2 banc cassé.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, PASSWORT, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../scripts/r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const DIST = path.resolve(arg("dist", ""));
const kaputt = (w, e) => { console.error(`BANC CASSÉ (${w}): ${e && e.message ? e.message : e}`); process.exit(2); };
if (!fs.existsSync(path.join(DIST, "index.html"))) kaputt("dist", "index.html introuvable — --dist <build>");
if (process.env.TZ !== "UTC") kaputt("tz", "lancer avec TZ=UTC");
const FAKE = "https://bank.supabase.co"; const HOST = "bank.staging.localhost";
const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };
const server = http.createServer((req, res) => {
  let f = path.join(DIST, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
  res.end(fs.readFileSync(f));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://${HOST}:${server.address().port}/`;

let db; try { ({ db } = await weltBauen({})); } catch (e) { kaputt("welt", e); }
const sd = JSON.parse((await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0].value);
const MA0 = sd.mitarbeiter[0];
const KONTO = { id: "00000000-0000-4000-8000-00000000d362", email: "p036-dispo-doppel@bank.test", drole: "einsatzleiter", droles: ["einsatzleiter", "teamleiter"] };
await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [KONTO.id, KONTO.email]);
await db.query("insert into public.profiles (id, email, role, drole, droles, aktiv) values ($1,$2,'disposition',$3,$4,true) on conflict (id) do nothing", [KONTO.id, KONTO.email, KONTO.drole, KONTO.droles]);
await db.query("insert into public.app_state (key, value, version) values ('state:verwaltung', $1, 1) on conflict (key) do update set value = excluded.value",
  [JSON.stringify({ dokumentTypen: [{ id: "t-p036", name: "Testschein Pflicht", kategorie: "schein", pflicht: true, warnungTage: [30, 7], voraussetzungFuerFunktionen: [] }],
    maDokumente: [{ id: "d-p036", mitarbeiterId: String(MA0.id), typId: "t-p036", ausgestelltAm: "2024-01-01", ablaufAm: "2026-11-01",
      pruefung: { status: "geprueft", wer: "Kurt Kontrolle", am: "2026-01-02T08:00:00.000Z" }, deletedAt: null, createdAt: "2024-01-02T08:00:00.000Z" }],
    schulungen: [], kostenPositionen: [], urlaubKonto: {}, maFunktionen: {}, psaArtikel: [], psaBestellungen: [] })]);
const rest = new PgRest(db, new Map([...KONTEN, KONTO].map((k) => [k.email, k])));
let browser; try { browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] }); } catch (e) { kaputt("chromium", e); }
const fremd = [];
const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
await ctx.routeWebSocket(/.*/, (ws) => ws.onMessage((roh) => {
  let m; try { m = JSON.parse(String(roh)); } catch { return; }
  const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
  const resp = event === "phx_join" ? { postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) } : {};
  ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
}));
await ctx.route("**/*", async (route) => {
  const r = route.request(); const url = r.url();
  if (url.startsWith(APP.slice(0, -1))) return route.continue();
  if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 100)); return route.abort(); }
  let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
  catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
  return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
});

// Le champ en haut / au milieu / en bas de la fenêtre, puis « Dor » : la mesure de la liste ouverte.
async function listeMessen(page, feld, wo) {
  await feld.evaluate((el, wo) => {
    const ziel = wo === "unten" ? window.innerHeight - el.getBoundingClientRect().height - 30 : wo === "mitte" ? window.innerHeight / 2 : 120;
    for (let s = el.parentElement; s; s = s.parentElement) {
      if (s.scrollHeight > s.clientHeight + 5 && getComputedStyle(s).overflowY !== "visible") s.scrollTop += el.getBoundingClientRect().top - ziel;
    }
    window.scrollBy(0, el.getBoundingClientRect().top - ziel);
  }, wo);
  await page.waitForTimeout(400);
  await feld.click(); await feld.fill(""); await feld.type("Dor", { delay: 30 }); await page.waitForTimeout(800);
  const m = await page.evaluate(() => {
    const ul = document.querySelector(".nwahl.offen .nwahl-liste"); const inp = document.activeElement;
    if (!ul || !inp) return null;
    const a = ul.getBoundingClientRect(), b = inp.getBoundingClientRect();
    const nam = ul.querySelector(".nwahl-zeile .nwahl-nam");
    return { oben: ul.classList.contains("nach-oben"), luecke: Math.round(b.top - a.bottom), unterLuecke: Math.round(a.top - b.bottom),
      namBreite: nam ? Math.round(nam.getBoundingClientRect().width) : -1, namText: nam ? nam.textContent : "" };
  });
  await feld.press("Escape"); await page.waitForTimeout(300);
  return m;
}

let rot = 0;
try {
  const page = await ctx.newPage();
  await page.goto(APP); await page.waitForSelector("input[type=email]", { timeout: 120000 });
  const tab = page.getByRole("button", { name: "Disposition", exact: true }); if (await tab.count()) await tab.first().click();
  await page.fill("input[type=email]", KONTO.email); await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.getByText("Einsatzleitung", { exact: true }).first().click({ timeout: 60000 }); await page.waitForTimeout(5000);
  await page.evaluate(() => [...document.querySelectorAll(".side button")].find((x) => x.innerText.trim().split("\n")[0] === "Disposition").click());
  await page.waitForTimeout(2000); await page.getByText("Die Woche planen").first().click(); await page.waitForTimeout(6000);

  // ③ le Kasten où la personne bloquée est planifiée
  await page.locator("[data-anker=\"wochenplan.besetzung\"]", { hasText: MA0.name }).first().click(); await page.waitForTimeout(2500);
  const befund = await page.evaluate(() => [...document.querySelectorAll(".befund-sek.verboten .befund-zeile")].map((z) => z.innerText.replace(/\s+/g, " ")).join(" | "));
  if (!befund) kaputt("ecran", "panneau « Nicht möglich » absent");
  const ok3 = /abgelaufen/.test(befund);
  console.log(`③ panneau « Nicht möglich » : « ${befund} » → ${ok3 ? "VERT" : "ROUGE (attendu : l'état « abgelaufen » et la date)"}`);
  if (!ok3) rot++;

  // ① et ② la liste de choix d'un nom
  const feld = page.locator("input[data-anker=k2-gemeldet-feld]").first();
  const mitte = await listeMessen(page, feld, "mitte");
  const unten = await listeMessen(page, feld, "unten");
  if (!mitte || !unten) kaputt("ecran", "liste de choix non ouverte");
  const ok1 = mitte.namBreite > 40 && unten.namBreite > 40;
  console.log(`① liste de choix, largeur du nom « ${mitte.namText} » : ${mitte.namBreite} px (milieu), ${unten.namBreite} px (bas) → ${ok1 ? "VERT" : "ROUGE (le nom est invisible)"}`);
  if (!ok1) rot++;
  const ok2 = unten.oben && unten.luecke >= 0 && unten.luecke <= 12;
  console.log(`② champ en bas d'écran, liste vers le haut : écart liste ↔ champ ${unten.luecke} px → ${ok2 ? "VERT" : "ROUGE (la liste flotte loin du champ)"}`);
  if (!unten.oben) kaputt("ecran", "la liste ne s'est pas ouverte vers le haut");
  if (!ok2) rot++;
} catch (e) { kaputt("geste", e); }
await browser.close(); server.close(); await db.close();
if (fremd.length) kaputt("réseau", "requêtes vers l'extérieur : " + fremd.slice(0, 3).join(" "));
process.exit(rot ? 1 : 0);
