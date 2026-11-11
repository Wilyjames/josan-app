// ROUGE VOULU : quatre fautes de l'écran « Lohnabrechnungen » (profil Lohnbuchhaltung) — à verdir par la correction dans src/legacy/App.jsx (LohnView, l.13853-13927)
// ============================================================
//  PARCOURS 056 (11.11.2026) — Lohnbuchhaltung · Dokumente (dépôt des
//  bulletins). Banc NAVIGATEUR sur le build de prod : monde de banc
//  scripts/r33/boot-bank (PGlite, toutes les migrations, PgRest, RLS par
//  compte), compte p-rolle-lohn@bank.test, aucun réseau hors 127.0.0.1.
//  Données inventées (demoData).
//
//  ① « Abgelegte Abrechnungen » est groupé par `maId` et AFFICHE la clé
//     (`grouped[l.maId||l.name]`, l.13880 ; `.dayname{name}` l.13927) : en
//     tête l'identifiant interne (« BERTIL-BORNEMANN » ici, une id
//     aléatoire en prod), et la recherche `passt(name)` (l.13926) compare la
//     CLÉ : taper le nom complet « Bertil Bornemann » vide la liste.
//  ② Double tap sur « Hochladen » : deux fichiers, DEUX cloches « Deine
//     Lohnabrechnung ist da » au salarié, et `setLohn([...lohn, …])`
//     (l.13860, valeur du rendu) fait écraser la première entrée par la
//     seconde : une cloche pointe vers un bulletin qui n'est pas listé.
//  ③ Un .txt passe pour une Lohnabrechnung (« PDF oder Foto » promis ; aucun
//     contrôle de type dans `up`, l.13854-13856).
//  ④ La boîte « Diese Lohnabrechnung löschen? » écrit « 2026-11 » au lieu de
//     « November 2026 » (l.13876 : `l.monat` brut).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import os from "node:os";
import http from "node:http";
import path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const FAKE = "https://bank.supabase.co";
let server, browser, db, KONTEN, PASSWORT, PgRest, APP, PORT, tmp;
const fremd = [];

beforeAll(async () => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "p056-"));
  const DIST = path.join(tmp, "dist");
  const umwelt = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(VITEST|VITE_|NODE_ENV$|TEST$)/.test(k)));   // le build de prod, pas celui du banc
  execSync(`npx vite build --outDir ${JSON.stringify(DIST)} --emptyOutDir`, { cwd: WURZEL, stdio: ["ignore", "ignore", "pipe"],
    env: { ...umwelt, NODE_ENV: "production", VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" } });
  const welt = await import("../../../scripts/r33/boot-bank/welt.mjs");
  ({ PgRest } = await import("../../../scripts/r33/boot-bank/pgrest.mjs"));
  ({ KONTEN, PASSWORT } = welt);
  const alt = process.cwd(); process.chdir(WURZEL);
  try { ({ db } = await welt.weltBauen({})); } finally { process.chdir(alt); }
  server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname); let f = path.join(DIST, p);
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    const typ = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json" }[path.extname(f)];
    res.writeHead(200, { "content-type": typ || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  PORT = server.address().port; APP = `http://bank.staging.localhost:${PORT}/`;
  browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
  for (const [n, inhalt] of [["probe.pdf", "%PDF-1.4\n%%EOF\n"], ["probe2.pdf", "%PDF-1.4\n% zwei\n%%EOF\n"], ["notiz.txt", "hallo\n"]]) fs.writeFileSync(path.join(tmp, n), inhalt);
}, 300000);
afterAll(async () => { if (browser) await browser.close(); if (server) server.close(); if (tmp) fs.rmSync(tmp, { recursive: true, force: true }); });

async function lohnSeite() {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
  const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const a = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") a({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
    else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") a({}); }); });
  await ctx.route("**/*", async (route) => { const r = route.request(); const url = r.url();
    if (url.startsWith(`http://bank.staging.localhost:${PORT}`)) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(url); return route.abort(); }
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }); });
  const page = await ctx.newPage();
  await page.goto(APP, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 60000 });
  await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  const k = KONTEN.find((x) => x.drole === "lohn");
  await page.fill("input[type=email]", k.email); await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForSelector("nav", { timeout: 60000 });
  await expect.poll(() => page.evaluate(() => { const el = [...document.querySelectorAll("nav button, nav a")].find((b) => b.innerText.trim().split("\n")[0].trim() === "Lohnabrechnungen"); if (el) el.click(); return !!document.querySelector(".rf-lohnabr .lohn-up"); }), { timeout: 60000 }).toBe(true);
  return { page, ctx };
}
const lohnZeilen = async () => JSON.parse((await db.query("select value from public.app_state where key = 'state:lohn'")).rows[0]?.value || "[]");
const glocken = async (maId) => JSON.parse((await db.query("select value from public.app_state where key = 'state:notifv2'")).rows[0]?.value || "[]").filter((n) => n.an === "ma:" + maId && n.typ === "lohn_abrechnung");
const hochladen = async (page, datei, { doppelt = false } = {}) => {
  await page.locator(".rf-lohnabr input[type=file]").setInputFiles(path.join(tmp, datei));
  if (doppelt) await page.locator(".rf-lohnabr .lohn-up").dblclick(); else await page.locator(".rf-lohnabr .lohn-up").click();
};

describe("Parcours 056 · Lohnbuchhaltung · Lohnabrechnungen", () => {
  it("① la liste nomme la personne, et la recherche par le nom complet la retrouve", async () => {
    const { page, ctx } = await lohnSeite();
    const vorher = (await lohnZeilen()).length;
    await hochladen(page, "probe.pdf");
    await expect.poll(async () => (await lohnZeilen()).length, { timeout: 20000 }).toBe(vorher + 1);
    const ma = (await lohnZeilen()).at(-1);
    const kopf = page.locator(".rf-lohnabr .dayblk .dayname").first();
    await expect.poll(() => kopf.count(), { timeout: 10000 }).toBe(1);
    expect((await kopf.textContent()).trim(), "en-tête : le nom, pas la clé interne « " + ma.maId + " »").toBe(ma.name);
    await page.locator(".rf-lohnabr input.search").fill(ma.name);
    await page.waitForTimeout(400);
    expect(await page.locator(".rf-lohnabr .dayblk").count(), "recherche « " + ma.name + " » : le bulletin reste listé").toBeGreaterThan(0);
    await ctx.close();
  }, 180000);

  it("② double tap sur « Hochladen » : un seul bulletin, une seule cloche", async () => {
    const { page, ctx } = await lohnSeite();
    const ma = (await lohnZeilen()).at(-1)?.maId || "bertil-bornemann";
    const z0 = (await lohnZeilen()).length, g0 = (await glocken(ma)).length;
    await hochladen(page, "probe2.pdf", { doppelt: true });
    await page.waitForTimeout(5000);
    const neu = (await lohnZeilen()).slice(z0);
    const neueGlocken = (await glocken(ma)).slice(g0);
    expect(neu.length, "un geste, un bulletin").toBe(1);
    expect(neueGlocken.length, "un bulletin, une cloche « Deine Lohnabrechnung ist da »").toBe(1);
    expect(neueGlocken[0].id, "la cloche pointe sur le bulletin listé").toContain(neu[0].fileId);
    await ctx.close();
  }, 180000);

  it("③ un fichier texte n'est pas accepté comme Lohnabrechnung (« PDF oder Foto »)", async () => {
    const { page, ctx } = await lohnSeite();
    const z0 = (await lohnZeilen()).length;
    await hochladen(page, "notiz.txt");
    await page.waitForTimeout(3000);
    expect((await lohnZeilen()).length, "notiz.txt ne devient pas un bulletin").toBe(z0);
    await ctx.close();
  }, 180000);

  it("④ la boîte de suppression nomme le mois en allemand", async () => {
    const { page, ctx } = await lohnSeite();
    await expect.poll(() => page.locator(".rf-lohnabr .drow .edp-del").count(), { timeout: 20000 }).toBeGreaterThan(0);
    await page.locator(".rf-lohnabr .drow .edp-del").first().click();
    const box = page.locator("[role=dialog], [role=alertdialog]").filter({ hasText: "Lohnabrechnung löschen" }).first();
    await expect.poll(() => box.count(), { timeout: 10000 }).toBe(1);
    const t = await box.innerText();
    expect(t, "« 2026-11 » est la clé du magasin").not.toMatch(/\b20\d\d-\d\d\b/);
    await page.getByRole("button", { name: "Abbrechen" }).click();
    expect(fremd, "aucun réseau hors du banc").toEqual([]);
    await ctx.close();
  }, 180000);
});
