// ============================================================
//  AUDIT 08.12.2026 (G2, G3) — LES IMPASSES DU QR, DITES AVANT LA SIGNATURE.
//
//  La porte (`repository.js#protokollAnlegen`) refuse deux gestes que la
//  feuille du procès-verbal laissait remplir et SIGNER jusqu'au bout :
//   G2 · l'Übernahme d'un véhicule « werkstatt » / « stillgelegt »
//        (`uebernahmeStatusSperre`, K15.2b) — la feuille ne regardait que le TÜV ;
//   G3 · la Rückgabe signée par un autre que le conducteur courant (Q58) —
//        la feuille ouvrait même SUR la Rückgabe quand la dernière pièce du
//        véhicule était l'Übernahme d'un autre (QR scanné par un tiers).
//  Ces fonctions rendent le refus de la porte, mot pour mot, AVANT : la
//  feuille le montre, ferme le bouton, et ouvre sur le geste possible.
// ============================================================
import { clean } from "../../lib/format.js";
import { schreibRollen } from "../../lib/roles.js";
import { uebernahmeStatusSperre } from "./logic.js";

export { uebernahmeStatusSperre };
export const RUECKGABE_FREMD_TEXT = "Nur der aktuelle Fahrer oder der Fuhrpark darf die Rückgabe unterschreiben";   // = repository.js#protokollAnlegen (Q58)

function istFuhrparkRolle(rolle) { try { return schreibRollen("fuhrpark", null).includes(clean(rolle)); } catch { return false; } }
/** Le refus de la porte pour une Rückgabe signée par `maId` (null = permise). */
export function rueckgabeFremdSperre(fahrzeug, { maId = null, rolle = null } = {}) {
  const halter = clean(fahrzeug && fahrzeug.mitarbeiterId);
  if (!halter) return null;
  if (istFuhrparkRolle(rolle)) return null;
  return clean(maId) === halter ? null : RUECKGABE_FREMD_TEXT;
}

/** Le geste sur lequel la feuille s'ouvre : la Rückgabe seulement si elle est permise. */
export function startArtFuer(letzte, fahrzeug, { maId = null, rolle = null } = {}) {
  const rueck = !!(letzte && letzte.art === "uebernahme");
  if (rueck && rueckgabeFremdSperre(fahrzeug, { maId, rolle })) return "uebernahme";
  return rueck ? "rueckgabe" : "uebernahme";
}
