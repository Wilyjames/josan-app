// FONCTIONS-1, 24.12.2026 — « Kein Stundensatz » : ein Klick endet im leeren Feld « Std. » der Person, nicht nur bei ihrer Zeile.
// Jede Tür zu den Stundenlöhnen (Zwilling, Prüfassistent, Kasten, Suche) setzt den Namen in die Suche ; hier folgt der Cursor, wenn genau eine Person übrig ist und ihr Satz fehlt.
// Steht der Satz schon da oder ist das Feld gesperrt, bleibt es bei der Suche. Nichts wird gelesen oder gespeichert.
export function leererSatz(suche) {
  const kasten = suche && suche.closest ? suche.closest(".sec") : null;
  const felder = kasten ? kasten.querySelectorAll('[data-lohnfeld$=":std"]') : [], feld = felder.length === 1 ? felder[0] : null;
  if (!feld || feld.disabled || feld.readOnly || (feld.value && !feld.dataset.satzZiel)) return suche;
  if (!feld.dataset.satzZiel) { feld.dataset.satzZiel = "1"; feld.focus({ preventScroll: true }); if (feld.scrollIntoView) feld.scrollIntoView({ behavior: "instant", block: "center", inline: "center" }); }
  return feld;
}
