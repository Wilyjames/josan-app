// ============================================================
//  JOSAN · DER AUSWEG VOR DEM NEIN (S1, 24.12.2026, nach der zweiten Prüfung von Z0 : 88 mal « gehört nicht zu deinem Bereich » auf die eigene Arbeit). PUR.
//  Das Recht ändert sich nicht : das verbotene Thema bleibt zu. Sagt ein erlaubtes Thema dasselbe (die Kosten je Monat statt der Tankliste, der Plan statt der Projektkette), antwortet dieses.
// ============================================================
const KOSTEN = /\b(kost\w*|gekostet|ausgaben|ausgegeben|geben wir|tankkosten|lohnkosten|teuer|budget)\b/, DAUER = /\b(lauft|laufen|geht|dauert|lange|ende|endet|fertig|beginn|beginnt|stand)\b/, MEINS = /\b(ich|mir|mein\w*|bei mir)\b/;
/** [verbotenes Thema, was der Satz sagt, was er nennt, erlaubte Themen der Reihe nach] */
const WEGE = [
  [/^koo-f4$/, MEINS, null, ["sm-f5"]],
  [/^(?:fuel|unt)-/, KOSTEN, "baustelle", ["wi-f15"]],
  [/^(?:fuel|unt)-/, KOSTEN, null, ["wi-f12"]],
  [/^fz-/, /\b(tank\w*|sprit\w*|kraftstoff\w*)\b/, null, ["wi-f12"]],
  [/^pro-/, DAUER, "baustelle", ["plan-f47"]],
  [/^dok-f3$/, /\b(abfahrt\w*|fahrt\w*|treffpunkt\w*)\b/, null, ["fg-f3"]],
  [/^dok-f1$/, /\b(projekt\w*|auftrag\w*)\b/, null, ["pro-f2"]],
];
/** Das erlaubte Thema, das dieselbe Frage beantwortet, sonst null. `darf(id)` : das Recht des Profils. */
export function ausweg(f, satz, darf) {
  if (!f || f.person || /\bohne\b/.test(satz)) return null;   // eine Person gehört zu ihrem Bereich : nie ein Umweg
  for (const [von, wort, ding, nach] of WEGE) if (von.test(f.id) && wort.test(satz) && (!ding || f[ding])) { const id = nach.find((n) => n !== f.id && darf(n)); if (id) return id; }
  return null;
}
