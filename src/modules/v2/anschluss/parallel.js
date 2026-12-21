// ============================================================
//  V2 · ANSCHLUSS · parallel.js (fenêtre V2, lot G3 de l'AUDIT-16, ordre COORD 18.12 22:03 et 22:29) — CONCEPT 16.7 :
//  LES CONSOMMATEURS V1 LUS EN PARALLÈLE, SANS REMPLACEMENT. Clé concept:v2_parallel_1218, livrée AUS (AUS : v2Lage rend
//  exactement ce qu'il rendait ; ce module n'est pas appelé).
//  Chaque écran V1 garde son calcul et son affichage. Ici, pour chacun, sa valeur V1 À CÔTÉ de la valeur V2 de la même
//  semaine (même `lauf`, même population), la base de chacune, si les bases sont les mêmes, et pourquoi elles diffèrent :
//   · Disposition — V1 `wochePruefen` (déjà calculé dans `lauf`, l.v1) : offene Posten ; V2 : les postes du plan sans
//     personne inscrite, sur la même semaine. Seul consommateur dont la valeur V1 est déjà dans le calcul commun.
//   · Deckung — V1 « Personentage fehlen » par KW (abdeckung4Wochen(bedarfsprognose)) ; bedarfsprognose tire woche.js et la
//     paie : la V2 ne l'importe pas. La valeur V1 n'entre que si un hôte qui l'a déjà calculée la dépose
//     (`v1ParallelSetzen`) ; sinon « nicht gelesen ». V2 : les postes ouverts de la semaine, par fonction.
//   · Ziele — V1 la chaîne des heures (zwillingRegler/stundenKette.js : tire la paie, JAMAIS importée, ni directement ni
//     par transitivité ; aucune copie de sa règle). Même porte : déposée par un hôte, sinon « nicht gelesen ».
//     V2 : les Schichten « bereit » de la semaine.
//   · Fiches d'alerte — V1 les fiches de la Zwilling-Steuerung, même porte ; V2 : les Schichten qui demandent une action
//     (« nicht möglich » + « zu bestätigen »).
//   · Projekte : hors lot (manuel, ordre COORD). Paie : jamais.
//  Rendu par consommateur : { id, v1: { gelesen, wert, basis, text }, v2: { gelesen, wert, basis, text }, gleicheBasis,
//  unterschiede, warum }. Jamais un montant, jamais un nom. AUCUN hôte ne dépose encore de valeur V1 : c'est dit.
//  PUR (lecture de la carte des clés seulement ; les valeurs V1 arrivent par `v1ParallelSetzen`).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_PARALLEL = "concept:v2_parallel_1218";
export const parallelAn = () => { try { return schalterAn(V2_PARALLEL) === true; } catch { return false; } };

export const NICHT_GELESEN = "nicht gelesen";

/** Le registre : un consommateur V1, sa porte, ce qui est comparé, et la limite (16.7, « Consommateurs à faire converger »). */
export const PARALLEL = Object.freeze([
  { id: "disposition", name: "Disposition · Diese Woche prüfen", v1: "einsatzsteuerung/wochePruefen.js (injecté, déjà dans lauf : l.v1)", v2: "offene Posten im Plan, gleiche Woche",
    grenze: "V1 prüft Baustelle für Baustelle, V2 alle Posten gemeinsam: die Zahl offener Posten ist vergleichbar, die Machbarkeit nicht." },
  { id: "deckung", name: "Deckung · Personentage je Funktion", v1: "abdeckung4Wochen(bedarfsprognose) — nur wenn ein Host den Wert ablegt", v2: "offene Posten je Funktion, gleiche Woche",
    grenze: "V1 rechnet Personentage gegen die bekannte Kapazität, V2 offene Posten im Plan: verschiedene Größen, gleiche Woche." },
  { id: "ziele", name: "Ziele · Stundenkette", v1: "zwillingRegler/stundenKette.js — nie importiert (Lohn), nur wenn ein Host den Wert ablegt", v2: "bereite Schichten der Woche",
    grenze: "Die Stundenkette misst Stunden bis zur Ausführung, V2 den Stand der Schichten dieser Woche." },
  { id: "fichen", name: "Warnkarten der Zwilling-Steuerung", v1: "nur wenn ein Host den Wert ablegt", v2: "Schichten mit Handlungsbedarf (nicht möglich + zu bestätigen)",
    grenze: "Eine Warnkarte kann mehrere Schichten bündeln; V2 zählt Schichten." },
]);

/** Les valeurs V1 déposées par les hôtes qui les ont déjà calculées : id → { wert, basis: { von, bis } }. */
const ABGELEGT = new Map();
/** Un hôte dépose la valeur V1 qu'il a DÉJÀ calculée (jamais recalculée ici). null retire. */
export function v1ParallelSetzen(id, wert) {
  if (!PARALLEL.some((p) => p.id === id)) throw new TypeError(`Verbraucher unbekannt: ${id}`);
  if (wert == null) ABGELEGT.delete(id); else ABGELEGT.set(id, wert);
}
/** Pour les bancs : tout retirer. */
export function _parallelLeeren() { ABGELEGT.clear(); }

const zahl = (v) => (Number.isFinite(v) ? v : null);
const ng = (basis) => ({ gelesen: false, wert: null, basis, text: NICHT_GELESEN });

/** Les postes du plan sans personne inscrite, sur la semaine montrée : total et par fonction. */
export function offenePosten(l) { if (lageSchnell4An()) return offenePostenSchnell(l);   // fix:v2_lage_schnell4_1221 : même compte, par index (AUS : le calcul d'hier ci-dessous)
  const a = l && l.a;
  if (!a || !a.eingabe || !Array.isArray(a.eingabe.bedarfe)) return null;
  const inWoche = (id) => !(l.woche instanceof Set) || l.woche.has(id);
  const z = Array.isArray(a.eingabe.zuteilungen) ? a.eingabe.zuteilungen : [];
  const jeFunktion = {};
  let summe = 0;
  for (const b of a.eingabe.bedarfe) {
    if (!inWoche(b.engagementId)) continue;
    for (const p of Array.isArray(b.posten) ? b.posten : []) {
      const besetzt = z.filter((x) => x.engagementId === b.engagementId && x.rolle === p.funktion && !x.zweitfunktion).length;
      const offen = Math.max(0, (Number(p.anzahl) || 0) - besetzt);
      if (!offen) continue;
      jeFunktion[p.funktion] = (jeFunktion[p.funktion] || 0) + offen;   // garde:null-ok compteur de postes ouverts réels
      summe += offen;
    }
  }
  return { summe, jeFunktion: Object.fromEntries(Object.entries(jeFunktion).sort(([x], [y]) => (x < y ? -1 : 1))) };
}

const basisVon = (l) => ({ von: (l && l.von) || null, bis: (l && l.bis) || null });
const gleich = (b1, b2) => !!(b1 && b2 && b1.von && b1.von === b2.von && b1.bis === b2.bis);

function zeile(id, v1, v2) {
  const p = PARALLEL.find((x) => x.id === id);
  const gleicheBasis = v1.gelesen && v2.gelesen ? gleich(v1.basis, v2.basis) : null;
  const unterschiede = !v1.gelesen || !v2.gelesen ? null : gleicheBasis === false ? ["Zeitraum"] : [];
  return { id, name: p.name, v1, v2, gleicheBasis, unterschiede, warum: p.grenze };
}

/** Disposition : V1 (l.v1, wochePruefen) contre V2 (postes ouverts du plan), même semaine. */
export function dispositionParallel(l) {
  const b = basisVon(l);
  const v1 = l && l.v1 && l.v1.gelesen && zahl(l.v1.posten) != null
    ? { gelesen: true, wert: l.v1.posten, basis: b, text: `${l.v1.posten} offene Posten (V1, Baustelle für Baustelle)` } : ng(b);
  const o = offenePosten(l);
  const v2 = o ? { gelesen: true, wert: o.summe, basis: b, text: `${o.summe} offene Posten (V2, gemeinsam)` } : ng(b);
  return zeile("disposition", v1, v2);
}

const abgelegt = (id) => {
  const w = ABGELEGT.get(id);
  if (!w || zahl(w.wert) == null) return null;
  return { gelesen: true, wert: w.wert, basis: { von: w.basis && w.basis.von ? String(w.basis.von) : null, bis: w.basis && w.basis.bis ? String(w.basis.bis) : null }, text: String(w.text || w.wert) };
};

/** Deckung : V1 déposé par un hôte (Personentage) contre V2 (postes ouverts par fonction). */
export function deckungParallel(l) {
  const b = basisVon(l), o = offenePosten(l);
  const v2 = o ? { gelesen: true, wert: o.summe, basis: b, jeFunktion: o.jeFunktion, text: `${o.summe} offene Posten in der Woche` } : ng(b);
  return zeile("deckung", abgelegt("deckung") || ng(null), v2);
}

/** Ziele : V1 déposé par un hôte (chaîne des heures) contre V2 (Schichten « bereit »). */
export function zieleParallel(l, summe) {
  const b = basisVon(l);
  const v2 = summe && Number.isInteger(summe.schichten) ? { gelesen: true, wert: summe.bereit, basis: b, text: `${summe.bereit} von ${summe.schichten} Schichten bereit` } : ng(b);
  return zeile("ziele", abgelegt("ziele") || ng(null), v2);
}

/** Fiches d'alerte : V1 déposé par un hôte contre V2 (Schichten qui demandent une action). */
export function fichenParallel(l, summe) {
  const b = basisVon(l);
  const n = summe && Number.isInteger(summe.nichtMoeglich) && Number.isInteger(summe.zuBestaetigen) ? summe.nichtMoeglich + summe.zuBestaetigen : null;
  const v2 = n != null ? { gelesen: true, wert: n, basis: b, text: `${n} Schichten mit Handlungsbedarf` } : ng(b);
  return zeile("fichen", abgelegt("fichen") || ng(null), v2);
}

/** Les quatre consommateurs, sur le calcul commun `l` et la `summe` de la Lage. */
export function v2Parallel(l, summe) {
  return { verbraucher: [dispositionParallel(l), deckungParallel(l), zieleParallel(l, summe), fichenParallel(l, summe)],
    hinweis: ABGELEGT.size ? null : "Kein Host legt bisher einen V1-Wert für Deckung, Ziele oder Warnkarten ab: diese V1-Seiten sind nicht gelesen." };
} import { lageSchnell4An, offenePostenSchnell } from "./lageSchnell4.js";   // fix:v2_lage_schnell4_1221 — import en bas
