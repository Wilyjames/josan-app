// ============================================================
//  ZWILLING · LE JUMEAU HORS DU FIL PRINCIPAL (M10, 04.12, revue M3 R2 du lot R ; clé zwilling:rejeu_reglage_1203).
//  Un seul travail : rejoue(verlauf, réglage, { stichtag, takt }) — le MÊME jumeau que la Steuerung (src/lib/zwilling) —
//  et rendre { summe, aktionen }. Aucun réseau, aucun stockage, aucune minuterie : né au clic « Simulieren », tué à la fin,
//  à « Verwerfen » ou quand la carte disparaît (rejeuRechner.js).
// ============================================================
import { rejoue } from "../../lib/zwilling/reglerSimulation.js";

self.onmessage = (e) => {
  const { id, verlauf, einstellung, stichtag, takt } = e.data || {};
  let antwort;
  try {
    const r = rejoue(verlauf, einstellung, { stichtag, takt });
    antwort = { id, ok: true, summe: r.summe, aktionen: r.aktionen };
  } catch {
    antwort = { id, ok: false };
  }
  self.postMessage(antwort);
};
