// ============================================================
//  PARCOURS 067 (11.11.2026) · Geschäftsführung · Team, Chat, Mitteilungen, cloche.
//  LE MONDE DU BANC (pas un banc : aucun `*.test.js` ici). Repris de
//  scripts/faul-hors-ligne/ma-offline.mjs et scripts/r33/boot-bank/ :
//    · build de prod RÉEL (vite build, adresse Supabase factice https://bank.supabase.co),
//      servi par un petit serveur sur 127.0.0.1, sous le nom bank.staging.localhost ;
//    · PGlite avec TOUTES les migrations + seed (weltBauen), un compte par rôle (16),
//      RLS appliquée par compte (PgRest) ;
//    · Chromium : toute requête hors de l'app et hors du double est ABANDONNÉE et comptée —
//      rien ne part vers le staging ni la prod.
//  Le build se fait dans un processus à part (vite build ne tourne pas dans un worker vitest).
// ============================================================
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../../scripts/r33/boot-bank/pgrest.mjs";

export const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json",
  ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm", ".pdf": "application/pdf" };

/** L'environnement d'un build de prod : sans les variables de vitest (sinon vite.config.js découpe en mode banc). */
function sauber(env) {
  const o = {};
  for (const [k, v] of Object.entries(env)) if (!/^(VITEST|VITE_TEST|TEST$|NODE_ENV$|MODE$)/.test(k)) o[k] = v;
  return o;
}

/** vite build dans un processus enfant → dossier temporaire (jamais dist/ du dépôt). */
function bauen(ziel) {
  const skript = `
    const path = require("node:path"), fs = require("node:fs");
    (async () => {
      const { build } = await import("vite");
      const base = (await import(${JSON.stringify("file://" + path.join(WURZEL, "vite.config.js"))})).default;
      const cfg = typeof base === "function" ? base({ command: "build", mode: "production" }) : base;
      await build({ ...cfg, configFile: false, root: ${JSON.stringify(WURZEL)}, logLevel: "error",
        build: { ...cfg.build, outDir: ${JSON.stringify(ziel)}, emptyOutDir: true } });
      const sw = path.join(${JSON.stringify(ziel)}, "sw.js");
      if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, "utf8").replaceAll("__BUILD__", "parcours067"));
    })().catch((e) => { console.error(e); process.exit(1); });`;
  const r = spawnSync(process.execPath, ["-e", skript], { cwd: WURZEL, encoding: "utf8",
    env: { ...sauber(process.env), VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_MA_SCHLANK: "aus" } });
  if (r.status !== 0 || !fs.existsSync(path.join(ziel, "index.html"))) throw new Error("vite build : " + (r.stderr || r.stdout).slice(0, 1200));
}

/** Monte le monde ; rend { app, db, browser, fremd, neueSeite, anmelden, schliessen }. */
export async function weltStarten() {
  const dist = fs.mkdtempSync(path.join(os.tmpdir(), "parcours-067-dist-"));
  bauen(dist);
  const server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(dist, p);
    if (!f.startsWith(dist) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(dist, "index.html");
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
    res.end(fs.readFileSync(f));
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const app = `http://${HOST}:${server.address().port}/`;
  const { db } = await weltBauen({ log: () => {} });
  const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
  const browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
  const fremd = [];

  async function neueSeite({ breite = 1366, hoehe = 768, telefon = false } = {}) {
    const ctx = await browser.newContext({ viewport: { width: breite, height: hoehe }, isMobile: telefon, hasTouch: telefon,
      serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
    // Benachrichtigungen im Browser blockiert (Zustand « verweigert ») — fest, nicht dem Headless-Standard überlassen.
    await ctx.addInitScript(() => { try { Object.defineProperty(window.Notification, "permission", { get: () => "denied" }); } catch { /* sans Notification */ } });
    await ctx.routeWebSocket(/.*/, (ws) => {
      ws.onMessage((roh) => {
        let m; try { m = JSON.parse(String(roh)); } catch { return; }
        const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
        const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }]
          : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
        if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
        else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({});
      });
    });
    await ctx.route("**/*", async (route) => {
      const r = route.request(); const url = r.url();
      if (url.startsWith(app.slice(0, -1))) return route.continue();
      if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 100)); return route.abort(); }
      let a;
      try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
      catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
      return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
    });
    const page = await ctx.newPage();
    return { ctx, page };
  }

  /** Connexion par l'écran de l'app. drole "chefin" = Geschäftsführung (onglet Disposition). */
  async function anmelden(page, drole) {
    const k = KONTEN.find((x) => x.drole === drole);
    await page.goto(app, { waitUntil: "load" });
    await page.waitForSelector("input[type=email]", { timeout: 120000 });
    if (k.role === "disposition") await page.getByText("Disposition", { exact: true }).first().click();
    await page.fill("input[type=email]", k.email);
    await page.fill("input[type=password]", PASSWORT);
    await page.evaluate(() => document.querySelector("form button[type=submit]").click());
    await page.waitForFunction(() => !document.querySelector("input[type=password]"), null, { timeout: 120000 });
    await page.waitForTimeout(2500);
    return k;
  }

  async function schliessen() {
    await browser.close().catch(() => {});
    await new Promise((r) => server.close(r));
    await db.close().catch(() => {});
    fs.rmSync(dist, { recursive: true, force: true });
  }
  return { app, db, browser, fremd, neueSeite, anmelden, schliessen };
}

/** Geschäftsführung, bureau : ouvre Kommunikation › Team (la liste Chats). */
export async function teamOeffnenBuero(page) {
  await page.locator('button[aria-label="Kommunikation"]').first().click();
  await page.locator('[data-anker="zentrale.kommunikation"] .zentrale-glied', { hasText: "Team" }).first().click();
  await page.waitForSelector('button[aria-label="Neuer Chat"]', { timeout: 30000 });
  await page.waitForTimeout(800);
}

/** Geschäftsführung, téléphone : ☰ › Kommunikation, puis la carte « Team » de la bande. */
export async function teamOeffnenTelefon(page) {
  await page.locator('button[aria-label="Menü"]').first().click();
  const k = page.locator('button[aria-label="Kommunikation"]').first();
  await k.evaluate((e) => e.scrollIntoView({ block: "center" }));
  await k.click();
  await page.locator('[data-anker="zentrale.kommunikation"] .zentrale-glied', { hasText: "Team" }).first().click();
  await page.waitForSelector('button[aria-label="Neuer Chat"]', { timeout: 30000 });
  await page.waitForTimeout(800);
}
