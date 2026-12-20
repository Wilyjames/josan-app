// ============================================================
//  AUDIT APP · lot BEST (28.11.2026) — « PLAN SENDEN » NE REDEMANDE PAS CE QUI
//  EST DÉJÀ CONFIRMÉ (einsatzsteuerung:avis_nur_offen_1128).
//  Constat prod (lecture seule) : la cloche groupée « N Schichten, bitte
//  bestätigen » repart à chaque envoi avec les Schichten déjà « bestätigt » ;
//  quand elle ne porte que celles-là, aucun geste ne la retire jamais.
//   ① AN : la Schicht confirmée sort de la cloche, la Mitteilung part toujours ;
//      l'homme tout confirmé reçoit son plan sans cloche ;
//   ② AN : « geaendert » / « pendeln » / « offen » restent dans la cloche ;
//   ③ AUS : la cloche d'hier (toutes les Schichten), rien n'est lu ;
//   ④ lecture ratée → personne n'est retiré.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { planAnAlleSenden } from "../planSenden.js";
import { aviseNurOffenSetzen, aviseNurOffenLeser } from "../aviseNurOffen.js";

const WEEK = { tag: "07.12-13.12.26", monday: "2026-12-07", blocks: [] };
const e = (name, maId, tag, pi = 0) => ({ id: `${WEEK.tag}_0_${tag}_${pi}`, name, maId, block: 0, tag, pi, baustelle: "B1", weekTag: WEEK.tag });
const EINS = [e("Ma Eins", "ma-1", 1), e("Ma Eins", "ma-1", 2), e("Ma Zwei", "ma-2", 1, 1), e("Ma Drei", "ma-3", 3, 2)];
const STAMM = { mitarbeiter: [{ id: "ma-1", name: "Ma Eins" }, { id: "ma-2", name: "Ma Zwei" }, { id: "ma-3", name: "Ma Drei" }] };
const STATUS = new Map([
  [EINS[0].id, { st: "bestaetigt" }],   // ma-1, Di : déjà confirmé
  [EINS[2].id, { st: "bestaetigt" }],   // ma-2 : tout confirmé
  [EINS[3].id, { st: "geaendert" }],    // ma-3 : à reconfirmer
]);

async function senden(statusMap = STATUS) {
  let msgs = [], glocken = [];
  const r = await planAnAlleSenden({ week: WEEK, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [], eins: EINS,
    setMsgs: (f) => { msgs = f([]); }, setWaState: () => {}, setWaOhne: async () => ({ ok: true }), toast: () => {},
    antraege: [], freigaben: null, statusMap, kopieSchreiben: async () => {},
    bestaetigen: async () => true, meldeAlle: async (l) => { glocken = l; return l; } });
  return { r, msgs, glocken };
}
const glockeVon = (glocken, id) => glocken.filter((g) => g.an === "ma:" + id);

afterEach(() => aviseNurOffenSetzen(null));

describe("BEST 28.11 — la cloche « bitte bestätigen » ne porte que ce qui reste à répondre", () => {
  it("① AN : la Schicht confirmée sort de la cloche ; la Mitteilung part à tous", async () => {
    aviseNurOffenSetzen(true);
    const { r, msgs, glocken } = await senden();
    expect(r).toBe(true);
    expect(msgs.map((m) => m.name).sort()).toEqual(["Ma Drei", "Ma Eins", "Ma Zwei"]);
    const eins = glockeVon(glocken, "ma-1");
    expect(eins).toHaveLength(1);
    expect(eins[0].ziel.tag).toBe(2);
    expect(eins[0].ziel.schichten).toBeUndefined();
    expect(glockeVon(glocken, "ma-2")).toHaveLength(0);
  });
  it("② AN : geaendert reste dans la cloche", async () => {
    aviseNurOffenSetzen(true);
    const { glocken } = await senden();
    expect(glockeVon(glocken, "ma-3")).toHaveLength(1);
    const p = await aviseNurOffenLeser({ week: WEEK, statusMap: new Map([[EINS[0].id, { st: "pendeln" }], [EINS[1].id, { st: "offen" }]]) });
    expect([p(EINS[0]), p(EINS[1])]).toEqual([true, true]);
  });
  it("③ AUS : la cloche d'hier, toutes les Schichten, sans lecture", async () => {
    aviseNurOffenSetzen(false);
    const { glocken } = await senden();
    const eins = glockeVon(glocken, "ma-1");
    expect(eins).toHaveLength(1);
    expect(eins[0].ziel.schichten.map((s) => s.tag)).toEqual([1, 2]);
    expect(glockeVon(glocken, "ma-2")).toHaveLength(1);
    let gelesen = false;
    const p = await aviseNurOffenLeser({ week: WEEK, lesen: async () => { gelesen = true; return { conf: {}, conf2: {} }; } });
    expect(p(EINS[0])).toBe(true);
    expect(gelesen).toBe(false);
  });
  it("④ AN : lecture ratée → personne n'est retiré", async () => {
    aviseNurOffenSetzen(true);
    const p = await aviseNurOffenLeser({ week: WEEK, lesen: async () => { throw new Error("netz"); } });
    expect(EINS.map(p)).toEqual([true, true, true, true]);
  });
});
