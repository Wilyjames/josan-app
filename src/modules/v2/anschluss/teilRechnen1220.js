// ============================================================
//  V2 · ANSCHLUSS · teilRechnen1220.js (C3 n°70, lot 2, 20.12.2026) — concept 16.4 l. 1244 : « ne recalculer que les
//  objets potentiellement modifiés et réutiliser les calculs stables pour une même version des données ».
//  Clé concept:v2_teil_neuberechnung_1220, livrée AUS (AUS : `lauf` appelle gesamtPruefen comme avant, rien n'est gardé).
//  AN : gesamtPruefen (szenario/gesamt.js) passe chaque moteur de domaine (Personal, Fahrzeug, Betten, Material) par
//  `teilRechner()` : si l'ENTRÉE EXACTE du moteur est la même qu'au calcul précédent, et la carte des clés le MÊME objet gelé
//  (celle de l'app : backendFlag.js `karteKopie`, une copie gelée remplacée à chaque rechargement), le résultat précédent est
//  repris ; sinon le moteur tourne. Aucune clé n'est lue pour cela (comparaison d'identité) ; une carte non gelée (qui
//  pourrait changer sur place) → toujours recalculé. L'entrée est comparée en entier, valeur par valeur (fonctions par
//  identité, undefined distinct d'absent) : aucun hachage, aucune collision. Un objet qui peut avoir changé est donc
//  TOUJOURS recalculé ; Personal est un calcul global (affectation commune), il n'est jamais coupé par Schicht.
//  Le résultat est le même objet de sortie, à l'octet, que le recalcul complet (banc teil-neuberechnung-1220).
//  PUR (lecture de la carte des clés seulement). Aucune écriture, aucun envoi.
// ============================================================
import { schalterAn, readFromKarte } from "../../../lib/schalterKarte.js";

export const V2_TEIL_NEUBERECHNUNG = "concept:v2_teil_neuberechnung_1220";
export const teilNeuberechnungAn = () => { try { return schalterAn(V2_TEIL_NEUBERECHNUNG) === true; } catch { return false; } };
export const DOMAENEN_1220 = Object.freeze(["personal", "fahrzeug", "betten", "material"]);

// les fonctions de l'entrée (outils injectés) : comparées par IDENTITÉ
const FN = new WeakMap();
let fnZahl = 0;
const fnId = (f) => { if (!FN.has(f)) { fnZahl += 1; FN.set(f, fnZahl); } return FN.get(f); };

/** L'écriture exacte d'une valeur (pour comparer deux entrées) ; distingue undefined, NaN, ±Infinity, -0, Date, Map, Set. */
export function genau(x, seen = new Set()) {
  if (x === undefined) return "u";
  if (x === null) return "n";
  const t = typeof x;
  if (t === "number") return Object.is(x, -0) ? "#-0" : `#${String(x)}`;
  if (t === "string") return JSON.stringify(x);
  if (t === "boolean") return x ? "T" : "F";
  if (t === "bigint") return `b${String(x)}`;
  if (t === "function") return `f${fnId(x)}`;
  if (t === "symbol") return `s${String(x.description)}`;
  if (seen.has(x)) throw new TypeError("zyklisch");
  seen.add(x);
  try {
    if (x instanceof Date) return `D${Number.isNaN(x.getTime()) ? "NaN" : x.toISOString()}`;
    if (Array.isArray(x)) return `[${x.map((y) => genau(y, seen)).join(",")}]`;
    if (x instanceof Map) return `M[${[...x].map(([k, v]) => `${genau(k, seen)}:${genau(v, seen)}`).join(",")}]`;
    if (x instanceof Set) return `S[${[...x].map((y) => genau(y, seen)).join(",")}]`;
    const p = Object.getPrototypeOf(x);
    if (p !== Object.prototype && p !== null) throw new TypeError("unbekannt");
    return `{${Object.keys(x).map((k) => `${JSON.stringify(k)}:${genau(x[k], seen)}`).join(",")}}`;
  } finally { seen.delete(x); }
}

// le calcul précédent par domaine : { karte (l'objet gelé), e: écriture exacte de l'entrée, wert }
const LETZT = new Map();
let stand = { neu: [], uebernommen: [] };

/**
 * Le passage d'un moteur (`gesamtPruefen(welt, { teil })`). Une entrée illisible (cycle, objet inconnu) : le moteur tourne.
 * → (domaine, entrée, moteur) => résultat
 */
export function teilRechner() {
  stand = { neu: [], uebernommen: [] };
  const karte = readFromKarte();   // l'objet seul : aucune clé lue
  const fest = !!karte && typeof karte === "object" && Object.isFrozen(karte);
  return (dom, eingabe, motor) => {
    let e = null;
    if (fest) { try { e = genau(eingabe); } catch { e = null; } }
    const alt = LETZT.get(dom);
    if (e != null && alt && alt.karte === karte && alt.e === e) { stand.uebernommen.push(dom); return alt.wert; }
    const wert = motor(eingabe);
    if (e != null) LETZT.set(dom, { karte, e, wert }); else LETZT.delete(dom);
    stand.neu.push(dom);
    return wert;
  };
}

/** Pour les bancs et `seitSimulation` : ce que le dernier calcul a refait et repris (domaines, dans l'ordre d'appel). */
export const teilStand = () => ({ neu: [...stand.neu], uebernommen: [...stand.uebernommen] });
/** Remise à zéro (bancs, `_laufLeeren`). */
export function _teilLeeren() { LETZT.clear(); stand = { neu: [], uebernommen: [] }; }

/** L'option de gesamtPruefen pour `lauf` : AUS → {} (appel d'avant, à l'identique). */
export const teilOption = () => (teilNeuberechnungAn() ? { teil: teilRechner() } : {});
