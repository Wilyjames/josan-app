// ============================================================
//  04.12.2026 · M10-B3 — CHECKLISTE : CHANGER D'A-NUMMER GARDAIT LES DATES DU ZEITRAUM DE LA PRÉCÉDENTE.
//  Checkliste.jsx : <ZeitraumWahl key={zeitraumKennung(gruppe.zeitraum) || "standard"}> — von/bis naissent une fois
//  (useState). Une Baustelle à deux A-Nummern sans Zeitraum choisi : passer de A à B (PhaseCSchirme, gewaehlteAnr, sans
//  remonter la Checkliste) gardait « standard » comme clé, donc les jours travaillés de A dans les champs de B ;
//  « Zeitraum übernehmen » posait pour B les dates de A. Banc d'écran (miniHooks). ROUGE sur ecb654f141, VERT après.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { miniReact, rendern, finden, zuruecksetzen } from "../../anforderungen/__tests__/miniHooks.js";

vi.mock("react", async (orig) => miniReact(await orig()));
vi.mock("../../../components/DatumFeld.jsx", () => ({ default: (p) => ({ type: "datum-temoin", props: p }) }));
const R = await import("react");
const L = await import("../../../lib/checkliste.js");
const { emptyBlock } = await import("../../../lib/woche.js");
const { default: Checkliste } = await import("../components/Checkliste.jsx");

const W = (() => {
  const b = emptyBlock();
  for (const d of [0, 1, 2, 3, 4]) {
    b.titles[d] = "B3-Strecke";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "B3-Kunde AG", anr: d < 2 ? "A-B3-1" : "A-B3-2", pnr: "B3.77",
      z: { eigentum: { massnahme: "josan", material: "josan", personal: "josan" } } };
  }
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => (d < 5 ? { gemeldet: "B3-Person Erfunden", funktion: "150 SA" } : {})) }];
  b.mat = [];
  return { tag: "05.10-11.10.26", monday: new Date(2026, 9, 5).toISOString(), blocks: [b] };
})();
const basis = () => L.checklisteGrappen({ weeks: [W] })[0];
const el = (anr) => <Checkliste weeks={[W]} gruppe={{ ...basis(), nurAnr: anr }} aktenRegister={null} projekte={[]} darfZeitraum onZeitraum={() => {}} />;
const von = (b) => finden(b, "data-anker", "checkliste.zeitraum-von")[0].props.value;
beforeEach(() => { zuruecksetzen(); });

describe("B3 · Checkliste : le Zeitraum proposé suit l'A-Nummer choisie", () => {
  it("A (lun.–mar.) puis B (mer.–ven.) dans le même écran → le « von » de B est celui de B (avant : celui de A)", async () => {
    const vonA = von(await rendern(el("A-B3-1"), R));
    zuruecksetzen(); const vonBFrisch = von(await rendern(el("A-B3-2"), R));
    expect(vonA, "témoin : les deux A-Nummern ont des jours différents").not.toBe(vonBFrisch);
    zuruecksetzen();
    await rendern(el("A-B3-1"), R);
    const b = await rendern(el("A-B3-2"), R);
    expect(von(b)).toBe(vonBFrisch);
  });
});
