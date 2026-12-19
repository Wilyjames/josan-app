// ============================================================
//  V2-MZ · A53 (CORRECTIONS-AUDIT l. 59, audit final V2 : §04-05 LN et tuiles, §10.4 E-9, §11 n° 28) — clé
//  fix:v2_a53_rueckweg_1219, livrée AUS (fiche docs/schalter/fix-v2-a53-rueckweg-1219.md).
//  Lecteur pur de la carte (lib/schalterKarte.js). Sans carte, carte illisible, toute autre valeur que « an » : éteinte →
//  chaque point d'A53 rend exactement ce qu'il rendait hier.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_A53_SCHALTER = "fix:v2_a53_rueckweg_1219";
export const v2A53An = () => { try { return schalterAn("fix:v2_a53_rueckweg_1219") === true; } catch { return false; } };
