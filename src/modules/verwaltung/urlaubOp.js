// ============================================================
//  P1 P43 (train 41, couloir LU, 14.11.2026) — L'IDENTITÉ D'UNE OPÉRATION
//  SUR LE COMPTE DE CONGÉS. Source l4c-d3 @15a74e8f2b (LAUF 4, lot D3, banc
//  d3-19), reprise sur la base du train 39 sous `urlaub:op_id_einmal` (AUS).
//
//  `urlaubSpeichern` écrit une DIFFÉRENCE (décision du 03.09.2026 : une fiche
//  ouverte à 9 h ne doit pas écraser une approbation passée à 9 h 02). Une
//  écriture en delta n'est pas idempotente : rejouée, elle ajoute une seconde
//  fois. La base protège déjà le rejeu IMMÉDIAT (`zielErreicht`, GS-0 D3) ;
//  il restait le rejeu EN RETARD : une file hors ligne relivre A après B, et
//  A s'appliquait une deuxième fois (banc d3-19 ⑧).
//
//  L'IDENTITÉ EST CE QUE L'OPÉRATION EST : qui, quelle année, ce que l'écran
//  avait sous les yeux (`basis`) et ce qu'il a saisi (les trois chiffres et,
//  P37, l'avertissement U2). Rien de tiré au hasard, rien d'horodaté. Sans
//  `basis`, pas d'identité : « la saisie fait foi » est déjà idempotent.
//  Le compte retient une SÉRIE bornée (20) des opérations faites.
//  Fichier NEUF : logic.js et repository.js sont cités par numéro de ligne.
// ============================================================

/** L'identité, PURE. `null` sans `basis` (rien à dédoubler). */
export function urlaubOpId(maId, jahr, basis, saisie) {
  if (!maId || !basis) return null;
  const n = (v) => (v == null || v === "" ? "" : String(+v));
  const champs = ["anspruch", "genommen", "uebertrag"];
  const s = saisie || {};
  return ["uk", maId, +jahr || 0, ...champs.map((f) => n(basis[f])), ...champs.map((f) => n(s[f])),
    s.uebertragHinweisAm == null ? "" : "h" + String(s.uebertragHinweisAm)].join(":");
}
export function urlaubOpsListe(konto) {
  return Array.isArray(konto && konto.urlaubOps) ? konto.urlaubOps : [];
}
export function urlaubOpSchonGetan(konto, opId) {
  return !!opId && urlaubOpsListe(konto).includes(opId);
}
export function urlaubOpMerken(konto, opId) {
  if (!opId) return {};
  return { urlaubOps: [...urlaubOpsListe(konto).filter((x) => x !== opId), opId].slice(-20) };
}
