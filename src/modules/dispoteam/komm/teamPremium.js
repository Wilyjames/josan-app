// ============================================================
//  HF6 (16.11.2026, DIAG) — TEAM DISPO « PREMIUM », MENU PAR MENU.
//  Ordre du propriétaire (19:48–19:52 Berlin) : tout l'écran Team Dispo plus
//  sobre et plus fin. CSS SEULEMENT (teamPremium.css) : aucun texte, aucun
//  ordre de menu, aucune donnée ne change.
//  Une clé AUS par menu ; chaque clé de menu suppose la clé basis allumée.
//  La racine #komm-maquette reçoit un attribut data-tp-<menu> SEULEMENT quand
//  sa clé est « an » : sous AUS, aucun attribut, donc aucune règle de
//  teamPremium.css ne s'applique — le rendu d'aujourd'hui, à l'octet.
//  Lecteur PUR de la carte (lib/schalterKarte.js) ; un lecteur en échec = AUS.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const TP_BASIS = "ui:teamdispo_premium_basis";
export const TP_MENUES = Object.freeze({
  postfach: "ui:teamdispo_premium_postfach",       // HF6.1 DIAG
  chats: "ui:teamdispo_premium_chats",             // HF6.2 Projektierung
  meldungen: "ui:teamdispo_premium_meldungen",     // HF6.3 Projektierung
  aufgaben: "ui:teamdispo_premium_aufgaben",       // HF6.4 Projektierung
  antraege: "ui:teamdispo_premium_antraege",       // HF6.5 DIAG
  anforderung: "ui:teamdispo_premium_anforderung", // HF6.6 DIAG (Anforderung + Anfragen)
});

const an = (k) => { try { return schalterAn(k) === true; } catch { return false; } };

/** Les attributs de la racine : {} sous AUS (rien n'est posé). */
export function teamPremiumAttribute() {
  if (!an(TP_BASIS)) return {};
  const o = { "data-tp-basis": "" };
  for (const [m, k] of Object.entries(TP_MENUES)) if (an(k)) o["data-tp-" + m] = "";
  return o;
}
