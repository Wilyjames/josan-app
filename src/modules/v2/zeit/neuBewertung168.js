// ============================================================
//  V2 · ZEIT · neuBewertung168.js (compte 2, lot F29 C2-168-APPELANT, 19.12.2026) — UN SEUL MOTEUR 16.8.
//  Audit §16 (docs/plan-1217/audit/AUDIT-16.md, §16.8) : deux moteurs « quand recalculer, quand redemander un accord ».
//   · `zeit/vertraege.js#neuBewerten` (5 cas, son propre tableau, sans appelant) — moteur aktiviert : NON MODIFIÉ ici.
//   · `anschluss/neuberechnen.js` (ZEILEN_168, détection objet par objet, invalidation minimale, accord relu) — le complet.
//  Clé concept:v2_neuberechnen_1219, livrée AUS :
//   · AUS (absente, « aus », tout sauf « an ») : `neuBewerten168` rend EXACTEMENT `vertraege.neuBewerten` (même objet) ;
//     `neuBewertungLauf` rend null (rien n'est calculé ni montré) → app identique à l'octet.
//   · AN : `neuBewerten168` délègue au tableau unique ZEILEN_168 (mêmes verdicts, textes et ligne du moteur anschluss) ;
//     `neuBewertungLauf(alt, neu)` compare deux résultats de la lecture réelle (`lauf` / `echtLesen` d'anschluss/echt.js)
//     et appelle le moteur anschluss : ① recalculer ? ② quoi a changé ③ invalidation minimale ④ accord (si dossier).
//  Branchement (zone anschluss = compte 1) : `neuBewertungMerken(wert)` dans `lauf`, juste après le calcul neuf.
//
//  PURETÉ (C2-168-PURETE, lot I55) : zeit reste dans v2 (zeit.test.js « pureté, paie, AUS »). Ce fichier n'importe
//  QUE ./vertraege.js. La clé (lib/schalterKarte.js) et le moteur anschluss (anschluss/neuberechnen.js, dont le graphe
//  sort de v2 : ausfuehrung/vorpruefung → dossier/entscheidung → autopilotRessourcen/planer) ne sont plus importés :
//  sur le modèle de lib/akteurKarte.js, celui qui les détient les POSE (`neuberechnenEinrichten`), à son chargement —
//  l'appelant, anschluss/echt.js (raccord n° 19). Un appel peut aussi les passer en paramètre : `o.an`, `o.motor`.
//  Rien de posé, ou un lecteur qui échoue : clé AUS (le défaut de toute la carte). Clé AN sans moteur : AUS aussi
//  (on ne montre rien plutôt qu'un calcul à moitié fait). Même sortie qu'avant, à l'octet : banc purete-168-1219.
//  Mémoire : UNE lecture précédente (pour `neuBewertungMerken`).
// ============================================================
import { neuBewerten as neuBewertenOriginal, AENDERUNGEN } from "./vertraege.js";

export const V2_NEUBERECHNEN = "concept:v2_neuberechnen_1219";

let anLeser = null, MOTOR = null;
/**
 * Pose le lecteur de la clé et le moteur anschluss (forme de anschluss/neuberechnen.js : ZEILEN_168, neuRechnenNoetig,
 * aenderungenErkennen, invalidierung, freigabePruefen). `an` : `() => booléen` (vrai seulement si la carte dit « an »).
 * `null` (ou un champ absent) retire.
 */
export function neuberechnenEinrichten(pose) {
  const { an = null, motor = null } = pose || {};
  anLeser = typeof an === "function" ? an : null;
  MOTOR = motor && typeof motor === "object" ? motor : null;
}

export const neuberechnenAn = () => { if (!anLeser) return false; try { return anLeser() === true; } catch { return false; } };
const motorVon = (o) => (o && o.motor && typeof o.motor === "object" ? o.motor : MOTOR);
const istAn = (o) => !!motorVon(o) && (o && typeof o.an === "boolean" ? o.an : neuberechnenAn()); const einheit = (o) => { const m = motorVon(o); try { return !!m && typeof m.entscheidung168 === "function" && typeof m.neubewertenEinheitAn === "function" && m.neubewertenEinheitAn() === true; } catch { return false; } };   // fix:v2_neubewerten_einheit_1220 : lue par le moteur posé (zeit reste pur)

/** Les 5 noms de l'ancien moteur → la ligne du tableau unique. */
export const ZEILE_VON_ALT = Object.freeze({
  zeit_oder_quali: "zeit_quali", bett_oder_bestand: "bestand", nachweis_korrigiert: "befund", recht_oder_mandat: "recht", nur_bezeichnung: "bezeichnung",
});

/**
 * 16.8 · un changement reçu → { ungueltig, entscheidung, text } (+ AN : zeile, aenderung, invalidierungText).
 * AUS : l'ancien moteur, tel quel. AN : les mêmes identifiants invalidés et la même décision, mais les textes et la
 * ligne viennent du SEUL tableau (ZEILEN_168) : plus deux libellés pour une même règle.
 */
export function neuBewerten168(aenderung, dossier = {}, o = {}) {
  const alt = neuBewertenOriginal(aenderung, dossier);
  if (!istAn(o)) return alt;
  const zeile = ZEILE_VON_ALT[aenderung.art];
  const z = motorVon(o).ZEILEN_168[zeile];
  return { ...alt, text: z.entscheidung, zeile, aenderung: z.aenderung, invalidierungText: z.invalidierung, ...(einheit(o) ? { entscheidung: motorVon(o).entscheidung168([zeile], { folgenGeaendert: !!dossier.folgenGeaendert }) } : {}) };   // fix:v2_neubewerten_einheit_1220 : la règle du seul tableau (AUS : rien)
}
export { AENDERUNGEN };

const anschlussVon = (l) => (l && l.a ? l.a : l);   // un résultat de `lauf`/`echtLesen` ({ a }) ou d'`anschlussLesen` directement

/**
 * La fonction prête pour la lecture réelle : deux lectures successives → ce qu'il faut recalculer et, si un dossier de
 * décision est ouvert, si son accord tient encore. AUS → null.
 * @param alt,neu  résultats de `lauf`/`echtLesen` (ou d'`anschlussLesen`)
 * @param o        { dossier, zusaetzlich, belegt, neuerBetrag, an, motor }
 * @returns null | { noetig, grund, geaendert, aenderungen, neuRechnen, stabil, entfallen, zeilen, nurAnzeige, gesten, freigabe }
 */
export function neuBewertungLauf(alt, neu, o = {}) {
  if (!istAn(o)) return null;
  const { neuRechnenNoetig, aenderungenErkennen, invalidierung, freigabePruefen } = motorVon(o);
  const a = anschlussVon(alt), n = anschlussVon(neu);
  if (!n) return null;
  const nr = neuRechnenNoetig(a && a.basis, n.basis);
  const leer = { neuRechnen: [], stabil: [], entfallen: [], zeilen: [], nurAnzeige: false, gesten: "weiter" };
  if (!a) {
    const alle = (n.eingabe && Array.isArray(n.eingabe.bedarfe) ? n.eingabe.bedarfe : []).map((b) => String(b.engagementId)).sort();
    return { ...nr, aenderungen: [], ...leer, neuRechnen: alle, freigabe: null };
  }
  const aenderungen = aenderungenErkennen(a, n, { zusaetzlich: o.zusaetzlich || [] });
  const inv = invalidierung(a, n, aenderungen);
  const freigabe = o.dossier ? freigabePruefen(o.dossier, a, n, { belegt: o.belegt || {}, neuerBetrag: o.neuerBetrag ?? null, zusaetzlich: o.zusaetzlich || [] }) : null;
  return { ...nr, aenderungen, ...inv, freigabe, ...(einheit(o) ? { entscheidung: motorVon(o).entscheidung168(inv.zeilen.map((z) => z.zeile), { folgenGeaendert: !!(freigabe && freigabe.neueFreigabe) }) } : {}) };   // fix:v2_neubewerten_einheit_1220
}

// Le point de branchement : `lauf` (anschluss/echt.js) appelle `neuBewertungMerken(wert)` après chaque calcul NEUF.
// On garde UNE lecture (la précédente) ; AUS → rien n'est gardé, rien n'est calculé.
let VORHER = null, LETZTE = null;
export function neuBewertungMerken(wert, o = {}) {
  if (!istAn(o)) { VORHER = null; LETZTE = null; return null; }
  LETZTE = neuBewertungLauf(VORHER, wert, o);
  VORHER = wert;
  return LETZTE;
}
/** La dernière comparaison (pour Lage, Dossier, Josan) ; AUS → null. */
export const letzteNeuBewertung = (o = {}) => (istAn(o) ? LETZTE : null);
export function _neuBewertungLeeren() { VORHER = null; LETZTE = null; }
