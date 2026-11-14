// ============================================================
//  E3 / K1-BAU-ZEILE-C (14.11.2026) — « BLOB AUS » PAR DOMAINE, DANS SON
//  PROPRE MODULE-FEUILLE.
//
//  CE QUE C'EST. Quand le serveur porte la marque `read_from["<d>:blob"] =
//  "aus"` pour un domaine, le navigateur ne doit PLUS JAMAIS retomber sur le
//  blob gelé de ce domaine : il lit les lignes, et une lacune se DIT
//  (ZEILE_FEHLT) au lieu de servir en silence une valeur périmée. Côté
//  navigateur ce n'est qu'un avis ; ce qui le rend vrai, c'est la marque au
//  serveur et sa garde (schreib_zeile + lies_zeile EIN, parité 0, liste
//  d'obstacles) — migrations à A.mig, pas ici.
//
//  INERTE AU TRAIN 42, et c'est voulu : le train ne pose AUCUNE clé
//  `<domaine>:blob`. Sans lecteur posé, et sans cette clé, `blobAus` rend
//  false pour tous les domaines et la lecture est mot pour mot celle
//  d'aujourd'hui. L'ALLUMAGE (un domaine à la fois, petit domaine sans paie
//  d'abord, comparaison bloc/lignes avant) est un bloc « APRÈS 43 » :
//  décision du propriétaire du 14.11, 07:03Z, précisée par M4 à 12:15Z
//  (travail/M4/plan/DECISIONS-PROPRIETAIRE.md l.122-126).
//
//  POURQUOI UNE FEUILLE, ET PAS UN EXPORT DE data/backendFlag.js — mesuré
//  aujourd'hui, deux fois (ANTI-RECIDIVE, pièges 1 et 2) :
//   · 141 bancs remplacent backendFlag.js par une doublure (`vi.mock`). Tout
//     export NEUF que lib/liesZeile.js irait chercher là-bas casserait chacun
//     de ces bancs dès qu'il serait appelé (« No "blobAus" export is defined
//     on the mock »). Ici, un banc qui double backendFlag empêche seulement
//     l'injection : la réponse reste AUS, le repli le plus sûr.
//   · La feuille n'a AUCUN import : pas de cycle, pas de zone morte.
//  Fiche : docs/schalter/zeile-blob-aus.md
// ============================================================

/** Le suffixe de la clé de carte, pour qu'un seul endroit le connaisse. */
export const BLOB_AUS_SUFFIX = ":blob";

let kartenLeser = null;

/** `data/backendFlag.js` pose ici la lecture de la carte (pas de cercle d'imports). */
export function blobAusLeserSetzen(f) { kartenLeser = typeof f === "function" ? f : null; }

/** Le domaine est-il en « blob aus » ? Sans lecteur posé : NON. */
export function blobAus(domain) {
  if (!domain || !kartenLeser) return false;
  try { return !!kartenLeser(domain); } catch { return false; }
}

/** Pour les bancs : remet la réponse à AUS. */
export function _blobAusFuerBank() { kartenLeser = null; }
