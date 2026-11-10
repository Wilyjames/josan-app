// ROUGE VOULU : la Lage (écran d'arrivée) de la Verwaltung dit « Mitarbeiter nicht planbar … — nicht gemessen » alors que l'écran Dokumente nomme la personne gesperrt — à verdir par la correction dans src/legacy/App.jsx (menueWeltBau, l.4524-4574 : la source `maNichtPlanbar` n'y est jamais fournie)
/* global process */
// ============================================================
//  PARCOURS 046 (11.11.2026) — Verwaltung · Sperre.
//
//  La règle `ma_nicht_planbar` (lib/entscheidungen.js l.297-303) a pour
//  PROPRIÉTAIRE la Verwaltung (`besitzer: "verwaltung"`, `ziel: "dokumente"`).
//  Depuis le 07.10 la Lage est l'écran d'arrivée de chaque profil
//  (roles.js#startAnsicht). Or le monde de la coque (`menueWeltBau`,
//  App.jsx l.4524) ne pose JAMAIS `maNichtPlanbar` — seuls GfCockpit (l.337)
//  et TeamleiterBereich (l.146) la calculent. La première tâche de la
//  Verwaltung reste donc « nicht gemessen » pour toujours sur son accueil,
//  même quand une personne est gesperrt et que la coque a déjà lu les pièces
//  (`vwSchale`, App.jsx l.4492, lu pour les phrases du plan l.4516-4517).
//
//  BANC : l'app ENTIÈRE (serveur Vite, mode staging simulé), le monde de banc
//  local (scripts/r33/boot-bank : PGlite + toutes les migrations + PgRest),
//  Chromium, AUCUN réseau hors 127.0.0.1 / hôte de banc. La Verwaltung se
//  connecte ; une personne du monde porte un Pflicht-Nachweis échu.
//  DONNÉES INVENTÉES.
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
  // une personne du monde porte un Pflicht-Nachweis échu depuis le 01.11.2026
  await db.query("insert into public.app_state (key, value, version) values ('state:verwaltung', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ dokumentTypen: [{ id: "t-p046", name: "Testschein Pflicht", kategorie: "schein", pflicht: true, warnungTage: [30, 7], voraussetzungFuerFunktionen: [] }],
      maDokumente: [{ id: "d-p046", mitarbeiterId: String(ma.id), typId: "t-p046", ausgestelltAm: "2024-01-01", ablaufAm: "2026-11-01",
        pruefung: { status: "geprueft", wer: "Kurt Kontrolle", am: "2026-01-02T08:00:00.000Z" }, deletedAt: null, createdAt: "2024-01-02T08:00:00.000Z" }],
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

describe("Parcours 046 · die Lage der Verwaltung misst « nicht planbar »", () => {
  it("eine Person ist gesperrt (Pflicht-Nachweis abgelaufen) : die Lage nennt die Aufgabe, nicht « nicht gemessen »", async () => {
    const { ctx, page } = await anmelden("verwaltung");
    // la coque a eu le temps de lire les pièces (vwSchale) et le catalogue
    await page.waitForTimeout(6000);
    const stumm = await page.locator('[data-anker="start.aufgaben.stumm"]').allInnerTexts();
    const kacheln = await page.locator('[data-anker="start.kachel"]').evaluateAll((l) => l.map((e) => e.getAttribute("data-regel")));
    // contre-épreuve : l'écran Dokumente de la même session nomme bien la personne
    await page.getByRole("button", { name: "Personal" }).first().click();
    await page.waitForTimeout(800);
    await page.getByText("Dokumente & Befähigungen").first().click().catch(() => {});
    await page.waitForSelector('[data-anker="verwaltung-radare-dokumente"]', { timeout: 60000 });
    const radar = await page.locator('[data-anker="verwaltung-radare-dokumente"]').innerText();
    expect(radar, "Dokumente : la personne est gesperrt").toContain(ma.name);
    expect(stumm.join(" "), "Lage : la règle de la Verwaltung n'est pas « nicht gemessen »").not.toContain("Mitarbeiter nicht planbar");
    expect(kacheln, "Lage : la tâche « ma_nicht_planbar » est listée").toContain("ma_nicht_planbar");
    await ctx.close();
  }, 400000);
});
