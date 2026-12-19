// La liste des chemins de PAIE (règles du compte 2 ; même liste que I154h). Un outil saute un tel chemin AVANT toute
// lecture : il ne l'ouvre pas, ne le parcourt pas, ne le réécrit pas. Chemin relatif ou absolu, séparateur / ou \.
// lohn*, lohnsaetze*, src/lib/lohn*, src/modules/lohn/**, AbwesenheitenView.jsx, src/lib/woche.js, vertretungQuelle.js,
// lohnPruefung.js, src/modules/zeitbefund/maLohnSicht.js, docs/schalter/lohn-*. (I154j, 19.12.2026)
export const PAIE_PFAD = /(^|\/)lohn[^/]*$|(^|\/)src\/lib\/lohn[^/]*$|(^|\/)src\/modules\/lohn(\/|$)|(^|\/)AbwesenheitenView\.jsx$|(^|\/)src\/lib\/woche\.js$|(^|\/)vertretungQuelle\.js$|(^|\/)lohnPruefung\.js$|(^|\/)maLohnSicht\.js$|(^|\/)docs\/schalter\/lohn-[^/]*$/i;
export const istPaie = (p) => PAIE_PFAD.test(String(p).split("\\").join("/"));
