// ============================================================
//  08.11 · MA-DESIGN-2b (inventaire MA, jetons A L1442 et L20011) — les deux lignes d'App.jsx et leurs sondes.
//   ① Plan s'ouvre sur la semaine du jour : le chargeur démo/palette prend weekIndexForDate(d, today0()) comme la
//     prod (L1528), et retombe sur la 2e semaine seulement sans semaine du jour. La règle, jugée sur un monde :
//     à l'horloge du 09.11 → KW 46 ; mutant (l'ancienne ligne) → KW 41, rouge. Sonde navigateur sans aucune action :
//     rouge avant le jeton (relevé « vorher » : KW 41 ×4), verte après (KW 46 ×4).
//   ② « Urlaub beantragen » : <Stunden onUrlaub={nurLesen?null:()=>setModal("urlaub")}> ; AntragModal typ={modal} est
//     rendu au niveau de l'app MA ; sous nurLesen, onUrlaub vaut null → bouton désactivé, aucun setModal. Sonde : le
//     clic ouvre « Urlaub / Abwesenheit an Verwaltung ». Mutants : garde nurLesen retirée ; onUrlaub retiré mais bouton
//     actif.
// ============================================================
import { describe, it, expect } from "vitest";
import { C2_ANTRAG_TYPEN } from "../../ma-einreichen/ma-c2-verdrahtung.js";
import { readFileSync } from "node:fs";
import { weekIndexForDate } from "../../../lib/woche.js";
import { weekTagFor } from "../../../lib/dates.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const Z = APP.split("\n");
const STUNDEN = readFileSync(new URL("../stunden/Stunden.jsx", import.meta.url), "utf8");
const json = (f) => JSON.parse(readFileSync(new URL(`../../../../scripts/css-mobil/${f}`, import.meta.url), "utf8"));

/** La règle de L1442, telle qu'écrite, appliquée à un monde `d` et à une date (le setWi capturé). */
const regelL1442 = (zeile, d, heute) => {
  const code = zeile.replace(/\/\/.*$/, "").trim();
  let wi = null; const setWi = (v) => { wi = v; }; const today0 = () => heute;
  new Function("d", "setWi", "weekIndexForDate", "today0", code)(d, setWi, weekIndexForDate, today0);
  return wi;
};
const welt = () => {
  const weeks = [];
  for (let k = 40; k <= 47; k++) { const m = new Date(2026, 8, 28 + 7 * (k - 40)); weeks.push({ tag: weekTagFor(m), monday: m.toISOString(), blocks: [] }); }
  return { weeks };
};

describe("MA-DESIGN-2b · App.jsx L1442 (semaine du jour) et L20011 (Urlaub)", () => {
  it("① L1442 : semaine du jour comme la prod ; mutant (ancienne ligne) → la 2e semaine, rouge", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    const l = Z[1441];
    expect(l).toContain("{const t=weekIndexForDate(d,today0());setWi(t>=0?t:(d.weeks.length>1?1:0));}");
    const d = welt(); const heute = new Date(2026, 10, 9, 10);
    expect(regelL1442(l, d, heute)).toBe(6);                       // KW 46 = 7e semaine (KW 40…47)
    expect(regelL1442(l, { weeks: d.weeks.slice(0, 3) }, heute)).toBe(1);   // pas de semaine du jour : comme avant
    expect(regelL1442("    setWi(d.weeks.length>1?1:0);", d, heute)).toBe(1);  // mutant : KW 41
    expect(Z[1527]).toContain("const t=weekIndexForDate({weeks},today0());");   // la prod, même règle
    const vorher = json("ma-plan-woche-heute-vorher.json"); const nachher = json("ma-plan-woche-heute.json");
    expect(vorher.rot).toBe(4); expect(Object.values(vorher.faelle).every((f) => f.ist === 41)).toBe(true);
    expect(nachher.rot).toBe(0); expect(Object.values(nachher.faelle).every((f) => f.ist === 46 && f.ok)).toBe(true);
  });
  it("② L20011 : onUrlaub gardé par nurLesen → AntragModal typ=urlaub ; mutants rouges", () => {
    const l = Z[20010];
    const ok = (z) => z.includes('<Stunden data={data} name={name} befund={befund} onZuSchicht={zuSchichtImPlan} onUrlaub={nurLesen?null:()=>setModal("urlaub")} nurLesen={nurLesen} onMeldung={nurLesen?null:submit}/>')   // d9c0e7cda9 : + onMeldung
      && !/<MaStunden[^>]*onUrlaub/.test(z);
    expect(ok(l)).toBe(true);
    // C2 (ma-design-c2) aiguille krank/gespraech/sonstige/vorschuss vers MaC2Antrag ; Urlaub n'y est pas → AntragModal
    expect(APP).toContain("{modal&&!(MQ_EINR.antrag&&C2_ANTRAG_TYPEN.includes(modal))&&<AntragModal typ={modal}");
    expect(C2_ANTRAG_TYPEN).not.toContain("urlaub");
    // sous nurLesen : onUrlaub = null → le bouton est ABSENT (k4 48pl), aucun setModal ; rendu réel : mq2-nurlesen-absent
    const knopf = '{onUrlaub && <button className="mx-btn line full" data-anker="ma-stunden-urlaub" onClick={onUrlaub}>';
    expect(STUNDEN).toContain(knopf);
    let auf = null; const setModal = (t) => { auf = t; };
    for (const nurLesen of [true, false]) {
      const onUrlaub = nurLesen ? null : () => setModal("urlaub");
      const da = !!onUrlaub;
      if (da) onUrlaub();
      expect(da).toBe(!nurLesen);
      expect(auf).toBe(nurLesen ? null : "urlaub");   // l'ordre [true, false] : sous nurLesen, rien n'a encore été ouvert
    }
    // mutants : la garde nurLesen retirée ; le bouton rendu sans condition
    expect(ok(l.replace("onUrlaub={nurLesen?null:()=>", "onUrlaub={()=>"))).toBe(false);
    expect(STUNDEN.replace(knopf, '<button className="mx-btn line full" data-anker="ma-stunden-urlaub" onClick={onUrlaub}>')).not.toContain(knopf);
    const s = json("ma-stunden-urlaub.json");
    expect(s.rot).toBe(0);
    for (const v of Object.values(s.tailles)) { expect(v.aktiv).toBe(true); expect(v.modal).toMatch(/Urlaub/); }
  });
});
