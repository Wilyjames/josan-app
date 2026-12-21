// ============================================================
//  CONCEPT MANQUE n°312 (14.12.2026, audit AUTO-LN) — « Plan senden » : avant l'envoi, la ligne DIT qui est planifié
//  loin sans Unterkunft. Un avertissement, jamais un blocage : le bouton reste le même, l'envoi reste le même.
//
//  Aucune seconde règle : le besoin est celui de l'écran « 🧭 Bedarf » de l'Unterkunft (UnterkunftBedarf.jsx), calculé
//  par le même moteur pur `ukBedarf` (ukBedarf.js → maHausStatus de logic.js). Une personne au statut « offen » =
//  au moins un jour planifié loin, sans lit. « pruefen » (adresse manquante) n'est pas « sans Unterkunft » : il ne
//  déclenche rien ici (l'écran Bedarf le montre déjà).
//
//  Clé read_from["concept:plan_unterkunft_1214"] = "an". AUS (absente, autre valeur, carte illisible) : rien n'est lu,
//  rien n'est monté — la ligne « Plan senden » est celle de la prod, à l'octet.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { ukBedarf } from "../unterkunft/ukBedarf.js";
import { kwVon } from "../gemeinsam/modulNavigation.js";

export const PLAN_UNTERKUNFT_SCHALTER = "concept:plan_unterkunft_1214";

/** « an » seulement ; carte illisible = AUS. */
export function planUnterkunftAn() {
  try { return schalterAn(PLAN_UNTERKUNFT_SCHALTER) === true; } catch { return false; }
}

/**
 * Les personnes planifiées cette semaine, loin, sans Unterkunft (statut « offen » du Bedarf).
 * @returns {Array<{name, baustelle, tage, von, bis}>} triées comme le Bedarf (Baustelle, puis nom) ; [] sans semaine.
 */
export function ohneUnterkunft({ week = null, unterkuenfte = [], mitarbeiter = [], baustellenAdr = {}, regeln = null } = {}) {
  if (!week || !week.monday) return [];
  const kw = kwVon(week.monday instanceof Date ? week.monday : new Date(week.monday));
  if (!kw) return [];
  const lage = ukBedarf({ kw, weeks: [week], unterkuenfte: unterkuenfte || [], mitarbeiter: mitarbeiter || [], baustellenAdr: baustellenAdr || {}, regeln });
  return lage.personen.filter((p) => p.status === "offen")
    .map((p) => ({ name: p.name, baustelle: p.baustelle, tage: p.tage, von: p.von, bis: p.bis }));
}

/** Le survol de la puce : « Name (Baustelle) », une personne par ligne. */
export function ohneUnterkunftTitel(liste = []) {
  return (liste || []).map((p) => `${p.name} (${p.baustelle})`).join("\n");
}
