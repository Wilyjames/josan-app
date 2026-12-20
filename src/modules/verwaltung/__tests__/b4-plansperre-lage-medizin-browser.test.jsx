// ============================================================
//  M10-B4 · 04.12.2026 — CIRCUIT PLANSPERRE : LE COMPTE « N GESPERRT » SUIT
//  LA RÉPONSE DU SERVEUR MÉDICAL.
//
//  Défaut : PlansperreJeFunktion.jsx calcule sa Lage (« 425 …: N gesperrt »)
//  dans un useMemo qui ne dépend ni de `medizinStand()` ni d'aucun signal du
//  serveur. Sous un profil qui ne lit pas le médical (ex. Einsatzleitung), la
//  pièce médicale se juge au serveur (planbar_medizinisch) : avant la réponse
//  la personne compte « gesperrt » (wird geprüft) ; la réponse arrive, la
//  racine rend de nouveau (useRechteStand), mais le memo garde l'ancien compte.
//  Les écrans voisins (VerwaltungBereich.jsx, `medTaktL` / `medTakt`, B2)
//  mettent déjà ce numéro dans leurs dépendances.
//  La RÈGLE ne change pas : `lageFuerFunktion` rend déjà le bon compte après la
//  réponse ; seul le recalcul manquait. Données INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buendeln, chromiumOeffnen } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const EINGANG = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { MEM, setDemo } from "src/lib/storage.js";
import { setVerlaufAkteur } from "src/lib/verlauf.js";
import { useRechteStand } from "src/lib/rechteLive.js";
import { medizinRpcSetzen } from "src/modules/verwaltung/medizinUrteil.js";
import PlansperreJeFunktion from "src/modules/verwaltung/components/PlansperreJeFunktion.jsx";
for (const k of Object.keys(MEM)) delete MEM[k];
setDemo(true);
setVerlaufAkteur({ name: "E", rolle: "einsatzleiter", drole: "einsatzleiter" });
let antworten = null; window.__antworten = () => { const a = antworten; antworten = null; a && a(); };
medizinRpcSetzen((fragen) => new Promise((ok) => { antworten = () => ok((fragen || []).map((f) => ({ ...f, planbar: true, gruende: [] }))); }));
const BA = { id: "t-ba", name: "Bahnarzt-Untersuchung", kategorie: "medizinisch", pflicht: true, warnungTage: [30, 7] };
const vw = { dokumentTypen: [BA], maDokumente: [], maFunktionen: {} };
const LEUTE = [{ id: "m1", name: "Person Eins", funktionen: ["425"] }];
function Rahmen() { useRechteStand("einsatzleiter"); return h(PlansperreJeFunktion, { vw, mitarbeiter: LEUTE, einstellungen: null, akteur: "E", toast: () => {} }); }
createRoot(document.getElementById("wurzel")).render(h(Rahmen));
`;

let C, skript;
beforeAll(async () => { C = await chromiumOeffnen(); if (!C.grund) skript = await buendeln(EINGANG); }, 120000);
afterAll(async () => { if (C && C.browser) await C.browser.close(); });

describe("B4 · Plansperre je Funktion : la Lage se recalcule à la réponse du serveur médical", () => {
  it("425 : « 1 gesperrt » tant que le serveur juge, « 0 gesperrt » après sa réponse planbar", async (ctx) => {
    if (C.grund) return ctx.skip();
    const p = await C.seite(skript);
    await p.click('[data-testid="plansperre-fn-425"]');
    const lage = p.locator('[data-testid="plansperre-lage"]');
    await expect.poll(() => lage.textContent(), { timeout: 5000 }).toMatch(/: 1 gesperrt/);   // témoin : avant la réponse
    await expect.poll(() => p.evaluate(() => { window.__antworten(); return true; }), { timeout: 5000 }).toBe(true);
    await p.waitForTimeout(300);
    expect(await lage.textContent(), "le compte d'avant la réponse reste affiché").toMatch(/: 0 gesperrt/);
    expect(p.fehler).toEqual([]);
  }, 90000);
});
