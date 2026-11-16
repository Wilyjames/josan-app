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
import { ansichtenVon, bilanzAbschnitte, DROLE_ORDER } from "./roles.js";
import { hatRecht } from "./rechte.js";
import { schalterAn } from "../data/backendFlag.js";

export const BILANZ_KRAFTSTOFF_BLOCK = "04";

/** Lädt die Koje die Kraftstoff-Schlange für dieses Profil ? */
export function bilanzBrauchtKraftstoff(drole) {
  const d = drole || "";
  return ansichtenVon(d).includes("fuel") || bilanzAbschnitte(d).includes(BILANZ_KRAFTSTOFF_BLOCK);
}

// ============================================================
//  B-07 · K1E-03 · C15 · TÜR E23 (Befund 38-11) — BLOCK 04 SAGT „KEINE
//  BERECHTIGUNG", STATT LEER ZU BLEIBEN. Schalter, Standard AUS.
//
//  Befund 38-11 : ein Profil mit Block 04, das die Kraftstoff-Daten nicht
//  lesen darf, sah eine leere Tabelle ohne Hinweis. Inhaber C6 a (QCM
//  30.10.2026) gab Statistik und Fuhrpark die Lesung (oben) — der Block
//  bleibt also. Die Tür E23 (K4-E23 c, K1E-03) : wer Block 04 sieht und die
//  Kraftstoff-Daten NICHT lesen darf (Recht im Editor genommen), liest den
//  Hinweis statt einer leeren Tabelle.
//  Schalter : `read_from["c15:e23"] = "an"` (app_config, wie B-02) ; fehlt er,
//  ist er AUS und der Block rechnet wie heute.
// ============================================================
export const C15_E23_SCHALTER = "c15:e23";
/** Die Rechte, mit denen der Server state:fuelreq ganz oder als Teil liefert
 *  (Lesematrix 20261027040770 : kraftstoff.bearbeiten|lohn.betraege_lesen ;
 *  Eigen-Spec ganz_mit kraftstoff.daten_lesen). */
export const KRAFTSTOFF_LESERECHTE = Object.freeze(["kraftstoff.daten_lesen", "kraftstoff.bearbeiten", "lohn.betraege_lesen"]);
/** Saat von kraftstoff.daten_lesen (20261027040150 : alle Dispo-Profile) — gilt
 *  nur, solange die Rechte-Tabelle nicht geladen ist. */
const DATEN_LESEN_STANDARD = ["master", ...DROLE_ORDER];
export const BILANZ04_HINWEIS = "Keine Berechtigung: Dieses Profil darf die Kraftstoff-Daten nicht lesen (Recht „Kraftstoff-Anfragen aller lesen“).";

/** Zeigt Block 04 den Hinweis statt der Tabelle ? Nur bei Schalter EIN. */
export function bilanz04OhneBerechtigung(drole, schalterEin = schalterAn(C15_E23_SCHALTER)) {
  if (!schalterEin) return false;
  const d = drole || "";
  if (!bilanzAbschnitte(d).includes(BILANZ_KRAFTSTOFF_BLOCK)) return false;
  return !KRAFTSTOFF_LESERECHTE.some((r) => hatRecht(r, d, r === "kraftstoff.daten_lesen" ? DATEN_LESEN_STANDARD : null));
}
