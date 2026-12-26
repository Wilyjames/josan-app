// MA-TELEFON · 25.12.2026 (zwilling:dossier_1225) — ZURÜCK AUS DER STADT : der Fall, von dem man kam, liegt wieder unter den Augen.
// Beim Weg in die Stadt (components/loesen/ImZwilling.jsx) merkt sich die App, nur im Speicher der Seite, die Zeile (data-eintrag) und ihre Adresse. Kommt dieselbe Adresse wieder,
// öffnet der Bildschirm den Block (LageNeu.jsx) und die Zeile kommt in die Mitte, solange die Seite noch wächst. Die Person rollt, tippt oder schreibt : es hört auf.
import { useEffect } from "react";

export const STELLE_MS = 30 * 60000, FRIST = 12000, RUHE = 1500;
const GESTEN = ["wheel", "touchstart", "pointerdown", "keydown"];
let merk = null;

/** Die Zeile um diesen Knopf, oder null. Vor dem Weg lesen, danach mit `stelleMerken` behalten. */
export function stelleVon(el) { const z = el && el.closest ? el.closest("[data-eintrag]") : null; return z ? { eintrag: z.getAttribute("data-eintrag"), pfad: window.location.pathname, ...(z.closest && z.closest('[data-anker="lage.liegt"]') ? { wo: "liegt" } : {}) } : null; }
export function stelleMerken(s) { merk = s && s.eintrag ? { ...s, um: Date.now() } : null; }
/** Der Fall, zu dem man hier zurückkommt, oder null. Liest nur. */
export function stelleHier() { return merk && typeof window !== "undefined" && merk.pfad === window.location.pathname && Date.now() - merk.um < STELLE_MS ? merk.eintrag : null; }

/** « liegt » : die Zeile stand in « Bei dir », nicht weiter unten (dieselbe Sache steht in der Lage an zwei Stellen ; SMART-3, 26.12.). */
export function stelleWo() { return stelleHier() ? merk.wo || "" : ""; }

/** Die Zeile in die Mitte, bis die Seite ruhig ist. → anhalten */
export function zurStelle(eintrag, { fenster = window, frist = FRIST, ruhe = RUHE } = {}) {
  const t0 = Date.now(); let ruhig = 0, uhr = null;
  const halt = () => { fenster.clearInterval(uhr); for (const g of GESTEN) fenster.removeEventListener(g, ende, true); }, ende = () => { halt(); if (merk && merk.eintrag === eintrag) merk = null; };
  const schritt = () => {
    const t = Date.now(); if (t - t0 > frist || (ruhig && t - ruhig > ruhe)) { ende(); return; }
    const z = [...fenster.document.querySelectorAll("[data-eintrag]")].find((e) => e.getAttribute("data-eintrag") === eintrag && e.getClientRects().length); if (!z) return;
    const r = z.getBoundingClientRect(), h = fenster.innerHeight, hoch = r.height > h * .7, y = r.top; if (hoch ? Math.abs(y - 96) < 24 : r.top >= 80 && r.bottom <= h - 80) { ruhig ||= t; return; }
    ruhig = 0; fenster.scrollBy({ top: hoch ? y - 96 : y + r.height / 2 - h / 2, behavior: "instant" }); if (Math.abs(z.getBoundingClientRect().top - y) < 2) ruhig = t;   // am Rand der Seite : weiter geht es nicht
  };
  for (const g of GESTEN) fenster.addEventListener(g, ende, { capture: true, passive: true }); uhr = fenster.setInterval(schritt, 120); return halt;
}
/** Beim Aufbau des Bildschirms (Zn, zwillingNeu/kern/Karten.jsx). */
export function useRueckStelle() { useEffect(() => { const e = stelleHier(); return e ? zurStelle(e) : undefined; }, []); }
