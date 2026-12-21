// process : global de node (eslint le connaît déjà hors .rouge)
// VERT (M2.fix-app-a, 11.11.2026, correctif m2/zero-p076-086-1111) — était ROUGE : la Lage (écran d'arrivée) du profil Materialwirtschaft dit pour toujours « Auffälligkeit in den Dokumenten des Datencenters — nicht gemessen », alors que le même compte ouvre le Datencenter et sa veille — à verdir par la correction dans src/legacy/App.jsx (menueWeltBau l.4524-4574 : la source `dokumentAuffaelligkeiten` n'y est jamais posée) et src/modules/datencenter/veilleQuelle.js (crochet `useDokumentAuffaelligkeiten`)
// ============================================================
//  PARCOURS 086 (11.11.2026) — Material / Lager · Dokumente, Pflichten,
//  Sperre — AU NAVIGATEUR.
//
//  L'app CONSTRUITE (vite build, adresse de staging factice), le monde de
//  banc PGlite (scripts/r33/boot-bank : toutes les migrations, RLS par
//  compte), le compte « p-rolle-material ». Aucune requête ne quitte
//  127.0.0.1 : ce qui vise Supabase est servi par le double PgRest, le reste
//  est coupé et compté. DONNÉES INVENTÉES (celles du monde de banc).
//
//  F1 — la seule ligne « mesurée » de la Lage de ce profil est
//       « NICHT GEMESSEN · Auffälligkeit in den Dokumenten des Datencenters
//       — nicht gemessen », à chaque ouverture, à chaque minute ; la
//       recherche globale (Ctrl K, « Dokumente ») la renvoie aussi comme
//       « Entscheidung ». La règle `dokument_auffaelligkeit`
//       (lib/entscheidungen.js l.839-846, ziel « datencenter ») vaut pour
//       tout profil qui atteint le Datencenter (STATS_BASE) — `brauchtQuelle`
//       est vrai pour « material ». Mais la coque ne bâtit jamais la source :
//       seul le GF-Cockpit appelle `useDokumentAuffaelligkeiten`
//       (GfCockpit.jsx l.181/347). `menueWeltBau` (App.jsx l.4524-4574) ne
//       la pose pas : pour tous les autres, « nicht gemessen » à vie.
//
//  Le banc construit l'app une fois (≈ 10 s) dans $BANK_TMP (défaut /tmp).
// ============================================================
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
import { brauchtQuelle } from "../../lib/entscheidungen.js";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const DIST = path.join(process.env.BANK_TMP || os.tmpdir(), "josan-parcours-086-dist");
const FAKE = "https://bank.supabase.co";
const UNGEMESSEN = "Auffälligkeit in den Dokumenten des Datencenters — nicht gemessen";

let server, browser, db, APP, page, fremd = [];
const text = () => page.evaluate(() => document.body.innerText);
const geh = async (pfad, ms = 3500) => {
  await page.evaluate((p) => { history.pushState({ josanOrt: p }, "", p); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: p } })); }, pfad);
  await page.waitForTimeout(ms);
};

beforeAll(async () => {
  if (!fs.existsSync(path.join(DIST, "index.html"))) {
    // comme scripts/r33/boot-bank/bank.mjs : un vrai `vite build` de production, hors du processus de vitest
    execFileSync("npx", ["vite", "build", "--outDir", DIST, "--emptyOutDir"], { cwd: WURZEL, stdio: ["ignore", "ignore", "inherit"],
      env: { ...process.env, NODE_ENV: "production", VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" } });
  }
  ({ db } = await weltBauen({ log: () => {} }));
  server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(DIST, p);
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    const typ = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" }[path.extname(f)];
    res.writeHead(200, { "content-type": typ || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  APP = `http://bank.staging.localhost:${server.address().port}/`;

  const konto = KONTEN.find((k) => k.drole === "material");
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
  page = await ctx.newPage();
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

describe("Parcours 086 · Materialwirtschaft : la Lage ne dit pas « nicht gemessen » ce que le profil peut mesurer", () => {
  it("témoin : la règle concerne ce profil, et il ouvre le Datencenter (la veille se lit)", async () => {
    expect(brauchtQuelle("material", ["dokumentAuffaelligkeiten"])).toBe(true);
    await geh("/datencenter", 6000);
    const t = await text();
    expect(t).toMatch(/DATENCENTER \(\d+\)/);
    expect(t).not.toContain("nicht freigegeben");
    expect(fremd).toEqual([]);
  }, 60000);

  it("F1 · la Lage, après le passage au Datencenter, ne dit plus « nicht gemessen »", async () => {
    await geh("/lage", 5000);
    const t = await text();
    // 13.11.2026 (OUI M1, …ykwm) : TÉMOIN que la Lage est montée — sa phrase de tête, l'une OU l'autre branche de Lage.jsx (l.358-364) : le banc lit
    // l'HORLOGE RÉELLE et le monde de banc a des Schichten certains jours. Le fait F1 reste prouvé par la ligne suivante, inchangée.
    expect(t, "la Lage s'affiche avec sa phrase du jour").toMatch(/Hier siehst du, was heute ist|Heute arbeite[tn] \d+ (Person|Leute) auf \d+ Baustellen?\./);
    expect(t, "Lage : dokument_auffaelligkeit reste « nicht gemessen »").not.toContain(UNGEMESSEN);
  }, 60000);

  it("F1 · la recherche globale ne renvoie pas une « Entscheidung » non mesurée", async () => {
    await page.keyboard.press("Control+k"); await page.waitForTimeout(800);
    await page.keyboard.type("Dokumente"); await page.waitForTimeout(1500);
    const t = await text();
    await page.keyboard.press("Escape");
    expect(t).toContain("Suche in der ganzen App");
    expect(t).not.toContain(UNGEMESSEN);
  }, 60000);
});
