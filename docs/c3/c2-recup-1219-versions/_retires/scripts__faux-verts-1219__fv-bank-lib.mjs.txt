// Banc navigateur FAUX VERTS (DOSSIER, 19.12.2026) — build local + monde boot-bank (PGlite) + double PostgREST.
// Lancé SOUS `PAIE_GARDE_MODUS=laden node --import paie-garde.wache.mjs`. N'ouvre aucun fichier de paie : il ne lit
// que le dist (fichiers servis) ; la paie n'est chargée que par le chargeur de modules (welt.mjs), compté par la wache.
// Réseau : tout ce qui n'est ni l'app locale ni le double est abandonné et compté. Données inventées.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";

const ROOT = process.cwd();
const { weltBauen, KONTEN, PASSWORT } = await import(path.join(ROOT, "scripts/r33/boot-bank/welt.mjs"));
const { PgRest } = await import(path.join(ROOT, "scripts/r33/boot-bank/pgrest.mjs"));
export { KONTEN };
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const CHROME = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p));
const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm", ".woff2": "font/woff2" };
export const warten = (ms) => new Promise((r) => setTimeout(r, ms));

/** `dist` : build déjà fait. `karte(readFrom)` : transforme la carte read_from servie (clés AN/AUS du banc). */
export async function banc({ dist }) {
  const DIST = path.resolve(dist);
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
  const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
  const browser = await chromium.launch({ ...(CHROME ? { executablePath: CHROME } : {}), args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });

  /** Une session : `rolle` (drole), `schneiden(u, m)` → true pour faire tomber la requête (500), `umschreiben(u, body)` → corps modifié. */
  async function sitzung(rolle, { schneiden = () => false, umschreiben = null, mobil = false } = {}) {
    const konto = KONTEN.find((k) => k.drole === rolle);
    if (!konto) throw new Error("rolle " + rolle);
    const ctx = await browser.newContext({ viewport: mobil ? { width: 390, height: 844 } : { width: 1366, height: 900 }, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
    const page = await ctx.newPage();
    const rest = new PgRest(db, nutzer);
    const fremd = [], geschnitten = [], pfade = [], koerper = [];
    await ctx.routeWebSocket(/.*/, (ws) => {
      ws.onMessage((roh) => {
        let m; try { m = JSON.parse(String(roh)); } catch { return; }
        const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
        const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
        if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
        else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({});
      });
    });
    await ctx.route("**/*", async (route) => {
      const r = route.request(); const url = r.url();
      if (url.startsWith(APP)) return route.continue();
      if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 120)); return route.abort(); }
      const u = new URL(url); const kurz = r.method() + " " + u.pathname.replace(/^\/(rest|auth|functions)\/v1\//, "") + decodeURIComponent(u.search).slice(0, 160);
      pfade.push(kurz); { const pd = r.postData() || ""; const ks = /"p_keys?":(\[[^\]]*\]|"[^"]*")/.exec(pd); if (ks) koerper.push(ks[1].slice(0, 300)); }
      if (schneiden(kurz, r.postData() || "")) { geschnitten.push(kurz); return route.fulfill({ status: 500, headers: { "content-type": "application/json", "access-control-allow-origin": "*" }, body: JSON.stringify({ message: "banc : lecture coupée" }) }); }
      let a;
      try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
      catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
      const body = umschreiben ? umschreiben(kurz, a.body) : a.body;
      return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body });
    });
    await page.goto(APP, { waitUntil: "commit" });
    await page.waitForSelector("input[type=email]", { timeout: 120000 });
    await page.getByText(rolle === "mitarbeiter" ? "Mitarbeiter" : "Disposition", { exact: true }).first().click().catch(() => {});
    await page.fill("input[type=email]", konto.email);
    await page.fill("input[type=password]", PASSWORT);
    await page.evaluate(() => document.querySelector("form button[type=submit]").click());
    try { await page.waitForFunction(() => !document.querySelector("input[type=email]") && !document.querySelector(".boot") && document.querySelectorAll("button").length > 3, null, { timeout: 120000, polling: 50 }); }
    catch (e) { const z = await page.evaluate(() => ({ email: !!document.querySelector("input[type=email]"), boot: !!document.querySelector(".boot"), knoepfe: document.querySelectorAll("button").length, text: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 300) })).catch(() => null); throw new Error("login " + rolle + " : " + JSON.stringify(z)); }
    await warten(3000);
    const oeffnen = (v) => page.evaluate((v) => { const b = document.querySelector(`nav.side-nav [data-view="${v}"]`); if (b) b.click(); return !!b; }, v);
    const menue = () => page.evaluate(() => [...document.querySelectorAll("nav.side-nav [data-view]")].map((b) => b.getAttribute("data-view")));
    return { page, ctx, oeffnen, menue, fremd, geschnitten, pfade, koerper, zu: () => ctx.close() };
  }
  const zu = async () => { await browser.close(); server.close(); await db.close(); };
  return { db, sitzung, zu };
}
