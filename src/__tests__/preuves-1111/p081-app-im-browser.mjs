// ============================================================
//  PARCOURS 081 (Material / Lager · Plan, Einsätze, Schichten, Einsatzsteuerung)
//  — l'aide commune des bancs de ce dossier (reprise de parcours-011-1111,
//  même recette) : l'APP CONSTRUITE, jouée dans
//  Chromium, sur le monde de banc local (PGlite, toutes les migrations,
//  scripts/r33/boot-bank/welt.mjs). Aucun réseau hors 127.0.0.1 : chaque
//  appel Supabase est servi par PgRest (scripts/r33/boot-bank/pgrest.mjs),
//  tout autre hôte est coupé. Données inventées (monde de banc).
//
//  Le build : `PARCOURS_DIST=<dossier>` réutilise un build existant (adresse
//  factice https://bank.supabase.co) ; sinon le banc le fait une fois dans
//  le dossier temporaire (même recette que scripts/faul-hors-ligne/ma-offline.mjs).
//  L'horloge de la PAGE est fixée (page.clock.setFixedTime) : le banc ne
//  dépend pas du jour où il tourne.
// ============================================================
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";

const ROOT = process.cwd();
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
export const PASSWORT = "bank";

const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm", ".woff2": "font/woff2" };

async function bauen() {
  const dist = path.resolve(process.env.PARCOURS_DIST || path.join(os.tmpdir(), "josan-parcours-081-dist"));
  if (fs.existsSync(path.join(dist, "index.html"))) return dist;
  Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_MA_SCHLANK: "aus" });
  const { build } = await import("vite");
  const base = (await import(path.join(ROOT, "vite.config.js"))).default;
  const cfg = typeof base === "function" ? base({ command: "build", mode: "production" }) : base;
  { const neAvant = process.env.NODE_ENV; process.env.NODE_ENV = "production"; try { await build({ ...cfg, configFile: false, root: ROOT, logLevel: "error", build: { ...cfg.build, outDir: dist, emptyOutDir: true } }); } finally { if (neAvant === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = neAvant; } }   // RÉÉCRITURE DÉCLARÉE (M2.chef-preuves 12.11, ordre M2 08:00Z) : build seul en NODE_ENV=production (sous vitest NODE_ENV=test → 280 assets > MAX_ASSETS 140, borne inchangée)
  return dist;
}

/** Monde + serveur + navigateur. `aufraeumen()` ferme tout. */
export async function appStarten() {
  // Le monde pose ses semaines en heure locale ; en Europe/Berlin la semaine du
  // passage à l'heure d'hiver décale les étiquettes (artefact du monde, pas de l'app).
  process.env.TZ = "UTC";
  const dist = await bauen();
  const { weltBauen, KONTEN } = await import(path.join(ROOT, "scripts/r33/boot-bank/welt.mjs"));
  const { PgRest } = await import(path.join(ROOT, "scripts/r33/boot-bank/pgrest.mjs"));
  const { chromium } = createRequire(path.join(ROOT, "package.json"))("playwright");
  const server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(dist, p);
    if (!f.startsWith(dist) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(dist, "index.html");
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
    res.end(fs.readFileSync(f));
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const APP = `http://${HOST}:${server.address().port}/`;
  const { db } = await weltBauen({ log: () => {} });
  const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
  const rest = new PgRest(db, nutzer);
  const exe = [process.env.CHROME_PATH].find((p) => p && fs.existsSync(p) && fs.statSync(p).isFile());
  const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : {}), args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });

  /** Un onglet connecté dans le profil `drole`, horloge fixée à `jetzt`. */
  async function anmelden(drole, { jetzt, telefon = true } = {}) {
    const konto = KONTEN.find((k) => k.drole === drole);
    const ctx = await browser.newContext({
      ...(telefon ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1366, height: 768 } }),
      serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
    await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => {
      let m; try { m = JSON.parse(String(roh)); } catch { return; }
      const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
      const a = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
      if (event === "phx_join") a({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) }); else a({});
    }); });
    await ctx.route("**/*", async (route) => {
      const r = route.request(); const url = r.url();
      if (url.startsWith(APP.slice(0, -1))) return route.continue();
      if (!url.startsWith(FAKE)) return route.abort();
      let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
      return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
    });
    const page = await ctx.newPage();
    const fehler = [];
    page.on("pageerror", (e) => fehler.push(String(e.message)));
    if (jetzt) await page.clock.setFixedTime(new Date(jetzt));
    await page.goto(APP, { waitUntil: "load" });
    await page.waitForSelector("input[type=email]", { timeout: 120000 });
    if (drole !== "mitarbeiter") { await page.getByText("Disposition", { exact: true }).first().click(); await page.waitForTimeout(300); }
    await page.fill("input[type=email]", konto.email);
    await page.fill("input[type=password]", PASSWORT);
    await page.evaluate(() => document.querySelector("form button[type=submit]").click());
    await page.waitForURL(/\/lage/, { timeout: 120000 });
    await page.waitForTimeout(4000);
    return { page, ctx, fehler };
  }

  /** Le menu latéral (téléphone : par ☰), puis l'onglet du groupe. */
  async function oeffnen(page, gruppe, reiter) {
    const burger = page.locator("button:visible", { hasText: "☰" }).first();
    if (await burger.count()) { await burger.click(); await page.waitForTimeout(400); }
    await page.getByText(gruppe, { exact: true }).locator("visible=true").first().click();
    await page.waitForTimeout(1500);
    if (reiter) {
      const r = page.locator("nav.zentrale-glieder").getByText(reiter, { exact: true }).first();
      await r.scrollIntoViewIfNeeded(); await r.click(); await page.waitForTimeout(3000);
    }
  }

  /** Réécrit une semaine du plan par la vraie RPC, comme Administrator (même voie que le monde). */
  async function wocheAendern(tag, aendern) {
    const master = KONTEN.find((k) => k.drole === "master");
    const w = JSON.parse((await db.query("select value from public.app_state where key = $1", ["plan:week:" + tag])).rows[0].value);
    aendern(w);
    await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", ["plan:week:" + tag, JSON.stringify(w)]);
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: master.id, role: "authenticated" })]);
    await db.exec("set role authenticated");
    try {
      // La porte demande d'avoir LU la semaine (`erst_lesen`) : elle rend l'empreinte lue, on la rend.
      let r = (await db.query("select public.plan_woche_schreiben($1, $2::jsonb, null) as r", [tag, JSON.stringify(w)])).rows[0].r;
      if (r && r.code === "erst_lesen" && r.gelesen) r = (await db.query("select public.plan_woche_schreiben($1, $2::jsonb, $3::jsonb) as r", [tag, JSON.stringify(w), JSON.stringify(r.gelesen)])).rows[0].r;
      return r;
    }
    finally { await db.exec("reset role"); }
  }

  async function aufraeumen() { await browser.close().catch(() => {}); server.close(); await db.close().catch(() => {}); }
  return { anmelden, oeffnen, wocheAendern, db, aufraeumen };
}
