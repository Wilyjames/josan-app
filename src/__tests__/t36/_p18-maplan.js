// P18 (P3 P18, ceb8b7fa64, 14.11.2026) — LES 4 LIGNES POSÉES DANS MaPlan.jsx APRÈS LE DÉPLACEMENT (ordre M4 16:54Z, arbitrage CTRL 16:55Z).
// E1 prouve que MaPlan a quitté App.jsx À COMPORTEMENT ÉGAL. P18 change ensuite, EXPRÈS, quatre lignes de MaPlan.jsx
// (LAUF 4 · D3 maId d'abord, D5 (39) sous mae:client, M3 clé de cellule) : l.36 (imports maeClientAn / istMeineSchicht),
// l.206 (eins), l.233 (useBestaetigung + maId), l.242 (wKey par cellule). Comme design-stamm-5 (_design-stamm-5.js),
// la preuve ramène ces quatre lignes, et SEULEMENT elles, à leur forme d'avant, puis juge le reste octet pour octet
// contre la fixture de la base — maplan-e1.json n'est PAS régénérée. Chaque ligne doit se trouver exactement 1 fois.

/** E1 : le texte. Lignes entières, prises au caractère dans ceb8b7fa64 (neu = posée, alt = d'avant). */
export const P18_MAPLAN_TEXT = [
  // l.36
  { neu: "import { useBestaetigung } from \"../bestaetigung/hooks.js\"; import { maeClientAn } from \"../bestaetigung/maeClient.js\"; import { istMeineSchicht } from \"../einsatzsteuerung/meineSchicht.js\";",
    alt: "import { useBestaetigung } from \"../bestaetigung/hooks.js\";", anzahl: 1 },
  // l.206
  { neu: "  const eins=useMemo(()=>all.filter(e=>maeClientAn()?istMeineSchicht(e,me,name):gleicherName(e.name,name)),[all,name,me]);   // LAUF 4 · D3 : maId d abord, nom sinon ; D5 (39) : sous mae:client",
    alt: "  const eins=useMemo(()=>all.filter(e=>gleicherName(e.name,name)),[all,name]);", anzahl: 1 },
  // l.233
  { neu: "  const abwesendAm=(e)=>!!(week&&abs&&isAbsent(abs,name,dayDate(week.monday,e.tag)));const best=useBestaetigung(week,name,{ausser:abwesendAm,maId:maeClientAn()?(me&&me.id||null):null,onLegacy:(alleGruen,zelle)=>{   // AUD-D06-G2-007 ; LAUF 4 · M3 : clé conf = nom de CELLULE (zelle n arrive que sous mae:client ; AUS : le nom, comme au 38)",
    alt: "  const abwesendAm=(e)=>!!(week&&abs&&isAbsent(abs,name,dayDate(week.monday,e.tag)));const best=useBestaetigung(week,name,{ausser:abwesendAm,onLegacy:(alleGruen)=>{   // AUD-D06-G2-007", anzahl: 1 },
  // l.242
  { neu: "    const k=wKey(week.tag,zelle||name);",
    alt: "    const k=wKey(week.tag,name);", anzahl: 1 },
];
