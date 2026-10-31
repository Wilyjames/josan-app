// ============================================================
//  QCM LOS-R1 · C6, 30.10.2026 — Inhaber : « a) Leur donner la lecture des
//  euros carburant » (Statistik und Fuhrpark).
//
//  Die Matrix gibt den Bilanz-Block 04 (Kraftstoff, der einzige mit Euro) an
//  Statistiker und Fuhrpark (roles.js BILANZ_SECS) ; die Kraftstoff-Schlange,
//  die ihn füllt, lud die Koje aber nur für Profile mit der Ansicht „fuel“
//  (App.jsx, `useLeitstand({enabled:…includes("fuel")})`). Der Block blieb
//  leer und sah wie ein Datenfehler aus. Lesen dürfen beide serverseitig
//  bereits (state:fuelreq, kraftstoff.daten_lesen — 20261027040300) ; die
//  Euro einzelner Personen bleiben ausgeblendet (040770, Spalte „ohne“).
//
//  Die Regel : wer den Block 04 sieht, bekommt die Schlange, die ihn füllt.
// ============================================================
import { ansichtenVon, bilanzAbschnitte } from "./roles.js";

export const BILANZ_KRAFTSTOFF_BLOCK = "04";

/** Lädt die Koje die Kraftstoff-Schlange für dieses Profil ? */
export function bilanzBrauchtKraftstoff(drole) {
  const d = drole || "";
  return ansichtenVon(d).includes("fuel") || bilanzAbschnitte(d).includes(BILANZ_KRAFTSTOFF_BLOCK);
}
