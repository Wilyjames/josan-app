// ============================================================
//  PLAN 1222 · STUNDE (audit du Chef, AU-5.2) — JOSAN DIT LES CHIFFRES DU LEITSTAND. Clé `fix:ein_fenster_1222` (AUS : comme hier).
//  Avant : Josan mesurait la chaîne lui-même, sans le constat (Durchführung, Ist-Zeit, Freigabe) ni l'historique du Soll, et
//  nommait le goulot par la perte. La mesure arrive toute faite de l'hôte (modules/assistent/wissen/quellen-zwilling.js) :
//  welt.wissen.zwillingSoll.gemeinsam = { basis, luecke, engpass { nr, stunden, regel } | null, glieder[7], soll }. PUR.
// ============================================================
import { einFensterAn, tageText } from "../../einFenster1222.js";

/** null : comme hier (clé AUS, Leitstand éteint) ; { fehlt: true } : pas lu, aucun chiffre ; sinon la chaîne, au format de ketteSumme, l'Ist prouvé. */
export function ketteLage(q) {
  if (!einFensterAn() || !q || q.gemeinsam === undefined) return null;
  const x = q.gemeinsam;
  if (!x || !Array.isArray(x.glieder)) return { fehlt: true };
  return { soll: x.soll || {}, engpass: x.engpass || null, kette: { luecke: x.luecke, engpass: x.engpass ? x.engpass.nr : null, glieder: x.glieder } };
}
/** « diese und letzte Woche » hier ; clé AN : les jours comptés (« 21.12.–22.12., bis jetzt »). */
export const zeitWort = (heute) => (einFensterAn() && tageText(heute)) || "diese und letzte Woche";
/** « · 30 Std. noch offen » : lu, mais pas encore jugé ; jamais compté comme perdu. */
export const offenWort = (g, std) => (g && g.offen > 0 ? ` · ${std(g.offen)} noch offen` : "");
