// ============================================================
//  PARCOURS 034 (11.11.2026) — LE HARNAIS DU NAVIGATEUR.
//  Disposition · Material et Mietmaterial. Le VRAI build (vite build, adresse
//  Supabase factice https://bank.supabase.co), le monde de banc PGlite de la
//  boot-bank (scripts/r33/boot-bank/welt.mjs : toutes les migrations, RLS par
//  compte), Chromium. Tout appel hors 127.0.0.1 est coupé et compté.
//  Deux comptes Disposition inventés (role = disposition) : sans profil, et
//  double profil Einsatzleitung + Teamleiter. Le magasin `state:material` est
//  semé ici (articles, sorties chez un MA inventé). Aucune personne réelle.
//  Sans Chromium dans le conteneur, `starten()` rend null et les bancs se taisent.
//  Le monde compte ses lundis en millisecondes : lancer en TZ=UTC (welt.mjs:103, P031 F7).
// ============================================================
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { execSync } from "node:child_process";

const ROOT = process.cwd();
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const DIST = process.env.PARCOURS_034_DIST || path.join(os.tmpdir(), "josan-parcours-034-dist");
const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };
export const CHROME = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p));
export const warten = (ms) => new Promise((r) => { setTimeout(r, ms); });
export const KONTO_DOPPEL = { id: "00000000-0000-4000-8000-00000000d342", email: "p034-dispo-doppel@bank.test", drole: "einsatzleiter", droles: ["einsatzleiter", "teamleiter"], role: "disposition" };
export const KONTO_OHNE = { id: "00000000-0000-4000-8000-00000000d341", email: "p034-dispo-ohne@bank.test", drole: null, droles: [], role: "disposition" };

const TAG = 86400000;
const iso = (t) => new Date(t).toISOString();
/** Le magasin Material (inventé) : quatre articles, quatre sorties chez un MA inventé. */
export function materialWelt() {
  const jetzt = Date.now();
  const art = (id, name, kategorie, bestand) => ({ id, name, kategorie, einheit: "Stk", bestand, mindest: 1, preis: 10, standort: "Regal", createdAt: iso(jetzt - 90 * TAG) });
  const aus = (id, artikelId, name, menge, baustelle, vorTagen) => ({ id, typ: "ausgabe", artikelId, name, menge, einheit: "Stk", baustelle,
    empfaenger: "Dorian Hellmann", empfaengerId: "dorian-hellmann", wer: "Lager", ts: iso(jetzt - vorTagen * TAG) });
  return {
    inventar: [art("art-lampe", "Handlampe LED", "signalmittel", 20), art("art-horn", "Signalhorn", "signalmittel", 10),
      art("art-gitter", "Absperrgitter", "absperrung", 50), art("art-funk", "Funkgerät", "werkzeug", 8)],
    bewegungen: [aus("bw-1", "art-lampe", "Handlampe LED", 2, "Baustelle Nord", 3), aus("bw-2", "art-gitter", "Absperrgitter", 6, "Baustelle Nord", 2),
      aus("bw-3", "art-horn", "Signalhorn", 1, "Baustelle Süd", 40), aus("bw-4", "art-funk", "Funkgerät", 2, "Baustelle Nord", 1)],
    rueckgaben: [], verbrauch: [], audit: [], miete: [],
  };
}

function bauen() {
  if (fs.existsSync(path.join(DIST, "index.html")) && process.env.PARCOURS_034_DIST_BEHALTEN) return;
  execSync(`npx vite build --outDir ${JSON.stringify(DIST)} --emptyOutDir`, { cwd: ROOT, stdio: ["ignore", "ignore", "inherit"],
    env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^VITEST|^TEST$|^NODE_ENV$/.test(k))),
      NODE_ENV: "production", VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_MA_SCHLANK: "aus" } });
}

/** Build + serveur + monde + navigateur. Rend null sans Chromium. */
export async function starten({ viewport = { width: 1366, height: 768 }, mobil = false } = {}) {
  if (!CHROME) return null;
  bauen();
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
  for (const k of [KONTO_OHNE, KONTO_DOPPEL]) {
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [k.id, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, droles, aktiv) values ($1,$2,'disposition',$3,$4,true) on conflict (id) do nothing", [k.id, k.email, k.drole, k.droles]);
  }
  await db.query(`insert into public.app_state (key, value, version) values ('state:material', $1, 9000)
    on conflict (key) do update set value = excluded.value, version = excluded.version`, [JSON.stringify(materialWelt())]);
  const browser = await chromium.launch({ executablePath: CHROME, args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
  const fremd = [];
  /** Un contexte neuf (une session) par onglet : deux profils ne partagent pas une session. */
  const kontext = async () => {
  const ctx = await browser.newContext({ viewport, isMobile: mobil, hasTouch: mobil, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
  const rest = new PgRest(db, new Map([...KONTEN, KONTO_OHNE, KONTO_DOPPEL].map((k) => [k.email, k])));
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
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
  });
  return ctx;
  };
  const magazin = async () => JSON.parse((await db.query("select value from public.app_state where key = 'state:material'")).rows[0].value);
  /** Un onglet connecté dans le profil choisi (« Teamleiter » / « Einsatzleitung »), sur Material › Material-QR. */
  const seite = async (profil) => {
    const page = await (await kontext()).newPage();
    await page.goto(APP); await page.waitForSelector("input[type=email]", { timeout: 120000 });
    const reiter = page.getByRole("button", { name: "Disposition", exact: true }); if (await reiter.count()) await reiter.first().click();
    await page.fill("input[type=email]", KONTO_DOPPEL.email); await page.fill("input[type=password]", PASSWORT);
    await page.evaluate(() => document.querySelector("form button[type=submit]").click());
    await page.getByText(profil, { exact: true }).first().click({ timeout: 120000 });
    await page.waitForSelector(".side button", { timeout: 120000, state: "attached" });
    await warten(2500);
    await page.evaluate(() => { const b = [...document.querySelectorAll(".side button")].find((x) => x.innerText.trim().split("\n")[0] === "Material"); if (!b) throw new Error("Menü Material fehlt"); b.click(); });
    await page.waitForSelector("[data-anker='material-rueckgaben-offen']", { timeout: 120000 });
    await warten(800);
    return page;
  };
  const toasts = (page) => page.evaluate(() => [...document.querySelectorAll(".toast")].map((t) => t.innerText).join(" || "));
  const schliessen = async () => { await browser.close(); server.close(); await db.close(); };
  return { APP, kontext, db, fremd, magazin, seite, toasts, schliessen };
}
