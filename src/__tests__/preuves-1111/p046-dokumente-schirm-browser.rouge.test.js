// ROUGE VOULU : quatre fautes de l'écran « Dokumente & Befähigungen » (profil Verwaltung) — à verdir par la correction dans src/modules/verwaltung/components/VerwaltungBereich.jsx (①②④) et src/modules/pflichten/components/PflichtenDeckung.jsx (③)
// ============================================================
//  PARCOURS 046 (11.11.2026) — Verwaltung · Dokumente, Pflichten, Sperre.
//  Banc NAVIGATEUR (Chromium + serveur Vite, modèle :
//  src/modules/dispoteam/__tests__/browser) : le VRAI écran, magasin en
//  mémoire (setDemo), aucun réseau hors 127.0.0.1. Données INVENTÉES.
//
//  ① ✎ PUIS NOUVELLE ÉCHÉANCE : LE VIEUX « GEPRÜFT » RESTE.
//     Le magasin veut qu'une pièce dont l'échéance bouge reparte à « noch
//     nicht kontrolliert » (repository.js l.827-847, BUGS-947 S205-2). Mais ✎
//     ouvre le formulaire avec `{ ...d }` (VerwaltungBereich.jsx l.1375) —
//     `pruefung` comprise — et `dokumentSpeichern` lit cette `pruefung` comme
//     un NOUVEAU contrôle : le nom et la date de l'ancien contrôleur restent
//     sous la nouvelle échéance, et la Sperre « ungeprüft » ne tombe jamais.
//  ② UN NOM DE TYPE LONG SANS ESPACE CASSE LE REGISTRE ENTIER.
//     La cellule du nom n'a ni coupure ni borne : elle pousse les colonnes et
//     recouvre ✎/🗑 — plus aucun type ne se modifie ni ne se supprime.
//  ③ « teilweise gedeckt » QUAND RIEN N'EST COUVERT.
//     PflichtenDeckung.jsx l.149-153 : `teilweise` = « au moins un résultat
//     non couvert », sans exiger qu'un seul soit couvert. 0 sur 1 → « teilweise ».
//  ④ « Bitte das Pflichtfeld ausfüllen : Dokumenttyp » — espace avant le
//     deux-points (typographie française) dans un texte allemand
//     (VerwaltungBereich.jsx l.1137).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SEITE = "/src/__tests__/preuves-1111/p046-browser/bank.html";
let server, browser, basis;
const fremd = [];   // aborted, never served (en mode démo, PapierkorbAnsicht tente encore le serveur : la requête est coupée ici)

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 180000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function oeffnen(szene = "basis", breite = 1366, hoehe = 768) {
  const page = await browser.newPage({ viewport: { width: breite, height: hoehe }, locale: "de-DE", timezoneId: "Europe/Berlin" });
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + SEITE + "?szene=" + szene);
  await page.waitForSelector('[data-anker="verwaltung-radare-dokumente"]', { timeout: 120000 });
  return { page, fehler };
}
const person = async (page, name) => {
  await page.locator("text=UNTERLAGENKASTEN").first().scrollIntoViewIfNeeded();
  await page.locator("tr", { hasText: name }).first().click();
  await page.waitForTimeout(400);
};

describe("Parcours 046 · Verwaltung · Dokumente & Befähigungen", () => {
  it("① ✎ + neue Ablauffrist : das Dokument steht wieder auf « noch nicht kontrolliert »", async () => {
    const { page, fehler } = await oeffnen();
    await person(page, "Anna Probe");
    const dok = page.locator('[data-anker="verwaltung.dokument"]').first();
    await expect.poll(() => dok.innerText(), { timeout: 20000 }).toContain("geprüft · Kurt Kontrolle");
    await dok.getByRole("button", { name: "✎" }).click();
    const F = '[data-anker="verwaltung.dokument-form"]';
    await page.locator(F + " input[type=date]").nth(1).fill("2028-06-30");
    await page.locator('[data-anker="verwaltung.dokument-speichern"]').click();
    await expect.poll(() => page.evaluate(() => window.__bank.toasts.map((t) => t.t).join("|")), { timeout: 20000 }).toContain("Dokument gespeichert");
    const nachher = await page.locator('[data-anker="verwaltung.dokument"]').first().innerText();
    expect(nachher).toContain("30.06.28");
    // l'ancien contrôle ne couvre pas la nouvelle échéance
    expect(nachher, "le contrôle de Kurt Kontrolle (01.10.2026) portait sur l'échéance 31.03.2027, pas sur 30.06.2028").not.toContain("geprüft · Kurt Kontrolle");
    expect(nachher).toContain("noch nicht kontrolliert");
    const gespeichert = await page.evaluate(async () => (await window.__bank.sGet("state:verwaltung", null)).maDokumente.find((d) => d.id === "d-anna"));
    expect(gespeichert.pruefung, "magasin : la pièce dont l'échéance a bougé n'a plus de contrôle").toBeUndefined();
    expect(fehler).toEqual([]);
    await page.close();
  }, 180000);

  it("② ein langer Typname ohne Leerzeichen : ✎ und 🗑 jeder Zeile des Registers bleiben klickbar", async () => {
    const { page } = await oeffnen("lang");
    const reg = page.locator("tr", { has: page.locator('[data-anker$="dokument-typ-loeschen"]') });
    await expect.poll(() => reg.count(), { timeout: 20000 }).toBeGreaterThanOrEqual(2);
    const verdeckt = await page.evaluate(() => {
      const aus = [];
      for (const tr of document.querySelectorAll("tr")) {
        const b = tr.querySelector('[data-anker$="dokument-typ-loeschen"]');
        if (!b) continue;
        b.scrollIntoView({ block: "center", inline: "center" });
        const r = b.getBoundingClientRect();
        const oben = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
        const sichtbar = r.width > 0 && r.right <= window.innerWidth && r.left >= 0;
        if (!sichtbar || !oben || !(oben === b || b.contains(oben))) aus.push((tr.innerText || "").slice(0, 40));
      }
      return aus;
    });
    expect(verdeckt, "Zeilen, deren 🗑 verdeckt oder außerhalb des Bildes liegt").toEqual([]);
    await page.close();
  }, 180000);

  it("③ keine einzige Pflicht gedeckt : die Plakette sagt nicht « teilweise gedeckt »", async () => {
    const { page } = await oeffnen();
    await person(page, "Bert Beispiel");
    const kopf = page.locator('[data-anker="pflichten.kopf"]');
    await expect.poll(() => kopf.count(), { timeout: 20000 }).toBe(1);
    const zeilen = await page.locator('[data-anker^="pflichten.zeile-"]').allInnerTexts();
    const gedeckt = zeilen.filter((z) => /\bgedeckt\b/.test(z) && !/nicht gedeckt|teilweise/.test(z)).length;
    expect(zeilen.length, "au moins une obligation est lue").toBeGreaterThan(0);
    expect(gedeckt, "aucune ligne couverte").toBe(0);
    expect(await kopf.innerText(), "0 sur " + zeilen.length + " couvertes n'est pas « teilweise »").not.toContain("teilweise gedeckt");
    await page.close();
  }, 180000);

  it("④ Speichern ohne Dokumenttyp : der Hinweis folgt der deutschen Zeichensetzung (kein Leerzeichen vor dem Doppelpunkt)", async () => {
    const { page } = await oeffnen();
    await person(page, "Bert Beispiel");
    await page.locator('[data-anker="verwaltung.dokument-neu"]').click();
    await page.locator('[data-anker="verwaltung.dokument-speichern"]').click();
    await expect.poll(() => page.evaluate(() => window.__bank.toasts.length), { timeout: 10000 }).toBeGreaterThan(0);
    const t = await page.evaluate(() => window.__bank.toasts.map((x) => x.t));
    expect(t.join("|")).toContain("Dokumenttyp");
    expect(t.filter((x) => / :/.test(x)), "« Wort : Wort » ist französisch gesetzt").toEqual([]);
    await page.close();
  }, 180000);

});
