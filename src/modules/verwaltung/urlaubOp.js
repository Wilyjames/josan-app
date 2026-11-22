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
//
//  v2 (4 yeux paie, M3.paiea39) : le CONTENU ne distingue pas un rejeu d'une
//  répétition voulue (12 → 10 → 12 revient à la même base et à la même
//  saisie). L'identité est donc d'abord UN JETON PAR ENVOI, tiré par l'écran
//  au clic « Speichern » (`urlaubOpJeton`) et porté par l'appel : la file
//  hors ligne rejoue les mêmes arguments, donc le même jeton (dédoublé) ; un
//  nouveau clic tire un nouveau jeton (appliqué). Le contenu ne reste qu'en
//  REPLI pour un appelant sans jeton, et la garde se DIT alors
//  (`schonGetan: true`), jamais un succès muet.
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

/** v2 · un jeton par envoi (clic « Speichern »). */
export function urlaubOpJeton() {
  try { if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID(); } catch { /* repli */ }
  return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
}
/** v2 · l'identité retenue : le jeton de l'envoi s'il y en a un, sinon le contenu (repli). */
export function urlaubOpWahl(maId, jahr, basis, saisie) {
  const j = saisie && typeof saisie.opId === "string" ? saisie.opId.trim() : "";
  if (maId && j) return "uk:" + maId + ":t:" + j;
  return urlaubOpId(maId, jahr, basis, saisie);
}

// ============================================================
//  22.11.2026 · M3.w7 (mesure 1008b de M8) — LA MÉMOIRE OUBLIE APRÈS 20.
//  Sous `urlaub:op_gedaechtnis_1122` (AN) le compte porte un numéro
//  d'opération `urlaubOpsNr` (+1 à chaque jeton retenu) ; l'écran envoie le
//  numéro LU dans `basis.opsNr`. Un jeton INCONNU préparé avant plus de 20
//  opérations a pu sortir de la mémoire : on ne sait plus s'il a été fait,
//  donc on REFUSE (« veraltet, bitte neu laden ») au lieu de ré-appliquer en
//  aveugle. Sans numéro (écran d'avant) : refus si la mémoire est pleine.
//  AUS : ces deux fonctions ne sont pas appelées.
// ============================================================
export function urlaubOpVeraltet(konto, opId, basis) {
  if (!opId || urlaubOpSchonGetan(konto, opId)) return false;
  const v = basis && basis.opsNr;
  if (v != null && v !== "" && Number.isFinite(+v)) return (+(konto && konto.urlaubOpsNr) || 0) - +v > 20;
  return urlaubOpsListe(konto).length >= 20;
}
export function urlaubOpMerkenNr(konto, opId) {
  if (!opId) return {};
  return { ...urlaubOpMerken(konto, opId), urlaubOpsNr: (+(konto && konto.urlaubOpsNr) || 0) + 1 };
}
