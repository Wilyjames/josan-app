// ============================================================
//  PARCOURS 094 (11.11.2026) — LE HARNAIS DU NAVIGATEUR (repris du 084 et du 004).
//  Administrator (drole « master ») · Material et Mietmaterial : le VRAI build (vite build, adresse Supabase
//  factice https://bank.supabase.co), le monde de banc PGlite de la boot-bank
//  (scripts/r33/boot-bank/welt.mjs : toutes les migrations, RLS par compte),
//  Chromium. Tout appel hors 127.0.0.1 est coupé et compté. Le compte est
//  `p-rolle-master@bank.test` (administrateur de banc). Le magasin
//  `state:material` est semé ici (articles, sorties chez un MA inventé,
//  Rückgaben en Prüfung, locations Mietmaterial).
//  Sans Chromium dans le conteneur, `starten()` rend null et les bancs se taisent.
// ============================================================
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { execSync } from "node:child_process";
import { envOhneSupa, envTot, kopflosDa, markeDa, markeSetzen, paketPruefen, startOptionen } from "../_garde-aide-navigateur.mjs";

const ROOT = process.cwd();
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
// Un dossier de build par lancement : deux fichiers de banc lancés en parallèle ne se marchent pas dessus.
const DIST = path.join(os.tmpdir(), process.env.PARCOURS_094_DIST_BEHALTEN ? "josan-parcours-094-dist" : `josan-parcours-094-dist-${process.pid}-${Math.random().toString(36).slice(2, 8)}`);
const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };
// 12.11.2026 (M1.ba-14, garde des aides) : plus de Chrome complet — `CHROME` dit si le headless-shell de Playwright est là (même sens pour `skipIf`).
export const CHROME = kopflosDa() ? "headless-shell" : null;
export const MA = "Dorian Hellmann";
export const MA_ID = "dorian-hellmann";
export const warten = (ms) => new Promise((r) => { setTimeout(r, ms); });
export const PNG = path.join(os.tmpdir(), "josan-parcours-094-foto.png");

const TAG = 86400000;
const iso = (t) => new Date(t).toISOString();
/** Le monde Material du MA (inventé). `extra` s'ajoute aux mouvements. */
export function materialWelt({ extra = [], rueckgaben = [], miete = [] } = {}) {
  const jetzt = Date.now();
  const art = (id, name, kategorie, bestand) => ({ id, name, kategorie, einheit: "Stk", bestand, mindest: 1, preis: 10, standort: "Regal", createdAt: iso(jetzt - 90 * TAG) });
  const aus = (id, artikelId, name, menge, baustelle, vorTagen, mehr = {}) => ({ id, typ: "ausgabe", artikelId, name, menge, einheit: "Stk", baustelle,
    empfaenger: MA, empfaengerId: MA_ID, wer: "Lager", ts: iso(jetzt - vorTagen * TAG), ...mehr });
  return {
    inventar: [art("art-lampe", "Handlampe LED", "signalmittel", 20), art("art-horn", "Signalhorn", "signalmittel", 10),
      art("art-gitter", "Absperrgitter", "absperrung", 50), art("art-funk", "Funkgerät", "werkzeug", 8)],
    bewegungen: [
      aus("bw-1", "art-lampe", "Handlampe LED", 2, "Baustelle Nord", 3),
      aus("bw-2", "art-gitter", "Absperrgitter", 6, "Baustelle Nord", 2),
      aus("bw-3", "art-horn", "Signalhorn", 1, "Baustelle Süd", 40),
      aus("bw-4", "art-funk", "Funkgerät", 2, "Baustelle Nord", 1, { uebergabeArt: "depot", depotOrt: "Container 3", notiz: "Liegt im Container links", zustand: "einsatzbereit" }),
      ...extra.map((e) => aus(e.id, e.artikelId, e.name, e.menge, e.baustelle, e.vorTagen ?? 0.05, e.mehr || {})),
    ],
    rueckgaben, verbrauch: [], audit: [], miete,
  };
}

function bauen() {
  if (fs.existsSync(path.join(DIST, "index.html")) && process.env.PARCOURS_094_DIST_BEHALTEN && markeDa(DIST)) return;   // un dist sans la marque (bâti avec l'env du conteneur) est rebâti
  execSync(`npx vite build --outDir ${JSON.stringify(DIST)} --emptyOutDir`, { cwd: ROOT, stdio: ["ignore", "ignore", "inherit"],
    env: { ...envOhneSupa(), ...envTot(),   // aucune VITE_SUPABASE_* du conteneur : la prod morte, la staging au faux hôte
      NODE_ENV: "production", VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" } });
  paketPruefen(DIST); markeSetzen(DIST);
}
function png() {
  // 1 × 1 PNG (une « photo » de retour)
  if (!fs.existsSync(PNG)) fs.writeFileSync(PNG, Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64"));
}

/** Démarre build + serveur + monde + navigateur. Rend null sans Chromium. */
export async function starten({ viewport = { width: 1366, height: 768 }, mobil = false, drole = "master" } = {}) {
  if (!CHROME) return null;
  bauen(); png();
  const { chromium } = await import("playwright");
  const { weltBauen, KONTEN, PASSWORT } = await import(path.join(ROOT, "scripts/r33/boot-bank/welt.mjs"));
  const { PgRest } = await import(path.join(ROOT, "scripts/r33/boot-bank/pgrest.mjs"));
  const server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname); let f = path.join(DIST, p);
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" }); res.end(fs.readFileSync(f));
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const APP = `http://${HOST}:${server.address().port}/`;
  const { db } = await weltBauen({});
  const konto = KONTEN.find((k) => k.drole === drole);
  const browser = await chromium.launch(startOptionen([`--host-resolver-rules=MAP ${HOST} 127.0.0.1`]));
  const ctx = await browser.newContext({ viewport, isMobile: mobil, hasTouch: mobil, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
  const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
  const fremd = []; const antworten = [];
  await ctx.routeWebSocket(/.*/, (ws) => {
    ws.onMessage((roh) => {
      let m; try { m = JSON.parse(String(roh)); } catch { return; }
      const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
      const resp = event === "phx_join" ? { postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) } : {};
      ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    });
  });
  await ctx.route("**/*", async (route) => {
    const r = route.request(); const url = r.url();
    if (url.startsWith(APP)) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 100)); return route.abort(); }
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    antworten.push({ url: url.replace(FAKE, ""), status: a.status });
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
  });
  let n = 9000;
  const saeen = async (welt) => db.query(`insert into public.app_state (key, value, version) values ('state:material', $1, $2)
    on conflict (key) do update set value = excluded.value, version = excluded.version`, [JSON.stringify(welt), n++]);
  const magazin = async () => JSON.parse((await db.query("select value from public.app_state where key = 'state:material'")).rows[0].value);
  /** Une page (un onglet) connectée dans le profil, sur la vue Material. Le monde est semé AVANT.
   *  Le premier onglet se connecte ; les suivants partagent la session (deuxième onglet). */
  const seite = async () => {
    const page = await ctx.newPage();
    await page.goto(APP, { waitUntil: "domcontentloaded" });
    const ziel = await page.waitForSelector("input[type=email], .mat-mod, nav, aside", { timeout: 120000 });
    if (await ziel.evaluate((e) => e.tagName === "INPUT")) {
      const reiter = page.getByRole("button", { name: "Disposition", exact: true }); if (await reiter.count()) await reiter.first().click();
      await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT);
      await page.evaluate(() => document.querySelector("form button[type=submit]").click());
    }
    await page.waitForSelector(".side button", { timeout: 120000, state: "attached" });
    await page.evaluate(() => { const b = [...document.querySelectorAll(".side button")].find((x) => x.innerText.trim().split("\n")[0] === "Material"); if (!b) throw new Error("Menü Material fehlt"); b.click(); });
    // La Zentrale du module ouvre d'abord la QR-Verfolgung : on passe à « Material » (MaterialView).
    await page.waitForSelector("[data-anker='zentrale.material.material']", { timeout: 120000 });
    await page.click("[data-anker='zentrale.material.material']");
    await page.waitForSelector(".mat-mod", { timeout: 120000 });
    await warten(800);
    return page;
  };
  const toasts = (page) => page.evaluate(() => [...document.querySelectorAll(".toast")].map((t) => t.innerText).join(" || "));
  const zahlen = (page) => page.evaluate(() => [...document.querySelectorAll(".mx-hst b, .ma-mat-stats strong")].filter((e) => e.offsetParent).map((e) => e.innerText.trim()));
  const schliessen = async () => { await browser.close(); server.close(); await db.close(); if (!process.env.PARCOURS_094_DIST_BEHALTEN) fs.rmSync(DIST, { recursive: true, force: true }); };   // le build temporaire ne reste pas sur le disque
  return { APP, ctx, db, fremd, antworten, saeen, magazin, seite, toasts, zahlen, schliessen };
}
