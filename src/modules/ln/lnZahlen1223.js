// ============================================================
//  S5-LAGE · 23.12.2026 — DEUX NOMBRES, LES MÊMES MOTS PARTOUT (décidé par le Chef : « 3 fehlen · 13 kommen noch »).
//  Le menu, la Lage et Josan comptent les Schichten finies ; le LN-Management et les cockpits comptaient aussi les jours à venir.
//  Rien n'est retiré du dû (règle m-L1 (i) du LN-Manager et de la facturation : `needsLn` ne bouge pas) : chaque jour dû dit seulement où il en est.
//    « fehlt »   la Schicht est finie et rien n'est là, ou le Nachweis a été refusé ;
//    « pruefen » un Nachweis est là, une personne doit encore le lire ;
//    « kommt »   la Schicht n'est pas finie.
//  offen = fehlen + kommen + pruefen, toujours. PUR : ni lecture, ni React.
// ============================================================
import { lnSchichtBeendet } from "./logic.js";
import { tt } from "../../i18n.js";

/** Où en est un jour dû. `e` : { needsLn, lnStatus, uhrzeit, dd } (une ligne de lnManagementListe). Pas dû : null. */
export function lnStandVon(e, jetzt = new Date()) {
  if (!e || !e.needsLn) return null;
  if (e.lnStatus === "eingereicht") return "pruefen";
  return lnSchichtBeendet(e, e.dd, jetzt) ? "fehlt" : "kommt";   // la règle du menu (App.jsx, lnOffen), à la minute près
}
const z = (n) => (Number.isFinite(n) ? n : 0), ist = (n, e, v) => `${n.toLocaleString("de-DE")} ${tt(n === 1 ? e : v)}`;
/** « 3 fehlen (1 abgelehnt) · 1 zu prüfen · 13 kommen noch » ; ce qui est à zéro se tait, sauf « 0 fehlen » quand le reste est dû. Rien de dû : "". */
export function lnZahlenSatz({ fehlen = 0, kommen = 0, pruefen = 0, abgelehnt = 0 } = {}) {
  if (!(z(fehlen) + z(kommen) + z(pruefen))) return "";
  return [`${ist(z(fehlen), "fehlt", "fehlen")}${z(fehlen) && z(abgelehnt) ? ` (${z(abgelehnt)} ${tt("abgelehnt")})` : ""}`, z(pruefen) ? `${z(pruefen)} ${tt("zu prüfen")}` : "", z(kommen) ? ist(z(kommen), "kommt noch", "kommen noch") : ""].filter(Boolean).join(" · ");
}
/** Depuis un bilan (mgmtBilanz) : la même phrase, avec son total devant : « 16 offen: 3 fehlen (1 abgelehnt) · 13 kommen noch ». */
export const lnOffenSatz = (b = {}) => { const s = lnZahlenSatz(b); return s ? `${(z(b.fehlen) + z(b.kommen) + z(b.pruefen)).toLocaleString("de-DE")} ${tt("offen")}: ${s}` : ""; };
