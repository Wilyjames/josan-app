// Testdaten · exercice ENTIÈREMENT FICTIF du concept ch. 09 (9.1). Prix = Testdaten, jamais dans le moteur.
// Sites A, B, C ; R-x, S1, S2, E-A, E-B, V-A, V-B, V-R, V-L : codes du concept, aucun nom réel.
import { schichtSegment, nacht } from "../../kern/index.js";

export const SEG = schichtSegment("2026-12-14", "22:00", "06:00");   // lundi 22 h → mardi 6 h, Berlin
export const NACHT15 = nacht("2026-12-15").segment;                 // nuit du 15 au 16, après la mission
const T = "Testdaten";

const eng = (id, fest, extra = {}) => ({ engagementId: id, baustelle: id, segment: SEG, fest, teilbar: false,
  posten: [{ funktion: "R", anzahl: 1, pflicht: true }, { funktion: "SI", anzahl: 1, pflicht: true }], fahrzeuge: 1, ...extra });
const person = (id, funktionen, zulaessig, e = {}) => ({ typ: "person", id, verfuegbar: [SEG], eigenschaften: { funktionen, zulaessig, hebel: "intern", bestaetigt: true, ...e } });
const fz = (id, zulaessig, e = {}, verf = [SEG]) => ({ typ: "fahrzeug", id, verfuegbar: verf, eigenschaften: { zulaessig, plaetze: 2, hebel: "intern", bestaetigt: true, ...e } });
const bett = (id, e = {}) => ({ typ: "bett", id, verfuegbar: [NACHT15], eigenschaften: { zulaessig: ["C"], hebel: "intern", bestaetigt: true, ...e } });

export function zustand09({ bett2Preis = 55 } = {}) {
  return {
    engagements: [eng("A", true), eng("B", true), eng("C", false, { betten: [{ nacht: "2026-12-15", anzahl: 2 }] })],
    ressourcen: [
      person("R-A", ["R"], ["A"]), person("R-B", ["R"], ["B"]), person("R-C", ["R"], ["C"], { bestaetigt: false }),
      person("S1", ["SI"], ["A", "B"]), person("S2", ["SI"], ["C"], { bestaetigt: false }),
      person("E-A", ["SI"], ["A"], { hebel: "verstaerkung", bestaetigt: false, kosten: { betrag: 320, quelle: T } }),
      person("E-B", ["SI"], ["B"], { hebel: "verstaerkung", bestaetigt: false, kosten: { betrag: 400, quelle: T } }),
      fz("V-A", ["A"]), fz("V-B", ["B"], {}, []),                               // V-B en panne : aucune disponibilité
      fz("V-R", ["B", "C"]),
      fz("V-L", ["C"], { hebel: "miete", bestaetigt: false, kosten: { betrag: 90, quelle: T } }),
      bett("Bett-C1"),
      bett("Bett-C2", { hebel: "bett_zukauf", bestaetigt: false, kosten: { betrag: bett2Preis, quelle: T } }),
    ],
    bestehend: [
      { ressourceId: "R-A", engagementId: "A", segment: SEG, rolle: "R" },
      { ressourceId: "R-B", engagementId: "B", segment: SEG, rolle: "R" },
    ],
    quellen: { plan: "gelesen", fuhrpark: "gelesen", unterkunft: "gelesen" },
  };
}

export const mandat09 = (extra = {}) => ({
  id: "mandat-09", ziel: { neue: ["C"] }, geschuetzt: ["A", "B"],
  hebel: ["intern", "verstaerkung", "miete", "bett_zukauf"],
  robustheit: [{ id: "E-A-sagt-ab", art: "ressource_weg", ids: ["E-A"] }],
  empfaenger: { entscheider: "Geschäftsführung" }, ...extra,
});
