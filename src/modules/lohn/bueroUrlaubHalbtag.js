// ============================================================
//  11.11.2026 · FIX CONGÉS ② (verwaltung:urlaub_saisie_fest, AUS par défaut) —
//  LA DEMI-JOURNÉE « URLAUB ½ » DU BÜRO-KALENDER VA AU COMPTE URLAUB.
//
//  Le calendrier du mois (bueroKalender.js#ausnahmeSetzen, `halb`) connaît la
//  demi-journée d'Urlaub ; elle n'écrivait que la moitié TRAVAILLÉE dans
//  `state:buero`, et le compte de congés ne l'apprenait jamais (24 au lieu de
//  23,5). Sous EIN, « Monat übernehmen » la réserve par la MÊME porte qu'un
//  Antrag accordé (`urlaubVerbuchen`, avec `halb`) ; mettre la ligne de la
//  moitié travaillée à la corbeille l'annule par `urlaubStornieren` et rend
//  0,5. Sous AUS : rien — aucune lecture, aucune écriture.
//  Les portes de la Verwaltung sont chargées à l'appel (import dynamique) :
//  le module Lohn ne tire pas le dépôt de la Verwaltung à son chargement.
// ============================================================
import { urlaubSaisieFestAn } from "../verwaltung/urlaubSaisieFest.js";
import { halbtagAntragId } from "../verwaltung/urlaubHalbtag.js";

/** Les jours du calendrier cliqués « Urlaub », demi-journée, pas encore saisis. Pur. */
export function halbeUrlaubTage(kalender) {
  return ((kalender && kalender.tage) || [])
    .filter((t) => t && t.art === "urlaub" && t.halb && !(t.bestehend && t.bestehend.length))
    .map((t) => t.datum);
}

/** Après « Monat übernehmen » : chaque demi-journée d'Urlaub dont la moitié
 *  travaillée est ENTRÉE au magasin (`geschrieben`) est réservée au compte. */
export async function halbtageVerbuchen({ kalender, geschrieben, akteur = null }) {
  if (!urlaubSaisieFestAn() || !kalender || !kalender.maId) return [];
  const ein = geschrieben instanceof Set ? geschrieben : new Set(geschrieben || []);
  const tage = halbeUrlaubTage(kalender).filter((d) => ein.has(d));
  if (!tage.length) return [];
  const { verwaltungRepository } = await import("../verwaltung/repository.js");
  const out = [];
  for (const d of tage)
    out.push(await verwaltungRepository.urlaubVerbuchen({ maId: kalender.maId, antragId: halbtagAntragId(kalender.maId, d),
      von: d, bis: d, halb: true, akteur: akteur || "Lohnbüro" }));
  return out;
}

/** La ligne de la moitié travaillée part à la corbeille : la demi-journée
 *  d'Urlaub réservée ce jour-là revient au compte (0,5). Sans réservation au
 *  registre, `urlaubStornieren` ne fait rien (« schon »). */
export async function halbtagZurueck({ maId, datum, akteur = null, grund = "" }) {
  if (!urlaubSaisieFestAn() || !maId || !datum) return null;
  const { verwaltungRepository } = await import("../verwaltung/repository.js");
  return verwaltungRepository.urlaubStornieren({ maId, antragId: halbtagAntragId(maId, datum),
    akteur: akteur || "Lohnbüro", grund: String(grund || "").trim() || "Büro-Kalender: halber Urlaubstag zurückgenommen" });
}
