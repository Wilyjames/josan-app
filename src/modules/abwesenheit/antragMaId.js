// ============================================================
//  HOTFIX 22.11.2026 — LE DÉPÔT DU MITARBEITER PORTE L'IDENTIFIANT DE SA FICHE.
//
//  Constat (M6, staging) : un Antrag déposé par le formulaire du Mitarbeiter
//  (App.jsx `submit` : Urlaub, Krank et les autres types de state:antraege)
//  était écrit SANS `maId` — seulement id, typ, name, status, erstellt et les
//  champs du formulaire. La saisie du bureau, elle, pose `maId` depuis le
//  18.10. Or read_from.antraege_eigen_strikt = "ein" (staging et prod) : la
//  porte du Mitarbeiter ne rend « le sien » que par `maId` (migration
//  20261111419500). Le Mitarbeiter ne voyait donc pas son propre Antrag sous
//  Team › Für dich › Gesendet, et ne pouvait pas le retirer.
//
//  Sous read_from["antraege:ma_antrag_maid_1122"] === "an" (AUS par défaut ;
//  fiche docs/schalter/antraege-ma-antrag-maid-1122.md) : le dépôt porte
//  maId = l'id de la fiche liée au compte (`me.id`). ÉTEINT : l'objet rendu
//  est celui reçu, à l'octet. Sans fiche liée : rien n'est inventé.
//  N'écrit rien, ne lit que la carte. Fichier NEUF : App.jsx est cité par
//  numéro de ligne (remplacements seulement).
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const ANTRAG_MAID_SCHALTER = "antraege:ma_antrag_maid_1122";
export function antragMaIdAn() { try { return schalterAn(ANTRAG_MAID_SCHALTER) === true; } catch { return false; } }

/** Le dépôt, avec `maId` sous la clé. `me` : la fiche du Mitarbeiter connecté (ou rien). */
export function antragMitMaId(neu, me) {
  if (!antragMaIdAn() || !neu || neu.maId) return neu;
  const id = me && me.id != null ? String(me.id).trim() : "";
  return id ? { ...neu, maId: id } : neu;
}
