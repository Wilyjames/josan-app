// Banc rouge proposé à AUTO-PLAN (créneau commun, 15.12) — rouge sur ce5534b662 en UTC et en Berlin.
import { it, expect, beforeEach, afterEach } from "vitest";
// AUTO-PLAN (intégration) : le banc d'AUTO-LN tel quel, assertions inchangées ; seule la clé est posée ici, car le correctif
// vit sous `hotfix:machbarkeit_paar_1215` (AUS = aujourd'hui, épinglé par src/__tests__/machbarkeit-paar-1215).
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { MACHBARKEIT_PAAR_SCHALTER } from "../paar1215.js";
beforeEach(() => schalterLeserSetzen(() => ({ [MACHBARKEIT_PAAR_SCHALTER]: "an" })));
afterEach(() => schalterLeserSetzen(null));
import { welt } from "./_musterstadt-welt.js";
import { wochePruefen } from "../../../modules/einsatzsteuerung/wochePruefen.js";
import { bedarfsprognose } from "../../bedarfsprognose.js";
import { emptyBlock } from "../../woche.js";
const leer = () => ({ perDay: Array(7).fill(null).map(() => ({})) });
function kasten(titel, tage, funktion) {
  const b = emptyBlock(); b.titles = Array(7).fill(titel); b.pers = [leer()];
  for (const d of tage) { b.days[d] = { ...b.days[d], uhrzeit: "22:00-06:00", kunde: "K" }; b.pers[0].perDay[d] = { funktion }; }
  return b;
}
const JETZT = "2026-10-05T09:00:00.000Z";
it("① wochePruefen : 3 Kästen × 1 SA le lundi, 2 personnes SA → 1 lacune", () => {
  const w = welt();
  w.weeks[0].blocks.push(kasten("Ort A", [0], "150 SA"), kasten("Ort B", [0], "150 SA"), kasten("Ort C", [0], "150 SA"));
  const r = wochePruefen({ week: w.weeks[0], weeks: w.weeks, sd: w.sd, verf: w.verf, antraege: w.antraege, dokumente: w.dokumente, jetzt: w.jetzt });
  const fehlt = r.zeilen.filter((z) => z.iso === "2026-10-12" && z.code === "150").reduce((s, z) => s + (z.fehlt || 0), 0);
  expect(fehlt).toBe(1);
});
it("② bedarfsprognose : lun 3 SA, mar 1 SA, 2 SA libres les deux jours → déficit 1 (pas 0)", () => {
  const w = welt();
  w.weeks[0].blocks = [kasten("Ort A", [0, 1], "150 SA"), kasten("Ort B", [0], "150 SA"), kasten("Ort C", [0], "150 SA")];
  const p = bedarfsprognose({ weeks: w.weeks, sd: w.sd, verf: w.verf, antraege: [], qualis: w.dokumente.qualis, jetzt: JETZT });
  expect(p.zeilen.find((z) => z.funktion === "150").defizit).toBe(1);
});
it("③ bedarfsprognose : une seule personne SA+SI, lun 1 SA + 1 SI → 1 déficit en tout", () => {
  const w = welt();
  w.weeks[0].blocks = [kasten("Ort A", [0], "150 SA"), kasten("Ort B", [0], "100 SI")];
  const nein = Object.fromEntries(["2026-10-12", "2026-10-13", "2026-10-14", "2026-10-15", "2026-10-16"].map((d) => [d, "nein"]));
  for (const k of Object.keys(w.verf)) if (k !== "ma-anna") w.verf[k] = nein;
  const qualis = [...w.dokumente.qualis, { id: "q9", maId: "ma-anna", name: "SiPo-Schein", ablauf: "2028-01-01" }];
  const p = bedarfsprognose({ weeks: w.weeks, sd: w.sd, verf: w.verf, antraege: [], qualis, jetzt: JETZT });
  expect(p.zeilen.reduce((s, z) => s + z.defizit, 0)).toBe(1);
});
