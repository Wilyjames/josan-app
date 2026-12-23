// C2-EINSTELLEN G14b (23.12.2026) — sept cas découverts d'un coup : UNE cloche avec le nombre ; ensuite une par cas neuf. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { buendeln } from "../glockeBuendel.js";
import { ohneUebergabeSenden } from "../ohneUebergabeGlocke.js";
import { ohneUebergabeGlocken } from "../akteLot2.js";
import { hinfaelligeMeldungIds } from "../../notifications/ereignisse.js";

const TAG = "2026-12-23", FZ = (i) => ({ id: `f${i}`, kennzeichen: `T-ST ${i}`, mitarbeiterId: `m${i}` });
const plan = (...n) => ohneUebergabeGlocken({ fahrzeuge: n.map(FZ), protokolle: [], tag: TAG });
/** Une boîte de cloches en mémoire, mêmes règles que la vraie : même id = remplacée, retrait hors soll. */
function kasten() {
  const K = { da: [], neu: [], sendeAlle: async (l) => { K.neu = l.filter((n) => !K.da.some((x) => x.id === n.id && x.text === n.text)); K.da = [...K.da.filter((x) => !l.some((n) => n.id === x.id)), ...l]; },
    meldungenVomTyp: async () => K.da, raeumeAuf: async ({ praefix, typen, sollIds }) => { const w = hinfaelligeMeldungIds(K.da, sollIds, { praefix, typen }); K.da = K.da.filter((n) => !w.includes(n.id)); return { ids: w }; } };
  K.tour = async (...n) => { K.neu = []; await ohneUebergabeSenden(plan(...n), K); return K.neu.map((x) => x.titel); };
  return K;
}
describe("une cause, une ligne", () => {
  it("sept d'un coup : une cloche ; le même tour, encore : rien ; un huitième : une cloche à lui", async () => {
    const K = kasten();
    expect(await K.tour(1, 2, 3, 4, 5, 6, 7)).toEqual(["7 Fahrzeuge ohne Übergabe-Protokoll"]);
    expect(K.da).toHaveLength(1); expect(K.da[0]).toMatchObject({ an: "dispo:fuhrpark", typ: "fz_ohne_uebergabe", prioritaet: "hoch", ziel: { view: "fzprotokoll" }, text: "T-ST 1, T-ST 2, T-ST 3, T-ST 4, T-ST 5, T-ST 6, T-ST 7." });
    expect(await K.tour(1, 2, 3, 4, 5, 6, 7)).toEqual([]);
    expect(await K.tour(1, 2, 3, 4, 5, 6, 7, 8)).toEqual(["Fahrzeug ohne Übergabe-Protokoll"]); expect(K.da).toHaveLength(2);
  });
  it("elle reste tant qu'un cas est ouvert, sans sonner de nouveau ; tous réglés : retirée", async () => {
    const K = kasten(); await K.tour(1, 2, 3); expect(await K.tour(2)).toEqual([]); expect(K.da).toHaveLength(1); await K.tour(); expect(K.da).toEqual([]);
  });
  it("un seul cas : la cloche d'avant, au caractère ; au-delà de huit, « und … weitere »", async () => {
    const K = kasten(); await K.tour(1); expect(K.da).toEqual(plan(1).lot);
    const L = kasten(); await L.tour(1, 2, 3, 4, 5, 6, 7, 8, 9, 10); expect(L.da[0].text).toMatch(/T-ST 8 und 2 weitere\.$/);
  });
  it("deux destinataires : une cloche chacun ; deux appareils ensemble posent le même id", () => {
    const l = ["a", "b"].flatMap((x) => ["dispo:fuhrpark", "dispo:chefin"].map((an) => ({ id: `fz-bedarf:${x}:${an}`, an, typ: "fz_bedarf", prioritaet: "normal", text: `Test ${x} braucht ein Fahrzeug (KW 52)`, ziel: { view: "fzzuord" } })));
    const O = { praefix: "fz-bedarf:", titel: (n) => `${n}-mal`, name: (m) => m.text.split(" braucht")[0] }, r = buendeln({ lot: l, soll: l.map((n) => n.id) }, [], O);
    expect(r.lot.map((n) => [n.an, n.titel, n.text])).toEqual([["dispo:fuhrpark", "2-mal", "Test a, Test b."], ["dispo:chefin", "2-mal", "Test a, Test b."]]);
    expect(buendeln({ lot: [...l].reverse(), soll: l.map((n) => n.id) }, [], O).lot.map((n) => n.id).sort()).toEqual(r.lot.map((n) => n.id).sort());
    for (const n of r.lot) expect(r.soll).toContain(n.id);
  });
});
