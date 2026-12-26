// Un Vorschlag n'a pas encore eu lieu (le Chef, 26.12.2026) : avant le Ja, « könnte einspringen » et « würde wechseln » ; ce que l'app garde après le Ja (Verlauf, tâches) le dit comme fait.
// La ville fait pareil de son côté (seite/teile/a1-grund.js : einS, wechS, alsGetan). PUR.
const wort = (t) => String(t == null ? '' : t)
export const alsVorschlag = (t) => wort(t).replace(/springt ein(?!\p{L})/gu, 'könnte einspringen').replace(/springen ein(?!\p{L})/gu, 'könnten einspringen')
  .replace(/(1 Fahrzeug) wechselt(?!\p{L})/gu, '$1 würde wechseln').replace(/(\d+ Fahrzeuge) wechseln(?!\p{L})/gu, '$1 würden wechseln')
export const alsGetan = (t) => wort(t).replace(/könnte einspringen/g, 'springt ein').replace(/könnten einspringen/g, 'springen ein').replace(/würde wechseln/g, 'wechselt').replace(/würden wechseln/g, 'wechseln').replace(/käme dazu/g, 'kommt dazu').replace(/kämen dazu/g, 'kommen dazu')
