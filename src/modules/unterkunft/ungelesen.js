// 24.12.2026 · S2 — EINE UNTERKUNFT, DIE NICHT GELESEN WURDE, IST KEIN LEERES HAUS.
// Fällt eine Lesung, gibt der Speicher eine leere Liste MIT Erfolg zurück : `isSuccess` allein reicht nicht. Gemessen (Bank) :
// « 0/0 · 0 frei », « Miete 0,00 € », « Keine Nächte in diesem Monat » ; der Wächter schickte Bedarfs-Glocken und räumte echte weg.
import { useSyncExternalStore } from "react";
import { aufLeseFehler, leseFehlerOhneKopie } from "../../lib/leseFehler.js";
import { useLeseFehler } from "../../lib/leseFehlerHook.js";
import { UNTERKUNFT_KEY, UNTERKUNFT_ZUORDNUNG_KEY, UNTERKUNFT_VERTRAG_KEY, UNTERKUNFT_ZAHLUNG_KEY } from "./repository.js";

const TEILE = { haus: UNTERKUNFT_KEY, zuordnung: UNTERKUNFT_ZUORDNUNG_KEY, vertrag: UNTERKUNFT_VERTRAG_KEY, zahlung: UNTERKUNFT_ZAHLUNG_KEY };
const WORT = { haus: "Unterkünfte", zuordnung: "Zuordnungen", vertrag: "Verträge", zahlung: "Zahlungen" };
const stand = () => Object.keys(TEILE).filter((k) => leseFehlerOhneKopie([TEILE[k]])).join(",");

/** Welche der vier Listen fehlen, ohne Kopie auf dem Gerät : `fehlt("haus", "vertrag")` ; ohne Wort : irgendeine. */
export function ukFehltAus(kennung) {
  const weg = String(kennung || "").split(",").filter(Boolean);
  const fehlt = (...teile) => (teile.length ? teile.some((t) => weg.includes(t)) : weg.length > 0);
  fehlt.worte = weg.map((k) => WORT[k]);
  return fehlt;
}
export function useUkFehlt() { return ukFehltAus(useSyncExternalStore(aufLeseFehler, stand, stand)); }

const NICHTS = Object.freeze({ isSuccess: false, data: undefined });
/** Für den Wächter : eine Abfrage, deren Schlüssel gefallen ist, gilt als nicht gelesen. Dann geht keine Glocke raus und keine weg. */
export function useNurGelesen(abfrage, schluessel) { return useLeseFehler(schluessel) ? NICHTS : abfrage; }
