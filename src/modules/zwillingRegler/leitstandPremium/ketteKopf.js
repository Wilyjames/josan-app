// ============================================================
//  AUTO-RES pour DOK (15.12.2026) — HOTFIX demandé par la propriétaire : « remets ma Kette der Stunde ».
//  Clé `hotfix:kette_kopf_1215` : AUS (absente, ≠ « an », carte illisible) = le Leitstand premium d'aujourd'hui, au
//  caractère près. AN : la Kette der Stunde revient EN TÊTE du Leitstand premium, au-dessus des quatre tuiles,
//  HORIZONTALE (7 maillons côte à côte dès que la largeur le permet), au style de l'ancienne chaîne de StundenKette (zsk) ;
//  la colonne verticale de .zls-raster disparaît. Même lecture, mêmes calculs. Fiche : docs/schalter/hotfix-kette-kopf-1215.md
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";

export const KETTE_KOPF_SCHALTER = "hotfix:kette_kopf_1215";
export const ketteKopfAn = () => { try { return schalterAn(KETTE_KOPF_SCHALTER) === true; } catch { return false; } };
