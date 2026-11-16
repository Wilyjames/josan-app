// AUDIT ZEITERFASSUNG · ZF-03 (Majeur) — correction de l'Ist APRÈS le décompte
// du Lohn-Manager : la paie reste au décompte (voulu, clause 222), mais RIEN ne
// dit que la proposition a changé depuis — l'écart affiché reste 0. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { doppelwert } from "../../modules/zeitbefund/abrechnung.js";
// F22b : l'import « lohnVoll » (jamais lu) est retiré — ligne remplacée, aucune ne bouge

const abrechnung = { id: "k1", art: "abrechnung", feld: "abrechnung", kategorie: "sonstiges", text: "wie Ist",
  minuten: 450, vorschlagMinuten: 450, akteur: "Lohn", rolle: "lohn", ts: "2026-11-04T09:00:00Z", version: 1 };
const zbVorher = { tag: "2026-11-03", plan: { von: "07:00", bis: "15:00", netto: 450 },
  ist: { von: "07:00", bis: "15:00", abgleich: "ok" }, korrekturen: [abrechnung] };
// Le 05.11, l'Einsatzleitung corrige l'Ist (l'homme est resté jusqu'à 19:00) et le confirme.
const zbNachher = { ...zbVorher, ist: { von: "07:00", bis: "19:00", abgleich: "ok" } };

describe("ZF-03 · Ist corrigé après le décompte", () => {
  it("témoin : avant correction, proposition = décompte, écart 0", () => {
    const d = doppelwert(zbVorher);
    expect(d.vorschlag.minuten).toBe(450);
    expect(d.abweichung.minuten).toBe(0);
  });
  it("après correction, l'écran/la clôture voient que la proposition a bougé depuis le décompte", () => {
    const d = doppelwert(zbNachher);
    expect(d.vorschlag.minuten).toBe(660);              // 12 h − 60 min de pause
    expect(d.massgeblich.minuten).toBe(450);           // la paie reste au décompte (voulu)
    // prod : abweichung 0 et aucun drapeau — l'heure corrigée est invisible pour le Lohn-Manager.
    expect(d.abweichung.minuten !== 0 || d.vorschlagGeaendert === true || d.veraltet === true).toBe(true);
  });
});
