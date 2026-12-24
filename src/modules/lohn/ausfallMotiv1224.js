// ============================================================
//  24.12.2026 · KURZARBEIT ET SCHLECHTWETTER (clé AUS `lohn:ausfall_motive_1224`, fiche docs/schalter).
//  Décision du Chef (24.12., 20:12) : pas de calcul, le Steuerberater le fait. Seulement un motif d'absence que la firme ne
//  paie pas, compté à part, avec ses heures dans l'export. Le motif est l'`art` d'une absence (typ « urlaub ») : le plan voit
//  la personne absente, le compte de congés ne bouge pas (abwesenheit/regeln.js, verwaltung/logic.js).
//  Ici : les heures d'une ligne de paie et leurs colonnes. Une colonne ne paraît que si le mois en porte.
// ============================================================
import { AUSFALL_MOTIVE } from "../../lib/funktionen.js";
import { rund2 } from "../../lib/format.js";
import { schalterAn } from "../../lib/schalterKarte.js";

export const ausfallMotiveAn = () => { try { return schalterAn("lohn:ausfall_motive_1224") === true; } catch { return false; } };

/** Les Lohnarten des deux lignes DATEV : des heures, 0 €. */
export const MOTIV_LOHNART = { kurzarbeit: 1015, schlechtwetter: 1016 };
export const motivStunden = (A, id) => +(A && A.katJe && A.katJe[id] && A.katJe[id].stunden) || 0;
/** Les motifs que ces lignes portent, dans l'ordre du catalogue. */
export const motiveIn = (rows) => AUSFALL_MOTIVE.filter((m) => (rows || []).some((A) => motivStunden(A, m.id) > 0));
export const motivSumme = (rows, id) => rund2((rows || []).reduce((s, A) => s + motivStunden(A, id), 0));

const STELLE = 6;   // après « Abw. bez. » : Mitarbeiter, Einsätze, Stunden, Grundlohn, Zuschläge, Abw. bez.
const mit = (z, werte) => [...z.slice(0, STELLE), ...werte, ...z.slice(STELLE)];
/** La table du PDF ou de l'Excel avec les heures par motif ; aucun motif : la MÊME table. */
export function tabelleMitMotiven(tab, rows, { tt, fmt = (x) => x, meta = {} }) {
  const l = motiveIn(rows); if (!l.length) return tab;
  const out = { ...tab, kopf: mit(tab.kopf, l.map((m) => `${tt(m.name)} (h)`)), zeilen: tab.zeilen.map((z, i) => mit(z, l.map((m) => fmt(motivStunden(rows[i], m.id))))), summe: mit(tab.summe, l.map((m) => fmt(motivSumme(rows, m.id)))) };
  for (const [k, v] of Object.entries(meta)) out[k] = mit(tab[k], l.map(() => v));
  return out;
}
