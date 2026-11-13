/* global process */
// VERT depuis rev-dokumentation 14 (11.11.2026) — l écran refuse « Inhalt anzeigen » hors ligne et le dit (DokumentationBereich.jsx, anzeigen). La part serveur (lectures tombées EN LIGNE, repository.js zusammenstellen) est décrite pour le lot paie : docs/REVUE-1111/dokumentation-hors-perimetre.md.
// ============================================================
//  PARCOURS 088 (11.11.2026) — Material / Lager · Dokumentation (le « Buch »
//  de l'Abteilung Materialwirtschaft) — AU NAVIGATEUR.
//
//  L'app CONSTRUITE (vite build, adresse de staging factice), le monde de
//  banc PGlite (scripts/r33/boot-bank : toutes les migrations, RLS par
//  compte), le compte « p-rolle-material ». Aucune requête ne quitte
//  127.0.0.1. Monde inventé.
//
//  GESTE : Protokoll & Archiv › Dokumentation, le réseau tombe (bandeau
//  « Kein Netz — Du siehst zuletzt geladene Daten »), « 👁 Inhalt anzeigen ».
//
//  OBTENU : le bouton reste « … » ~35 s sans un mot (chaque lecture —
//  dokumentation_regeln, eventlog_*, monatsabschluss, material, plan —
//  repart 4 fois, 1+2+4 s, l'une après l'autre), puis la pièce s'affiche :
//  « 0 Auffälligkeiten · 0 offene Posten … In diesem Zeitraum wurde in dieser
//  Abteilung nichts erfasst. Das Dokument bleibt gültig: es belegt, dass keine
//  Vorgänge vorliegen. » ; « Als PDF herunterladen » et « Senden » s'ouvrent.
//  Téléchargée ou envoyée, cette pièce est NUMÉROTÉE et ARCHIVÉE
//  (DOK-2026-MA-0001-v1) et part chez la Geschäftsführung : un document
//  officiel qui « prouve » l'absence de mouvements que personne n'a lus.
//  `sGet` a bien noté chaque lecture tombée (lib/leseFehler.js), mais
//  `zusammenstellen` ne la regarde pas, et le livre vide se dit « gültig ».
//
//  ATTENDU : aucune pièce ne se dit « gültig … keine Vorgänge » quand ses
//  lectures sont tombées ; PDF et Senden restent fermés ; un mot dit pourquoi.
//
//  Témoin (joué APRÈS) : le réseau revenu, la même pièce s'affiche et s'ouvre.
//  Le banc construit l'app une fois (≈ 15 s) dans $BANK_TMP (défaut tmp).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../scripts/r33/boot-bank/pgrest.mjs";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const TMP = process.env.BANK_TMP || os.tmpdir();
// Un dossier de build PAR FICHIER et PAR ARBRE (zéro-rouge 11.11.2026) : les deux jumeaux
// (.rouge et témoin) construisaient en même temps dans le même dossier (--emptyOutDir) et
// l'un vidait le dist de l'autre ; un dist laissé par un autre arbre était réutilisé tel quel.
const ICI = fileURLToPath(import.meta.url);
const DIST = path.join(TMP, `josan-parcours-088-dist-${path.basename(ICI, ".test.js")}-${createHash("sha1").update(WURZEL).digest("hex").slice(0, 10)}`);
const FAKE = "https://bank.supabase.co";
const BELEGT_NICHTS = "es belegt, dass keine Vorgänge vorliegen";

let server, browser, db, APP, ctx, page, fremd = [];
const netz = { aus: false };
const text = () => page.evaluate(() => document.body.innerText);
const geh = async (pfad, ms = 4000) => {
  await page.evaluate((p) => { history.pushState({ josanOrt: p }, "", p); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: p } })); }, pfad);
  await page.waitForTimeout(ms);
};
const knoepfe = () => page.evaluate(() => Object.fromEntries([...document.querySelectorAll("button")].filter((b) => b.offsetParent)
  .map((b) => [b.innerText.replace(/\s+/g, " ").trim(), !b.disabled]).filter(([t]) => /Inhalt anzeigen|👁 …|Als PDF herunterladen|📨/.test(t))));
const toasts = () => page.evaluate(() => window.__toasts || []);
/** « Inhalt anzeigen », puis on attend que le bouton cesse d'afficher « … » (au plus `max` ms). */
async function anzeigen(max) {
  await page.locator("button", { hasText: "Inhalt anzeigen" }).click();
  const t0 = Date.now();
  await page.waitForFunction(() => ![...document.querySelectorAll("button")].some((b) => b.innerText.includes("👁 …")), null, { timeout: max }).catch(() => {});
  await page.waitForTimeout(800);
  return Date.now() - t0;
}

beforeAll(async () => {
  // toujours reconstruit : jamais un dist d'avant le code joué
  execFileSync("node", ["node_modules/vite/bin/vite.js", "build", "--outDir", DIST, "--emptyOutDir"], { cwd: WURZEL, stdio: ["ignore", "ignore", "inherit"],
    env: { ...process.env, NODE_ENV: "production", VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" } });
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

  const konto = KONTEN.find((k) => k.drole === "material");
  const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
  browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
  ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, serviceWorkers: "block" });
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
    if (netz.aus) return route.abort("internetdisconnected");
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

describe("Parcours 088 · le Lagerist et la Dokumentation de son Abteilung, hors ligne", () => {
  it("hors ligne : aucune pièce « gültig … keine Vorgänge » bâtie sur des lectures tombées ; PDF et Senden restent fermés", async () => {
    await geh("/dokumentation", 3000);   // jamais ouvert dans cette séance : aucune donnée de l'Abteilung en mémoire
    expect(await text()).not.toContain("📘 Materialwirtschaft");
    netz.aus = true; await ctx.setOffline(true); await page.waitForTimeout(1500);
    try {
      expect(await text(), "le bandeau hors ligne de la maison").toContain("Kein Netz");
      await anzeigen(90000);
      const t = await text();
      const k = await knoepfe();
      // LE ROUGE : la pièce « prouve » l'absence de Vorgänge que personne n'a lus…
      expect(t.includes(BELEGT_NICHTS), "une pièce vide bâtie sur des lectures tombées se dit « gültig »").toBe(false);
      // … et elle s'ouvre au téléchargement (numéro, archive) et à l'envoi.
      expect(k["📄 Als PDF herunterladen"], "PDF ouvert sur une pièce non lue").not.toBe(true);
      expect(k["📨 Senden"], "envoi ouvert sur une pièce non lue").not.toBe(true);
      expect((await toasts()).join(" | "), "un mot dit pourquoi").toMatch(/Netz|nicht gelesen|nicht lesbar/);
    } finally { netz.aus = false; await ctx.setOffline(false); }
  }, 150000);
  it("témoin : le réseau revenu, la pièce Materialwirtschaft s'affiche et s'ouvre au PDF et à l'envoi", async () => {
    await geh("/dokumentation", 3000);
    expect(await text()).toContain("DOKUMENTATION DER ABTEILUNG");
    const ms = await anzeigen(20000);
    expect(ms, "en ligne, l'aperçu arrive vite").toBeLessThan(10000);
    expect(await text()).toContain("📘 Materialwirtschaft");
    // P028-2 (rev-dokumentation 15) : le libellé, puis le nombre — plus « 1 Auffälligkeiten », « 1 offene Posten ».
    expect(await text()).toMatch(/Auffälligkeiten: \d+/);
    expect(await text()).toMatch(/Offene Posten: \d+/);
    expect(await text()).not.toMatch(/\b\d+ (Auffälligkeiten|offene Posten)\b/);
    const k = await knoepfe();
    expect(k["📄 Als PDF herunterladen"]).toBe(true);
    expect(fremd).toEqual([]);
  }, 60000);

});
