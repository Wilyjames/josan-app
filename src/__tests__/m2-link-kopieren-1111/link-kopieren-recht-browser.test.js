// ============================================================
//  LINK KOPIEREN (11.11.2026, M2.fix-app-a) — décision du propriétaire (bus …a6t4) :
//  un lien copié OUVRE L'ÉCRAN NOMMÉ si le profil y a droit ; sinon l'accueil, comme
//  avant. Le droit est jugé AVANT d'ouvrir : l'écran refusé ne se peint jamais.
//
//  AU NAVIGATEUR, la chaîne réelle : l'app CONSTRUITE (vite build, staging factice),
//  le monde de banc PGlite (scripts/r33/boot-bank, RLS par compte), réseau coupé hors
//  127.0.0.1. ① Teamleiter sur « Verlauf » clique « 🔗 Link kopieren » : on lit le
//  presse-papiers. ② Ce lien dans un onglet NEUF (contexte sans session) → connexion
//  → « Verlauf » s'ouvre. ③ Einsatzleiter (pas de « finanzen ») ouvre le lien de
//  Kosten & Erlöse → connexion → l'accueil ; l'écran n'est JAMAIS monté (observateur
//  posé avant le premier script). ④ Témoin de la décision du 05.11 : le chemin nu
//  (rechargement) repart de l'accueil.
//  Le banc reconstruit l'app à chaque passage (≈ 10 s) dans $BANK_TMP.
//
//  RÉÉCRITURE DÉCLARÉE (M2.chef-preuves, 12.11.2026, ordre de M2 06:22Z, ZÉRO ROUGE / alerte A …mr93) :
//  (a) le build se fait avec un env SANS VITE_SUPABASE_URL_PRODUKTION / _KEY_PRODUKTION ni
//      SUPABASE_ACCESS_TOKEN : même si l'hôte était lu « produktion », aucune adresse de la prod n'est cuite ;
//  (b) routeWebSocket refuse tout websocket hors du faux serveur (wss://bank.supabase.co) : il est fermé
//      sans jamais être relié, et noté dans `fremd` ;
//  (c) ④ vérifie en plus qu'aucun websocket n'a été tenté hors du faux serveur.
//  Avant : 11 appels à expect ; après : 12. Rien d'autre ne change.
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
const DIST = path.join(process.env.BANK_TMP || os.tmpdir(), "josan-link-kopieren-dist");
const FAKE = "https://bank.supabase.co";

let server, browser, db, APP, rest, fremd = [];

beforeAll(async () => {
  const sauber = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^VITE_SUPABASE_(URL|KEY)(_PRODUKTION)?$/.test(k) && k !== "SUPABASE_ACCESS_TOKEN"));
  execFileSync("npx", ["vite", "build", "--outDir", DIST, "--emptyOutDir"], { cwd: WURZEL, stdio: ["ignore", "ignore", "inherit"],
    env: { ...sauber, NODE_ENV: "production", VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" } });
  ({ db } = await weltBauen({ log: () => {} }));
  server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(DIST, p);
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    const typ = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" }[path.extname(f)];
    res.writeHead(200, { "content-type": typ || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  APP = `http://bank.staging.localhost:${server.address().port}`;
  rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
  browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
}, 300000);
afterAll(async () => { if (browser) await browser.close(); if (server) server.close(); });

/** Un onglet NEUF : contexte sans session ni stockage, observateur des écrans montés posé avant tout script. */
async function onglet() {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, serviceWorkers: "block" });
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: APP });
  await ctx.addInitScript(() => {
    window.__gemountet = [];
    const sieh = () => { for (const e of document.querySelectorAll("[data-anker]")) { const a = e.getAttribute("data-anker"); if (!window.__gemountet.includes(a)) window.__gemountet.push(a); } };
    new MutationObserver(sieh).observe(document, { childList: true, subtree: true });
  });
  await ctx.routeWebSocket(/.*/, (ws) => { if (!ws.url().startsWith(FAKE.replace(/^https/, "wss"))) { fremd.push("ws:" + ws.url().slice(0, 100)); return ws.close(); } ws.onMessage((roh) => {
    let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const resp = event === "phx_join" ? { postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) } : {};
    ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
  }); });
  await ctx.route("**/*", async (route) => {
    const r = route.request(); const url = r.url();
    if (url.startsWith(APP)) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 100)); return route.abort(); }
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
  });
  return { ctx, page: await ctx.newPage() };
}
/** Ouvre `url` dans l'onglet, se connecte avec le profil, attend la coque. */
async function ankommen(page, url, drole) {
  const konto = KONTEN.find((k) => k.drole === drole);
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 60000 });
  await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForFunction(() => !document.querySelector(".boot") && document.querySelector("nav"), null, { timeout: 90000 });
  await page.waitForTimeout(3500);
}
const ort = (page) => page.evaluate(() => ({ pfad: location.pathname, query: location.search, gemountet: window.__gemountet.slice() }));

describe("Link kopieren · l'écran nommé s'ouvre avec le droit, l'accueil sinon, sans fuite", () => {
  let kopiert = null;

  it("① Teamleiter sur Verlauf : « Link kopieren » copie le lien marqué de Verlauf", async () => {
    const { ctx, page } = await onglet();
    await ankommen(page, APP + "/", "teamleiter");
    await page.evaluate(() => { history.pushState({ josanOrt: "/verlauf" }, "", "/verlauf"); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: "/verlauf" } })); });
    await page.waitForSelector('[data-anker="verlauf"]', { timeout: 30000 });
    await page.locator('[title="Link kopieren"]').first().click();
    await page.waitForTimeout(800);
    kopiert = await page.evaluate(() => navigator.clipboard.readText());
    expect(kopiert).toBe(APP + "/?ort=" + encodeURIComponent("/verlauf"));
    await ctx.close();
  }, 180000);

  it("② ce lien, onglet neuf, connexion Teamleiter → « Verlauf » s'ouvre, la marque est effacée", async () => {
    expect(kopiert, "① n'a rien copié").toBeTruthy();
    const { ctx, page } = await onglet();
    await ankommen(page, kopiert, "teamleiter");
    await page.waitForSelector('[data-anker="verlauf"]', { timeout: 30000 });
    const o = await ort(page);
    expect(o.pfad).toBe("/verlauf");
    expect(o.query).not.toContain("ort=");
    await ctx.close();
  }, 180000);

  it("③ pas de droit → accueil : Einsatzleiter ouvre le lien de Kosten & Erlöse, l'écran n'est jamais monté", async () => {
    const { ctx, page } = await onglet();
    await ankommen(page, APP + "/?ort=" + encodeURIComponent("/finanzen"), "einsatzleiter");
    const o = await ort(page);
    expect(o.gemountet, "l'écran refusé s'est peint").not.toContain("finanzen");
    expect(o.pfad).not.toBe("/finanzen");
    expect(o.query).not.toContain("ort=");
    expect(await page.locator('[data-anker="finanzen"]').count()).toBe(0);
    await ctx.close();
  }, 180000);

  it("④ témoin (décision du 05.11) : le chemin nu /verlauf, onglet neuf, repart de l'accueil", async () => {
    const { ctx, page } = await onglet();
    await ankommen(page, APP + "/verlauf", "teamleiter");
    const o = await ort(page);
    expect(o.pfad).not.toBe("/verlauf");
    expect(o.gemountet).not.toContain("verlauf");
    expect(fremd.filter((u) => u.startsWith("ws:")), "websocket hors du faux serveur").toEqual([]);
    expect(fremd).toEqual([]);
    await ctx.close();
  }, 180000);
});
