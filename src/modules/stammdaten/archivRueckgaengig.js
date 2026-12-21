// ============================================================
//  T29 · 12.11.2026 — ARCHIVER UNE BAUSTELLE, ET POUVOIR SE DÉDIRE.
//
//  Avant : `BaustellenAdressenPanel.jsx` archivait, disait « Baustelle
//  archiviert ✓ » (2,6 s) et c'était tout — pour revenir il fallait cocher
//  « Archivierte zeigen », retrouver la ligne, rouvrir la question. Le geste
//  est pourtant réversible depuis le premier jour : `baustellenArchiv.js`
//  porte `mitBaustelleArchiviert` ET `ohneBaustelleArchiviert`, et toutes
//  deux passent par la MÊME porte, `mutiereStammdaten` (file CAS de la clé,
//  groupe « stamm », 20261031146100). AUCUNE porte neuve, AUCUNE migration :
//  l'annulation est exactement le geste inverse par la même porte.
//
//  Rien n'est supprimé nulle part : archiver pose une marque, désarchiver la
//  retire (jamais de DELETE).
//
//  INTERRUPTEUR `read_from["ui:toast_rueckgaengig"]`, STANDARD AUS. AUS :
//  `anbieten` n'est jamais appelé, le toast d'aujourd'hui part tel quel, mot
//  pour mot — l'app d'aujourd'hui à l'identique.
// ============================================================
import { tt } from "../../i18n.js";
import { istBaustelleArchiviert, mitBaustelleArchiviert, ohneBaustelleArchiviert } from "../../lib/baustellenArchiv.js";
import { angebotBauen, toastRueckgaengigAn } from "../rueckgaengig/angebot.js";

export const ARCHIVIERT_TEXT = "Baustelle archiviert ✓";
export const ZURUECKGEHOLT_TEXT = "Baustelle zurückgeholt ✓";

/** L'état comparable d'UNE Baustelle : c'est lui qu'on relit avant de défaire. */
export function archivStand(stammdaten, name) {
  return istBaustelleArchiviert(stammdaten, name) ? "archiviert" : "frei";
}

/** L'offre d'annulation d'UN archivage, ou null quand l'interrupteur est AUS.
 *  L'annulation est le geste INVERSE par la MÊME porte (`mutiereStammdaten`) :
 *  aucune porte neuve, aucune migration, aucun DELETE.
 *  `holeStammdaten` : une FONCTION — « Rückgängig » clique jusqu'à 8 s plus tard et
 *  doit comparer les Stammdaten d'ALORS (garde de `dupRueckgaengig`, App.jsx:8302-8310). */
export function archivAngebot({ holeStammdaten, mutiereStammdaten, name, warArchiviert = false, drole = "", text = "", an = undefined } = {}) {
  if (typeof holeStammdaten !== "function" || typeof mutiereStammdaten !== "function" || !name) return null;
  if (!toastRueckgaengigAn({ an })) return null;
  return angebotBauen({
    was: warArchiviert ? "zurueckgeholt" : "archiviert",
    text: text || tt(warArchiviert ? ZURUECKGEHOLT_TEXT : ARCHIVIERT_TEXT),
    stand: warArchiviert ? "frei" : "archiviert",
    standJetzt: () => archivStand(holeStammdaten(), name),
    zurueck: () => mutiereStammdaten((sd) => (warArchiviert ? mitBaustelleArchiviert(sd, name, { wer: drole }) : ohneBaustelleArchiviert(sd, name))),
  });
}
