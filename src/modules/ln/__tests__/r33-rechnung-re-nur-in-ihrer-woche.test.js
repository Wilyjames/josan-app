// R3.3 · Rechnungsabgleich
//  ① « Bestätigen & RE setzen » setzte RE auf jede Woche derselben Baustelle
//    und A-Nr (ohne Grenze) — auch künftige und abgeschlossene Monate.
//  ② Der Zeitraum-Modus setzte RE auch auf Tage AUSSERHALB des Zeitraums.
//  ③ Vorschlag ablehnen / wiederherstellen schluckte den Refus der Porte.
import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { emptyBlock } from "../../../lib/woche.js";
import { zeileZeitraum, baustellenDerWoche, baustellenImZeitraum } from "../rechnung.js";
import { boxenGleicherBaustelle } from "../management.js";

const mkWoche = (tag, monday) => {
  const b = emptyBlock(); b.titles[0] = "Speyer Bf";
  for (let d = 0; d < 5; d++) b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", anr: "A-9001", kunde: "DB", status: "Erfolgreich" };
  return { tag, monday, blocks: [b] };
};
const w1 = mkWoche("20.07-26.07.26", "2026-07-20");
const w2 = mkWoche("27.07-02.08.26", "2026-07-27");

it("① die Grenze der Zeile ist ihre Woche — die Nachbarwoche wird nicht mehr getroffen", () => {
  const zeile = baustellenDerWoche(w1)[0];
  expect(zeile.von).toBeUndefined();
  const zr = zeileZeitraum(w1, zeile);
  expect(zr).toEqual({ von: "2026-07-20", bis: "2026-07-24" });
  const ohne = boxenGleicherBaustelle([w1, w2], {}, null, { titel: "Speyer Bf", anr: "A-9001", von: null, bis: null });
  expect(ohne.map((b) => b.tag), "vorher : beide Wochen").toEqual([w1.tag, w2.tag]);
  const mit = boxenGleicherBaustelle([w1, w2], {}, null, { titel: "Speyer Bf", anr: "A-9001", ...zr });
  expect(mit.map((b) => b.tag)).toEqual([w1.tag]);
  expect(zeileZeitraum(w1, { tage: [] })).toBe(null);
});

it("② Zeitraum Mo–Mi deckt nur Mo–Mi, und der Hook setzt nur diese", () => {
  expect(baustellenImZeitraum(w1, 0, 2)[0].gedeckteTage).toEqual([0, 1, 2]);
  const hook = readFileSync(new URL("../hooks.js", import.meta.url), "utf8");
  const f = hook.slice(hook.indexOf("const rechnungZeitraumZuordnen"), hook.indexOf("const rechnungAnrZuordnen"));
  // 23.12.2026 : die gedeckten Tage, davon nur die mit LN (reTageJeZiel liest o.gedeckteTage)
  expect(f).toMatch(/reTageJeZiel\(week, ziele\)/);
  expect(f).toMatch(/\.mit\.forEach/);
  expect(readFileSync(new URL("../rechnungInsPlan.js", import.meta.url), "utf8")).toMatch(/reTageTeilen\(b, z\.gedeckteTage/);
  expect(f).not.toMatch(/\(o\.tage \|\| \[\]\)\.forEach/);
});

it("①③ der Hook begrenzt und fängt den Refus", () => {
  const hook = readFileSync(new URL("../hooks.js", import.meta.url), "utf8");
  const g = hook.slice(hook.indexOf("const reAufGleicheBaustellen"), hook.indexOf("const rechnungBestaetigen"));
  expect(g).toMatch(/zeileZeitraum\(week, e\)/);
  expect(g).toMatch(/if \(!zr\) return/);
  const ab = hook.slice(hook.indexOf("const rechnungVorschlagAblehnen"), hook.indexOf("const rechnungManuellZuordnen"));
  expect(ab).toMatch(/try \{\s*await rechnungRepository\.ablehnen\(/);
  expect(ab).toMatch(/try \{ await rechnungRepository\.vorschlagWiederherstellen\(/);
  expect((ab.match(/catch \(err\) \{ toast && toast\(String\(\(err && err\.message\) \|\| err\), "err"\); return; \}/g) || []).length).toBe(2);
});
