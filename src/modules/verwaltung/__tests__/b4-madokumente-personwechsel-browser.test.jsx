// ============================================================
//  M10-B4 · 04.12.2026 — CIRCUIT PERSONAL : LE DOSSIER D'UNE PERSONNE NE
//  S'ENREGISTRE JAMAIS CHEZ UNE AUTRE.
//
//  Défaut : Personal › Dokumente monte `MaDokumente` sans clé de personne
//  (VerwaltungBereich.jsx, `{maId && <MaDokumente … maId={maId} />}`). Le
//  formulaire d'une pièce (✎), l'éditeur des Funktionen et le texte de cet
//  éditeur sont des états du composant : ils SURVIVENT au changement de
//  personne (sélecteur, radars, Übersicht, recherche). « Speichern » envoie
//  alors la pièce de A avec `mitarbeiterId` = B : la pièce contrôlée de A
//  passe chez B (B devient planbar avec le Schein de A, A le perd), et les
//  Funktionen de A sont écrites chez B.
//  Voulu : changer de personne ferme ce qui était ouvert pour la précédente.
//  Le banc joue les vrais gestes dans Chromium (outil des bancs, _chromium.js).
//  Données INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buendeln, chromiumOeffnen } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const EINGANG = `
import { createElement as h, useState } from "react";
import { createRoot } from "react-dom/client";
import { MEM, setDemo } from "src/lib/storage.js";
import { setVerlaufAkteur } from "src/lib/verlauf.js";
import { MaDokumente } from "src/modules/verwaltung/components/VerwaltungBereich.jsx";
for (const k of Object.keys(MEM)) delete MEM[k];
setDemo(true);
setVerlaufAkteur({ name: "V", rolle: "verwaltung", drole: "verwaltung" });
window.__aufrufe = [];
const SIPO = { id: "t-sipo", name: "Prüfungsschein Sicherungsposten", kategorie: "pruefung", voraussetzungFuerFunktionen: ["100"], warnungTage: [30, 7] };
const vw = {
  dokumentTypen: [SIPO],
  maDokumente: [{ id: "d1", mitarbeiterId: "ma-a", typId: "t-sipo", createdAt: "2026-01-15T08:00:00.000Z", ausgestelltAm: "2025-05-01", ablaufAm: "2027-05-01",
    pruefung: { status: "geprueft", wer: "X", am: "2026-01-16T08:00:00.000Z" } }],
  maFunktionen: { "ma-a": ["100"], "ma-b": [] }, schulungen: [], psaArtikel: [], psaBestellungen: [],
  dokumentSpeichern: async (d) => { window.__aufrufe.push({ art: "dok", id: d.id || null, mitarbeiterId: d.mitarbeiterId }); },
  funktionenSetzen: async (ma, codes) => { window.__aufrufe.push({ art: "fn", ma, codes }); },
};
const LEUTE = [{ id: "ma-a", name: "Person A" }, { id: "ma-b", name: "Person B" }];
function Rahmen() {
  const [maId, setMaId] = useState("ma-a");
  return h("div", null,
    h("button", { id: "zu-b", onClick: () => setMaId("ma-b") }, "B"),
    h(MaDokumente, { vw, maId, mitarbeiter: LEUTE, toast: () => {}, akteur: "V", rolle: "verwaltung" }));
}
createRoot(document.getElementById("wurzel")).render(h(Rahmen));
`;

let C, skript;
beforeAll(async () => { C = await chromiumOeffnen(); if (!C.grund) skript = await buendeln(EINGANG); }, 120000);
afterAll(async () => { if (C && C.browser) await C.browser.close(); });

describe("B4 · Personalakte : changer de personne ferme le formulaire de la précédente", () => {
  it("✎ sur la pièce de A, puis B : « Speichern » n'écrit pas la pièce de A chez B", async (ctx) => {
    if (C.grund) return ctx.skip();
    const p = await C.seite(skript);
    await p.waitForSelector('[data-anker="verwaltung.dokument"]');
    await p.locator('[data-anker="verwaltung.dokument"] button', { hasText: "✎" }).first().click();
    await p.waitForSelector('[data-anker="verwaltung.dokument-form"]');
    await p.click("#zu-b");
    await p.waitForTimeout(50);
    const speichern = p.locator('[data-anker="verwaltung.dokument-speichern"]');
    if (await speichern.count()) await speichern.click();
    await p.waitForTimeout(100);
    const aufrufe = await p.evaluate(() => window.__aufrufe);
    expect(aufrufe.filter((a) => a.art === "dok" && a.id === "d1" && a.mitarbeiterId === "ma-b"),
      "la pièce contrôlée de A est partie chez B").toEqual([]);
    expect(await p.locator('[data-anker="verwaltung.dokument-form"]').count(), "le formulaire de A reste ouvert chez B").toBe(0);
    expect(p.fehler).toEqual([]);
  }, 60000);

  it("« ✎ bearbeiten » des Funktionen de A, puis B : « Speichern » n'écrit pas les fonctions de A chez B", async (ctx) => {
    if (C.grund) return ctx.skip();
    const p = await C.seite(skript);
    await p.waitForSelector('[data-anker="verwaltung.dokument"]');
    await p.locator("button", { hasText: "✎ bearbeiten" }).first().click();
    await p.waitForSelector(".kf-lt-form");
    await p.click("#zu-b");
    await p.waitForTimeout(50);
    const speichern = p.locator(".kf-lt-form button", { hasText: "Speichern" });
    if (await speichern.count()) await speichern.click();
    await p.waitForTimeout(100);
    const aufrufe = await p.evaluate(() => window.__aufrufe);
    expect(aufrufe.filter((a) => a.art === "fn" && a.ma === "ma-b"), "les Funktionen de A sont écrites chez B").toEqual([]);
    expect(await p.locator(".kf-lt-form").count(), "l'éditeur de A reste ouvert chez B").toBe(0);
    expect(p.fehler).toEqual([]);
  }, 60000);

  it("témoin : sans changer de personne, ✎ puis « Speichern » enregistre la pièce chez A", async (ctx) => {
    if (C.grund) return ctx.skip();
    const p = await C.seite(skript);
    await p.waitForSelector('[data-anker="verwaltung.dokument"]');
    await p.locator('[data-anker="verwaltung.dokument"] button', { hasText: "✎" }).first().click();
    await p.click('[data-anker="verwaltung.dokument-speichern"]');
    await p.waitForTimeout(100);
    const aufrufe = await p.evaluate(() => window.__aufrufe);
    expect(aufrufe.filter((a) => a.art === "dok")).toEqual([{ art: "dok", id: "d1", mitarbeiterId: "ma-a" }]);
  }, 60000);
});
