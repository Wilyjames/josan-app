// ============================================================
//  Z1 / AUTO-RES (14.12.2026) — LE DOMAINE RESSOURCES LIT LE LECTEUR UNIQUE D'AUTO (docs/autopilot/INTERFACE-1214.md).
//  Code de domaine « res » : clé maîtresse zwilling:autopilot_1214 ET clé de domaine autopilot:res_1214, et le niveau 1–5
//  du réglage « Selbstständigkeit » (autopilot_stufen_lesen). Le pilote n'agit seul qu'au niveau ≥ 4 (AUTOPILOT_REGEL.ALLEIN).
//  Une clé AUS, niveaux non lus, niveau < 4 = faux : l'app d'aujourd'hui, bit pour bit.
//  Côté serveur : rien ne lit cette clé pour le domaine (le journal 20261214170000 est retiré, décision DOK 14.12).
// ============================================================
import { nurVorschlagAn } from "../../lib/vernetzung/nurVorschlag1225.js"; import { autopilotDarf, autopilotGewollt, autopilotDomaeneSchalter, AUTOPILOT_REGEL, AUTOPILOT_SCHALTER } from "../../lib/autopilot/autopilot.js";

export const AUTOPILOT_RES_DOMAENE = "res";
export const AUTOPILOT_RESSOURCEN_SCHALTER = autopilotDomaeneSchalter(AUTOPILOT_RES_DOMAENE);   // « autopilot:res_1214 »
export const AUTOPILOT_MASTER_SCHALTER = AUTOPILOT_SCHALTER;

/** Vrai seulement si le domaine « res » peut agir seul (niveau ≥ 4). Toute erreur = faux. */
export function autopilotRessourcenAn() {
  try {
    return autopilotDarf(AUTOPILOT_RES_DOMAENE, AUTOPILOT_REGEL.ALLEIN) === true && (!nurVorschlagAn() || autopilotGewollt(AUTOPILOT_RES_DOMAENE));   // 25.12. : seul seulement si réglé exprès
  } catch {
    return false;
  }
}
