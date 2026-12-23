// ============================================================
//  23.12.2026 (Chef, Prod, Telefon) — BEIM START HEISST ES « WIRD GELADEN », NICHT « NICHT GELESEN ».
//
//  Die Lage zeigte 24 bis 40 s lang « Offene Schichten heute nicht gelesen · Wartende Anträge nicht gelesen », « Wochenplan: nicht gelesen » :
//  das klingt nach einer Störung, dabei lief die erste Lesung noch. « nicht gelesen » bleibt für das, was wirklich nicht gelesen werden konnte.
//  Ladephase = die App ist jünger als LADEPHASE_MS und keine Lesung ist gefallen. Danach gilt wieder das ehrliche « nicht gelesen ».
// ============================================================
import { useEffect, useState } from "react";
import { leseFehlerListe, aufLeseFehler } from "./leseFehler.js";

export const LADEPHASE_MS = 45000;
let seit = Date.now();
/** Läuft die erste Lesung noch ? */
export function ladephase(jetzt = Date.now()) { try { return jetzt - seit < LADEPHASE_MS && leseFehlerListe().length === 0; } catch { return false; } }
/** Dasselbe für einen Schirm : zeichnet neu, wenn die Ladephase endet oder eine Lesung fällt. */
export function useLadephase() {
  const [an, setAn] = useState(() => ladephase());
  useEffect(() => {
    if (!an) return undefined;
    const pruefen = () => setAn(ladephase());
    const uhr = setTimeout(pruefen, Math.max(0, seit + LADEPHASE_MS - Date.now()) + 50), ab = aufLeseFehler(pruefen);
    return () => { clearTimeout(uhr); if (typeof ab === "function") ab(); };
  }, [an]);
  return an;
}
/** Nur für Bänke. */
export function _ladephaseSetzen(ab) { seit = ab; }
