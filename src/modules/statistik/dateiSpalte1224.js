// 24.12.2026 — EIN TEILBETRAG SAGT ES AUCH IN DER DATEI. Gemessen (ABNAHME-3) : stand der Kraftstoff nur zum Teil da, schrieb der Schirm
// « nicht alles gelesen » darunter ; PDF, Excel und CSV zeigten denselben kleinen Betrag wie einen ganzen. Rein : `ohne` trägt quellenGelesen1224.js ein.
import { euro } from "../../lib/format.js";

/** Eine Spalte der Datei : alles gelesen → der Wert unverändert ; nichts gelesen → « nicht gelesen » statt 0 ; ein Teil → der Betrag mit seinem Vermerk in derselben Zelle. */
export function spalteFuerDatei(zeile, spalte, wert, t = (s) => s) {
  if (!(zeile && zeile.ohne && zeile.ohne.includes(spalte))) return wert;
  return zeile[spalte] ? `${typeof wert === "number" ? euro(wert) : wert} (${t("nicht alles gelesen")})` : t("nicht gelesen");
}

const FELD = [null, null, null, null, "kraftstoff", "material", "unterkunft", "sonstige"], OHNE_AB = 9;
/** Die Breiten der Excel-Spalten : breiter, wo der Vermerk steht oder der Kopf « (ohne …) » trägt, sonst schnitte die Nachbarzelle ihn ab. Alles gelesen : dieselben Breiten. */
export const breitenFuerDatei = (breiten, summe) => (summe && summe.ohne && summe.ohne.length ? breiten.map((b, i) => (summe.ohne.includes(FELD[i]) || i >= OHNE_AB ? 34 : b)) : breiten);
