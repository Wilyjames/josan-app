// ============================================================
//  S4-VERBUNDEN · 23.12.2026 — « AUDIT-PROBE » DANS LE GROUPE SMART (V5 §15, réponse 2). PUR.
//
//  Avant : l'entrée ouvrait l'Audit-MAPPE (un autre écran), et trois des six profils qui ont le droit sur la probe ne la
//  voyaient pas. Ici : une vue à elle, « auditprobe », offerte à qui a DÉJÀ le droit `sonder.smart_radar` — le droit que le
//  serveur juge (`audit_probe_lage`). Aucun droit nouveau. La Mappe reste à sa place (QUALITÄT).
//  Clé josan:zwilling_eins_1223 ET smart.radar_lage ; l'une éteinte : les tableaux REÇUS, les mêmes.
// ============================================================
import { zwillingEinsAn } from "../planspielFassung/josan/schalter.js";
import { radarAn, radarRecht } from "./radarRepository.js";

export const AUDIT_PROBE_ANSICHT = "auditprobe";
export const AUDIT_PROBE_TITEL = "Audit-Probe";
export const auditProbeAn = (drole) => { try { return zwillingEinsAn() && radarAn() && radarRecht(drole) === true; } catch { return false; } };

export function auditProbeMenue(menu, drole) {
  return Array.isArray(menu) && menu.length && !menu.includes(AUDIT_PROBE_ANSICHT) && auditProbeAn(drole) ? [...menu, AUDIT_PROBE_ANSICHT] : menu;
}

/** Le menu peint : l'entrée dans le groupe SMART, à la place de celle qui menait à la Mappe. */
export function auditProbeNav(nav, allow, icon) {
  if (!Array.isArray(nav) || !Array.isArray(allow) || !allow.includes(AUDIT_PROBE_ANSICHT)) return nav;
  const eintrag = [AUDIT_PROBE_ANSICHT, AUDIT_PROBE_TITEL, icon];
  const i = nav.findIndex((g) => g[0] === "SMART");
  if (i < 0) return [["SMART", [eintrag]], ...nav];
  return nav.map((g, j) => (j === i ? [g[0], [...g[1].filter((x) => x[0] !== "auditmappe" && x[0] !== AUDIT_PROBE_ANSICHT), eintrag]] : g));
}
export const auditProbeTitel = (view) => (view === AUDIT_PROBE_ANSICHT ? AUDIT_PROBE_TITEL : null);
