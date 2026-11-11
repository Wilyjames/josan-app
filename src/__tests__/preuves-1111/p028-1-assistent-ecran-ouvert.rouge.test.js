/* global process */
// BANC NEUF de M2.v06 (preuves-1111) — P028-1, cas « l'écran s'ouvre ».
// Pourquoi : le banc du parcours (p028-einsatzleitung-assistent-doku-browser.rouge.test.js, cas P028-1 n° 1) exige
// d'abord que le compte rendu « Den Schirm öffnen » soit ENCORE à l'écran, puis que l'écran ait quitté /assistent.
// Une fois la faute corrigée l'écran visé s'ouvre, le compte rendu n'est plus affiché, et sa précondition tombe :
// il ne peut pas verdir. Ce banc affirme le comportement JUSTE (Wortlaut : un compte rendu ne dit que ce qui est arrivé) :
//   ① « Ja, ausführen » sur « Öffnen und zeigen » (vue permise à l'Einsatzleitung) → l'écran visé S'OUVRE
//      (on n'est plus sur /assistent) ; si un compte rendu reste affiché sur /assistent, il ne dit pas « durchgeführt ».
//   ② vue refusée (Lohn-Monat, G40) → /lohnmonat ne s'ouvre pas ET rien n'annonce « durchgeführt » (cas du parcours, repris tel quel).
// Harnais : celui du banc du parcours, sans changement (app CONSTRUITE dans $BANK_TMP, monde PGlite r33, réseau coupé hors 127.0.0.1).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../scripts/r33/boot-bank/pgrest.mjs";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const TMP = process.env.BANK_TMP || os.tmpdir();
const DIST = path.join(TMP, "josan-parcours-028-dist");
const FAKE = "https://bank.supabase.co";

let server, browser, db, APP, page, fremd = [];
const text = () => page.evaluate(() => document.body.innerText);
const pfad = () => new URL(page.url()).pathname;
const geh = async (p, ms = 4000) => {
  await page.evaluate((p) => { history.pushState({ josanOrt: p }, "", p); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: p } })); }, p);
  await page.waitForTimeout(ms);
};
const knopf = (teil) => page.evaluate((teil) => {
  const b = [...document.querySelectorAll("button")].find((x) => x.offsetParent && !x.disabled && x.innerText.includes(teil));
  if (!b) return false; b.click(); return true; }, teil);
const toasts = () => page.evaluate(() => window.__toasts || []);

/** Pose une question au Josan-Assistent, dit « Ja, ausführen », rend ce qui s'est passé. */
async function fragenUndJa(frage) {
  await geh("/assistent", 3000);
  const feld = page.locator("input[placeholder^=\"Wer kann\"]").first();
  await feld.fill(frage); await feld.press("Enter");
  await page.waitForTimeout(2500);
  const ja = await knopf("Ja, ausführen");
  await page.waitForTimeout(3000);
  const t = await text();
  const k = t.lastIndexOf("Ausgeführt.");
  return { ja, pfad: pfad(), bericht: k >= 0 ? t.slice(k, k + 200) : "", toasts: await toasts() };
}

beforeAll(async () => {
  if (!fs.existsSync(path.join(DIST, "index.html"))) {
    execFileSync("npx", ["vite", "build", "--outDir", DIST, "--emptyOutDir"], { cwd: WURZEL, stdio: ["ignore", "ignore", "inherit"],
      env: { ...process.env, NODE_ENV: "production", VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" } });
  }
  ({ db } = await weltBauen({ log: () => {} }));
  server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(DIST, p);
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    const typ = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" }[path.extname(f)];
    res.writeHead(200, { "content-type": typ || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  APP = `http://bank.staging.localhost:${server.address().port}/`;

  const konto = KONTEN.find((k) => k.drole === "einsatzleiter");
  const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
  browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, serviceWorkers: "block" });
  await ctx.routeWebSocket(/.*/, (ws) => ws.onMessage((roh) => {
    let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const resp = event === "phx_join" ? { postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) } : {};
    ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
  }));
  await ctx.route("**/*", async (route) => {
    const r = route.request(); const url = r.url();
    if (url.startsWith(APP)) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 100)); return route.abort(); }
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
  });
  await ctx.addInitScript(() => {
    window.__toasts = [];
    const lesen = () => document.querySelectorAll(".toast").forEach((e) => { const s = e.innerText.replace(/\s+/g, " ").trim(); if (s && !window.__toasts.includes(s)) window.__toasts.push(s); });
    document.addEventListener("DOMContentLoaded", () => new MutationObserver(lesen).observe(document.body, { subtree: true, childList: true, characterData: true }));
  });
  page = await ctx.newPage();
  page.on("dialog", (d) => d.accept());
  await page.goto(APP, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 60000 });
  await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForFunction(() => !document.querySelector(".boot") && document.querySelector("nav"), null, { timeout: 90000 });
  await page.waitForTimeout(2000);
}, 300000);
afterAll(async () => { if (browser) await browser.close(); if (server) server.close(); });


describe("Preuve 028 · P028-1 — le Josan-Assistent n'annonce « durchgeführt » que si l'écran s'est ouvert", () => {
  it("P028-1 ① · « Ja, ausführen » sur « Öffnen und zeigen » (vue permise) : l'écran visé s'ouvre", async () => {
    const r = await fragenUndJa("Was verdient Dorian Hellmann?");
    expect(r.ja, "l'ordre « Öffnen und zeigen » est proposé (précondition)").toBe(true);
    expect(r.pfad, `l'écran est resté sur /assistent — compte rendu « ${r.bericht.replace(/\s+/g, " ")} »`).not.toBe("/assistent");
  }, 60000);

  it("P028-1 ② · une vue refusée (Lohn-Monat, G40) n'est jamais annoncée « durchgeführt »", async () => {
    const r = await fragenUndJa("Wie hoch ist die Lohnsumme im November?");
    expect(r.ja).toBe(true);
    expect(r.pfad).not.toBe("/lohnmonat");
    expect(r.bericht, "le compte rendu ment : rien n'a été ouvert").not.toMatch(/durchgeführt/);
  }, 60000);

  it("aucune requête hors 127.0.0.1", () => { expect(fremd).toEqual([]); });
});
