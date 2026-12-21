// ============================================================
//  V2 · ÉCRANS · kriseWelt.js — l'état de référence FICTIF du ch. 09 (concept 17.3 « Référence ») pour Vergleich et Krise.
//  Sites A, B (fermes) et C (demande nouvelle) ; personnes R-A, R-B, R-C, S1, S2 ; renforts fictifs E-A, E-B ; véhicules
//  V-A, V-B (en atelier), V-R (réserve), V-L (location) ; un lit à C, deux nuits demandées dans la maison. TOUT INVENTÉ.
//  Prix (CONTRAT §0) : seul le lit a un prix dans l'app (prix par nuit, unterkunft/erfahrung.js `preisProNachtAus`) — ici
//  55 € marqués « Testdaten » ; renfort et location n'ont pas de prix dans l'app → aucun montant (« nicht gemessen »).
//  PUR.
// ============================================================
import { schichtSegment } from "../kern/index.js";

const NACHT = (() => { const s = schichtSegment("2026-12-14", "22:00", "06:00"); return { von: s.von, bis: s.bis }; })();
const IMMER = [{ von: -1e9, bis: 1e9 }];
const Q = { Wochenplan: "gelesen", Qualifikationen: "gelesen", Abwesenheiten: "gelesen" };
const person = (id, funktionen, extra = {}) => ({ typ: "person", id, verfuegbar: [],
  eigenschaften: { funktionen: Object.fromEntries(funktionen.map((f) => [f, { gueltig: IMMER }])), sperren: [], nein: [], unsicher: [], anzeige: id, fuehrerschein: "gueltig", ...extra } });
const fz = (id, eig = {}) => ({ typ: "fahrzeug", id, verfuegbar: [{ von: 0, bis: 9e12 }], eigenschaften: { kennzeichen: id, status: "verfuegbar", sitze: 2, ...eig } });
const team = () => [{ funktion: "R", anzahl: 1, pflicht: true }, { funktion: "SI", anzahl: 1, pflicht: true }];

export const TAG_TEXT = "Mo 14.12., 22–6 Uhr";

export function kriseWelt() {
  return {
    engagements: [
      { engagementId: "A", baustelle: "A", segment: { ...NACHT }, geschuetzt: true, posten: team(), fahrzeug: {} },
      { engagementId: "B", baustelle: "B", segment: { ...NACHT }, geschuetzt: true, posten: team(), fahrzeug: {} },
      { engagementId: "C", baustelle: "C", segment: { ...NACHT }, posten: team(), fahrzeug: {}, bett: { naechte: ["2026-12-15"] } },
    ],
    personal: {
      ressourcen: [person("R-A", ["R"], { baustellen: ["A"] }), person("R-B", ["R"], { baustellen: ["B"] }), person("R-C", ["R"], { baustellen: ["C"] }),
        person("S1", ["SI"], { baustellen: ["A", "B"] }), person("S2", ["SI"], { baustellen: ["C"] })],
      zuteilungen: [], quellen: { ...Q },
    },
    fahrzeug: { fahrzeuge: [fz("V-A", { zulaessigFuer: ["A"] }), fz("V-B", { status: "werkstatt", zulaessigFuer: ["B"] }), fz("V-R", { reserve: true, zulaessigFuer: ["B", "C"] })],
      belegt: [], quellen: { fuehrerscheine: "gelesen" } },
    betten: { unterkuenfte: [{ id: "H-C", name: "Haus C", baustelle: "C", plaetze: 1, status: "Aktiv", belegungen: [{ id: "b1", maId: "R-C", name: "R-C", von: "2026-12-15", bis: "2026-12-15", bett: "B1" }] }] },
    material: null,
  };
}

/** Les options : sans `betrag` = aucun prix dans l'app (« nicht gemessen »). */
export const OPTIONEN = Object.freeze([
  { id: "E-A", text: "Verstärkung E-A", plusRessourcen: [person("E-A", ["SI"], { baustellen: ["A"], fiktiv: true })], kosten: {} },
  { id: "E-B", text: "Verstärkung E-B", plusRessourcen: [person("E-B", ["SI"], { baustellen: ["B"], fiktiv: true })], kosten: {} },
  { id: "V-L", text: "Mietwagen V-L", plusFahrzeuge: [fz("V-L", { extern: true, zulaessigFuer: ["C"] })], kosten: {} },
  { id: "Bett-C", text: "Bett C · 1 Nacht", aendern: (w) => { w.betten.unterkuenfte[0].plaetze = 2; }, kosten: { betrag: 55, quelle: "Testdaten" } },
]);

/** Les trois plans du ch. 09 (P0 tenir A et B ; P1 accepter C ; P2 accepter C avec l'autre renfort). */
export const PLAENE = Object.freeze({
  P0: { name: "P0 · A und B halten", engagements: ["A", "B"], optionen: ["E-A"] },
  P1: { name: "P1 · C annehmen", engagements: ["A", "B", "C"], optionen: ["E-A", "V-L", "Bett-C"] },
  P2: { name: "P2 · C annehmen, andere Verstärkung", engagements: ["A", "B", "C"], optionen: ["E-B", "V-L", "Bett-C"] },
});
