// ============================================================
//  26.10.2026 · Audit W2, S02 — LE BILAN DES RAPPROCHEMENTS DE LECTURE.
//
//  `tabellenAbgleichen` (planung), `fichenAbgleichen` (verwaltung) et
//  `lohnAbgleichen` (lohn) écrivent dans les tables PENDANT une lecture quand
//  le KV en diffère. Avant de pouvoir les couper (quellenRegister.js,
//  `abgleichBeimLesen`), il faut savoir combien de fois ils trouvent un écart,
//  et lequel. Ce module COMPTE, par domaine et par cas — rien d'autre : aucun
//  nom, aucune valeur, aucune clé de fiche (les journaux existants gardent
//  ce qu'ils gardaient). Mémoire de l'onglet seulement, jamais écrite.
//
//  Cas comptés :
//    gleich                 KV et tables disent la même chose
//    ohne_kv                rien au KV : les tables sont rendues telles quelles
//    kv_aermer              planung : copie KV plus pauvre, non réécrite (KASTEN-01)
//    nachgezogen            l'écart est reparti aux tables (une fois par lecture)
//    fehlgeschlagen         le dépôt de l'écart a échoué (le KV reste rendu)
//    lesen_fehlgeschlagen   les lignes n'ont pas pu être lues (le KV reste rendu)
//    kein_recht             le serveur refuse le droit (ni lecture ni écriture)
//    abweichend_ungeschrieben  écart vu, rapprochement coupé par le registre
//  et, par élément d'un écart (verwaltung / lohn) :
//    fiche_ohne_zeile, fiche_abweichend, satz_neu, satz_anders, satz_weg,
//    zusatz_neu, zusatz_anders, zusatz_weg
// ============================================================

const _zaehler = new Map();   // domaine → { cas: n }
let _seit = null;

/** Compte `n` occurrences du cas `fall` pour `domaene`. Ne lève jamais. */
export function abgleichZaehlen(domaene, fall, n = 1) {
  try {
    if (!_seit) _seit = new Date().toISOString();
    const z = _zaehler.get(domaene) || {};
    z[fall] = (z[fall] || 0) + (Number.isFinite(n) ? n : 1);
    _zaehler.set(domaene, z);
  } catch { /* un compteur ne fait jamais tomber une lecture */ }
}

/** Compte chaque élément d'une liste d'écarts sous le cas que `artVon` lui donne. */
export function abgleichListeZaehlen(domaene, liste, artVon) {
  const bilanz = {};
  for (const x of liste || []) { const a = artVon(x); bilanz[a] = (bilanz[a] || 0) + 1; }
  for (const [a, n] of Object.entries(bilanz)) abgleichZaehlen(domaene, a, n);
  return bilanz;
}

/** Une copie du bilan : `{ seit, domaenen: { <domaine>: { <cas>: n } } }`. */
export function abgleichBilanz() {
  return { seit: _seit, domaenen: Object.fromEntries([..._zaehler].map(([d, z]) => [d, { ...z }])) };
}

/** Pour le banc. */
export function abgleichBilanzZuruecksetzen() { _zaehler.clear(); _seit = null; }

/** L'espèce d'un écart de taux (`lohnAenderungen`, lohnsaetze.js). */
export const lohnAbweichungsArt = (x) => {
  const art = x && x.zusatz_funktion != null ? "zusatz" : "satz";
  const neu = art === "zusatz" ? x.zusatz : x.satz;
  return art + (x.alt == null ? "_neu" : neu == null ? "_weg" : "_anders");
};
