// PARCOURS 023 (Einsatzleiter · Kraftstoff) — la scène locale : build de prod servi sur 127.0.0.1,
// monde de banc PGlite (scripts/r33/boot-bank), Supabase doublé (PgRest), tout autre hôte coupé.
// Données Kraftstoff INVENTÉES : celles de `seedeDemoKraftstoff` (repository.js), posées dans app_state.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../scripts/r33/boot-bank/pgrest.mjs";

export const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm", ".mjs": "text/javascript" };

export async function buehne({ dist, seed }) {
  const DIST = path.resolve(dist);
  const server = http.createServer((req, res) => {
    let f = path.join(DIST, decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
    res.end(fs.readFileSync(f));
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const APP = `http://${HOST}:${server.address().port}/`;
  const { db } = await weltBauen({});
  if (seed) {
    let v = 9000;
    for (const [k, w] of Object.entries(seed)) {
      await db.query(`insert into public.app_state (key, value, version) values ($1, $2, $3)
        on conflict (key) do update set value = excluded.value, version = excluded.version`, [k, JSON.stringify(w), v++]);
    }
  }
  const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
  const browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
  const schreib = [];
  async function kontext({ breite = 390, hoehe = 844 } = {}) {
    const mobil = breite < 600;
    const ctx = await browser.newContext({ viewport: { width: breite, height: hoehe }, isMobile: mobil, hasTouch: mobil, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
    await ctx.routeWebSocket(/.*/, (ws) => ws.onMessage((roh) => {
      let m; try { m = JSON.parse(String(roh)); } catch { return; }
      const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
      const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
      if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
      else antwort({});
    }));
    ctx.offline = false;
    await ctx.route("**/*", async (route) => {
      const r = route.request(); const url = r.url();
      if (url.startsWith(APP.slice(0, -1))) return route.continue();
      if (!url.startsWith(FAKE)) return route.abort();
      if (ctx.offline) return route.abort("internetdisconnected");
      if (r.method() !== "GET") schreib.push(r.method() + " " + url.replace(FAKE, "") + " " + String(r.postData() || "").slice(0, 300));
      let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
      catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
      return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
    });
    return ctx;
  }
  async function anmelden(page, email) {
    await page.goto(APP); await page.waitForSelector("input[type=email]", { timeout: 120000 });
    const tab = page.getByRole("button", { name: "Disposition", exact: true }); if (await tab.count()) await tab.first().click();
    await page.fill("input[type=email]", email); await page.fill("input[type=password]", PASSWORT);
    await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  }
  const menue = (page, n) => page.evaluate((name) => { const b = [...document.querySelectorAll(".side button")].find((x) => x.innerText.trim().split("\n")[0] === name); if (!b) throw new Error("menu " + name + " — da: " + [...document.querySelectorAll(".side button")].map((x) => x.innerText.trim().split("\n")[0]).join("|")); b.click(); }, n);
  const kv = async (key) => { const r = (await db.query("select value, version from public.app_state where key = $1", [key])).rows[0]; return r ? { wert: typeof r.value === "string" ? JSON.parse(r.value) : r.value, version: r.version } : null; };
  const schliessen = async () => { await browser.close(); server.close(); };
  return { APP, db, rest, browser, kontext, anmelden, menue, kv, schreib, schliessen };
}
