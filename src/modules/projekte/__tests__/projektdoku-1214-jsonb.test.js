// ============================================================
//  DOK · PROJEKT-DOKUMENTATION (14.12.2026) — l'aller-retour jsonb ne doit pas rendre une fassung « veraltet ».
//  Le contenu enregistré revient du serveur en jsonb : Postgres réordonne les clés des objets (longueur, puis octets).
//  Une comparaison par JSON.stringify brut voyait donc TOUJOURS un plan changé : jamais « Unterschreiben »
//  (contrôle visuel AUTO-TERRAIN, rundgang 390/1440). La comparaison doit ignorer l'ordre des clés, PAS celui des tableaux.
// ============================================================
import { describe, expect, it } from "vitest";
import { dokuAnsicht, inhaltGleich } from "../projektDoku1214.js";

/** Ce que rend Postgres pour un jsonb : clés triées par longueur puis par octets, à toute profondeur. */
const wieJsonb = (v) => (Array.isArray(v) ? v.map(wieJsonb)
  : v && typeof v === "object"
    ? Object.fromEntries(Object.keys(v).sort((a, b) => a.length - b.length || (a < b ? -1 : a > b ? 1 : 0)).map((k) => [k, wieJsonb(v[k])]))
    : v);

const berechnet = {
  titel: "Los 1 · Bank-Baustelle", zeitraum: "07.12.2026 – 13.12.2026", projektNr: "26001", ort: "Bank-Ort",
  stand: "2026-12-14T10:00:00.000Z",
  personen: [{ name: "Person B", funktion: "300 SAS", stunden: 7.5, tage: [{ tag: "Sa", von: "14:00", bis: "22:00" }] },
    { name: "Person A", funktion: "100 SI", stunden: 7.5, tage: [] }],
  zahlen: { personen: 1, schichten: 2, stunden: 15, abweichungen: 1 },
  ergaenzung: { anweisungen: "Zugang nur über Tor 2.", anmerkungen: "Abnahme ohne Mängel." },
};

describe("Projekt-Dokumentation · aller-retour jsonb", () => {
  it("le témoin : l'ordre jsonb diffère bien de l'ordre JS", () => {
    expect(JSON.stringify(wieJsonb(berechnet))).not.toBe(JSON.stringify(berechnet));
  });
  it("inhaltGleich ignore l'ordre des clés (à toute profondeur)", () => {
    expect(inhaltGleich(wieJsonb(berechnet), berechnet)).toBe(true);
    expect(inhaltGleich(berechnet, wieJsonb(berechnet))).toBe(true);
  });
  it("…mais pas l'ordre des tableaux ni une valeur changée", () => {
    expect(inhaltGleich(wieJsonb({ ...berechnet, personen: [...berechnet.personen].reverse() }), berechnet)).toBe(false);
    expect(inhaltGleich(wieJsonb({ ...berechnet, zahlen: { ...berechnet.zahlen, stunden: 16 } }), berechnet)).toBe(false);
    expect(inhaltGleich(wieJsonb({ ...berechnet, ort: "anderer Ort" }), berechnet)).toBe(false);
  });
  it("une fassung enregistrée puis relue (jsonb) est signable : veraltet false, unterschreibbar true", () => {
    const lebend = { id: "f1", zustand: "gespeichert", inhalt: wieJsonb(berechnet), unterschriften: [] };
    const a = dokuAnsicht({ lebend, berechnet: { ...berechnet, stand: "2026-12-14T10:05:00.000Z" } });
    expect(a.veraltet).toBe(false);
    expect(a.unterschreibbar).toBe(true);
  });
  it("le plan qui change vraiment rend toujours « veraltet » (la garde reste)", () => {
    const lebend = { id: "f1", zustand: "gespeichert", inhalt: wieJsonb(berechnet), unterschriften: [] };
    const a = dokuAnsicht({ lebend, berechnet: { ...berechnet, zahlen: { ...berechnet.zahlen, schichten: 3 } } });
    expect(a.veraltet).toBe(true);
    expect(a.unterschreibbar).toBe(false);
  });
  it("une Ergänzung tapée différente rend « veraltet » ; la même (relue en jsonb) non", () => {
    const lebend = { id: "f1", zustand: "gespeichert", inhalt: wieJsonb(berechnet), unterschriften: [] };
    expect(dokuAnsicht({ lebend, berechnet, ergaenzung: { anmerkungen: "Abnahme ohne Mängel.", anweisungen: "Zugang nur über Tor 2." } }).veraltet).toBe(false);
    expect(dokuAnsicht({ lebend, berechnet, ergaenzung: { anmerkungen: "neu", anweisungen: "Zugang nur über Tor 2." } }).veraltet).toBe(true);
  });
});
