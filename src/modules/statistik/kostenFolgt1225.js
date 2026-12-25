// 25.12.2026 (COORD, 03:34 : « un coût ne compte-t-il jamais deux fois ni négatif ? ») — ZURÜCKGEKOMMENES GELD GEHT DORTHIN, WO DIE KOSTEN STEHEN.
//  Vom Lohn einbehaltenes Bußgeld, zurückgezahltes Tankgeld und die Belegdifferenz sind eigene Zeilen mit Minus, an ihrem Tag (Entscheide 33 und 34). Sie trugen aber
//  weder die Zuordnung ihrer Kosten noch deren Monat : das Bußgeld stand auf der Baustelle des Fahrzeugs, der Abzug verteilte sich auf ALLE Baustellen.
//  `folgt` : die Id der Kosten, zu denen die Zeile gehört ; `anteilMonat` : der Monat, dessen Fahrzeugtage gelten. Die Summe ändert sich nie, nur der Ort. PUR.
/** Die Entscheidung für eine Position : ihre eigene, sonst die der Kosten, denen sie folgt. */
export function zuordnungVon(decisions, kp) {
  const D = decisions || {}, eigen = (kp && D[kp.id]) || null; if (!kp || !kp.folgt || (eigen && eigen.status && eigen.status !== "vorschlag")) return eigen;
  return D[kp.folgt] || eigen;
}
