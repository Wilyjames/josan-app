// ============================================================
//  fix:kein_falsches_gruen_1219 — jamais une « Basis 0 Std. beauftragt » sèche (DOSSIER, 19.12.2026, ordre COORD).
//  Lecteur PUR. Entrée : la clé (an), le maillon 1 de la chaîne (g1 : { gemessen, wirksam }), le fenêtre (von, bis : ISO)
//  et les semaines du plan lues (weeks : [{ monday }]).
//  Sortie : null (clé AUS, maillon non mesuré, ou Basis > 0 : l'affichage d'avant) ;
//           "leer"      : chaque lundi du fenêtre a sa semaine lue, et la Basis vaut 0 → « keine beauftragte Stunde im Zeitraum gelesen » ;
//           "ungelesen" : au moins une semaine du fenêtre manque (ou le fenêtre est illisible) → « Basis nicht gelesen ».
//  Aucune lecture, aucune écriture, aucune donnée de paie.
// ============================================================
import { dayDate, isoDay } from "./dates.js";

const tagIso = (iso) => {
  const d = new Date(`${String(iso).slice(0, 10)}T12:00:00Z`);
  return isNaN(d) ? null : d;
};

/** Les lundis ISO de [von, bis] : von est ramené à son lundi (le fenêtre n'a pas à commencer un lundi). */
export function montageImFenster(von, bis) {
  const d = tagIso(von);
  const ende = tagIso(bis);
  if (!d || !ende) return [];
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  const aus = [];
  for (let i = 0; i < 60 && d <= ende; i += 1) { aus.push(d.toISOString().slice(0, 10)); d.setUTCDate(d.getUTCDate() + 7); }
  return aus;
}

const nullZahl = (v) => v != null && v !== "" && Number.isFinite(Number(v)) && Number(v) <= 0;

export function basisNullStand({ an = false, g1 = null, von = null, bis = null, weeks = null } = {}) {
  if (an !== true || !g1 || g1.gemessen !== true || !nullZahl(g1.wirksam)) return null;
  const soll = montageImFenster(von, bis);
  if (!soll.length || !Array.isArray(weeks)) return "ungelesen";
  const gelesen = new Set(weeks.map((w) => (w && w.monday ? isoDay(dayDate(w.monday, 0)) : "")).filter(Boolean));
  return soll.every((m) => gelesen.has(m)) ? "leer" : "ungelesen";
}

export const BASIS_NULL_TEXT = Object.freeze({ leer: "keine beauftragte Stunde im Zeitraum gelesen", ungelesen: "Basis nicht gelesen" });
