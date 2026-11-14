// ============================================================
//  30.10.2026 · QCM ABW.1 (Inhaber) — « Liste des absences : colonne
//  « reste de congés » : a) Oui, seulement pour ceux qui ont déjà le droit de
//  lire les comptes de congés ».
//
//  LE DROIT : la vue « urlaubverw » (Personal › Urlaub) — celle qui montre déjà
//  ces comptes. Aucun droit neuf, aucun droit élargi : sans elle, ni la
//  colonne ni la lecture des comptes (le réseau se tait comme l'écran).
//  LE CHIFFRE : le MÊME que la Verwaltung (`urlaubRestAnzeige` sur les jours
//  RÉELLEMENT pris, `belegteTageAusFakten`, n°235) — aucun second calcul.
// ============================================================
import { ansichtenVon } from "../../lib/roles.js";
import { urlaubsAnspruchStandard } from "../../lib/vertrag.js";
import { urlaubRestAnzeige, belegteTageAusFakten } from "../verwaltung/logic.js";
import { feiertageFuerKonto } from "./wirkung.js";

export const RESTURLAUB_ANSICHT = "urlaubverw";

/** Ce profil lit-il les comptes d'Urlaub ? (la vue réglable de la matrice) */
export const darfResturlaubLesen = (drole) => !!drole && ansichtenVon(drole).includes(RESTURLAUB_ANSICHT);

/** Le reste par NOM de Mitarbeiter : `Map(name → { wert, unbekannt })`. */
export function resturlaubJeName({ mitarbeiter = [], urlaubKonto = {}, antraege = [], buero = [],
  schulungen = [], sd = null, now = new Date() } = {}) {
  const out = new Map();
  for (const m of mitarbeiter || []) {
    if (!m || !m.name) continue;
    const k = (urlaubKonto || {})[m.id] || {};
    const belegt = belegteTageAusFakten({ ma: m, antraege, buero, schulungen, feiertage: feiertageFuerKonto(sd, k) });
    out.set(m.name, urlaubRestAnzeige(k, now, urlaubsAnspruchStandard(m), belegt));
  }
  return out;
}
