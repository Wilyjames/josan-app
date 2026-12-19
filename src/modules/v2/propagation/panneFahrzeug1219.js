// ============================================================
//  I160e (C2, 19.12.2026) · R22 — UNE panne = UN dossier. Clé fix:v2_panne_je_fahrzeug_1219 (AUS par défaut).
//  AUS : la clé d'objet d'une panne reste la Schicht (`fahrzeug|<engagementId>`), à l'octet d'hier.
//  AN  : la clé est le VÉHICULE (`fahrzeug|kz:<Kennzeichen>`), lu dans le motif FZ_PANNE du verdict
//        (ressourcen/fahrzeug.js : « <Kennzeichen>: Fahrzeug in der Werkstatt… ») : une panne qui touche deux
//        Schichten ne fait plus qu'un dossier et un signal par profil (dossiersBilden regroupe par objektRef).
//  Sans Kennzeichen lisible : la Schicht, comme hier. PUR ; aucun nom, aucun motif.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const PANNE_JE_FAHRZEUG = "fix:v2_panne_je_fahrzeug_1219";
export const panneJeFahrzeugAn = () => { try { return schalterAn(PANNE_JE_FAHRZEUG) === true; } catch { return false; } };

/** Les clés d'objet des pannes d'un verdict véhicule : AUS → [la Schicht] ; AN → un par véhicule en panne (trié). */
export function panneRefs(v, an = panneJeFahrzeugAn) {
  const alt = [`fahrzeug|${v.engagementId}`];
  if (!an()) return alt;
  const kz = [...new Set((Array.isArray(v.gruende) ? v.gruende : []).filter((g) => g && g.code === "FZ_PANNE" && typeof g.text === "string")
    .map((g) => g.text.split(": ")[0].trim()).filter(Boolean))].sort();
  return kz.length ? kz.map((k) => `fahrzeug|kz:${k}`) : alt;
}
