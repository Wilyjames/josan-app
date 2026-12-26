import fs from "node:fs";
import { it } from "vitest";
import { baustellenDerWoche, lektionenFuerLage } from "../../modules/erfahrung/lageQuellen.js";
import { erfahrungSaetze, ERFAHRUNG_VIEWS } from "../../lib/smart/erfahrungSaetze.js";
import { dimensionenVon } from "../../modules/smart/lageListe.js";
import { WOCHE, LEHREN, GROSS } from "./welt.js";
const AUS = (...a) => fs.appendFileSync(process.env.MESS, a.map((x) => (typeof x === "string" ? x : JSON.stringify(x))).join(" ") + "\n");
it("mess", () => {
  const b = baustellenDerWoche(WOCHE), l = lektionenFuerLage(LEHREN, { baustellen: b, heute: "2026-12-30" });
  AUS(JSON.stringify(b)); for (const x of l) AUS(x.id, x.bereich, x.stand, x.baustelle, x.orte, x.fehlt, x.text, JSON.stringify(x.ziel));
  for (const v of ERFAHRUNG_VIEWS) AUS(v, JSON.stringify(erfahrungSaetze(l, { view: v, baustellen: b.map((x) => x.name) }).saetze.map((s) => s.id)), "nur Beispielheim:", JSON.stringify(erfahrungSaetze(l, { view: v, baustellen: ["Beispielheim"] }).saetze.map((s) => s.id)));
  const d = dimensionenVon({ eintraege: [], danach: [], nichtGelesen: [], gelesen: true }, { lektionen: l }).find((x) => x.id === "erfahrung"); AUS("Lage", d.zahl, d.eintraege.length);
  const o = baustellenDerWoche(GROSS.week); const z = []; for (let i = 0; i < 9; i++) { const t = performance.now(); const r = lektionenFuerLage(GROSS.lehren, { baustellen: o }); z.push(performance.now() - t); if (!i) AUS("n", r.length); }
  z.sort((x, y) => x - y); AUS("ms", z[4].toFixed(1), z[8].toFixed(1)); let t = performance.now(); baustellenDerWoche(GROSS.week); AUS("orte ms", (performance.now() - t).toFixed(1));
});
