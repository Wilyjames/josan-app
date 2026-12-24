// Z4 (24.12.2026) : was « Absage nach einem Ja » an App.jsx ändert. Paare [heute, davor] ; davor = zug26-stand-1645.
export const ABSAGE_APP = Object.freeze([
  Object.freeze([" import { geltendeAntworten } from \"../lib/planung/absageImPlan1223.js\";", ""]),
  Object.freeze(["stammdaten.mitarbeiter,msgs});", "stammdaten.mitarbeiter});"]),
  Object.freeze(["giltC=useMemo(()=>geltendeAntworten({week,statusMap:bestC.statusMap,msgs,mitarbeiter:data.stammdaten&&data.stammdaten.mitarbeiter}),[week,bestC.statusMap,msgs,data.stammdaten]),SZ=useMemo(()=>schichtZahlen(week,(e)=>abwC(e)||(bestC.statusMap&&(bestC.statusMap.get(e.id)||{}).st===\"abgelehnt\"),(e)=>!!((giltC&&giltC.get(e.id))||{}).absageGemeldet),[week,abwC,bestC.statusMap,giltC]);", "SZ=useMemo(()=>schichtZahlen(week,(e)=>abwC(e)||(bestC.statusMap&&(bestC.statusMap.get(e.id)||{}).st===\"abgelehnt\")),[week,abwC,bestC.statusMap]);"]),
  Object.freeze(["${m.text.split(\": \")[0].slice(0,110)} — ${m.name}", "${m.text.slice(0,110)} — ${m.name}"]),   // der Grund kann die Gesundheit betreffen : nicht auf der Tagesübersicht
]);
export const ohneAbsageApp = (t) => ABSAGE_APP.reduce((x, [neu, alt]) => (x.split(neu).length === 2 ? x.replace(neu, () => alt) : x), String(t));
