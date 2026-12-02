// ============================================================
//  M9 (02.12) · STUNDENKONTO ERKLÄRT (hier : demande de M3, capture de la propriétaire, Stunden → « Urlaub & Stundenkonto »).
//  « −43:06 h » ne se comprenait pas, et « Stand aus der Urlaubs-Verwaltung, nicht neu berechnet » se lisait sous le
//  Stundenkonto alors qu'elle ne parle que du congé (le Stundenkonto, lui, est recalculé à chaque affichage).
//
//  INTERRUPTEUR : `read_from["stunden:konto_erklaerung_1202"] = "an"` (lu par `schalterAn`, seul « an » allume).
//   AUS (défaut, clé absente, carte illisible) : l'écran d'hier, octet pour octet.
//   AN : la phrase Urlaub passe sous la barre du congé ; sous le Stundenkonto, une ligne « Gerechnet: … » avec les
//        chiffres DÉJÀ calculés par l'écran, et « Welche Wochen? » ouvre la liste des semaines du Konto.
//  AFFICHAGE SEUL : aucun calcul de paie, aucun Soll ni Saldo nouveau — la liste regroupe `teil.konto` par semaine.
//  Fiche : docs/schalter/stunden-konto-erklaerung-1202.md
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { isoDay, montagVonWeekTag } from "../../../lib/dates.js";

export const KONTO_ERKLAERUNG_SCHALTER = "stunden:konto_erklaerung_1202";
let forciert = null;
/** Vrai seulement si la clé vaut « an » (ou si un banc l'a forcée). */
export function kontoErklaerungAn() {
  if (forciert !== null) return forciert;
  try { return schalterAn(KONTO_ERKLAERUNG_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force la clé, `null` rend la main à la carte. */
export function kontoErklaerungSetzen(an) { forciert = an == null ? null : !!an; }

/** Les semaines du Stundenkonto, PUR : `konto` = `teil.konto` (Einsätze avec `weekTag`, `sp.echt`, `sp.konstat`),
 *  regroupés par `weekTag` comme `stundenkontoSoll` les compte (une fois chacune) ; `sollStunden(montagIso)` = les heures
 *  hebdomadaires du contrat ce lundi-là (l'appelant passe la même règle que le Soll). Rend, du plus ancien au plus récent,
 *  `[{ weekTag, montag (Date|null), soll, ist, wartet, diff }]` en minutes — `ist` sans l'attente de constat, comme le Konto. */
export function kontoWochen(konto, sollStunden) {
  const je = new Map();
  for (const e of konto || []) {
    if (!e || !e.weekTag) continue;
    const w = je.get(e.weekTag) || { weekTag: e.weekTag, ist: 0, wartet: 0 };
    const m = (e.sp && e.sp.echt) || 0;
    if (e.sp && e.sp.konstat) w.wartet += m; else w.ist += m;
    je.set(e.weekTag, w);
  }
  return [...je.values()].map((w) => {
    const montag = montagVonWeekTag(w.weekTag);
    const soll = Math.round((Number(sollStunden(isoDay(montag) || null)) || 0) * 60);
    return { ...w, montag, soll, diff: w.ist - soll };
  }).sort((a, b) => (a.montag ? a.montag.getTime() : 0) - (b.montag ? b.montag.getTime() : 0));
}
