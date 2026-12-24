// 24.12.2026 · A5 — DER LETZTE VOLLSTÄNDIG GELESENE STAND DES LOHN-MONATS.
// Fällt eine Lesung, rechnet der Schirm mit der Kopie auf dem Gerät weiter. Dann muss dastehen, von wann sie ist.
// Der Schlüssel gehört zur Familie `spiegelstand:` : beim Abmelden geht er mit der Kopie (storage.js#spiegelVergessen).
import { berlinTeile } from "../../lib/dates.js";
const SCHLUESSEL = "spiegelstand:lohn:gelesen";

/** Alles gelesen : die älteste der Lesungen zählt (eine jüngere macht die anderen nicht frischer). */
export function lohnStandMerken(zeiten = []) {
  const z = (zeiten || []).map(Number).filter((n) => n > 0);
  if (!z.length) return;
  try { localStorage.setItem(SCHLUESSEL, JSON.stringify({ da: true, v: null, am: Math.min(...z) })); } catch { /* kein Speicher : der Satz sagt es dann */ }
}
/** Der Zeitpunkt (ms) oder `null`. */
export function lohnStandLesen() {
  try { const o = JSON.parse(localStorage.getItem(SCHLUESSEL) || "null"); return o && +o.am > 0 ? +o.am : null; } catch { return null; }
}
const zwei = (n) => String(n).padStart(2, "0");
export function lohnStandText(am) {
  if (!am) return "Auf diesem Gerät wurde der Lohn-Monat noch nie vollständig gelesen. Die Beträge unten können falsch sein.";
  const d = berlinTeile(new Date(am));   // die Uhr der Firma, nicht die des Geräts
  return `Die Beträge unten sind der letzte bekannte Stand, zuletzt vollständig gelesen am ${zwei(d.tag)}.${zwei(d.monat)}.${d.jahr} um ${zwei(d.stunde)}:${zwei(d.minute)} Uhr.`;
}
