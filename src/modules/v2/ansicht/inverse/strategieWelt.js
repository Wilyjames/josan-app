// ============================================================
//  V2 · ÉCRANS · inverse/strategieWelt.js (C2-INVERSE, lot 5, 19.12.2026) — LE NIVEAU STRATÉGIQUE DE LA DIRECTION
//  (concept 8.5), calculé par le moteur ziel/strategie.js `strategieVergleich` sur une ÜBUNGSWELT ENTIÈREMENT FICTIVE :
//  la demande d'exemple du concept 8.1 (« un chantier supplémentaire sur quatre semaines, garder les engagements
//  confirmés »). Codes A, N, R-A, S-A, R-N, V-N : aucun nom, aucune personne réelle. Aucun montant : « nicht gemessen ».
//  Valeurs par défaut (toutes modifiables à l'écran, sources dans docs/schalter/concept-v2-inverse-1219.md) :
//    horizon 30 jours (8.5 : « à 30 ou 90 jours ») ; nouveau chantier N de J+21 à J+48 (8.1 : quatre semaines) ;
//    Einstellung J+42, Schulung J+14, Langzeitmiete J+7, Umorganisation J+28 (Übungsannahmen, affichées comme telles).
//  PUR : importe le moteur et kern seulement. Rien n'est lu, écrit, envoyé ni réservé.
// ============================================================
import { berlinMinuten, plusTage, schichtSegment } from "../../kern/index.js";
import { strategieVergleich } from "../../ziel/strategie.js";
import { sucheFuer } from "../haus/hausSchalter.js";

export const HORIZONTE = Object.freeze([30, 90]);
export const START_TAG = 21, DAUER_TAGE = 28;

export const STANDARD_OPTIONEN = Object.freeze([
  { id: "E", art: "einstellung", ab: 42, funktion: "SI", anzahl: 1, annahmen: ["Übungsannahme: Suche, Auswahl und Kündigungsfrist dauern 6 Wochen."] },
  { id: "S", art: "schulung", ab: 14, funktion: "SI", anzahl: 2, annahmen: ["Übungsannahme: die Schulung dauert 2 Wochen."] },
  { id: "M", art: "langzeitmiete", ab: 7, typ: "fahrzeug", anzahl: 1, plaetze: 2, annahmen: ["Übungsannahme: ein Mietfahrzeug ist nach 1 Woche da."] },
  { id: "U", art: "umorganisation", ab: 28, annahmen: ["Übungsannahme: Standort D (Übung) gibt ab Tag 28 eine SI-Kraft ab."] },
]);

const eng = (id, tag, fest, fahrzeuge) => ({ engagementId: `${id}-${tag}`, baustelle: id, segment: schichtSegment(tag, "22:00", "06:00"), fest, teilbar: false,
  posten: [{ funktion: "R", anzahl: 1, pflicht: true }, { funktion: "SI", anzahl: 1, pflicht: true }], fahrzeuge });

/** L'état de départ fictif : A (ferme, protégé) et N (nouveau) chaque nuit de J+21 à J+48. Il manque une SI pour N. */
export function uebungsWelt(heute) {
  const tage = Array.from({ length: DAUER_TAGE }, (_, i) => plusTage(heute, START_TAG + i));
  const immer = [{ von: berlinMinuten(heute, "00:00"), bis: berlinMinuten(plusTage(heute, 120), "00:00") }];
  const p = (id, f, z) => ({ typ: "person", id, verfuegbar: immer, eigenschaften: { funktionen: [f], zulaessig: z, hebel: "intern", bestaetigt: true } });
  const engagements = tage.flatMap((t) => [eng("A", t, true, 0), eng("N", t, false, 1)]);
  return {
    mandat: { id: "uebung-8-5", ziel: { neue: engagements.filter((e) => e.baustelle === "N").map((e) => e.engagementId) },
      geschuetzt: engagements.filter((e) => e.fest).map((e) => e.engagementId), empfaenger: { entscheider: "Geschäftsführung" } },
    zustand: {
      engagements,
      ressourcen: [p("R-A", "R", ["A"]), p("S-A", "SI", ["A"]), p("R-N", "R", ["N"]),
        { typ: "fahrzeug", id: "V-N", verfuegbar: immer, eigenschaften: { zulaessig: ["N"], plaetze: 2, hebel: "intern", bestaetigt: true } }],
      bestehend: [], quellen: { plan: "gelesen", fuhrpark: "gelesen", unterkunft: "gelesen" },
    },
  };
}

/** Une option d'écran (décalage en jours) → l'option du moteur (date ISO). */
export function optionFuer(o, heute) {
  const x = { id: o.id, art: o.art, verfuegbarAb: plusTage(heute, o.ab), annahmen: o.annahmen };
  if (o.funktion) x.funktion = o.funktion;
  if (o.anzahl != null) x.anzahl = o.anzahl;
  if (o.typ) { x.typ = o.typ; x.plaetze = o.plaetze; }
  if (o.art === "umorganisation") {
    x.ressourcen = [{ typ: "person", id: "umorg:D:1", verfuegbar: [{ von: berlinMinuten(plusTage(heute, o.ab), "00:00"), bis: berlinMinuten(plusTage(heute, 120), "00:00") }],
      eigenschaften: { funktionen: ["SI"], zulaessig: ["N"], hebel: "intern", bestaetigt: false } }];
  }
  return x;
}

/** Le tableau de l'écran : moteur 8.5 sur la Übungswelt. */
export function strategieTafel({ heute, horizontTage = 30, optionen = STANDARD_OPTIONEN, suche = sucheFuer() } = {}) {
  const { mandat, zustand } = uebungsWelt(heute);
  return strategieVergleich({ mandat, zustand, heute, horizontTage, optionen: optionen.map((o) => optionFuer(o, heute)), suche });
}

/** « AAAA-MM-JJ » → « JJ.MM.AAAA ». */
export const datumText = (iso) => { const [j, m, t] = String(iso).split("-"); return `${t}.${m}.${j}`; };
