// C2-ROLLEN16 · 23.12.2026 — eine nicht gelesene Quelle heißt am Bildschirm wie im Haus („Verwaltung“), nie wie ihr Schlüssel („state:verwaltung“).
import { schluesselText } from "../../lib/kollisionsText.js";
import { tt } from "../../i18n.js";

export function quellenNamen(liste) {
  const namen = (Array.isArray(liste) ? liste : []).map((k) => {
    if (k === "weeks") return tt("Wochenplan");
    const t = schluesselText(k); return t.text === t.roh && /^\w+:/.test(t.roh) ? tt("Weitere Daten") : t.text;
  });
  return [...new Set(namen)].join(", ");
}
/** Warum die Deckung nicht gemessen ist: die fehlenden Bereiche beim Namen; ohne Angabe der allgemeine Satz (`null`). */
export const deckungFehltText = (liste) => { const n = quellenNamen(liste); return n ? `${tt("Nicht gemessen, weil nicht gelesen")}: ${n}.` : null; };
