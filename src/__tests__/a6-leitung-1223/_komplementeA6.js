// ============================================================
//  A6-LEITUNG (23.12.2026) — LISTE FERMÉE des lignes d'App.jsx corrigées par ce lot (erreurs d'affichage, sans clé).
//  Paires exactes [aujourd'hui, avant] ; toutes présentes UNE fois, ou aucune (fichier d'avant) ; sinon erreur.
//  `vorParcours` les défait en premier : les gardes qui comparent App.jsx à une version d'avant restent entières,
//  et tout autre écart reste ROUGE. Aucune ligne ajoutée. Banc : komplemente-a6.test.js.
// ============================================================
export const A6_HOTE = "src/legacy/App.jsx";
export const A6_KOMPLEMENTE = Object.freeze([
  ["natIst.js\"; import { letzteBegonneneWochen } from \"../modules/statistik/trendWochen.js\";   /* R17 : l",
    "natIst.js\";   /* R17 : l"],
  [" const trendWochen=useMemo(()=>letzteBegonneneWochen(data.weeks,{montagVon:w=>revDate(w.monday)}),[data.weeks]);const trendPerioden=useMemo(()=>trendWochen.map(w=>({periode:\"woche\",anker:isoDay(revDate(w.monday)||new Date())})),[trendWochen]);",
    " const trendPerioden=useMemo(()=>data.weeks.slice(-12).map(w=>({periode:\"woche\",anker:isoDay(revDate(w.monday)||new Date())})),[data.weeks]);"],
  [">{const wks=trendWochen;",
    ">{const wks=data.weeks.slice(-12);"],
  [".length};},[trendWochen,trendErg]);",
    ".length};},[data,trendErg]);"],
  ["bwP0,abgB]);const abwesendN=useMemo(()=>weekEinsaetze(week).filter(e=>geplanteSchicht(e)&&abwP0(e)).length,[week,abwP0]);/* AUD-D04-G",
    "bwP0,abgB]);/* AUD-D04-G"],
  ["c={C.red}/>}{abwesendN>0&&<Kpi l=\"Abwesend (nicht gezählt)\" v={abwesendN} c={C.amber}/>}</div></Sec>",
    "c={C.red}/>}</div></Sec>"],
  ["n].ist):\"—\"}{istH.perMA[n]&&istH.perMA[n].ohneIst>0&&<small className=\"muted\" style={{display:\"block\"}}>{istH.perMA[n].mitIst} {tt(\"von\")} {v.count} {tt(\"erfasst\")}</small>}</td>}</tr>)",
    "n].ist):\"—\"}</td>}</tr>)"],
  ["matisch).\")}{istH&&istH.ohneIst>0&&<> <b>{tt(\"Ist h\")}</b>: {istH.ohneIst} {tt(\"von\")} {agg.count} {tt(\"Einsätzen haben noch keine bestätigte Ist-Zeit; sie zählen bis dahin mit dem Plan.\")}</>}</div>",
    "matisch).\")}</div>"],
  [";Stunden;Eingegangen;Lohn;Kraf",
    ";Stunden;Einnahmen;Lohn;Kraf"],
  [".ein;t+=`Eingegangen ${d>=0?\"+",
    ".ein;t+=`Einnahmen ${d>=0?\"+"],
  ["      const moB=(r)=>+(revDate((data.weeks[r.wi]||{}).monday)||0);const rowsB=Object.values(kmap).sort((a,b)=>moB(a)-moB(b)||a.title.l",
    "      const rowsB=Object.values(kmap).sort((a,b)=>a.wtag.localeCompare(b.wtag)||a.title.l"],
  [" n=\"🏗\" t={`EINGEGANGEN JE BAUSTELL",
    " n=\"🏗\" t={`ERLÖS JE BAUSTELL"],
  ["je Baustelle, was eingegangen ist (netto), Tag für Ta",
    "je Baustelle der ⬇ Erlös, Tag für Ta"],
  ["Periode\" v={new Set(rowsB.map(r=>clean(r.title).toLowerCase())).size} c={C.prim}",
    "Periode\" v={rowsB.length} c={C.prim}"],
  ["    <Kpi l=\"Wocheneinsätze mit Zahlungseingang\" v={rowsB.l",
    "    <Kpi l=\"mit Erlös\" v={rowsB.l"],
  ["    <Kpi l=\"Wocheneinsätze ohne Zahlungseingang\" v={offenB.",
    "    <Kpi l=\"noch ohne Erlös\" v={offenB."],
  ["   <Kpi l=\"Eingegangen (netto)\" v={euro(su",
    "   <Kpi l=\"Erlös der Periode\" v={euro(su"],
  ["}`:tt(\"noch nichts eingegangen\")}</span>",
    "}`:tt(\"noch ohne Erlös\")}</span>"],
  ["\">⬇ {tt(\"Eingegangen\")}</th></",
    "\">⬇ {tt(\"Einnahmen\")}</th></"],
  ["n=\"↗\" t=\"Eingegangen je Woche\" sub=\"Jede Markierung = eine geladene Woche, eingegangene Beträge (netto). Der Gewin",
    "n=\"↗\" t=\"Einnahmen je Woche\" sub=\"Jede Markierung = eine geladene Woche, eingegangene Einnahmen (bezahlt). Der Gewin"],
  ["  {name:\"Eingegangen\",color:C.",
    "  {name:\"Einnahmen\",color:C."],
  ["\"r\">h</th><th className=\"r\">{tt(\"Eingegangen\")}</th><th className=\"r\">{tt(\"Loh",
    "\"r\">h</th><th className=\"r\">{tt(\"Einnahmen\")}</th><th className=\"r\">{tt(\"Loh"],
  ["de\")}</th><th className=\"r\">{tt(\"Eingegangen\")}</th><th className=\"r\">{tt(\"Ant",
    "de\")}</th><th className=\"r\">{tt(\"Einnahmen\")}</th><th className=\"r\">{tt(\"Ant"],
].map((p) => Object.freeze(p)));

/** Le fichier sans les corrections de ce lot. Un autre fichier, ou le fichier d'avant, est rendu tel quel. */
export function ohneA6(pfad, quelle) {
  if (pfad !== A6_HOTE) return quelle;
  const n = A6_KOMPLEMENTE.map(([neu]) => quelle.split(neu).length - 1);
  if (n.every((x) => x === 0)) return quelle;
  if (n.some((x) => x !== 1)) throw new Error(`NON PROUVÉ : ${pfad} : complément A6 inconnu (${n.join(", ")})`);
  return A6_KOMPLEMENTE.reduce((s, [neu, alt]) => s.replace(neu, () => alt), quelle);
}
