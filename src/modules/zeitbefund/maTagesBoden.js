// ============================================================
//  rmh0 (Proprietaire, 09.11.2026) — LE MA VOIT SES 8 H.
//  Le plancher « minimum 8 h par jour travaillé » est jugé par la paie
//  (lohn/logic.js#mindestJeTag : date d'effet MINDEST_V2_AB, jour travaillé,
//  Ausfall exclu, Sonderfall). L'écran Stunden du MA pose la MÊME question au
//  MÊME juge sur ses lignes du jour — jamais une seconde règle.
//  Rend Map(idDeLigne → minutes d'Aufstockung) : la majoration d'un jour
//  est portée par la DERNIÈRE ligne de ce jour (une seule fois par jour).
//  Modèle « argent 1006 » : ces minutes se paient (ligne Aufstockung8h) ;
//  elles n'entrent pas dans l'Arbeitszeitkonto (pas de double paiement).
//  rmh0 L2 : un jour décompté par le Lohn-Manager (sp.abrechnung) est final.
// ============================================================
import { mindestJeTag } from "../lohn/logic.js";
import { isoDay } from "../../lib/dates.js";
import { krankRestZeile } from "../../lib/krankTagAntwort1224.js";

export function maTagesBoden(zeilen, { name = "", sd = null, offeneTage = null } = {}) {
  // Un jour qui porte encore une Schicht planifiée (en cours, à venir) n'est pas
  // clos : la paie le jugera sur toutes ses lignes — l'écran n'annonce rien d'avance.
  const offen = new Set([...(offeneTage || [])].map((d) => (d instanceof Date ? isoDay(d) : String(d).slice(0, 10))));
  const liste = (zeilen || []).filter((r) => r && r.e && r.e.date && !offen.has(isoDay(r.e.date)));
  // Le taux ne sert qu'à l'argent : 1 ici, seules les MINUTES sont lues.
  const m = mindestJeTag(liste.map((r) => ({ date: r.e.date, status: r.e.status, funktion: r.e.funktion, krankRest: krankRestZeile(r.e, r.net), L: { netMin: +r.net || 0, rate: 1, lmEntschieden: !!(r.e.sp && r.e.sp.abrechnung) } })), { name, sd });
  const jeTag = new Map(m.tage.map((t) => [t.tag, t.minuten]));
  const letzte = new Map();
  for (const r of liste) { const t = isoDay(r.e.date); if (jeTag.has(t)) letzte.set(t, r); }
  const aus = new Map();
  for (const [t, r] of letzte) aus.set(r.id, jeTag.get(t));
  return aus;
}
