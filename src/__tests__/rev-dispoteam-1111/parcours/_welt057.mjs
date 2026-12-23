// Parcours 057 — l'app GEBAUTE (vite build, adresse Supabase factice) dans Chromium, chaque appel
// Supabase répondu par le double PostgREST (scripts/r33/boot-bank/pgrest.mjs) sur PGlite avec TOUTES
// les migrations (scripts/r33/boot-bank/welt.mjs). Données ERFUNDEN. Aucune requête ne sort de la
// machine : tout ce qui n'est ni l'app locale ni l'adresse factice est coupé et compté. Pas un banc.
import fs from "node:fs";
import os from "node:os";
import http from "node:http";
import path from "node:path";
import { execSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../../scripts/r33/boot-bank/pgrest.mjs";

const FAKE = "https://bank.supabase.co";
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".pdf": "application/pdf", ".wasm": "application/wasm" };

export async function weltStarten() {
  const dist = fs.mkdtempSync(path.join(process.env.BANK_TMP || os.tmpdir(), "josan-parcours-057-dist-"));   // rouge-t2 (13.12) : un dossier par lancement — les DEUX harnais 057 (preuves-1111 et rev-dispoteam-1111) construisaient dans le même dossier avec --emptyOutDir : joués en parallèle, l'un vidait le build de l'autre (« vite build » échoué, rouge selon l'ordre)
  execSync(`${JSON.stringify(process.execPath)} node_modules/vite/bin/vite.js build --outDir ${JSON.stringify(dist)} --emptyOutDir`, { stdio: ["ignore", "ignore", "inherit"],
    env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(VITEST|TEST$|NODE_ENV$)/.test(k))),
      NODE_ENV: "production", VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank",
      VITE_VAPID_PUBLIC_KEY: "B" + "A".repeat(86) } });   // 23.12 : le build de prod, pas celui du processus de banc ; clé Push FACTICE : sans elle l'app dit « kein_schluessel » et le bandeau de ③ ne peut pas exister (la prod, elle, a sa clé)
  const server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(dist, p);
    if (!f.startsWith(dist) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(dist, "index.html");
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" });
    fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const app = `http://bank.staging.localhost:${server.address().port}/`;
  const { db } = await weltBauen();
  const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
  const browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
  const fremd = [];

  async function anmelden(drole, viewport = { width: 1366, height: 768 }) {
    const rest = new PgRest(db, nutzer);
    const ctx = await browser.newContext({ viewport, serviceWorkers: "block", timezoneId: "Europe/Berlin", locale: "de-DE" });
    // 23.12.2026 : la permission refusée est POSÉE (comme _welt.mjs), plus laissée au Chromium installé, qui répond « default » ou « denied » selon sa version.
    await ctx.addInitScript(() => { try { Object.defineProperty(window.Notification, "permission", { get: () => "denied" }); } catch { /* sans Notification */ } });
    await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
      const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
      const a = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
      if (event === "phx_join") a({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
      else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") a({}); }); });
    await ctx.route("**/*", async (route) => {
      const r = route.request(); const url = r.url();
      if (url.startsWith(app)) return route.continue();
      if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 120)); return route.abort(); }
      let a;
      try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
      catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
      return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
    });
    const page = await ctx.newPage();
    const k = KONTEN.find((x) => x.drole === drole);
    await page.goto(app, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("input[type=email]", { timeout: 60000 });
    if (drole !== "mitarbeiter") { await page.getByText("Disposition", { exact: true }).first().click().catch(() => {}); await page.waitForTimeout(300); }
    await page.fill("input[type=email]", k.email);
    await page.fill("input[type=password]", PASSWORT);
    await page.evaluate(() => document.querySelector("form button[type=submit]").click());
    await page.waitForSelector("nav.side-nav, .ma-nav, nav", { timeout: 60000 });
    return page;
  }

  /** Un clic sur le premier élément VISIBLE dont le texte (ou sa première ligne, avant un compteur) est exactement `t`. */
  const klick = (page, t, sel = "button, a, [role=tab], .zentrale-glied") => page.evaluate(({ t, sel }) => {
    const sichtbar = [...document.querySelectorAll(sel)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; });
    const el = sichtbar.find((e) => (e.innerText || "").trim() === t) || sichtbar.find((e) => (e.innerText || "").trim().split("\n")[0].trim() === t);
    if (el) el.click(); return !!el; }, { t, sel });

  const stoppen = async () => { await browser.close().catch(() => {}); server.close(); await db.close().catch(() => {}); fs.rmSync(dist, { recursive: true, force: true }); };
  return { db, app, anmelden, klick, fremd, stoppen };
}
