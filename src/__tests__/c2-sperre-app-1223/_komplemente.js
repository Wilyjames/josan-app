// C2-SPERRE (23.12.2026, ordre du Chef : ohne Sperre kein Blockieren ; 65c634ae928, en production avec h96k) : LA LISTE FERMÉE de ses lignes dans
// App.jsx, figé à l'octet par d'autres bancs. Un Nachweis échu est un rappel orange, « Nachweis abgelaufen », et ne bloque plus tout seul.
// Sans clé d'extinction : c'est la règle, pas un essai. Paires exactes [aujourd'hui, avant] ; toutes ou aucune ; un mot changé fait tomber le banc.
export const SPERRE_APP = Object.freeze([
  [".js\"; import { nachweisMarke } from \"../modules/verwaltung/sperreFrage1223", ""],   // l.446
  ["),maFunktionen:vw.maFunktionen", ")"],   // l.7178
  ["dokumentTypen,vw.maFunktionen", "dokumentTypen"],   // l.7179
  ["?tt(\"Nachweis abgelaufen\"", "?tt(\"Zert. abgelaufen\""],   // l.10108
  ["n)&&<span className=\"wchip amber\"", "n)&&<span className=\"wchip red\""],   // l.10437
  ["amber\" data-anker=\"plan-nachweis-erinnerung\" title={nachweisMarke(exp,[]).titel}>{tt(\"Nachweis abgelaufen\")}</span>}{/* 23.12 : ce candidat a passé la porte — un rappel, jamais du rouge */}", "red\" title={exp.join(\", \")}>{tt(\"⚠ Zert.\")}</span>}"],   // l.10464
  ["(()=>{const nm=nmw?nachweisMarke(exp,tuer(personDerZelle(data.stammdaten,pd).ma,dd,pd.funktion,nmw,clean(pd.zweitfunktion),nachtEnde(bi,d)).gruende):null;return nm?<span className={\"wchip \"+nm.klasse} data-anker={nm.gesperrt?\"plan-nachweis-gesperrt\":\"plan-nachweis-erinnerung\"} title={nm.titel}>{tt(nm.wort)}</span>:null;})()/* 23.12 (ordre du Chef) : rouge seulement si une Sperre activée ferme CETTE fonction ce jour-là */", "exp.length>0&&<span className=\"wchip red\" title={exp.join(\", \")}>⚠ {tt(\"Zert. abgelaufen\")}</span>"],   // l.10845
].map((p) => Object.freeze(p)));

/** App.jsx sans ces lignes. Une révision d'avant n'en porte aucune : rendue telle quelle. */
export function ohneSperreApp(pfad, quelle) {
  if (pfad !== "src/legacy/App.jsx") return quelle;
  const n = SPERRE_APP.map(([neu]) => quelle.split(neu).length - 1);
  if (n.every((x) => x === 0)) return quelle;
  if (n.some((x) => x !== 1)) throw new Error(`NON PROUVÉ : ${pfad} : complément de C2-SPERRE trouvé ${n.join(", ")} fois`);
  return SPERRE_APP.reduce((s, [neu, alt]) => s.replace(neu, () => alt), quelle);
}

/** Son seul commit qui touche App.jsx, nommé ; l'état final est prouvé à l'octet par la liste ci-dessus. */
export const SPERRE_COMMITS_APP = Object.freeze(["65c634ae928da2011a9150c7649e783db904c431"]);
