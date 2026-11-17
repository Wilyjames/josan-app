// ============================================================
//  Audit 30.10.2026 · 03-M1 — LE STUNDENKONTO CRÉDITE L'ABSENCE APPROUVÉE.
//
//  Le Soll (`stundenkontoSoll`) compte les heures du contrat sur chaque
//  semaine SERVIE (S025-7, 27.10 Inhaber). Mais une semaine servie avec un
//  jour d'Urlaub et quatre Schichten comptait 40 h de Soll contre 32 h d'Ist :
//  le salarié lisait −8 h pour un congé approuvé. Urlaub, Krank et Feiertag
//  n'étaient jamais crédités.
//
//  Ici : pour chaque jour ouvré (lu–ve, `urlaubstageListe`) d'une semaine
//  servie, avant `bis`, qui porte une absence APPROUVÉE (Urlaub, Krank) ou un
//  Feiertag et où AUCUNE Schicht n'a été faite, une Gutschrift d'un
//  cinquième des heures hebdomadaires du contrat de CETTE semaine
//  (`vertragsWochenstunden`, même source et même « gültig ab » que le Soll).
//  Un jour travaillé ne se crédite pas : l'Ist le porte déjà.
//
//  La règle des semaines servies NE BOUGE PAS (une semaine entière d'absence
//  reste hors Soll et hors Gutschrift : neutre). PUR.
// ============================================================
import { isoDay, montagVonWeekTag } from "../../lib/dates.js";
import { vertragsWochenstunden, STUNDENKONTO_STANDARD } from "./vertragsWochen.js";
import { urlaubstageListeLunVen } from "../../lib/arbeitstage.js";   /* T44 · P1 P54 (d2) : LA PAIE SORT ENTIÈREMENT DE (d2) (M5, gsb5 point 3), et ne pas toucher ce fichier NE SUFFIT PAS — il appelait `urlaubstageListe`, qui suit maintenant la personne. Il lui faut sa liste lun–ven, parce que le crédit ci-dessous divise par 5 EN DUR (l.61) : les deux forment une paire, 5 jours × h/5 = h. Les découpler créditerait h/5 là où la journée vaut h/3 — le bug 03-M1 que ce fichier a été écrit pour fermer */
import { antragGehoertZu } from "../verwaltung/antragZuordnung.js";
import { abwesenheitInKraft } from "../abwesenheit/regeln.js";

const ARTEN = { urlaub: "Urlaub", krank: "Krank" };

/** { jour ISO → "Urlaub" | "Krank" | "Feiertag" } pour ce Mitarbeiter. */
export function abwesenheitsTage({ ma, antraege = [], feiertage = [] }) {
  const out = {};
  for (const f of feiertage || []) {
    const iso = String(f || "").slice(0, 10);
    for (const t of urlaubstageListeLunVen(iso, iso)) out[t] = "Feiertag";
  }
  for (const a of antraege || []) {
    if (!a || !ARTEN[a.typ] || !abwesenheitInKraft(a) || !antragGehoertZu(a, ma)) continue;
    for (const t of urlaubstageListeLunVen(a.von, a.bis)) if (!out[t]) out[t] = ARTEN[a.typ];
  }
  return out;
}

/**
 *  @param einsaetze  les Einsätze du Stundenkonto (`weekTag`, `date`)
 *  @param tage       `abwesenheitsTage(...)`
 *  @param bis        Date exclue (lundi de la semaine courante)
 *  @returns {{ minuten:number, tage:Array<{tag:string, art:string, minuten:number}> }}
 */
export function stundenkontoGutschrift(sd, ma, einsaetze, tage, bis, standard = STUNDENKONTO_STANDARD) {
  const gearbeitet = new Set((einsaetze || []).map((e) => e && e.date instanceof Date ? isoDay(e.date) : "").filter(Boolean));
  const wochen = [...new Set((einsaetze || []).map((e) => e && e.weekTag).filter(Boolean))];
  const bisIso = bis instanceof Date ? isoDay(bis) : "9999-12-31";
  const liste = [];
  for (const wt of wochen) {
    const mo = montagVonWeekTag(wt);
    if (!mo) continue;
    const so = new Date(mo); so.setDate(so.getDate() + 6);
    const h = vertragsWochenstunden(sd, ma, isoDay(mo), standard).stunden;
    for (const t of urlaubstageListeLunVen(isoDay(mo), isoDay(so))) {
      const art = tage && tage[t];
      if (!art || t >= bisIso || gearbeitet.has(t)) continue;
      liste.push({ tag: t, art, minuten: Math.round((h * 60) / 5) });
    }
  }
  liste.sort((a, b) => a.tag.localeCompare(b.tag));
  return { minuten: liste.reduce((s, x) => s + x.minuten, 0), tage: liste };
}
