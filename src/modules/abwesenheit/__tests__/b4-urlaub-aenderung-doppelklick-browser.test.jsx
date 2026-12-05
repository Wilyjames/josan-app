// ============================================================
//  M10-B4 · 04.12.2026 — CIRCUIT PERSONAL (ABWESENHEIT) : DEUX CLICS SUR
//  « ✓ ANNEHMEN » NE FONT QU'UNE DÉCISION.
//
//  Défaut : UrlaubAenderungen.jsx gardait le geste par un ÉTAT React
//  (`laeuft`). Deux clics dans le même tour (double tap, souris qui rebondit)
//  lisent tous deux `laeuft === false` avant le rendu suivant : deux appels
//  à `aenderungEntscheiden` partent. La porte sérialisée refuse le second
//  (« Keine offene Änderung mehr ») : le bureau lit une ERREUR juste après le
//  succès. La maison connaît ce piège (VerwaltungBereich.jsx, n°420 : « la
//  garde est un ref, synchrone ; l'état ne sert qu'au rendu du bouton »).
//  Aucun calcul de congé ni de paie ne change : seul le nombre d'appels.
//  La porte est remplacée par un compteur (aucune donnée lue). Données INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buendeln, chromiumOeffnen } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const EINGANG = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { abwesenheitAenderungTor } from "src/modules/abwesenheit/repository.js";
import UrlaubAenderungen from "src/modules/abwesenheit/components/UrlaubAenderungen.jsx";
window.__aufrufe = 0; window.__toasts = [];
abwesenheitAenderungTor.aenderungEntscheiden = async () => {
  window.__aufrufe += 1;
  const erster = window.__aufrufe === 1;
  await new Promise((ok) => setTimeout(ok, 30));
  return erster ? { ok: true, wirkung: { ok: true, satz: "Änderung angenommen" } } : { ok: false, keine: true };
};
const ANTRAG = { id: "a1", name: "Person Eins", typ: "urlaub", status: "genehmigt", von: "2026-12-14", bis: "2026-12-18",
  aenderung: { art: "storno", grund: "fiktiv", status: "offen", am: "2026-12-01T08:00:00.000Z" } };
createRoot(document.getElementById("wurzel")).render(h(UrlaubAenderungen, { antraege: [ANTRAG], schalter: true, akteur: "Büro",
  toast: (text, art) => window.__toasts.push({ text, art: art || "ok" }) }));
`;

let C, skript;
beforeAll(async () => { C = await chromiumOeffnen(); if (!C.grund) skript = await buendeln(EINGANG); }, 120000);
afterAll(async () => { if (C && C.browser) await C.browser.close(); });

describe("B4 · Urlaub-Änderung : deux clics dans le même tour = une décision", () => {
  it("double clic sur « ✓ Annehmen » : un seul appel à la porte, aucune erreur affichée", async (ctx) => {
    if (C.grund) return ctx.skip();
    const p = await C.seite(skript);
    await p.waitForSelector('[data-anker="abw-urlaub-aenderung-annehmen.a1"]');
    await p.evaluate(() => { const b = document.querySelector('[data-anker="abw-urlaub-aenderung-annehmen.a1"]'); b.click(); b.click(); });
    await p.waitForTimeout(200);
    expect(await p.evaluate(() => window.__aufrufe), "deux décisions envoyées pour un geste").toBe(1);
    expect((await p.evaluate(() => window.__toasts)).filter((t) => t.art === "err"), "une erreur suit le succès").toEqual([]);
    expect(p.fehler).toEqual([]);
  }, 90000);
  it("témoin : un clic = un appel, « Änderung angenommen »", async (ctx) => {
    if (C.grund) return ctx.skip();
    const p = await C.seite(skript);
    await p.click('[data-anker="abw-urlaub-aenderung-annehmen.a1"]');
    await p.waitForTimeout(200);
    expect(await p.evaluate(() => window.__aufrufe)).toBe(1);
    expect(await p.evaluate(() => window.__toasts)).toEqual([{ text: "Änderung angenommen", art: "ok" }]);
  }, 90000);
});
