// BA09-F2 (Wortlaut 203, tranché par M1 le 11.11.2026) — l'interrupteur AUS du fil Disposition pour les profils sans lien
// direct avec les Mitarbeiter. Fichier à part : la lecture du drapeau reste hors des lecteurs de requêtes (echtzeitKarte).
import { schalterAn } from "../../data/backendFlag.js";
export const TL_OHNE_DISPO_FADEN = "komm:tl_ohne_dispo_faden";
export function tlOhneDispoFadenAn() { try { return schalterAn(TL_OHNE_DISPO_FADEN); } catch { return false; } }
