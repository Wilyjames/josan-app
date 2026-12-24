// ============================================================
//  24.12.2026 · Lohn-Lektüre (Los 4), Fehler 8 — ZU VIEL VOM LOHN ABGEZOGEN.
//  Der Beleg wurde nach dem bestätigten Lohnabzug nach oben korrigiert : das Kraftstoff-Konto steht im Plus, und niemand
//  sagte es dem Lohn. Rein : gerechnet wird aus dem Magasin state:fuelreq, geschrieben wird hier nichts.
//  Bank : __tests__/paie-1224-8-zu-viel-abgezogen.test.js
// ============================================================
import { euro } from "../../lib/format.js";
import { rund2, saldoAus } from "./logic.js";

/** Was für diese Person zu viel abgezogen ist : das Plus am Konto, höchstens so viel, wie bestätigte Lohnabzüge noch tragen.
 *  Eine aufgerechnete Rückzahlung zählt nicht (sie hat nie das Konto bewegt). Rückgabe { betrag, zeilen: [{ l, frei }] }. */
export function zuVielAbgezogen(S, maId) {
  const saldo = saldoAus(((S && S.bewegungen) || []).filter((b) => b && b.maId === maId));
  const zeilen = ((S && S.lohnabzuege) || [])
    .filter((l) => l && maId && l.maId === maId && l.status === "bestaetigt" && !l.rueckzahlungId && +l.betrag > 0)
    .map((l) => ({ l, frei: rund2(+l.betrag) }))
    .sort((a, b) => String(b.l.bestaetigtAm || "").localeCompare(String(a.l.bestaetigtAm || "")));
  return { betrag: Math.max(0, rund2(Math.min(saldo, zeilen.reduce((s, z) => s + z.frei, 0)))), zeilen };
}

/** Die Glocke an den Lohn, oder null. Gleicher Betrag = dieselbe Glocke. */
export function zuVielGlocke(S, maId) {
  const { betrag, zeilen } = zuVielAbgezogen(S, maId);
  if (!(betrag > 0)) return null;
  const l = zeilen[0].l;
  return { an: "dispo:lohn", typ: "kraftstoff_lohnabzug", prioritaet: "wichtig", id: `ks-abzug-zu-viel:${maId}:${Math.round(betrag * 100)}`,
    titel: "Zu viel vom Lohn abgezogen",
    text: `${l.maName || l.maId}: Ein Tankbeleg wurde nach dem Abzug korrigiert. ${euro(betrag)} sind zu viel abgezogen (Abzug ${euro(l.betrag)}, Lohn ${l.monat}). Bitte prüfen und entscheiden, wie die Person das Geld zurückbekommt. Von selbst passiert nichts.`,
    ziel: { view: "lohn" } };
}
