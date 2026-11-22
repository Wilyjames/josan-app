// ============================================================
//  N°606 (22.11.2026) — « MELDEN » SEULEMENT AVEC UN LOGEMENT.
//
//  Profil › Meine Unterkunft : un Mitarbeiter sans logement attribué voyait le
//  champ et le bouton « Melden », et la porte `unterkunftProblemMelden`
//  acceptait une maison nulle ou inconnue : trois rôles recevaient une alerte
//  « Unterkunft-Problem » sans maison, donc sans rien à traiter.
//
//  Sous read_from["unterkunft:melden_nur_mit_haus_1122"] === "an" (AUS par
//  défaut ; fiche docs/schalter/unterkunft-melden-nur-mit-haus-1122.md) :
//   · la porte refuse quand la maison n'existe pas (rien n'est écrit, personne
//     ne sonne) ;
//   · l'écran ne montre ni le champ ni le bouton sans logement.
//  Fichier NEUF : repository.js et ProfilMaquette.jsx sont cités par numéro de
//  ligne (remplacements seulement).
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const MELDEN_NUR_MIT_HAUS_SCHALTER = "unterkunft:melden_nur_mit_haus_1122";
export function meldenNurMitHausAn() { try { return schalterAn(MELDEN_NUR_MIT_HAUS_SCHALTER) === true; } catch { return false; } }

export const MELDEN_OHNE_HAUS_TEXT = "Dir ist aktuell keine Unterkunft zugeordnet — eine Meldung ist hier nicht möglich. Bitte wende dich an die Disposition.";

/** La porte : sous la clé, pas de maison = refus. `u` : la maison trouvée (ou rien). */
export function meldenOhneHausPruefen(u) { if (meldenNurMitHausAn() && !u) throw new Error(MELDEN_OHNE_HAUS_TEXT); }

/** L'écran : le champ et le bouton se montrent-ils ? `uh` : le logement du jour (ou rien). */
export function meldenZeigen(uh) { return !meldenNurMitHausAn() || !!uh; }
