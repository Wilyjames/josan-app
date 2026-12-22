// ============================================================
//  PLANSPIEL · C2-PS-KONZEPT-KRISE P4 (compte 2, 21.12.2026) — concept V2 §7.7 « nouveau chantier et comparaison A/B » DANS la
//  section « Krise durchspielen » du lieu « Störungen » (un « neuer Auftrag » est une des Störungen de la ville) : partie 8,
//  deux variantes côte à côte, chacune la carte existante v2/ansicht/teamEcran1219/NeueBaustelleKarte.jsx (moteur K-R40 :
//  équipe choisie dans les Stammdaten lues, date imposée ou négociable, jours indissociables, Std. prêtes sur Std. demandées,
//  nuits) montée telle quelle, sur la semaine lue (appStand) ; le Wochenplan ne change pas.
//  Clé planspiel:konzept_neu_ab_1221, livrée AUS (lecteur pur : exactement « an ») : AUS = la section d'avant à l'octet.
//  AN : dans le Planspiel seulement, la carte calcule même si ses clés d'écran (concept:v2_team_ecran_1219,
//  concept:v2_team_unterkunft_1219) sont AUS — lecture seule, rien n'est écrit ; concept:v2_echte_daten_1217 reste exigée.
//  PUR : aucune lecture, aucune écriture.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const NEU_AB_SCHALTER = "planspiel:konzept_neu_ab_1221";
export function neuAbAn(an = schalterAn) {
  try { return an(NEU_AB_SCHALTER) === true; } catch { return false; }
}
/** Les clés d'écran de la carte « Neue Baustelle » que le Planspiel ouvre pour SA copie (lecture seule). */
export const KARTE_SCHALTER = Object.freeze(["concept:v2_team_ecran_1219", "concept:v2_team_unterkunft_1219"]);
/** Le lecteur de clés passé à la carte : ses deux clés d'écran « an », tout le reste tel que la carte de l'app le dit. */
export function kartenLeser(an = schalterAn) {
  return (k) => (KARTE_SCHALTER.includes(k) ? true : (() => { try { return an(k) === true; } catch { return false; } })());
}
/** Le texte du prix tant que la décision prix n'est pas prise (le même que teamEcran1219/modell.js#PREIS_TEXT). */
export const PREIS_TEXT = "Preis je Nacht: nicht festgelegt";
/** Les textes du modèle sans aucun montant (le prix « simuliert » du moteur n'est pas une décision) : une seule fois. */
export function ohneBetrag(texte) {
  const out = [];
  for (const t of Array.isArray(texte) ? texte : []) { const x = /€/.test(String(t)) ? PREIS_TEXT : String(t); if (!out.includes(x)) out.push(x); }
  if (!out.includes(PREIS_TEXT)) out.push(PREIS_TEXT);
  return out;
}
