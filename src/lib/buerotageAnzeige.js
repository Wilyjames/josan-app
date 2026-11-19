// ============================================================
//  T45.3 · P60 (b) client (M6.diag, ticket M6 x0rl) — LE MITARBEITER VOIT SES BÜROTAGE CONFIRMÉS.
//  Clé NEUVE, ÉTEINTE : `ma:buerotage_anzeige`.
//   AUS (absente, autre valeur, carte illisible) : tout comme aujourd'hui. `state:buero` n'est PAS lu « en part »
//     (lib/kvEigen.js eigenSchluessel) : la lecture du Mitarbeiter rend [] comme avant (RLS, refus muet), le
//     profil n'a pas de bloc Bürotage, et son Urlaubskonto ne voit aucun jour Büro.
//   AN : `state:buero` passe par la porte « une part » (migration 20261119100100 : la part « ma » = ses jours
//     CONFIRMÉS, { id, maId, datum, geprueft }), le profil montre le bloc « Bestätigte Bürotage » (date seule,
//     QCM W1I.3), et son Urlaubskonto compte ces jours comme celui du bureau les compte déjà
//     (verwaltung/logic.js belegteTageAusFakten : un jour Büro confirmé rend au compte un Urlaub du même jour).
//  Fiche : docs/schalter/ma-buerotage-anzeige.md
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const BUEROTAGE_SCHALTER = "ma:buerotage_anzeige";
export const BUERO_KEY = "state:buero";

let forciert = null;
/** Vrai seulement si la clé vaut « an » (ou si un banc l'a forcée). */
export function buerotageAnzeigeAn() {
  if (forciert !== null) return forciert;
  try { return schalterAn(BUEROTAGE_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force la clé, `null` rend la main à la carte. */
export function buerotageAnzeigeSetzen(an) { forciert = an == null ? null : !!an; }
