// ============================================================
//  Train 41 · P1 P17 « ZF-mineurs » (couloir LZ, source coord/zf-mineurs @ed58004a48).
//  Les quatre retouches mineures de la Zeiterfassung sont des comportements NEUFS : toutes
//  derrière UN interrupteur client, read_from["zeit:zf_mineurs"] = "an". AUS (défaut, clé
//  absente ou toute autre valeur) = aujourd'hui, à l'octet.
//   ZF-m1 · (sans clé depuis le 24.12.2026) chevauchement d'absences reconnu PAR PERSONNE (maId quand les deux le portent) ;
//   ZF-m3 · la pause déclarée et vérifiée fait foi sur le LNW (sinon la règle, marquée « prévue ») ;
//   ZF-m5 · un Krank accordé puis repris prévient l'Einsatzleitung (Schichten planifiées).
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";   // 15.11.2026 · VERLAUF n°4 (t40-regel-graph-rein) : le drapeau se lit par le LECTEUR PUR de src/lib/schalterKarte.js, posé par backendFlag.js (readFromKarte) — mêmes valeurs, même contrat (carte[clé] === "an"), plus aucun chemin statique vers le magasin depuis le graphe de la règle. Comme P76. Ligne REMPLACÉE : le compte de lignes ne bouge pas.

export const ZF_MINEURS_SCHALTER = "zeit:zf_mineurs";
/** L'interrupteur, lu sans jamais jeter (hors session : AUS). */
export function zfMineursAn() {
  try { return schalterAn(ZF_MINEURS_SCHALTER) === true; } catch { return false; }
}
