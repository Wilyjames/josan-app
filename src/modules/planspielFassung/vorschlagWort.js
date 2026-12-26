// Un Vorschlag n'a pas encore eu lieu (le Chef, 26.12.2026) : avant le Ja, « könnte einspringen » et « würde wechseln » ; ce que l'app garde après le Ja (Verlauf, tâches) le dit comme fait.
// La ville fait pareil de son côté (seite/teile/a1-grund.js : einS, wechS, alsGetan). PUR.
export { alsVorschlag } from '../../lib/zwilling/alsVorschlag1226.js'   // une seule version, celle de CSS-BUERO
const wort = (t) => String(t == null ? '' : t)
export const alsGetan = (t) => wort(t).replace(/könnte einspringen/g, 'springt ein').replace(/könnten einspringen/g, 'springen ein').replace(/würde wechseln/g, 'wechselt').replace(/würden wechseln/g, 'wechseln').replace(/käme dazu/g, 'kommt dazu').replace(/kämen dazu/g, 'kommen dazu')
