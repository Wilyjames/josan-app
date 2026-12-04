// ============================================================
//  M10-C5 (04.12.2026, équipe C Offenbach) — D-C3-9 : « le LN-Manager voit l'aperçu avant la Freigabe et peut ajuster
//  le texte de CET envoi (sans changer le standard) » (bus travail/M3/OFFENBACH-LN-MAIL-1203.md, complément 1).
//  Le serveur (edge ln-mail, actions senden / erneut) accepte déjà `text` (≤ 8000 caractères) ; l'écran ne l'envoyait jamais.
//  Clé CLIENT `ln:versand_text_1204`, AUS par défaut (absente ou autre valeur que « an ») = l'écran d'hier à l'octet,
//  aucun `text` transmis. Fiche : docs/schalter/ln-versand-text-1204.md.
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";

export const VERSAND_TEXT_SCHALTER = "ln:versand_text_1204";

export function versandTextAn() {
  try { return schalterAn(VERSAND_TEXT_SCHALTER) === true; } catch { return false; }
}

/** Le texte de CET envoi pour l'appel senden / erneut : rempli et clé AN → la chaîne ; sinon undefined (rien n'est transmis). */
export function versandTextFeld(text, an = versandTextAn()) {
  const t = String(text == null ? "" : text).trim();
  return an && t ? String(text) : undefined;
}

// M10-C5 D-C3-8 (réponse de la propriétaire) : l'onglet Verlauf montre l'adresse d'envoi et le message-id de chaque envoi.
// Clé CLIENT `ln:versand_spur_1204`, AUS par défaut = l'écran d'hier à l'octet. Fiche : docs/schalter/ln-versand-spur-1204.md.
export { versandSpur } from "./lnMailRegeln1204.js";
export const VERSAND_SPUR_SCHALTER = "ln:versand_spur_1204";
export function versandSpurAn() {
  try { return schalterAn(VERSAND_SPUR_SCHALTER) === true; } catch { return false; }
}

// M10-C5 D-C2-4 (C2, prouvé en SQL) : la Leitung ne peut enregistrer aucun réglage d'un projet (« Keine Berechtigung ») — l'upsert
// PostgREST met projekt_key dans « ON CONFLICT … DO UPDATE SET », colonne sans droit UPDATE (20261203001200) → 42501.
// Clé CLIENT `ln:versand_speichern_1204`, AUS = l'upsert d'hier. AN : update de la ligne (sans projekt_key), insert si elle n'existe pas.
// Fiche : docs/schalter/ln-versand-speichern-1204.md.
export const VERSAND_SPEICHERN_SCHALTER = "ln:versand_speichern_1204";
export function versandSpeichernAn() {
  try { return schalterAn(VERSAND_SPEICHERN_SCHALTER) === true; } catch { return false; }
}
