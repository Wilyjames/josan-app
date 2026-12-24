// ============================================================
//  AUDIT-SELBST D3 (plan 1217, 19.12.2026, fenêtre V2-SELBST) — Geld, une ligne ordinaire de la Selbstständigkeit V2.
//  Clé fix:selbst_geld_zeile_1219 (AUS par défaut ; AUS = l'écran d'hier à l'octet : Geld « ausgeschlossen · nie
//  automatisch », sans ligne comptée ni Stopp).
//  Constat : au serveur, Geld suit le niveau comme les autres Bereiche (niveau 4 hérité) ; seul l'envoi à Lexoffice n'est
//  jamais automatique (migration 20261214160200). AN : Geld a sa ligne (niveau, Stopp par la porte existante
//  zwilling_selbststaendigkeit_setzen, Rückgängig) ; la phrase Lexoffice reste, en sous-texte ; ses Fälle : « nicht
//  gemessen » (v2_selbst_faelle ne lit jamais Geld). Lohn reste exclu. N'allume aucune clé (autopilot:geld_1214 inchangée).
//  Pur : aucun React, aucun DOM ; ne lève jamais.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const SELBST_GELD_SCHALTER = "fix:selbst_geld_zeile_1219";
export const selbstGeldZeileAn = () => { try { return schalterAn(SELBST_GELD_SCHALTER) === true; } catch { return false; } };
export const GELD_NAME = "Geld";
export const GELD_HINWEIS = "Lexoffice: Kraftstoff-Belege gehen nur nach deinem Ja an Lexoffice, auf jeder Stufe. Fälle: keine eigene Spur — nicht gemessen.";
/** Sa place : après Abläufe & Netz, avant Projekte (ordre de la page Selbstständigkeit). */
export const GELD_NACH = "ablaeufe";

/** 24.12.2026 — la ligne disait « Stufe 4 · allein, du kannst widersprechen » alors que l'autopilote de l'argent est éteint : rien ne part seul. Elle dit maintenant ce qui se
 *  passe vraiment. Les deux clés que lit modules/kraftstoff/geldAutopilot1214.js ; allumées : la phrase des autres Bereiche. Rien n'est réglé ici. */
const GELD_ALLEIN = Object.freeze(["autopilot:geld_1214", "zwilling:autopilot_1214"]);
export const geldAlleinAn = () => { try { return GELD_ALLEIN.every((k) => schalterAn(k) === true); } catch { return false; } };
export const GELD_NICHT_ALLEIN = "Geld-Autopilot ist aus, ein Mensch gibt frei";
