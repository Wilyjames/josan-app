// ============================================================
//  DIE STADT GEHT VOR (Z1, 24.12.2026). Gemessen (leeres Gerät, 20 Mbit/s, Zeiten der Produktion): wer die Stadt gleich nach dem Start öffnet, wartete 7 s, obwohl die aufgehobene
//  Lesung nach 2,3 s da war. Der Rechner von « Mein Überblick », der dahinter gar nicht zu sehen ist, lud im selben Augenblick 5,5 MB Code über dieselbe Leitung.
//  Solange die Stadt offen ist, wartet er: höchstens HOECHSTENS_MS, und er kommt sofort, wenn sie zugeht. Ist sie zu, wartet niemand.
// ============================================================
import { zwillingModulAn, teilLesen, STADT } from "../../../lib/zwillingModul1224.js";

export const HOECHSTENS_MS = 45000, SCHRITT_MS = 250;
/** Offen, oder gerade verlangt (der Rahmen ist noch nicht da). */
export function stadtOffen() { try { return !!document.querySelector(".pfh") || (zwillingModulAn() && teilLesen() === STADT); } catch { return false; } }
/** Wird wahr, sobald die Stadt nicht mehr offen ist (oder nach der Höchstzeit). */
export async function nachDerStadt({ offen = stadtOffen, maxMs = HOECHSTENS_MS, warte = (ms) => new Promise((ok) => setTimeout(ok, ms)) } = {}) {
  for (let t = 0; t < maxMs && offen(); t += SCHRITT_MS) await warte(SCHRITT_MS);
  return true;
}
