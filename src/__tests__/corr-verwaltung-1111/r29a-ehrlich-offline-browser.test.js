// ============================================================
//  R29A-7 (11.11.2026, revue de VerwaltungBereich.jsx) — HORS LIGNE, « ✓ … gespeichert » MENTAIT.
//  P096-09 avait rendu honnête le seul « Speichern » des Dokumente : la saisie restée sur
//  l'appareil dit « Noch nicht gesendet … » (⚠). Les gestes voisins — Kostenposition,
//  Schulung — affichaient toujours « ✓ … gespeichert » pour une écriture qui n'a pas quitté
//  l'appareil. Banc NAVIGATEUR : le vrai écran, magasin en mémoire (setDemo), réseau coupé
//  par Playwright (`navigator.onLine === false`), aucun réseau hors 127.0.0.1. Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SEITE = "/src/__tests__/corr-verwaltung-1111/browser/bank.html";
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 180000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function oeffnen(view) {
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 }, locale: "de-DE", timezoneId: "Europe/Berlin" });
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); return r.abort(); });
  await page.goto(basis + SEITE + "?szene=basis&view=" + view);
  await page.waitForSelector('[data-anker="bank.bereit"]', { timeout: 120000 });
  await page.waitForTimeout(500);
  return { page, fehler };
}
const toasts = (page) => page.evaluate(() => window.__bank.toasts);

describe("R29A-7 · hors ligne, aucun geste ne dit « ✓ gespeichert »", () => {
  it("Kostenposition : « Noch nicht gesendet » (⚠), pas « ✓ Kostenposition gespeichert »", async () => {
    const { page, fehler } = await oeffnen("kosten");
    await page.locator("button.kos-akt").first().click();
    await page.locator('[data-anker="verwaltung-kosten-erfassen"] input.kos-betrag').fill("12,50");
    await page.context().setOffline(true);
    await page.locator('[data-anker="verwaltung-kosten-erfassen"] button.btn-prim').click();
    await expect.poll(() => toasts(page).then((t) => t.length), { timeout: 10000 }).toBeGreaterThan(0);
    const t = await toasts(page);
    expect(t.map((x) => x.t).join("|")).not.toContain("Kostenposition gespeichert");
    expect(t[0].t).toContain("Noch nicht gesendet");
    expect(t[0].art).toBe("warn");
    expect(fehler).toEqual([]);
    await page.close();
  }, 180000);

  it("source : chaque mot de succès de ces gestes passe par la garde (retenu ⛔ / hors ligne ⚠)", () => {
    const zeilen = readFileSync(path.join(WURZEL, "src/modules/verwaltung/components/VerwaltungBereich.jsx"), "utf8").split("\n");
    const WORTE = ['"Funktionen gespeichert"', 'tt("Dokument entfernt")', '"Kontrolle gespeichert — im Verlauf dokumentiert"', '"✓ " + tt("Schulung gespeichert")',
      'tt("Schulung entfernt — im Papierkorb")', '"Schulung als bezahlt markiert ✓"', '"Verpflegung gespeichert"', '"Kostenposition gespeichert"',
      'tt("Kostenposition entfernt")', '"Medizinisches Dokument gespeichert"', '"🗑 " + tt("Dokument gelöscht")'];
    for (const w of WORTE) {
      const z = zeilen.filter((l) => l.includes(w) && /toast|sagErfolg|ehrlichMelden/.test(l));
      expect(z.length, w).toBeGreaterThan(0);
      for (const l of z) expect(/sagErfolg|ehrlichMelden|offlineOderFile\(\)/.test(l), w + " : " + l.trim().slice(0, 120)).toBe(true);
    }
  });
});

//  R29A-8 — LECTURE TOMBÉE DIT « Noch keine Dokumente ». `dokGelesen` (l.970) est déjà calculé et
//  rend les pastilles honnêtes (V1), mais la ligne vide de la liste ne le lisait pas : un magasin non
//  lu ou une lecture tombée disait au bureau que l'homme n'a AUCUN document.
async function szene(name) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, locale: "de-DE", timezoneId: "Europe/Berlin" });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); return r.abort(); });
  await page.goto(basis + SEITE + "?szene=" + name);
  await page.waitForSelector('[data-anker="bank.bereit"]', { timeout: 120000 });
  await page.waitForTimeout(500);
  return page;
}
describe("R29A-8 · liste des documents : non lu ≠ vide", () => {
  for (const name of ["gefallen", "stumm"]) it(`${name} : pas « Noch keine Dokumente », mais « Konnte nicht geladen werden » + « Erneut laden »`, async () => {
    const page = await szene(name);
    const text = await page.locator('[data-anker="bank.bereit"]').innerText();
    expect(text).not.toContain("Noch keine Dokumente für diesen Mitarbeiter.");
    expect(text).toContain("Konnte nicht geladen werden");
    await page.close();
  }, 180000);
  it("témoin : lu et vide → « Noch keine Dokumente für diesen Mitarbeiter. »", async () => {
    const page = await szene("gelesen");
    expect(await page.locator('[data-anker="bank.bereit"]').innerText()).toContain("Noch keine Dokumente für diesen Mitarbeiter.");
    await page.close();
  }, 180000);
});

//  R29A-9 — Urlaubskonto : `state:antraege` NON LU (repli []) comptait ZÉRO jour pris : le Rest
//  affichait le droit entier (24) sans un mot. Échec ≠ absence (n°57/165/339) : le bandeau le dit et
//  le Rest se lit « — » tant que les Anträge (ou les Bürotage) ne sont pas lus.
describe("R29A-9 · Urlaubskonto : Anträge non lus → aucun Rest affirmé", () => {
  it("bandeau « nicht gelesen » et Rest « — », pas 24", async () => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, locale: "de-DE", timezoneId: "Europe/Berlin" });
    await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); return r.abort(); });
    await page.goto(basis + SEITE + "?szene=urlaubgefallen&view=urlaubverw");
    await page.waitForSelector('[data-anker="bank.bereit"]', { timeout: 120000 });
    await page.waitForTimeout(800);
    const text = await page.locator('[data-anker="bank.bereit"]').innerText();
    expect(text).toContain("nicht gelesen");
    const rest = await page.locator('tr[data-such-key="urlaub:m-anna"] td.r.b').first().innerText();
    expect(rest.trim()).toBe("—");
    await page.close();
  }, 180000);
});

//  R29A-11 — même faute que R29A-8 sur quatre autres listes : lecture de `state:verwaltung` tombée
//  (repli LEER, hooks.js:27) → « Noch keine Schulungen erfasst. », « Noch keine Kostenpositionen. »,
//  « Keine medizinischen Dokumente. », « Noch keine Bestellung. ».
describe("R29A-11 · Schulungen, Kosten, Medizin, PSA : non lu ≠ vide", () => {
  const FAELLE = [["schulungen", "Noch keine Schulungen erfasst."], ["kosten", "Noch keine Kostenpositionen."],
    ["medizinisch", "Keine medizinischen Dokumente."], ["psakleidung", "Noch keine Bestellung."]];
  for (const [view, leer] of FAELLE) it(`${view} : pas « ${leer} » sur lecture tombée ; témoin lu-vide`, async () => {
    for (const [name, erwartet] of [["vwgefallen", false], ["basis", true]]) {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, locale: "de-DE", timezoneId: "Europe/Berlin" });
      await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); return r.abort(); });
      await page.goto(basis + SEITE + "?szene=" + name + "&view=" + view);
      await page.waitForSelector('[data-anker="bank.bereit"]', { timeout: 120000 });
      await page.waitForTimeout(600);
      const text = await page.locator('[data-anker="bank.bereit"]').innerText();
      expect(text.includes(leer), name + " / " + view).toBe(erwartet);
      if (!erwartet) expect(text).toContain("Konnte nicht geladen werden");
      await page.close();
    }
  }, 240000);
});

//  R29A-12 — n°7 de la revue : Dokumenttyp (enregistrer, retirer), Urlaubskonto, PSA (article,
//  commande, livraison, retraits) disaient leur succès sans la garde ; et un double tap sur
//  « Speichern » d'un type NEUF disait « ✓ gespeichert » puis « Dokumenttyp bereits vorhanden ».
describe("R29A-12 · Dokumenttyp, Urlaubskonto, PSA", () => {
  it("source : les huit mots de succès passent par la garde", () => {
    const zeilen = readFileSync(path.join(WURZEL, "src/modules/verwaltung/components/VerwaltungBereich.jsx"), "utf8").split("\n");
    for (const w of ['"Dokumenttyp gespeichert"', '"Dokumenttyp entfernt — im Papierkorb"', '"Urlaubskonto gespeichert"', '"PSA-Artikel gespeichert"',
      '"PSA-Artikel entfernt — im Papierkorb"', '"Bestellung gespeichert"', '"Geliefert — Bestand & Kosten gebucht"', '"Bestellung entfernt — im Papierkorb"']) {
      const z = zeilen.filter((l) => l.includes(w));
      expect(z.length, w).toBeGreaterThan(0);
      for (const l of z) expect(/sagErfolg|ehrlichMelden/.test(l), w + " : " + l.trim().slice(0, 120)).toBe(true);
    }
  });
  it("double tap sur « Speichern » d'un type neuf : un seul message, aucun « bereits vorhanden »", async () => {
    const { page, fehler } = await oeffnen("dokumente");
    await page.getByRole("button", { name: "＋ Typ" }).first().click();
    await page.locator("label", { hasText: "Name" }).locator("input.inp").first().fill("Probeschein Doppeltipp");
    const knopf = page.locator("button.btn-prim.fp-einst-btn", { hasText: "Speichern" }).first();
    await knopf.evaluate((b) => { b.click(); b.click(); });
    await page.waitForTimeout(1500);
    const t = (await toasts(page)).map((x) => x.t);
    expect(t.join("|")).not.toContain("bereits vorhanden");
    expect(t.filter((x) => x.includes("Dokumenttyp gespeichert")).length).toBe(1);
    expect(fehler).toEqual([]);
    await page.close();
  }, 180000);
});

//  R29A-13 — le journal des accès médicaux datait chaque ouverture dans le fuseau de l'APPAREIL
//  (`toLocaleString(activeLocale())`) : un poste réglé ailleurs décalait l'heure d'un accès Art. 9.
describe("R29A-13 · Zugriffe médicaux à l'heure de Berlin", () => {
  it("source : la cellule « Zeitpunkt » passe par berlinZeit", () => {
    const zeile = readFileSync(path.join(WURZEL, "src/modules/verwaltung/components/VerwaltungBereich.jsx"), "utf8").split("\n").find((l) => l.includes('data-lbl={tt("Zeitpunkt")}'));
    expect(zeile).toContain("berlinZeit(z.ts)");
    expect(zeile).not.toContain("toLocaleString");
  });
});
