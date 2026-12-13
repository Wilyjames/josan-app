// ============================================================
//  Z1 · CONTRE-AUDIT Q1 (13.12.2026, HF2) — le branchement des quatre manques dans le Leitstand (vue d'hier et premium),
//  un seul calcul pour les deux. Clé zwilling:q1_konzept_1213 ; AUS : null, l'appelant garde le calcul d'hier.
// ============================================================
import { q1KonzeptAn, systemFaelle, fristenSoll, bilanzSchluss, FRIST_HIER } from "./q1Konzept.js";
import { projektSoll, bilanzStunden, aktiveProjekte } from "../leitstand/kette.js";
import { fristWirkt } from "../leitstand/fristenWirken.js";
import { trackerParameter } from "../../projekte/trackerEinstellungen.js";

const zeitraum = (p) => { try { return trackerParameter(p) || {}; } catch { return {}; } };

/** Les Fristen qui fixent les échéances du rang 3 (réglées si la clé des Fristen est allumée, sinon celles d'hier). */
export const fristTage = () => ({
  plan_bestaetigt: fristWirkt("objektiv", "plan_bestaetigt", FRIST_HIER.plan_bestaetigt, { einheit: "tage" }),
  ln_3t: fristWirkt("objektiv", "ln_3t", FRIST_HIER.ln_3t, { einheit: "werktage" }),
});

/**
 * @param daten  la lecture du Leitstand (kontoFehltMa, projekte)
 * @param faelle la file
 * @param v      ketteVoll de la fenêtre ({ kette, einsaetze })
 * @param heute  ISO
 * @returns null (clé AUS) | { faelle, fristen, engpass, bilanz }
 */
export function q1Rechnen(daten, faelle = [], v = null, heute = "") {
  if (!q1KonzeptAn() || !v) return null;
  const einsaetze = Array.isArray(v.einsaetze) ? v.einsaetze : [];
  const sys = systemFaelle(daten && daten.kontoFehltMa, einsaetze);
  return {
    faelle: sys.length ? [...(Array.isArray(faelle) ? faelle : []), ...sys] : faelle,
    fristen: fristenSoll(einsaetze, heute, fristTage()),
    engpass: v.kette && v.kette.engpass ? v.kette.engpass : null,
    bilanz: bilanzSchluss(aktiveProjekte(daten && daten.projekte), heute, { projektSoll, bilanzStunden, zeitraum }),
  };
}
