// ============================================================
//  CORRECTIFS VERWALTUNG (11.11.2026) — banc NAVIGATEUR (Chromium + serveur
//  Vite, modèle : src/modules/dispoteam/__tests__/browser) : le VRAI écran
//  « Dokumente & Befähigungen », magasin en mémoire (setDemo), aucun réseau
//  hors 127.0.0.1. Données INVENTÉES. Les bancs ①②④ sont repris du parcours
//  046 (a/parcours-046-1111, dokumente-schirm-browser.rouge.test.js) ; son ③
//  (« teilweise gedeckt ») appartient au dossier pflichten et n'est pas ici.
//
//  V1  MAGASIN DES DOCUMENTS NON LU (`null`) OU LECTURE TOMBÉE : la pastille
//      « Pflichten und Deckung » dit « nicht bewertet », jamais « sperrende
//      Pflicht offen » (null ≠ []). Lu et vide en régime `auch_fehlend` : le
//      blocage se dit toujours (témoin : la correction ne rend pas muet).
//  ①   ✎ PUIS NOUVELLE ÉCHÉANCE : la pièce repart à « noch nicht kontrolliert »
//      (BUGS-947 S205-2) ; ✎ sans toucher l'échéance : le contrôle reste.
//  ②   UN NOM DE TYPE LONG SANS ESPACE ne recouvre plus ✎/🗑 du registre.
//  ⑦   SPEICHERN QUI DURE (046-7, part de l'écran) : le bouton grisé dit
//      « Wird gespeichert … » au lieu de rester muet ; le double tap n'envoie
//      toujours qu'une fois. (Le délai lui-même vient des reprises du client
//      réseau, src/supabase.js l.60 — hors de ce dossier, décrit au rapport.)
//  F3  (parcours 076, part de l'écran) « Erneuerung prüfen » dans la Vorschau
//      ouvre l'Unterlagenkasten de la personne nommée ; l'hôte reçoit toujours
//      l'action. (La part de la coque, App.jsx:6072, est à un autre lot.)
//  P096-08 la liste de la Vorschau n'a plus sa propre barre au téléphone ;
//  P096-09 hors ligne, « Speichern » ne dit plus « ✓ Dokument gespeichert ».
//  ④   « Pflichtfeld ausfüllen: Dokumenttyp », « Vorschau: » — pas d'espace
//      avant le deux-points (Dokumente, Register ; le même mot du refus Medizin
//      est corrigé aussi, mais son bouton est grisé avant : injouable à l'écran).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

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

async function oeffnen(szene = "basis", warteAuf = '[data-anker="verwaltung-radare-dokumente"]', hoehe = 768) {
  const page = await browser.newPage({ viewport: { width: 1366, height: hoehe }, locale: "de-DE", timezoneId: "Europe/Berlin" });
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); return r.abort(); });
  await page.goto(basis + SEITE + "?szene=" + szene);
  await page.waitForSelector(warteAuf, { timeout: 120000 });
  return { page, fehler };
}
const person = async (page, name) => {
  await page.locator("text=UNTERLAGENKASTEN").first().scrollIntoViewIfNeeded();
  await page.locator("tr", { hasText: name }).first().click();
  await page.waitForTimeout(400);
};
const toasts = (page) => page.evaluate(() => window.__bank.toasts.map((t) => t.t));
const KOPF = '[data-anker="pflichten.kopf"]';
// `textContent`, pas `innerText` : la pastille est mise en capitales par le CSS.
const plakette = (page) => page.locator(KOPF + " .kf-chip").first().textContent();

describe("Correctifs Verwaltung · Dokumente & Befähigungen", () => {
  it("V1 Dokumente nicht gelesen (null) : « nicht bewertet », nie « sperrende Pflicht offen »", async () => {
    const { page, fehler } = await oeffnen("stumm", KOPF);
    expect(await plakette(page), "une source muette n'établit pas un manque : ni « sperrende Pflicht offen », ni « gedeckt »").toBe("nicht bewertet");
    expect(await page.locator(KOPF).textContent(), "aucun blocage compté sur une source muette").toMatch(/sperrend: 0/);
    expect(await page.locator('[data-testid="funktions-lage"]').count(), "aucune fonction dite « gesperrt » sur une source muette").toBe(0);
    expect(fehler).toEqual([]);
    await page.close();
  }, 180000);

  it("V1 Lesung von state:verwaltung gefallen (Ersatzwert []) : « nicht bewertet », nie « sperrende Pflicht offen »", async () => {
    const { page, fehler } = await oeffnen("gefallen", KOPF);
    expect(await plakette(page), "le repli [] d'une lecture tombée n'est pas un dossier vide").toBe("nicht bewertet");
    expect(await page.locator('[data-testid="funktions-lage"]').count(), "aucune fonction dite « gesperrt » après une lecture tombée").toBe(0);
    expect(fehler).toEqual([]);
    await page.close();
  }, 180000);

  it("V1 Zeuge — gelesen und leer, Regel « auch_fehlend » : die Sperre wird weiter gesagt", async () => {
    const { page, fehler } = await oeffnen("gelesen", KOPF);
    expect(await plakette(page)).toBe("sperrende Pflicht offen");
    expect(await page.locator('[data-testid="funktions-lage"]').textContent(), "lu et vide : la fonction se dit gesperrt, comme avant").toContain("gesperrt");
    expect(fehler).toEqual([]);
    await page.close();
  }, 180000);

  it("① ✎ + neue Ablauffrist : das Dokument steht wieder auf « noch nicht kontrolliert »", async () => {
    const { page, fehler } = await oeffnen();
    await person(page, "Anna Probe");
    const dok = page.locator('[data-anker="verwaltung.dokument"]').first();
    await expect.poll(() => dok.innerText(), { timeout: 20000 }).toContain("geprüft · Kurt Kontrolle");
    await dok.getByRole("button", { name: "Bearbeiten" }).click();
    const F = '[data-anker="verwaltung.dokument-form"]';
    await page.locator(F + " input[type=date]").nth(1).fill("2028-06-30");
    await page.locator('[data-anker="verwaltung.dokument-speichern"]').click();
    await expect.poll(() => toasts(page).then((t) => t.join("|")), { timeout: 20000 }).toContain("Dokument gespeichert");
    const nachher = await page.locator('[data-anker="verwaltung.dokument"]').first().innerText();
    expect(nachher).toContain("30.06.28");
    expect(nachher, "le contrôle de Kurt Kontrolle (01.10.2026) portait sur l'échéance 31.03.2027, pas sur 30.06.2028").not.toContain("geprüft · Kurt Kontrolle");
    expect(nachher).toContain("noch nicht kontrolliert");
    const gespeichert = await page.evaluate(async () => (await window.__bank.sGet("state:verwaltung", null)).maDokumente.find((d) => d.id === "d-anna"));
    expect(gespeichert.pruefung, "magasin : la pièce dont l'échéance a bougé n'a plus de contrôle").toBeUndefined();
    expect(fehler).toEqual([]);
    await page.close();
  }, 180000);

  it("① Zeuge — ✎ + nur das Ausstellungsdatum : die Kontrolle bleibt, mit Name und Datum", async () => {
    const { page, fehler } = await oeffnen();
    await person(page, "Anna Probe");
    const dok = page.locator('[data-anker="verwaltung.dokument"]').first();
    await expect.poll(() => dok.innerText(), { timeout: 20000 }).toContain("geprüft · Kurt Kontrolle");
    await dok.getByRole("button", { name: "Bearbeiten" }).click();
    await page.locator('[data-anker="verwaltung.dokument-form"] input[type=date]').nth(0).fill("2026-09-15");
    await page.locator('[data-anker="verwaltung.dokument-speichern"]').click();
    await expect.poll(() => toasts(page).then((t) => t.join("|")), { timeout: 20000 }).toContain("Dokument gespeichert");
    const gespeichert = await page.evaluate(async () => (await window.__bank.sGet("state:verwaltung", null)).maDokumente.find((d) => d.id === "d-anna"));
    expect(gespeichert.ausgestelltAm).toBe("2026-09-15");
    expect(gespeichert.pruefung, "l'échéance n'a pas bougé : le contrôle et sa date restent").toEqual({ status: "geprueft", wer: "Kurt Kontrolle", am: "2026-10-01T08:00:00.000Z" });
    expect(fehler).toEqual([]);
    await page.close();
  }, 180000);

  it("② ein langer Typname ohne Leerzeichen : ✎ und 🗑 jeder Zeile des Registers bleiben klickbar", async () => {
    // Fenêtre haute : tout le registre est dans l'image (dans la scène de banc
    // la page ne défile pas, `elementFromPoint` rend null hors de l'image).
    const { page } = await oeffnen("lang", undefined, 4000);
    const reg = page.locator("tr", { has: page.locator('[data-anker$="dokument-typ-loeschen"]') });
    await expect.poll(() => reg.count(), { timeout: 20000 }).toBeGreaterThanOrEqual(2);
    const verdeckt = await page.evaluate(() => {
      const aus = [];
      for (const tr of document.querySelectorAll("tr")) {
        const b = tr.querySelector('[data-anker$="dokument-typ-loeschen"]');
        if (!b) continue;
        const r = b.getBoundingClientRect();
        const oben = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
        const sichtbar = r.width > 0 && r.right <= window.innerWidth && r.left >= 0 && r.bottom <= window.innerHeight;
        if (!sichtbar || !oben || !(oben === b || b.contains(oben))) aus.push((tr.innerText || "").slice(0, 40));
      }
      return aus;
    });
    expect(verdeckt, "Zeilen, deren 🗑 verdeckt oder außerhalb des Bildes liegt").toEqual([]);
    await page.close();
  }, 180000);

  it("④ Speichern ohne Dokumenttyp : kein Leerzeichen vor dem Doppelpunkt", async () => {
    const { page } = await oeffnen();
    await person(page, "Bert Beispiel");
    await page.locator('[data-anker="verwaltung.dokument-neu"]').click();
    await page.locator('[data-anker="verwaltung.dokument-speichern"]').click();
    await expect.poll(() => toasts(page).then((t) => t.length), { timeout: 10000 }).toBeGreaterThan(0);
    const t = await toasts(page);
    expect(t.join("|")).toContain("Bitte das Pflichtfeld ausfüllen: Dokumenttyp");
    expect(t.filter((x) => / :/.test(x)), "« Wort : Wort » ist französisch gesetzt").toEqual([]);
    await page.close();
  }, 180000);

  it("④ Register, Formular « ＋ Typ » : « Vorschau: », kein Leerzeichen vor dem Doppelpunkt", async () => {
    const { page } = await oeffnen();
    const text = await page.evaluate(async () => {
      const knopf = [...document.querySelectorAll("button")].find((b) => /Typ/.test(b.innerText) && /＋|\+/.test(b.innerText));
      if (knopf) knopf.click();
      await new Promise((r) => setTimeout(r, 500));
      return document.body.innerText;
    });
    expect(text, "le formulaire du type est ouvert").toMatch(/Vorschau/);
    expect(text).toMatch(/Vorschau:/);
    expect(text).not.toMatch(/Vorschau :/);
    await page.close();
  }, 180000);

  it("⑦ Speichern dauert : der gesperrte Knopf sagt « Wird gespeichert … », ein Doppeltipp sendet einmal", async () => {
    const { page, fehler } = await oeffnen("langsam", '[data-anker="verwaltung.dokument"]');
    await page.locator('[data-anker="verwaltung.dokument"]').first().getByRole("button", { name: "Bearbeiten" }).click();
    const knopf = page.locator('[data-anker="verwaltung.dokument-speichern"]');
    expect(await knopf.textContent()).toBe("Speichern");
    await knopf.dblclick({ force: true });
    await expect.poll(() => knopf.isDisabled(), { timeout: 10000 }).toBe(true);
    expect(await knopf.textContent(), "un bouton grisé sans un mot ne dit pas qu'il travaille").toBe("Wird gespeichert …");
    expect(await page.evaluate(() => window.__bank.rufe.filter((r) => r.name === "dokumentSpeichern").length)).toBe(1);
    await page.evaluate(() => window.__bank.los());
    await expect.poll(() => toasts(page).then((t) => t.join("|")), { timeout: 10000 }).toContain("Dokument gespeichert");
    expect(await knopf.count(), "le formulaire se ferme après la réponse").toBe(0);
    expect(fehler).toEqual([]);
    await page.close();
  }, 180000);

  it("P076-F3 « Erneuerung prüfen » : der Unterlagenkasten der genannten Person öffnet sich, der Gastgeber erhält die Aktion", async () => {
    const { page, fehler } = await oeffnen("vorschau");
    const knopf = page.locator('[data-anker^="vorschau.verwaltung.aktion.erneuerung_pruefen."]').first();
    await expect.poll(() => knopf.count(), { timeout: 20000 }).toBe(1);
    expect(await page.locator('[data-anker="verwaltung.dokument"]').count(), "avant le clic, aucun dossier n'est ouvert").toBe(0);
    await knopf.click();
    await expect.poll(() => page.locator('[data-anker="verwaltung.dokument"]').count(), { timeout: 10000 }).toBe(1);
    expect(await page.locator('[data-anker="verwaltung.dokument"]').first().textContent(), "le dossier d'Anna Probe, celui que la Vorschau nomme").toContain("Testschein Sicherung");
    expect(await page.evaluate(() => window.__bank.rufe.filter((r) => r.name === "onVorschauAktion").map((r) => r.a[0]))).toEqual(["erneuerung_pruefen"]);
    expect(fehler).toEqual([]);
    await page.close();
  }, 180000);

  it("P096-09 offline : Speichern sagt « Noch nicht gesendet … », nicht « ✓ Dokument gespeichert »", async () => {
    const { page, fehler } = await oeffnen("langsam", '[data-anker="verwaltung.dokument"]');
    await page.locator('[data-anker="verwaltung.dokument"]').first().getByRole("button", { name: "Bearbeiten" }).click();
    await page.context().setOffline(true);
    await page.locator('[data-anker="verwaltung.dokument-speichern"]').click();
    await expect.poll(() => page.evaluate(() => typeof window.__bank.los), { timeout: 10000 }).toBe("function");
    await page.evaluate(() => window.__bank.los());
    await expect.poll(() => toasts(page).then((t) => t.length), { timeout: 10000 }).toBeGreaterThan(0);
    const t = await page.evaluate(() => window.__bank.toasts);
    expect(t.map((x) => x.t).join("|"), "une saisie restée sur l'appareil n'est pas un succès").not.toContain("Dokument gespeichert");
    expect(t[0].t).toContain("Noch nicht gesendet");
    expect(t[0].art).toBe("warn");
    expect(fehler).toEqual([]);
    await page.close();
  }, 180000);

  it("P096-08 Telefon 390×844 : die Schichten-Liste der Vorschau rollt nicht in sich selbst", async () => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, locale: "de-DE", timezoneId: "Europe/Berlin" });
    await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); return r.abort(); });
    await page.goto(basis + SEITE + "?szene=vorschau");
    const knopf = page.locator('[data-anker^="vorschau.verwaltung.aktion."]').first();
    await expect.poll(() => knopf.count(), { timeout: 60000 }).toBe(1);
    const liste = await knopf.evaluate((b) => { const l = b.closest(".kf-liste"); const cs = getComputedStyle(l); return { maxHeight: cs.maxHeight, overflowY: cs.overflowY, eigeneLeiste: l.scrollHeight > l.clientHeight + 1 && cs.overflowY !== "visible" }; });
    expect(liste.eigeneLeiste, JSON.stringify(liste)).toBe(false);
    expect(liste.maxHeight, "la liste entière, comme pfl-deckung (clause 311)").toBe("none");
    await page.close();
  }, 180000);

  it("P044-4 PSA-Artikel : Bestand « 5,5 » wird deutsch gelesen (5.5), nicht zu 55", async () => {
    const { page, fehler } = await oeffnen("psa", "text=PSA-Artikel");
    await page.getByRole("button", { name: /＋ PSA-Artikel/ }).click();
    const felder = page.locator(".fp-form input");
    await felder.nth(0).fill("Probeweste");
    await felder.nth(3).fill("5,5");
    await felder.nth(4).fill("2");
    await page.getByRole("button", { name: "Speichern" }).first().click();
    await expect.poll(() => page.evaluate(() => window.__bank.rufe.filter((r) => r.name === "psaArtikelSpeichern").length), { timeout: 10000 }).toBe(1);
    const a = await page.evaluate(() => window.__bank.rufe.find((r) => r.name === "psaArtikelSpeichern").a[0]);
    expect(a.name).toBe("Probeweste");
    expect(Number(a.bestand), "« 5,5 » n'est pas 55").toBe(5.5);
    expect(Number(a.mindest)).toBe(2);
    expect(fehler).toEqual([]);
    await page.close();
  }, 180000);
});
