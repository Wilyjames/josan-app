// S2 24.12.2026 — EIN Sprung für die letzte Frage im Gespräch : sie steht oben (S1-FRAGEN) ; hat sie noch eine Rückfrage oder Knöpfe offen,
// oder passt sie ganz auf den Schirm, liegt auch ihr Ende über der Eingabe. Zwei Regeln in zwei Dateien schoben sich gegenseitig weg.
const OFFEN = "[data-anker='assistent.befehl'], [data-anker='assistent.praezisierung']", OBEN = { block: "start", behavior: "instant" }, UNTEN = { block: "nearest", behavior: "instant" };
/** Soll das Ende zu sehen sein ? 9rem Kopf und Eingabe, 80 px Luft. */
export function endeZeigen(karte) {
  const offen = document.documentElement.hasAttribute("data-tastatur") && window.visualViewport;   // Tastatur offen : nur der sichtbare Teil
  const frei = (offen ? offen.height : window.innerHeight) - 9 * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) - 80;
  return !!karte.querySelector(OFFEN) || karte.offsetHeight <= frei;
}
export function insBild(karte) {
  if (!karte || !karte.scrollIntoView) return;
  karte.scrollIntoView(OBEN);
  const ende = karte.nextElementSibling;
  if (ende && endeZeigen(karte)) ende.scrollIntoView(UNTEN);
}
export const endeInsBild = (karte, ende) => { if (endeZeigen(karte)) ende.scrollIntoView(UNTEN); };
