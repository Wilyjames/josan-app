// La liste des chemins de PAIE (règles du compte 2 ; même liste que I154h). Un outil saute un tel chemin AVANT toute
// lecture : il ne l'ouvre pas, ne le parcourt pas, ne le réécrit pas. Chemin relatif ou absolu, séparateur / ou \.
// lohn*, lohnsaetze*, src/lib/lohn*, src/modules/lohn/**, AbwesenheitenView.jsx, src/lib/woche.js, vertretungQuelle.js,
// lohnPruefung.js, src/modules/zeitbefund/maLohnSicht.js, docs/schalter/lohn-*. (I154j, 19.12.2026)
export const PAIE_PFAD_ENG = /(^|\/)lohn[^/]*$|(^|\/)src\/lib\/lohn[^/]*$|(^|\/)src\/modules\/lohn(\/|$)|(^|\/)AbwesenheitenView\.jsx$|(^|\/)src\/lib\/woche\.js$|(^|\/)vertretungQuelle\.js$|(^|\/)lohnPruefung\.js$|(^|\/)maLohnSicht\.js$|(^|\/)docs\/schalter\/lohn-[^/]*$/i;
// C2 1219e (ordre COORD2 14:22Z) : règle LARGE — « lohn » n'importe où dans le chemin (scripts/paie-garde.mjs#istPaie, faux positifs
// « …lOhne… » par chemins exacts) et toute migration *lohn* (istPaieMigration), en plus de la liste étroite ci-dessus.
import { istPaie as istPaieBreit, istPaieMigration } from "../paie-garde.mjs";
export const istPaie = (p) => { const n = String(p).split("\\").join("/"); return PAIE_PFAD_ENG.test(n) || istPaieBreit(n) || istPaieMigration(n); };
/** Même forme qu'une RegExp pour ses usagers (`.test`) : noms-ersetzen.mjs l'emploie dans IMMER_AUSSER. */
export const PAIE_PFAD = Object.freeze({ test: istPaie, source: PAIE_PFAD_ENG.source, flags: PAIE_PFAD_ENG.flags });
