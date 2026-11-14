// ============================================================
//  Train 41 · P1 P17 « ZF-mineurs » (couloir LZ, source coord/zf-mineurs @ed58004a48).
//  Les quatre retouches mineures de la Zeiterfassung sont des comportements NEUFS : toutes
//  derrière UN interrupteur client, read_from["zeit:zf_mineurs"] = "an". AUS (défaut, clé
//  absente ou toute autre valeur) = aujourd'hui, à l'octet.
//   ZF-m1 · chevauchement d'absences reconnu PAR PERSONNE (maId quand les deux le portent) ;
//   ZF-m3 · la pause déclarée et vérifiée fait foi sur le LNW (sinon la règle, marquée « prévue ») ;
//   ZF-m5 · un Krank accordé puis repris prévient l'Einsatzleitung (Schichten planifiées).
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";   // T41 VERLAUF n°4 : lecteur pur (même carte que backendFlag, qui le pose), comme P76

export const ZF_MINEURS_SCHALTER = "zeit:zf_mineurs";
/** L'interrupteur, lu sans jamais jeter (hors session : AUS). */
export function zfMineursAn() {
  try { return schalterAn(ZF_MINEURS_SCHALTER) === true; } catch { return false; }
}
