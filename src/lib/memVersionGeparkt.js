// ============================================================
//  n°233 (M8 · NUIT 21.11.2026, FILE M6 n°233, constat cmhw 6 / ukqc) — LA VERSION DE MEM, QUAND
//  L'ÉCRITURE PREND LA VERSION GARÉE.
//  Constat : un compte lit state:conf2 EN LIGNE (version gardée, MEM vide), entre dans un tunnel et
//  répond deux fois. 1re réponse : la lecture tombe, la version lue est GARÉE (zuletztBekannt), le miroir
//  est servi ; l'écriture prend la version garée comme base du CAS (storage.js l.862) et MEM devient la
//  saisie — mais `memVersion` n'est posé qu'à une écriture ABOUTIE (l.869). 2e réponse : la lecture
//  tombe encore, MEM est servi, `memVersion` (absent) ≠ version garée → MEM « unsicher » (l.500) → la
//  porte lève « Kollision (veraltet) » à l'écran ; rien n'est perdu (file « kollision », renvoyée au
//  retour du réseau). Après un rechargement de l'app, MEM est vide : pas de Kollision (le témoin).
//  Raison du correctif : quand l'écriture prend la version garée comme base, la valeur de MEM qu'elle
//  envoie EST issue de cette version (elle a été construite sur ce que sGet servait sous elle) : la
//  noter dans `memVersion`, c'est dire vrai. Une seconde écriture du même onglet repart alors sous la
//  MÊME version garée, comme après un rechargement.
//  Clé NEUVE, ÉTEINTE : read_from["storage:mem_version_geparkt_1121"] — seul "an" allume.
//   AUS : storage.js à l'octet près du comportement d'aujourd'hui.
//   AN  : storage.js l.862 pose memVersion sur la version garée qu'elle prend.
//  Fiche : docs/schalter/storage-mem-version-geparkt-1121.md
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const MEM_VERSION_GEPARKT_SCHALTER = "storage:mem_version_geparkt_1121";
export function memVersionGeparktAn() {
  try { return schalterAn(MEM_VERSION_GEPARKT_SCHALTER) === true; } catch { return false; }
}
