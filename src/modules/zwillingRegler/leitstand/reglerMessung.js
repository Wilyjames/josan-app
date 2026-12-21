// ============================================================
//  AUTO-TERRAIN · HOTFIX 15.12.2026 — LA MESSUNG DU REGLER LUE COMME LE LEITSTAND (clé hotfix:regler_messung_1215).
//  Les pages du Regler (Glieder, Fristen, Vergleich, Einstellen, Durchspielen) appellent useLeitstandDaten avec
//  `profil: "regler"` — une étiquette d'écran, pas un profil. leitstandLesen la passait telle quelle à
//  zwilling_messung_lesen(p_profil) ; la garde serveur (zwilling_messung_darf : p_profil ∈ zwilling_verteil_profile de
//  l'appelant) refusait donc toujours : 42501 « Nur der Träger dieses Profils », même pour la chefin. Le Leitstand, lui,
//  passe le drole de la personne (Leitstand.jsx : `profil: drole`).
//  Sous la clé : pour la LECTURE DE LA MESSUNG seulement, « regler » devient le drole de la personne quand c'est la
//  chefin ou le master (les deux rôles qui lisent le Leitstand complet). Rien d'autre ne change : le reste de la lecture
//  (Quellen F2B, cache partagé, aucune écriture d'historique — réservées à profil chefin/master) garde « regler ».
//  Aucun accès n'est élargi : la garde serveur est intacte (un autre rôle reste refusé comme aujourd'hui), la paie
//  n'est pas touchée. AUS (clé absente, ≠ « an », carte illisible) : « regler » comme hier.
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";
import { verlaufAkteur } from "../../../lib/akteurKarte.js";

export const REGLER_MESSUNG_SCHALTER = "hotfix:regler_messung_1215";
export function reglerMessungAn() {
  try { return schalterAn(REGLER_MESSUNG_SCHALTER) === true; } catch { return false; }
}
export const REGLER_MESSUNG_ROLLEN = Object.freeze(["chefin", "master"]);

/** Le profil à donner à zwilling_messung_lesen. `akteur` : pour les bancs (sinon la personne connectée). */
export function messungProfil(profil, akteur = undefined) {
  if (profil !== "regler" || !reglerMessungAn()) return profil;
  const a = akteur === undefined ? (() => { try { return verlaufAkteur(); } catch { return null; } })() : akteur;
  const drole = a && typeof a.drole === "string" ? a.drole : "";
  return REGLER_MESSUNG_ROLLEN.includes(drole) ? drole : profil;
}
