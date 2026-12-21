// ============================================================
//  LOT J · 11.11.2026 — GELD-SICHT : l'argent ne voyage que vers ceux qui ont
//  le droit de le lire.
//
//  RÈGLE DU PROPRIÉTAIRE : aucun droit n'est retiré sans sa décision. Tout ce
//  qui RÉDUIT ce qu'un profil reçoit est derrière un interrupteur, AUS par
//  défaut : `app_config.read_from["geld_sicht.<partie>"] = "ein"`. Absent, ou
//  toute autre valeur : AUS — le comportement d'avant, à l'identique.
//  Runbook : docs/schalter/geld-sicht.md.
//
//  Les quatre parties :
//    material   le serveur ne livre plus les montants du Mietmaterial qu'aux
//               porteurs de `material.miete_geld` (20261111109100). Le client
//               n'a rien à faire : la ligne cachée, il lit sa part (kvEigen.js).
//    vorschuss  le montant d'un Vorschuss d'un autre suit
//               `antraege.vorschuss_betrag_sehen` (serveur ET écrans, cloche).
//    potenzial  la cloche « Entscheidung nötig » ne porte le Potenzial € que
//               vers un profil qui ouvre la Rentabilität (la vue qu'elle vise).
//    doku       un Geld-Buch (Wirtschaftsbuch) ne part pas vers un destinataire
//               sans `lohn.betraege_lesen` ; le Lohnbuch y part toujours dans
//               sa Fassung « ohne Beträge » (décision ③, inchangée).
//
//  AVANT / APRÈS LA MIGRATION : un droit que le serveur ne connaît pas encore
//  rend `null` à `liveRollen` — `rechtOderStandard` retombe alors sur la liste
//  du code, qui EST la semence de la migration (banc w4-rechte-listen-gleich-
//  katalog). Le client dit donc la même chose avant et après la pose.
// ============================================================
import { readFromKarte } from "./schalterKarte.js";   // T40 B : lecteur pur, posé par backendFlag
import { rechtOderStandard, ansichtOffen } from "./rechteSpeicher.js";
import { DISPO_ALLOW, siehtLohnJePerson } from "./roles.js";

export const GELD_SICHT_TEILE = Object.freeze(["material", "vorschuss", "potenzial", "doku"]);

/** L'interrupteur d'une partie. Une carte illisible = AUS (jamais une réduction par accident). */
export function geldSichtAn(teil) {
  try { return readFromKarte()["geld_sicht." + teil] === "ein"; } catch { return false; }
}

/** Semence de `antraege.vorschuss_betrag_sehen` (20261111109000). */
export const VORSCHUSS_BETRAG_STANDARD = Object.freeze(["master", "chefin", "lohn"]);
/** EIN : ce profil porte-t-il le droit de lire le montant d'un Vorschuss d'un autre ? */
export function vorschussBetragRecht(drole) {
  return rechtOderStandard("antraege.vorschuss_betrag_sehen", drole, VORSCHUSS_BETRAG_STANDARD);
}

/** F1 — le Potenzial € d'une décision Statistik peut-il partir dans la cloche de ce profil ?
 *  AUS : oui, comme avant. EIN : seulement s'il ouvre la vue « rentab », celle que la cloche vise. */
export function potenzialBetragFuer(drole) {
  if (!geldSichtAn("potenzial")) return true;
  const d = String(drole == null ? "" : drole);
  const offen = ansichtOffen("rentab", d);
  return offen == null ? (DISPO_ALLOW[d] || []).includes("rentab") : offen;
}

/** F2 — les Abteilungen dont le livre porte des montants (Wortlaut 197 ③). */
export const DOKU_GELD_BUECHER = Object.freeze(["statistik", "lohn"]);
export const DOKU_GELD_SPERRE_TEXT = "Dieses Buch enthält Beträge. An diesen Empfänger geht nur eine Fassung ohne Beträge — dieses Buch hat keine. Bitte an Geschäftsführung oder Administrator senden.";
/** Le motif du refus d'un envoi, ou null. AUS : toujours null.
 *  `variante` = la Fassung qui part (« ohneBetraege » passe toujours). */
export function dokuGeldSperre({ abteilungId, an, variante } = {}) {
  if (!geldSichtAn("doku")) return null;
  if (!DOKU_GELD_BUECHER.includes(String(abteilungId || ""))) return null;
  if (variante === "ohneBetraege") return null;
  return siehtLohnJePerson(String(an || "")) ? null : DOKU_GELD_SPERRE_TEXT;
}
