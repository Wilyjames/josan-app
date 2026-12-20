// M3 · 08.12.2026 — lot « fix-gros2-1208 » (audit complet, rapport gros-2).
// UN interrupteur pour les corrections de comportement de DokumentAnsicht,
// BaustellenPostfach, DiagnoseView et DatencenterView :
//   read_from["doku:fix_gros2_1208"] = "an"  → corrigé ;
//   absent (Standard, Prod)                   → l'app d'avant, octet pour octet.
// Fiche : docs/schalter/doku-fix-gros2-1208.md. La fuite des Aushänge (BLOQUANT 1)
// n'est PAS derrière cet interrupteur : une fuite entre profils se ferme sans clé.
import { schalterAn } from "../data/backendFlag.js";

export const FIX_GROS2_SCHALTER = "doku:fix_gros2_1208";
export const fixGros2An = () => schalterAn(FIX_GROS2_SCHALTER);
