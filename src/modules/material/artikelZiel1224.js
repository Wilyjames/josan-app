// A4, 24.12.2026 — « 16 Artikel ohne Preis », ein Tipp : das Material öffnet den Bestand und diesen Artikel zum Bearbeiten. Nur im Speicher, einmal gelesen.
let ziel = null;
export const artikelZielSetzen = (id) => { ziel = id ? String(id) : null; };
export const artikelZielOffen = () => ziel;
export const artikelZielNehmen = () => { const z = ziel; ziel = null; return z; };
/** Das Feld « Wert € » in die Mitte des Schirms, bereit zum Schreiben ; der Schirm baut sich noch auf, darum einige Versuche. */
export function artikelPreisZeigen(rest = 12) { setTimeout(() => { const f = document.querySelector("[data-artikel-preis]"); if (f) { f.scrollIntoView({ block: "center" }); const i = f.querySelector("input"); if (i) i.focus({ preventScroll: true }); } if (rest > 0 && (!f || rest > 9)) artikelPreisZeigen(rest - 1); }, 250); }
