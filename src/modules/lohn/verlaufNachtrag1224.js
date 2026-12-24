// 24.12.2026 (Z4, Abnahme Jahreswechsel) — der Verlauf zählte einen Nachtrag zweimal : der geschlossene Dezember stand schon mit dem neuen Betrag da,
//  und der Januar trug denselben Unterschied als « Ausgleich Vormonat » noch einmal. Die Summe war um den Nachtrag falsch (und mit ihr PDF und CSV).
//  AN : der Monat, dessen Unterschied der Folgemonat ausgleicht, zeigt, was für ihn ausgezahlt wurde. Fiche : docs/schalter/lohn-verlauf-nachtrag-1224.md.
import { schalterAn } from "../../lib/schalterKarte.js";
import { geldLinie } from "../../lib/lohn.js";
import { monthLabel } from "../../lib/dates.js";

export const VERLAUF_NACHTRAG = "lohn:verlauf_nachtrag_1224";
const an = () => { try { return schalterAn(VERLAUF_NACHTRAG) === true; } catch { return false; } };

/** Was die Zeile `A` des Folgemonats über den Vormonat sagt : `{ monat, brutto, vma }` = ausgezahlt − heute gerechnet ; null, wenn nichts dazu bekannt ist. */
export function gegenbuchung(A) {
  if (!an() || !A || !A.ausgleichMonat || A.ausgleichBereitsAusgezahlt == null || A.ausgleichNeu == null) return null;
  const brutto = geldLinie(+A.ausgleichBereitsAusgezahlt - +A.ausgleichNeu), vma = geldLinie(-(+A.ausgleichVma || 0));
  return brutto || vma ? { monat: String(A.ausgleichMonat), brutto, vma } : null;
}

/** Der Satz unter der Tafel und im PDF ; "" ohne Nachtrag. `monate` = [{ von, nach }]. */
export const nachtragSatz = (monate, tt = (x) => x) => (monate || []).map(({ von, nach }) =>
  `${monthLabel(von)}: ${tt("Betrag wie beim Abschluss ausgezahlt.")} ${tt("Der Nachtrag dazu steht im")} ${monthLabel(nach)}.`).join(" ");
