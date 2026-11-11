// ROUGE VOULU : dans la grille du Wochenplan, la carte d'une Schicht ne marque pas la personne gesperrt (Pflicht-Nachweis échu) — à verdir par la correction dans src/legacy/App.jsx (WochenboardGrid l.6484, l.6545, l.6723 ; PlanEdit l.11955)
/* global process */
// ============================================================
//  PARCOURS 026 (11.11.2026) — Einsatzleiter · Sperre · Wochenplan.
//
//  JOUÉ DANS L'APP : Disposition › Wochenplan (vues Übersicht, Normal,
//  Detail). Une personne porte un Pflicht-Nachweis échu et tient trois
//  Schichten de la semaine. La grille la montre EXACTEMENT comme les autres
//  (« SI Dorian Hellmann 🚗 ») : ni signe, ni title. Le seul indice est le
//  bandeau « Planungsqualität · 3 × Testschein Pflicht », dont le title
//  nomme la Baustelle et les jours mais pas la personne. Il faut ouvrir
//  chaque Schicht pour lire « ⚙ 69 % · Kritisch — Dorian Hellmann:
//  Testschein Pflicht (abgelaufen · 01.11.26) ». La grille marque pourtant
//  déjà la Bestätigung (couleur), l'Auto (🚗) et l'Unterkunft (🏠) de chaque
//  nom (`WochenboardGrid`, App.jsx l.6539-6545, rendu l.6723) : la Sperre,
//  que la porte calcule pour la même cellule (`tuer`, l.7870, déjà lue par
//  la Bereitschaft l.10104), n'y passe pas.
//
//  BANC : l'app ENTIÈRE (serveur Vite, mode staging simulé), le monde de banc
//  local (scripts/r33/boot-bank : PGlite + toutes les migrations + PgRest),
//  Chromium, AUCUN réseau hors 127.0.0.1 / hôte de banc. Compte
//  einsatzleiter. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
let server, browser, db, KONTEN, PASSWORT, PgRest, APP, ma;
const fremd = [];

beforeAll(async () => {
  Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_MA_SCHLANK: "aus" });
  const { createServer } = await import("vite");
  const { chromium } = await import("playwright");
  ({ PgRest } = await import("../../../scripts/r33/boot-bank/pgrest.mjs"));
  const w = await import("../../../scripts/r33/boot-bank/welt.mjs");
  KONTEN = w.KONTEN; PASSWORT = w.PASSWORT;
  ({ db } = await w.weltBauen({ log: () => {} }));
  const sd = JSON.parse((await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0].value);
  ma = sd.mitarbeiter[0];
  const abgelaufen = new Date(Date.now() - 10 * 86400000).toISOString().slice(0, 10);
  await db.query("insert into public.app_state (key, value, version) values ('state:verwaltung', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ dokumentTypen: [{ id: "t-p026", name: "Testschein Pflicht", kategorie: "schein", pflicht: true, warnungTage: [30, 7], voraussetzungFuerFunktionen: [] }],
      maDokumente: [{ id: "d-p026", mitarbeiterId: String(ma.id), typId: "t-p026", ausgestelltAm: "2024-01-01", ablaufAm: abgelaufen,
        pruefung: { status: "geprueft", wer: "Bank Kontrolle", am: "2026-01-02T08:00:00.000Z" }, deletedAt: null, createdAt: "2024-01-02T08:00:00.000Z" }],
      schulungen: [], kostenPositionen: [], urlaubKonto: {}, maFunktionen: {}, psaArtikel: [], psaBestellungen: [] })]);
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", mode: "production",
    server: { port: 0, host: "127.0.0.1", hmr: false, allowedHosts: [HOST] } });
  await server.listen();
  APP = `http://${HOST}:${server.httpServer.address().port}/`;
  browser = await chromium.launch({ args: [`--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
}, 400000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); if (db) await db.close(); });

async function anmelden(drole) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
  const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const resp = event === "phx_join" ? { postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) } : {};
    ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } })); }); });
  await ctx.route("**/*", async (route) => { const r = route.request(); const url = r.url();
    if (url.startsWith(APP.slice(0, -1))) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 120)); return route.abort(); }
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }); });
  const page = await ctx.newPage();
  const k = KONTEN.find((x) => x.drole === drole);
  await page.goto(APP, { waitUntil: "load" });
  await page.waitForSelector("input[type=email]", { timeout: 240000 });
  await page.getByText("Disposition", { exact: true }).first().click();
  await page.fill("input[type=email]", k.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForSelector('[data-anker="start.alle"]', { timeout: 240000 });
  return { ctx, page };
}
const klick = (page, name) => page.evaluate((n) => { const b = [...document.querySelectorAll("button,a")].find((e) => e.innerText && e.innerText.trim().split("\n")[0].trim() === n); if (b) b.click(); return !!b; }, name);

describe("Parcours 026 · la grille du Wochenplan marque la personne gesperrt", () => {
  it("une Schicht tenue par une personne au Pflicht-Nachweis échu : sa carte le dit (title avec le motif)", async () => {
    const { ctx, page } = await anmelden("einsatzleiter");
    await page.waitForTimeout(3000);
    expect(await klick(page, "Disposition")).toBe(true);
    await page.waitForTimeout(2500);
    expect(await klick(page, "Wochenplan")).toBe(true);
    await page.waitForSelector(".wm-card", { timeout: 60000 });
    await page.waitForTimeout(3000);
    // contre-épreuve : la même session SAIT que la personne est gesperrt (bandeau Planungsqualität)
    const banner = await page.locator("button.linkbtn").filter({ hasText: "Testschein Pflicht" }).allInnerTexts();
    expect(banner.join(" "), "Planungsqualität nomme la pièce échue").toMatch(/× Testschein Pflicht/);
    const karten = await page.locator(".wm-card").evaluateAll((l, nm) => l.filter((k) => k.innerText.includes(nm)).map((k) => k.outerHTML), ma.name);
    expect(karten.length, "la personne tient au moins une Schicht visible").toBeGreaterThan(0);
    expect(karten.some((h) => h.includes("Testschein Pflicht")), "au moins une carte de la personne nomme la Sperre").toBe(true);
    expect(fremd, "aucune requête hors banc").toEqual([]);
    await ctx.close();
  }, 400000);
});
