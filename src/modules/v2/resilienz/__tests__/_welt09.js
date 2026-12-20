// V2 · T-C · monde FICTIF du chapitre 09 (sites A, B, C ; R, SI ; S1, S2 ; E-A, E-B ; V-A, V-B, V-R, V-L ; lits).
// Les prix sont des DONNÉES DE TEST (quelle « Testdaten »), jamais codés dans le moteur. Aucun nom réel.
import { schichtSegment, nacht } from "../../kern/index.js";

export const MISSION = schichtSegment("2026-12-14", "22:00", "06:00");   // lundi 22 h → mardi 6 h, Berlin
export const NACHT15 = nacht("2026-12-15").segment;                       // la nuit du 15 au 16, APRÈS la mission
const ALLES = [{ von: MISSION.von - 24 * 60, bis: NACHT15.bis + 24 * 60 }];
const td = (betrag) => ({ betrag, quelle: "Testdaten" });

const person = (id, funktionen, zulaessig, extra = {}) => ({ typ: "person", id, verfuegbar: ALLES, eigenschaften: { funktionen, zulaessig, ...extra } });
const fz = (id, zulaessig, extra = {}, verfuegbar = ALLES) => ({ typ: "fahrzeug", id, verfuegbar, eigenschaften: { zulaessig, ...extra } });

export function welt09({ quellen = { plan: "gelesen", fuhrpark: "gelesen", unterkunft: "gelesen" } } = {}) {
  const team = (e) => ({ engagementId: e, baustelle: e, segment: MISSION, posten: [
    { funktion: "R", anzahl: 1, pflicht: true }, { funktion: "SI", anzahl: 1, pflicht: true }, { funktion: "fahrzeug", anzahl: 1, pflicht: true }] });
  return {
    bedarfe: [team("A"), team("B"), team("C"),
      { engagementId: "C", baustelle: "C", segment: NACHT15, posten: [{ funktion: "bett", anzahl: 2, pflicht: true }] }],
    ressourcen: [
      person("R-A", ["R"], ["A"], { fahrer: true }), person("R-B", ["R"], ["B"], { fahrer: true }),
      person("R-C", ["R"], ["C"], { fahrer: true, bestaetigt: false }),
      person("S1", ["SI"], ["A", "B"]), person("S2", ["SI"], ["C"]),
      person("E-A", ["SI"], ["A"], { extern: true, preis: td(320), bestaetigt: false }),
      person("E-B", ["SI"], ["B"], { extern: true, preis: td(400), bestaetigt: false }),
      fz("V-A", ["A"]), fz("V-B", ["B"], {}, []),                          // V-B en panne : aucune disponibilité
      fz("V-R", ["B", "C"]), fz("V-L", ["C"], { extern: true, preis: td(90), bestaetigt: false }),
      { typ: "bett", id: "Bett-C1", verfuegbar: [NACHT15], eigenschaften: { zulaessig: ["C"] } },
      { typ: "bett", id: "Bett-C2", verfuegbar: [NACHT15], eigenschaften: { zulaessig: ["C"], extern: true, preis: td(55), bestaetigt: false } },
    ],
    quellen,
  };
}
