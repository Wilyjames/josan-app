// 25.12.2026 (LOTS-RESTES) — KEIN ROHES DATUM AUF DEM SCHIRM : was dieses Los an zwei Dateien ändert, die andere Bänke Byte für Byte festhalten.
// Geschlossene Liste, Paare [heute, davor] ; davor = zug43-stand-0045. Jedes Stück steht heute genau einmal da, sonst bleibt der Vergleich rot. Keine Zeile dazu.
export const DATUM_APP = Object.freeze([
  Object.freeze(["anzeigeTag(b.von)||\"?\"} – ${anzeigeTag(b.bis)", "b.von||\"?\"} – ${b.bis"]),
  Object.freeze(["anzeigeTag(vh.ende)", "vh.ende"]),
  Object.freeze(["\"\"} · ${anzeigeTag(f.datum)}`,", "\"\"} · ${f.datum||\"\"}`,"]),
  Object.freeze(["rnen.\">", "rnen (Format JJJJ-MM-TT).\">"]),
  Object.freeze(["anzeigeTag(d)", "d"]),
  Object.freeze(["\n      text:`${f.baustelle||\"—\"} · ${anzeigeTag(f.datum)}`,\n", "\n      text:`${f.baustelle||\"—\"} · ${f.datum||\"\"}`,\n"]),
  Object.freeze(["} ${anzeigeTag(f.datum)}): ", "} ${f.datum}): "]),
  Object.freeze([" <div className=\"kf-item-h\"><b className=\"kf-item-t\">🚗 {f.baustelle} · {anzeigeTag(f.datum)}</b>", " <div className=\"kf-item-h\"><b className=\"kf-item-t\">🚗 {f.baustelle} · {f.datum}</b>"]),
  Object.freeze(["                text:`${f.baustelle||\"—\"} · ${anzeigeTag(f.datum)}`,", "                text:`${f.baustelle||\"—\"} · ${f.datum||\"\"}`,"]),
  Object.freeze(["\n              text:`${f.baustelle||\"—\"} · ${anzeigeTag(f.datum)}`,\n", "\n              text:`${f.baustelle||\"—\"} · ${f.datum||\"\"}`,\n"]),
  Object.freeze(["lle} · {anzeigeTag(f.datum)}</b><sp", "lle} · {f.datum}</b><sp"]),
  Object.freeze(["anzeigeTag(z.datum)||\"—\"}{z.bis&&z.bis!==z.datum?\" – \"+anzeigeTag(z.bis)", "z.datum||\"—\"}{z.bis&&z.bis!==z.datum?\" – \"+z.bis"]),
]);
// « Warum? » wiederholt den Satz der Zeile nicht mehr (Fuhrpark, 24.12.) ; die Uhrzeit wird gelesen, nicht roh gezeigt.
export const DATUM_BAND = Object.freeze([
  Object.freeze(["warumZeilen, ", ""]),
  Object.freeze(["Zeilen(warumKette(e, { schutz }), e.text", "Kette(e, { schutz }"]),
]);
const ohne = (l) => (t) => l.reduce((x, [neu, alt]) => { const s = x.split(neu); return s.length === 2 ? s.join(alt) : x; }, String(t));
export const ohneDatumApp = ohne(DATUM_APP), ohneDatumBand = ohne(DATUM_BAND);
