// ============================================================
//  PARCOURS 024 (11.11.2026) — LE BANC DU PARCOURS, EN VRAI NAVIGATEUR.
//
//  Le build de prod (vite build, adresse de staging FICTIVE
//  https://bank.supabase.co) tourne dans Chromium sous
//  http://bank.staging.localhost:<port>. Chaque appel Supabase est servi par
//  le double PostgREST du banc de démarrage (scripts/r33/boot-bank/pgrest.mjs)
//  sur PGlite avec TOUTES les migrations et la RLS de l'utilisateur connecté.
//  Tout le reste hors localhost est coupé : rien ne part vers staging ni prod.
//
//  Les gestes se font AU CLAVIER (`keyboard.type`), comme un doigt : c'est la
//  seule façon de voir ce qu'un `<input type="number">` fait d'une virgule.
// ============================================================
import fs from "node:fs";
import os from "node:os";
import http from "node:http";
import path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const FAKE = "https://bank.supabase.co";
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json",
  ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".pdf": "application/pdf", ".wasm": "application/wasm" };

/** Monte le monde, le build, le serveur et Chromium. Rend { db, neueSeite, login, schliessen, netz }. */
export async function bankStarten() {
  const DIST = fs.mkdtempSync(path.join(os.tmpdir(), "parcours-024-dist-"));
  execSync(`${JSON.stringify(process.execPath)} node_modules/vite/bin/vite.js build --outDir ${JSON.stringify(DIST)} --emptyOutDir`, { cwd: WURZEL, stdio: ["ignore", "ignore", "inherit"],
    // Le build hors de l'environnement de vitest (VITEST*, NODE_ENV=test changeraient le découpage des chunks).
    env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^VITEST|^TEST$|^NODE_ENV$/.test(k))),
      NODE_ENV: "production", VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" } });
  const alt = process.cwd(); process.chdir(WURZEL);
  const { weltBauen, KONTEN, PASSWORT } = await import("../../../scripts/r33/boot-bank/welt.mjs");
  const { PgRest } = await import("../../../scripts/r33/boot-bank/pgrest.mjs");
  const { db } = await weltBauen({ log: () => {} });
  process.chdir(alt);
  const server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(DIST, p);
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" });
    fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const PORT = server.address().port;
  const APP = `http://bank.staging.localhost:${PORT}/`;
  const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
  const browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
  const netz = []; const fremd = []; const fehler = [];

  // `jetzt` : l'horloge du navigateur PART de cet instant (le monde de banc a ses semaines de sept. à déc. 2026) — le banc ne dépend pas du jour où il tourne.
  async function neueSeite(viewport = { width: 1366, height: 768 }, jetzt = "2026-11-11T09:30:00+01:00") {
    const ctx = await browser.newContext({ viewport, serviceWorkers: "block", timezoneId: "Europe/Berlin", locale: "de-DE" });
    await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => {
      let m; try { m = JSON.parse(String(roh)); } catch { return; }
      const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
      const resp = event === "phx_join" ? { postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) } : {};
      ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    }); });
    await ctx.route("**/*", async (route) => {
      const r = route.request(); const url = r.url();
      if (url.startsWith(`http://bank.staging.localhost:${PORT}`)) return route.continue();
      if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 100)); return route.abort(); }
      let an; try { an = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
      catch (e) { an = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
      netz.push({ m: r.method(), u: url.replace(FAKE, ""), st: an.status });
      return route.fulfill({ status: an.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(an.headers || {}) }, body: an.body });
    });
    const page = await ctx.newPage();
    if (jetzt) await page.clock.install({ time: new Date(jetzt) });   // le temps s'écoule ensuite normalement
    page.on("pageerror", (e) => fehler.push(String(e && e.message || e)));
    return page;
  }

  async function login(page, drole) {
    const k = KONTEN.find((x) => x.drole === drole);
    await page.goto(APP, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("input[type=email]", { timeout: 90000 });
    if (drole !== "mitarbeiter") { await page.getByText("Disposition", { exact: true }).first().click().catch(() => {}); await page.waitForTimeout(300); }
    await page.fill("input[type=email]", k.email); await page.fill("input[type=password]", PASSWORT);
    await page.evaluate(() => document.querySelector("form button[type=submit]").click());
    await page.waitForFunction(() => !document.querySelector(".boot") && !document.querySelector("input[type=password]"), null, { timeout: 120000 });
    await page.waitForTimeout(1500);
  }

  async function schliessen() { await browser.close().catch(() => {}); server.close(); fs.rmSync(DIST, { recursive: true, force: true }); }
  return { db, neueSeite, login, schliessen, netz, fremd, fehler };
}

/** Le KV matériel tel qu'il est en base. */
export async function materialStand(db) {
  const r = await db.query("select value from public.app_state where key = 'state:material'");
  return r.rows.length ? JSON.parse(r.rows[0].value) : {};
}

/** Un onglet du module Material (bouton visible). */
export async function materialTab(page, name) {
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.getByText(name, { exact: true }).filter({ visible: true }).first().click();
  await page.waitForTimeout(1200);
}

/** Ouvre Material depuis la navigation. */
export async function materialOeffnen(page) {
  await page.getByText("Material", { exact: true }).filter({ visible: true }).first().click();
  await page.waitForSelector("text=Planung & Ausgabe", { timeout: 30000 });
  await page.waitForTimeout(1000);
}

/** Tape `text` dans un champ comme un doigt : on vide, puis touche par touche. */
export async function tippen(loc, text) {
  await loc.click(); await loc.press("Control+a"); await loc.press("Backspace"); await loc.type(text);
}

/** Le champ qui suit immédiatement son libellé (formulaire Artikel du Lager). */
export async function feldNachLabel(page, label) {
  const id = "f" + Math.random().toString(36).slice(2);
  const ok = await page.evaluate(([label, id]) => {
    const el = [...document.querySelectorAll("input")].find((i) => i.offsetParent && i.previousElementSibling
      && i.previousElementSibling.textContent.trim() === label);
    if (el) el.setAttribute("data-p024", id);
    if (!el) { const l = [...document.querySelectorAll("label")].find((x) => x.offsetParent && x.firstChild && String(x.firstChild.textContent).trim() === label);
      const i = l && l.querySelector("input"); if (i) { i.setAttribute("data-p024", id); return true; } }
    return !!el;
  }, [label, id]);
  if (!ok) throw new Error("Feld fehlt: " + label);
  return page.locator(`[data-p024=${id}]`);
}
