// VERT (M2.fix-app-a, 11.11.2026, correctif m2/zero-p078-1111) — était ROUGE VOULU sur l'arbre sans le correctif P078-F5 (Lot C 9d12d2f524, App.jsx MonatView) — banc NEUF de M2.v16.
// ============================================================
//  PREUVE P078-F5 — « Monat & Statistik » DIT combien de Schichten du mois il
//  ne compte pas encore.
//  Pourquoi un banc neuf : le banc du parcours (p078-qm-lohn-erloes-browser,
//  cas F5) attend les mots « nicht bestätigt | zählen noch nicht | Entscheidung
//  offen ». Le correctif écrit « Einsätze (+N noch nicht konstatiert) » : le
//  comportement demandé par le rapport 078 (« le nombre de Schichten exclues
//  est affiché ») est là, avec d'autres mots. On ne change pas le banc du
//  parcours ; celui-ci affirme le comportement, pas un mot :
//    · Monat affiche un NOMBRE > 0 de Schichten « (noch) nicht bestätigt /
//      konstatiert » ou qui « zählen noch nicht » ;
//    · témoin : le Lohn-Monat, lui, les liste (« Schichten nicht bestätigt »).
//  Même monde et même pilote que le banc du parcours 078 (PGlite, Playwright,
//  réseau coupé hors 127.0.0.1). L'app est RECONSTRUITE à chaque passage
//  (un build gardé d'un autre arbre fausserait le verdict).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import process from "node:process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../scripts/r33/boot-bank/pgrest.mjs";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const TMP = process.env.BANK_TMP || os.tmpdir();
const DIST = path.join(TMP, "josan-preuve-078-f5-dist");
const FAKE = "https://bank.supabase.co";

let server, browser, db, APP, page, fremd = [];
const text = () => page.evaluate(() => document.body.innerText);
const geh = async (pfad, ms = 4000) => {
  await page.evaluate((p) => { history.pushState({ josanOrt: p }, "", p); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: p } })); }, pfad);
  await page.waitForTimeout(ms);
};
const PERSON = {};

beforeAll(async () => {
  {
    execFileSync("npx", ["vite", "build", "--outDir", DIST, "--emptyOutDir"], { cwd: WURZEL, stdio: ["ignore", "ignore", "inherit"],
      env: { ...process.env, NODE_ENV: "production", VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" } });
  }
  ({ db } = await weltBauen({ log: () => {} }));
  const sd = JSON.parse((await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0].value);
  PERSON.id = sd.mitarbeiter[0].id; PERSON.name = sd.mitarbeiter[0].name;
  await db.query("insert into public.app_state (key, value, version) values ('state:lohn', $1, 10) on conflict (key) do update set value = excluded.value",
    [JSON.stringify([{ id: "bank-lohn-1", maId: PERSON.id, name: PERSON.name, monat: "2026-10", fileId: "bank-f-1", fname: "Lohn_Okt.pdf", ts: "2026-11-02T08:00:00Z" }])]);
  await db.query("insert into public.app_state (key, value, version) values ('file:bank-f-1', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ name: "Lohn_Okt.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0xLjQKJSVFT0YK" })]);

  server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(DIST, p);
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    const typ = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" }[path.extname(f)];
    res.writeHead(200, { "content-type": typ || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  APP = `http://bank.staging.localhost:${server.address().port}/`;

  const konto = KONTEN.find((k) => k.drole === "qm");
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
  // chaque toast affiché est retenu (ils ne vivent que quelques secondes)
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


describe("Preuve P078-F5 · Monat & Statistik nomme les Schichten qu'il ne compte pas encore", () => {
  it("témoin : le Lohn-Monat liste des Schichten non bestätigt (il y en a dans le monde de banc)", async () => {
    await geh("/lohnmonat", 5000);
    expect(await text()).toContain("Schichten nicht bestätigt");
    expect(fremd).toEqual([]);
  }, 60000);

  it("Monat & Statistik affiche le nombre (> 0) de Schichten exclues du mois", async () => {
    await geh("/monat", 5000);
    const t = (await text()).replace(/\s+/g, " ");
    const m = /(\d+)\s+(?:Schicht(?:en)?\s+|Einsätze\s+|Einsatz\s+)?(?:noch\s+)?nicht\s+(?:bestätigt|konstatiert)|(\d+)\s+(?:Schicht(?:en)?\s+)?zählen noch nicht|nicht bestätigt[^0-9]{0,40}(\d+)/i.exec(t);
    expect(m, "Monat ne dit nulle part combien de Schichten il exclut").not.toBeNull();
    expect(Number(m[1] || m[2] || m[3])).toBeGreaterThan(0);
  }, 60000);
});
