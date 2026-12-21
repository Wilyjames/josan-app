// Le monde FICTIF du ch. 09 (sites A, B, C ; personnes R-A, R-B, R-C, S1, S2 ; renforts E-A, E-B ; véhicules V-A, V-B,
// V-R, V-L ; un lit garanti à C). Aucun nom réel. Prix : « Testdaten » (exercice chiffré du concept), jamais lus de l'app.
import { schichtSegment } from "../../kern/index.js";

export const NACHT = (() => { const s = schichtSegment("2026-12-14", "22:00", "06:00"); return { von: s.von, bis: s.bis }; })();
export const IMMER = [{ von: -1e9, bis: 1e9 }];
export const Q = { Wochenplan: "gelesen", Qualifikationen: "gelesen", Abwesenheiten: "gelesen" };

export const person = (id, funktionen, extra = {}) => ({ typ: "person", id, verfuegbar: [],
  eigenschaften: { funktionen: Object.fromEntries(funktionen.map((f) => [f, { gueltig: IMMER }])), sperren: [], nein: [], unsicher: [], anzeige: id, fuehrerschein: "gueltig", ...extra } });
const fz = (id, eig = {}) => ({ typ: "fahrzeug", id, verfuegbar: [{ von: 0, bis: 9e12 }], eigenschaften: { kennzeichen: id, status: "verfuegbar", sitze: 2, ...eig } });
const team = [{ funktion: "R", anzahl: 1, pflicht: true }, { funktion: "SI", anzahl: 1, pflicht: true }];

export function welt09({ material = false } = {}) {
  return {
    engagements: [
      { engagementId: "A", baustelle: "A", segment: NACHT, geschuetzt: true, posten: team, fahrzeug: {} },
      { engagementId: "B", baustelle: "B", segment: NACHT, geschuetzt: true, posten: team, fahrzeug: {} },
      { engagementId: "C", baustelle: "C", segment: NACHT, posten: team, fahrzeug: {}, bett: { naechte: ["2026-12-15"] },
        ...(material ? { material: [{ name: "Funkgerät", menge: 1 }] } : {}) },
    ],
    personal: {
      ressourcen: [person("R-A", ["R"], { baustellen: ["A"] }), person("R-B", ["R"], { baustellen: ["B"] }), person("R-C", ["R"], { baustellen: ["C"] }),
        person("S1", ["SI"], { baustellen: ["A", "B"] }), person("S2", ["SI"], { baustellen: ["C"] })],
      zuteilungen: [], quellen: Q,
    },
    fahrzeug: { fahrzeuge: [fz("V-A", { zulaessigFuer: ["A"] }), fz("V-B", { status: "werkstatt", zulaessigFuer: ["B"] }), fz("V-R", { reserve: true, zulaessigFuer: ["B", "C"] })],
      belegt: [], quellen: { fuehrerscheine: "gelesen" } },
    betten: { unterkuenfte: [{ id: "H-C", name: "Haus C", baustelle: "C", plaetze: 1, status: "Aktiv", belegungen: [{ id: "b1", maId: "R-C", name: "R-C", von: "2026-12-15", bis: "2026-12-15", bett: "B1" }] }] },
    material: material ? { artikel: [{ id: "F", name: "Funkgerät", imLager: 0, jeBaustelle: {} }] } : null,
  };
}

const T = (betrag) => ({ betrag, quelle: "Testdaten" });
export const OPTIONEN = [
  { id: "E-A", plusRessourcen: [person("E-A", ["SI"], { baustellen: ["A"], fiktiv: true })], kosten: T(320) },
  { id: "E-B", plusRessourcen: [person("E-B", ["SI"], { baustellen: ["B"], fiktiv: true })], kosten: T(400) },
  { id: "V-L", plusFahrzeuge: [fz("V-L", { extern: true, zulaessigFuer: ["C"] })], kosten: T(90) },
  { id: "Bett-C", aendern: (w) => { w.betten.unterkuenfte[0].plaetze = 2; }, kosten: T(55) },
];
export const PLAENE = {
  P0: { engagements: ["A", "B"] },
  P1: { engagements: ["A", "B", "C"] },
  P2: { engagements: ["A", "B", "C"], ohne: ["E-A"] },
};
