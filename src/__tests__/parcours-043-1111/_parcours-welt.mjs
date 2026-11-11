// ============================================================
//  PARCOURS 043 (11.11.2026) — Verwaltung · Tank/Kraftstoff : LE MONDE DU BANC.
//  Build de prod RÉEL (vite, Supabase factice), monde PGlite de la boot-bank
//  (toutes les migrations + seed, un compte par rôle, scripts/r33/boot-bank),
//  Playwright avec le réseau BLOQUÉ hors 127.0.0.1 (motif :
//  scripts/faul-hors-ligne/ma-offline.mjs). Données inventées.
//  Sert aux bancs *.rouge.test.js de ce dossier ; ne modifie aucune source.
// ============================================================
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";

const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const ROOT = process.cwd();
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };
export const CHROME = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p)) || null;

/** Le build de banc (une fois par machine, réutilisé ; --neu : PARCOURS043_NEU=1). */
export async function distBauen() {
  const DIST = path.join(process.env.BANK_TMP || os.tmpdir(), "josan-parcours-043-dist");
  if (process.env.PARCOURS043_NEU || !fs.existsSync(path.join(DIST, "index.html"))) {
    // Un processus node À PART : sous vitest, vite découpe autrement (273 fichiers > MAX_ASSETS) — le banc juge le build réel.
    const code = `const path = await import("node:path"); const { build } = await import("vite");
      const base = (await import(path.join(process.cwd(), "vite.config.js"))).default;
      const cfg = typeof base === "function" ? base({ command: "build", mode: "production" }) : base;
      await build({ ...cfg, configFile: false, root: process.cwd(), logLevel: "error", build: { ...cfg.build, outDir: ${JSON.stringify(DIST)}, emptyOutDir: true } });`;
    const env = { ...process.env, VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_MA_SCHLANK: "aus", NODE_ENV: "production" };
    for (const k of Object.keys(env)) if (/^VITEST|^TEST$/.test(k)) delete env[k];
    execFileSync(process.execPath, ["--input-type=module", "-e", code], { cwd: ROOT, env, stdio: "inherit" });
  }
  return DIST;
}

/** L'app servie, le monde semé, le profil connecté. `vorbereiten(db)` sème avant la connexion. */
export async function parcoursStarten({ drole = "verwaltung", mobil = false, vorbereiten = null } = {}) {
  const { chromium } = await import("playwright");
  const { weltBauen, KONTEN, PASSWORT } = await import(path.join(ROOT, "scripts/r33/boot-bank/welt.mjs"));
  const { PgRest } = await import(path.join(ROOT, "scripts/r33/boot-bank/pgrest.mjs"));
  const DIST = await distBauen();
  const server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(DIST, p);
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
    res.end(fs.readFileSync(f));
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const APP = `http://${HOST}:${server.address().port}/`;
  const { db } = await weltBauen({ log: () => {} });
  if (vorbereiten) await vorbereiten(db);
  const konto = KONTEN.find((k) => k.drole === drole);
  const browser = await chromium.launch({ ...(CHROME ? { executablePath: CHROME } : {}), args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
  const ctx = await browser.newContext({ viewport: mobil ? { width: 390, height: 844 } : { width: 1366, height: 768 }, isMobile: mobil, hasTouch: mobil,
    serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
  const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
  const fremd = []; const konsole = [];
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const resp = event === "phx_join" ? { postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) } : {};
    ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } })); }); });
  await ctx.route("**/*", async (route) => {
    const r = route.request(); const url = r.url();
    if (url.startsWith(APP.slice(0, -1))) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 100)); return route.abort(); }
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
  });
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") konsole.push(m.text().slice(0, 300)); });
  page.on("pageerror", (e) => konsole.push("PAGEERROR " + String(e.message).slice(0, 300)));
  await page.goto(APP, { waitUntil: "load" });
  await page.waitForSelector("input[type=email]", { timeout: 120000 });
  if (drole !== "mitarbeiter") await page.getByText("Disposition", { exact: true }).first().click();
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForSelector("[data-anker^='menue-eintrag-']", { timeout: 120000 });
  await page.waitForTimeout(3000);
  const ende = async () => { await browser.close().catch(() => {}); server.close(); await db.close().catch(() => {}); };
  return { page, db, APP, konto, fremd, konsole, ende };
}

/** Ouvre un menu du profil par son entrée (data-anker « menue-eintrag-<vue> »). */
export async function menueOeffnen(page, view) {
  const da = await page.evaluate((v) => { const e = document.querySelector(`[data-anker='menue-eintrag-${v}']`); if (!e) return false; e.click(); return true; }, view);
  await page.waitForTimeout(4500);
  return da;
}

/** Le monde carburant inventé : une demande genehmigt de 87,40 € (220 km) pour
 *  « Karlsruhe Gbf », sa transaction, un Tankbeleg de 64,90 € rattaché au
 *  Kasten 0 de la semaine courante du banc (08.11-14.11.26). */
export const KW_TAG = "08.11-14.11.26";
export const FUELREQ = Object.freeze({
  anfragen: [{ id: "f-p043-1", maId: "m-p043", name: "Bank Fahrer Eins", maName: "Bank Fahrer Eins", status: "abgeschlossen", zielAdresse: "Karlsruhe Gbf",
    kmBerechnet: 220, betragVorschlag: 80, betragFreigegeben: 87.4, createdAt: "2026-11-10T07:00:00Z", datum: "2026-11-10" }],
  transaktionen: [{ id: "t-p043-1", anfrageId: "f-p043-1", betrag: 87.4, status: "abgeschlossen" }],
  belege: [{ id: "b-p043-1", transaktionId: "t-p043-1", belegBetrag: 64.9, dateiId: "d-p043-1", createdAt: "2026-11-11T07:00:00Z" }],
  bewegungen: [], konten: {}, chats: [], rueckzahlungen: [], lohnabzuege: [], belegverluste: [],
});
export async function kraftstoffSaeen(db) {
  await db.query("insert into public.app_state(key,value,version) values('state:fuelreq',$1,9001) on conflict(key) do update set value=excluded.value", [JSON.stringify(FUELREQ)]);
  await db.query("insert into public.app_state(key,value,version) values('state:tankbelegzuordnung',$1,9002) on conflict(key) do update set value=excluded.value",
    [JSON.stringify({ "b-p043-1": { baustelleKey: KW_TAG + "|0", baustelle: "Karlsruhe Gbf", note: "Bank" } })]);
}
