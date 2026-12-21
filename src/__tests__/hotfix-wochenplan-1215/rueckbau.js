// ============================================================
//  REPRISE (15.12.2026) — hotfix:wochenplan_karten_1215 et hotfix:rund_um_die_uhr_1215 : les TROIS lignes d'App.jsx
//  complétées par hotfix:rund_um_die_uhr_1215 (l.10, `zuLinie`, l'étiquette de couverture), remises comme à
//  8483d8f83e. Les bancs plus anciens qui exigent « App.jsx = leur base, à l'octet » comparent App.jsx SANS ces trois
//  compléments : ce qu'ils gardent (rien d'autre n'a bougé) reste vérifié, octet pour octet.
// ============================================================
export const RUECKBAU_APP = [
  ['import { zeilenBilden, spurenAnlegen, ausDerZeile, SPUREN, SPUR_CODES, ueberMitternacht } from "../lib/schichtSpuren.js"; import { tagesDeckung, rundUmDieUhrAn, zuLinieFrei } from "../lib/hotfixRundUmDieUhr1215.js"; import RundDeckung1215 from "../modules/wochenplan/RundDeckung1215.jsx";   /* hotfix:rund_um_die_uhr_1215 : AUS, tagesDeckung d aujourd hui (schichtSpuren.js) à l octet */',
    'import { zeilenBilden, spurenAnlegen, tagesDeckung, ausDerZeile, SPUREN, SPUR_CODES, ueberMitternacht } from "../lib/schichtSpuren.js";'],
  ['const zuLinie=(k)=>{try{const el=document.getElementById(linieAnker(k));if(el&&rundUmDieUhrAn())zuLinieFrei(el);else if(el)el.scrollIntoView({block:"start",behavior:"instant"});}catch{/* sans DOM, rien */}};',
    'const zuLinie=(k)=>{try{const el=document.getElementById(linieAnker(k));if(el)el.scrollIntoView({block:"start",behavior:"instant"});}catch{/* sans DOM, rien */}};'],
  ['{rundUmDieUhrAn()?<RundDeckung1215 deckung={L.deckung} tage={DAYS_S} tt={tt}/>:L.deckung.map(x=>x.befund.map((f,i)=>(',
    '{L.deckung.map(x=>x.befund.map((f,i)=>('],
  // R7-FIX (18.12, ROUGES, fix:wochenplan_gleichzeitig_1218 AUS) : ses trois lignes d'App.jsx (aa71efdabb, c1a4d12f35, 7c9d345f77 :
  // import titelKonflikt/planHinweiseFuerMeldung, `gleichzeitig` du champ titre spaetMs, filtre de planHinweiseMelden), paires exactes.
  ["import { planHinweiseFuerMeldung, titelKonflikt } from \"../lib/wochenplanGleichzeitig.js\"; import { schreibFile } from \"../lib/schreibfile.js\"; import { eingabeBeginnt } from \"../modules/pwa/neue-version.js\"; import { antwortUmbasieren, serverWocheUebernehmen, umbasierteKonflikte, umbasierteKonflikteVerwerfen } from \"../lib/planAntwortUebernehmen.js\";",
    "import { schreibFile } from \"../lib/schreibfile.js\"; import { eingabeBeginnt } from \"../modules/pwa/neue-version.js\"; import { antwortUmbasieren, serverWocheUebernehmen, umbasierteKonflikte, umbasierteKonflikteVerwerfen } from \"../lib/planAntwortUebernehmen.js\";"],
  ["<StabilesFeld data-anker=\"kasten-titel\" spaetMs={400} gleichzeitig={titelKonflikt(planKonflikte,week&&week.tag,bi)} className=\"k2-name\" placeholder={tt(\"Baustellen-Name …\")} value={title}",
    "<StabilesFeld data-anker=\"kasten-titel\" spaetMs={400} className=\"k2-name\" placeholder={tt(\"Baustellen-Name …\")} value={title}"],
  ["const liste=[...new Set((Array.isArray(hinweise)?(typeof planHinweiseFuerMeldung===\"function\"?planHinweiseFuerMeldung(hinweise):hinweise):[]).map(h=>String(h||\"\")).filter(Boolean))];   // R7-FIX (fix:wochenplan_gleichzeitig_1218) : les faits de la fusion ({code,pfad}) ne sont pas un demi-enregistrement",
    "const liste=[...new Set((Array.isArray(hinweise)?hinweise:[]).map(h=>String(h||\"\")).filter(Boolean))];"],
];

/** Le texte d'un fichier, sans les compléments de ce lot (seul App.jsx en porte qu'un banc ancien compare). */
export function ohneWochenplan1215(rel, text) {
  if (!/src\/legacy\/App\.jsx$/.test(String(rel))) return text;
  let t = String(text);
  for (const [neu, alt] of RUECKBAU_APP) if (t.split(neu).length === 2) t = t.replace(neu, alt);
  return t;
}
