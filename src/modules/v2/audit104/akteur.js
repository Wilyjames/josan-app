// ============================================================
//  V2 · AUDIT 10.4 · akteur.js — RACCORD (19.12) SANS PAIE : les profils de l'acteur quand l'écran est monté sans prop
//  `ich` (App.jsx monte <MeinZwilling/>). Même règle que lib/fixProfileSicht1216.meineProfile (droles, sinon drole ;
//  dédoublonnés), recopiée ici : fixProfileSicht1216 → roles → paie (cliquet keine-paie .jsx). L'acteur est lu par
//  lib/akteurKarte.js, qui n'importe rien (verlauf.js y pose son lecteur au chargement : même acteur, même instant).
//  Clé concept:v2_audit_10_4_1219 (appelé seulement clé AN). PUR hors de la lecture de l'acteur.
// ============================================================
import { verlaufAkteur } from "../../../lib/akteurKarte.js";

/** Un acteur → ses profils (chaînes, dédoublonnées, dans l'ordre) ; illisible ou absent → []. */
export function profileVon(a) {
  try {
    if (!a) return [];
    const l = Array.isArray(a.droles) && a.droles.length ? a.droles : a.drole ? [a.drole] : [];
    return [...new Set(l.map(String).filter(Boolean))];
  } catch { return []; }
}

/** `ich` donné → ses profils (`drole` d'abord, comme avant) ; sinon ceux de l'acteur courant. */
export function meineProfileOhneLohn(ich = null) {
  return ich && ich.drole ? [String(ich.drole)] : profileVon(ich || verlaufAkteur());
}
