// ============================================================
//  M10-B4 · 04.12.2026 — CIRCUIT PLANSPERRE : « ✓ PLANSPERRE GESPEICHERT »
//  NE SE DIT QUE SI C'EST PARTI.
//
//  Défaut : PlansperreJeFunktion.jsx toastait « ✓ Plansperre gespeichert »
//  sans condition après `vw.dokumentTypSpeichern`. Le magasin ne lève pas
//  quand l'appareil est hors ligne (l'écriture attend dans la file) ou
//  quand l'écriture est retenue : le même appel au registre des Dokumenttypen
//  (VerwaltungBereich.jsx, DokumentTypen) dit alors « ⚠ … » ou « ⛔ … »
//  (ehrlichMelden, R29A-7 / P096-09). Ici, un poste hors ligne règle une case
//  sur « sperrt » : l'écran dit « ✓ » alors que rien n'a quitté l'appareil.
//  La RÈGLE de la Plansperre ne change pas : seul le mot de retour change.
//  Données INVENTÉES. Vrais gestes dans Chromium (_chromium.js).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buendeln, chromiumOeffnen } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const eingang = (offline) => `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { MEM, setDemo } from "src/lib/storage.js";
import { setVerlaufAkteur } from "src/lib/verlauf.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import PlansperreJeFunktion from "src/modules/verwaltung/components/PlansperreJeFunktion.jsx";
for (const k of Object.keys(MEM)) delete MEM[k];
setDemo(true);
setVerlaufAkteur({ name: "V", rolle: "verwaltung", drole: "verwaltung" });
schalterLeserSetzen(() => ({ "plansperre.je_funktion": "ein" }));
${offline ? 'Object.defineProperty(window.navigator, "onLine", { configurable: true, get: () => false });' : ""}
window.__toasts = []; window.__geschrieben = [];
const TYP = { id: "t-schein", name: "Unterweisung (fiktiv)", kategorie: "schein", pflicht: false, voraussetzungFuerFunktionen: [] };
const vw = { dokumentTypen: [TYP], maDokumente: [], maFunktionen: {},
  dokumentTypSpeichern: async (t) => { window.__geschrieben.push(t.id); } };
createRoot(document.getElementById("wurzel")).render(h(PlansperreJeFunktion, { vw, mitarbeiter: [], einstellungen: null, akteur: "V",
  toast: (text, art) => window.__toasts.push({ text, art: art || "ok" }) }));
`;

let C;
beforeAll(async () => { C = await chromiumOeffnen(); }, 120000);
afterAll(async () => { if (C && C.browser) await C.browser.close(); });

async function caseSetzen(offline) {
  const p = await C.seite(await buendeln(eingang(offline)));
  const wahl = p.locator('[data-testid="plansperre-stufe-t-schein"]');
  await wahl.waitFor();
  await wahl.click();
  await p.getByRole("option", { name: "Hinweis" }).first().click();
  await p.waitForTimeout(150);
  return { toasts: await p.evaluate(() => window.__toasts), geschrieben: await p.evaluate(() => window.__geschrieben), fehler: p.fehler };
}

describe("B4 · Plansperre je Funktion : le retour d'écriture dit la vérité", () => {
  it("hors ligne : pas de « ✓ Plansperre gespeichert », mais l'avis « ⚠ » de la file", async (ctx) => {
    if (C.grund) return ctx.skip();
    const r = await caseSetzen(true);
    expect(r.geschrieben, "témoin : la case est bien passée au magasin").toEqual(["t-schein"]);
    expect(r.toasts.filter((t) => t.text.startsWith("✓")), "« ✓ » promis alors que rien n'a quitté l'appareil").toEqual([]);
    expect(r.toasts.some((t) => t.text.startsWith("⚠") && t.art === "warn")).toBe(true);
    expect(r.fehler).toEqual([]);
  }, 90000);
  it("témoin : en ligne, « ✓ Plansperre gespeichert »", async (ctx) => {
    if (C.grund) return ctx.skip();
    const r = await caseSetzen(false);
    expect(r.toasts).toEqual([{ text: "✓ Plansperre gespeichert", art: "ok" }]);
    expect(r.fehler).toEqual([]);
  }, 90000);
});
