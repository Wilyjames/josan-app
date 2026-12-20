// ============================================================
//  V2 · ÉCRANS · LOT D suite (fenêtre P, 18.12.2026) · zielUebung.js — « Ziel suchen » (le jumeau inversé, concept 8.1–8.2,
//  E1-404) sur l'exercice du ch. 09 : les MÊMES sites, personnes, véhicules et lits que ansicht/kriseWelt.js, mis à la forme
//  d'entrée du jumeau inversé (ziel/schnittstelle.js). Prix : ceux de l'exemple du concept, repris de krise/uebung.js
//  (`uebungOptionen`, « Testdaten ») — l'app n'a pas de prix pour le renfort ni la location. Le mandat vient des CHOIX de
//  l'écran (protégés, nouveau, leviers, plafond) ; rien n'est complété en silence (mandatLesen dit ses hypothèses).
//  PUR : aucun réseau, aucune écriture ; `schreibt: false`.
// ============================================================
import { schichtSegment, nacht } from "../../kern/index.js";
import { sucheFuer } from "../haus/hausSchalter.js";   // C2-ZIEL-HAUS (concept 8.1) : clé concept:v2_ziel_haus_1219 AUS = zielSuche lui-même
import { uebungOptionen } from "../krise/uebung.js";

const SEG = schichtSegment("2026-12-14", "22:00", "06:00");
const NACHT15 = nacht("2026-12-15").segment;
const preis = (id) => { const o = uebungOptionen().find((x) => x.id === id); return o && o.kosten ? { ...o.kosten } : null; };

const eng = (id, fest, extra = {}) => ({ engagementId: id, baustelle: id, segment: SEG, fest, teilbar: false,
  posten: [{ funktion: "R", anzahl: 1, pflicht: true }, { funktion: "SI", anzahl: 1, pflicht: true }], fahrzeuge: 1, ...extra });
const person = (id, funktionen, zulaessig, e = {}) => ({ typ: "person", id, verfuegbar: [SEG], eigenschaften: { funktionen, zulaessig, hebel: "intern", bestaetigt: true, ...e } });
const fz = (id, zulaessig, e = {}, verf = [SEG]) => ({ typ: "fahrzeug", id, verfuegbar: verf, eigenschaften: { zulaessig, plaetze: 2, hebel: "intern", bestaetigt: true, ...e } });
const bett = (id, e = {}) => ({ typ: "bett", id, verfuegbar: [NACHT15], eigenschaften: { zulaessig: ["C"], hebel: "intern", bestaetigt: true, ...e } });

/** L'état de référence de l'exercice (ch. 09), forme du jumeau inversé. */
export function uebungZustand() {
  return {
    engagements: [eng("A", true), eng("B", true), eng("C", false, { betten: [{ nacht: "2026-12-15", anzahl: 2 }] })],
    ressourcen: [
      person("R-A", ["R"], ["A"]), person("R-B", ["R"], ["B"]), person("R-C", ["R"], ["C"]),
      person("S1", ["SI"], ["A", "B"]), person("S2", ["SI"], ["C"]),
      person("E-A", ["SI"], ["A"], { hebel: "verstaerkung", bestaetigt: false, kosten: preis("E-A") }),
      person("E-B", ["SI"], ["B"], { hebel: "verstaerkung", bestaetigt: false, kosten: preis("E-B") }),
      fz("V-A", ["A"]), fz("V-B", ["B"], {}, []),          // V-B à l'atelier : aucune disponibilité
      fz("V-R", ["B", "C"]),
      fz("V-L", ["C"], { hebel: "miete", bestaetigt: false, kosten: preis("V-L") }),
      bett("Bett-C1"),
      bett("Bett-C2", { hebel: "bett_zukauf", bestaetigt: false, kosten: preis("Bett-C") }),
    ],
    bestehend: [],
    quellen: { plan: "gelesen", fuhrpark: "gelesen", unterkunft: "gelesen" },
  };
}

export const HEBEL_WAHL = Object.freeze([
  Object.freeze({ id: "verstaerkung", label: "Verstärkung" }),
  Object.freeze({ id: "miete", label: "Mietwagen" }),
  Object.freeze({ id: "bett_zukauf", label: "Bett dazubuchen" }),
]);
export const OBERGRENZEN = Object.freeze([null, 400, 470, 600]);   // « keine », puis les seuils de l'exemple du concept (Testdaten)

/** Le mandat à partir des choix de l'écran. `neu` : C dazu ou nicht ; `hebel` : codes ; `obergrenze` : € ou null. */
export function mandatAusWahl({ neu = true, hebel = ["verstaerkung", "miete", "bett_zukauf"], obergrenze = null } = {}) {
  return { id: "uebung-09", ziel: { neue: neu ? ["C"] : [] }, geschuetzt: ["A", "B"], hebel: [...hebel],
    grenzen: obergrenze == null ? {} : { kostenObergrenze: obergrenze },
    robustheit: [{ id: "E-A-sagt-ab", art: "ressource_weg", ids: ["E-A"] }], empfaenger: { entscheider: "Geschäftsführung" } };
}

const STOERUNG_TEXT = Object.freeze({ "E-A-sagt-ab": "E-A sagt ab" });

/** Le jumeau inversé sur l'exercice → le modèle de l'écran : une ligne par variante (Referenz / Sparsam / Robust). */
export function zielBild(wahl = {}) {
  const r = sucheFuer()(mandatAusWahl(wahl), uebungZustand());
  const varianten = (r.varianten || []).map((v) => ({
    key: v.key, titel: v.titel, zustand: v.zustand, deckt: [...(v.abgedeckt || [])],
    stunden: v.volumen ? v.volumen.text : "nicht gemessen", bedingung: v.volumen ? v.volumen.bedingung : "",
    kosten: v.kosten ? v.kosten.text : "nicht gemessen", mehr: v.mehrGegenReferenz ? v.mehrGegenReferenz.text : "",
    mandat: v.mandat ? v.mandat.text : "", haengtAn: [...(v.abhaengigkeiten || [])], widersteht: (v.widersteht || []).map((x) => STOERUNG_TEXT[x] || String(x)),
  }));
  const m = r.mandat || {};
  return { satz: r.satz || "", varianten, hinweise: [...(r.hinweise || [])],
    annahmen: (m.annahmen || []).map((a) => a.text), fragen: (m.fragen || []).map((f) => f.text), vollstaendig: r.vollstaendig !== false,
    preisquelle: "Beispielpreise aus dem Konzept (Testdaten), keine Preise aus der App", kopie: true, schreibt: false };
}
