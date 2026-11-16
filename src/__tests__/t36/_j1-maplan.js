// J1 (T31, part MaPlan.jsx, train 41, M1.a2-ma) — LES 5 LIGNES DE J1 DANS MaPlan.jsx (source m3/t31-39-1113 @07c4e581ac).
// Comme P18 (_p18-maplan.js) : E1 prouve le déplacement à comportement égal ; J1 change ensuite EXPRÈS ces lignes
// (dialogA11y, {} sous ui:barrierefrei AUS ; aria-label « Schließen » sur les ×). La preuve les ramène, et SEULEMENT
// elles, à leur forme d'avant ; maplan-e1.json n'est PAS régénérée. Chaque ligne doit se trouver exactement 1 fois.
export const J1_MAPLAN_TEXT = [
  // l.60
  { neu: "import { C } from \"../../styles.js\"; import { dialogA11y } from \"../../lib/dialogFokus.js\";",
    alt: "import { C } from \"../../styles.js\";", anzahl: 1 },
  // l.762
  { neu: "      <div className=\"modal\" {...dialogA11y(tt(\"Leistungsnachweis hochladen\"))}><div className=\"modal-h\"><span className=\"antrag-ic\" style={{background:C.green}}>📄</span>",
    alt: "      <div className=\"modal\"><div className=\"modal-h\"><span className=\"antrag-ic\" style={{background:C.green}}>📄</span>", anzahl: 1 },
  // l.763
  { neu: "        <b>{tt(\"Leistungsnachweis hochladen\")}</b><button className=\"m-x\" aria-label={tt(\"Schließen\")} onClick={()=>setLnForm(null)}>{tt(\"×\")}</button></div>",
    alt: "        <b>{tt(\"Leistungsnachweis hochladen\")}</b><button className=\"m-x\" onClick={()=>setLnForm(null)}>{tt(\"×\")}</button></div>", anzahl: 1 },
  // l.778
  { neu: "      <div className=\"modal\" {...dialogA11y(tt(\"Problem melden\"))}><div className=\"modal-h\"><span className=\"antrag-ic\" style={{background:C.red}}>⚠</span>",
    alt: "      <div className=\"modal\"><div className=\"modal-h\"><span className=\"antrag-ic\" style={{background:C.red}}>⚠</span>", anzahl: 1 },
  // l.780
  { neu: "        <button className=\"m-x\" aria-label={tt(\"Schließen\")} onClick={()=>setProb(null)}>{tt(\"×\")}</button></div>",
    alt: "        <button className=\"m-x\" onClick={()=>setProb(null)}>{tt(\"×\")}</button></div>", anzahl: 1 },
];
