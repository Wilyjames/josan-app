// ============================================================
//  HF-TEXTE · cockpit5 (14.12.2026, à préparer pour la propriétaire, via DOK) — clé client `zwilling:cockpit_fuenf_offen_1214`.
//  Fiche : docs/schalter/zwilling-cockpit-fuenf-offen-1214.md.
//  « Les 5 cartes reviennent au Cockpit, visibles sans clic » : Steuerung des Netzes, Verbindungen (Stufe), Funktion
//  einstellen (Höchstlast), Kanal und Ruhezeiten, Pause. Aujourd'hui (prod dfa3a8d662) elles sont au Regler > Erweitert
//  (zwilling:eine_seite_rueckbau_1213) ; clé éteinte, 4 sur 5 restent derrière un pli du Cockpit.
//  AN : une section « Einstellungen des Netzes » en haut du Cockpit, ouverte, les MÊMES composants et les MÊMES dépôts
//  (donc mêmes RPC, mêmes arguments) et EXACTEMENT les gardes d'hier (erweitertKarten : Leitung puis la clé de chaque carte).
//  Une carte montrée dans la section n'est plus montée à son ancienne place (pas de doublon) ; une carte que la section ne
//  montre pas reste où elle était — personne ne perd une carte. Le Regler > Erweitert n'est pas touché.
//  AUS (absente, « aus », autre valeur, carte illisible) : l'écran d'aujourd'hui, au caractère près.
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";
import { erweitertKarten } from "../eineSeiteRueckbau/schalter.js";

export const COCKPIT_FUENF_SCHALTER = "zwilling:cockpit_fuenf_offen_1214";

export function cockpitFuenfAn() {
  try { return schalterAn(COCKPIT_FUENF_SCHALTER) === true; } catch { return false; }
}

const AUS = Object.freeze({ steuerung: false, verbindungen: false, funktion: false, kanal: false, pause: false });

/** Les cartes que la section du Cockpit montre pour ce profil (AUS : aucune). */
export function cockpitFuenfKarten(drole) {
  if (!cockpitFuenfAn()) return AUS;
  try { const k = erweitertKarten(drole); return { steuerung: !!k.steuerung, verbindungen: !!k.verbindungen, funktion: !!k.funktion, kanal: !!k.kanal, pause: !!k.pause }; } catch { return AUS; }
}

/** Vrai si la section montre `karte` : l'ancienne place ne la monte plus. AUS : toujours faux. */
export function imCockpitOben(drole, karte) { return cockpitFuenfKarten(drole)[karte] === true; }

/** La section montre-t-elle au moins une carte ? (la phrase de renvoi vers le Regler se tait alors) */
export function cockpitFuenfSichtbar(drole) { return Object.values(cockpitFuenfKarten(drole)).some(Boolean); }

export const COCKPIT_FUENF_TEXT = Object.freeze({
  titel: "Einstellungen des Netzes",
  satz: "Steuerung, Verbindungen, Höchstlast je Funktion, Kanal und Ruhezeiten, Pause — hier direkt einstellbar, mit derselben Wirkung wie bisher.",
  laden: "Abläufe werden gelesen …",
  fehler: "Die Abläufe konnten nicht gelesen werden.",
  erneut: "Erneut laden",
});
