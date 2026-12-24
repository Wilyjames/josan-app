// MA-2 · 24.12.2026 — « Plan senden » mit zwei Personen gleichen Namens : jede bekommt IHRE Mitteilung mit IHREM Plan.
// Vorher : eine Mitteilung, an eine der beiden, mit beiden Plänen ; die andere bekam nichts und galt als angeschrieben. Erfundene Welt.
import { describe, it, expect, afterEach } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { planAnAlleSenden, planSendenEinsaetze, planSendenLage, waMaIdKey } from "../planSenden.js";

const N = "Kim Muster", TAG = "KW02-2027", an = (ja) => _readFromFuerBank(ja ? { "ma:homonym_kein_namensrueckfall": "an" } : {});
const kasten = (ort, tage, zellen) => ({ titles: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? ort : "")),
  days: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? { sid: `${ort}${d}`, uhrzeit: "07:00-15:00", auftraggeber: "X" } : {})),
  pers: zellen.map(([gemeldet, maId]) => ({ perDay: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? { gemeldet, funktion: "Sakra", ...(maId ? { maId } : {}) } : {})) })) });
const STAMM = { mitarbeiter: [{ id: "k1", name: N, tel: "+490001" }, { id: "k2", name: N, tel: "+490002" }, { id: "a", name: "Sascha Probe" }] };
async function senden(blocks, stammdaten = STAMM) {
  const week = { tag: TAG, monday: new Date(2027, 0, 11), blocks }, aus = { msgs: [], wa: {}, avise: [], frage: null };
  aus.ok = await planAnAlleSenden({ week, wi: 0, hinweise: {}, stammdaten, wochen: [week], eins: planSendenEinsaetze(week), antraege: [], freigaben: {}, statusMap: new Map(),
    setMsgs: async (f) => { aus.msgs = f(aus.msgs); return true; }, setWaState: async (f) => { aus.wa = f(aus.wa); return true; }, setWaOhne: async () => true,
    kopieSchreiben: async () => {}, melde: async (a) => { aus.avise.push(a); }, toast: () => {}, bestaetigen: async (f) => { aus.frage = f; return true; }, waState: {} });
  aus.lage = planSendenLage({ week, waState: aus.wa, stammdaten }); return aus;
}
const zwei = [kasten("Nord", [1, 2], [[N, "k1"], ["Sascha Probe", "a"]]), kasten("Sued", [1, 3], [[N, "k2"]])];
const von = (aus, id) => aus.msgs.filter((m) => m.maId === id);
afterEach(() => an(false));

describe("Plan senden je Person", () => {
  it("beide bekommen ihre Mitteilung, ihre Glocke und ihre Sendezeit", async () => {
    an(true); const r = await senden(zwei); expect(r.ok).toBe(true); expect(r.msgs).toHaveLength(3);
    expect(von(r, "k1")).toHaveLength(1); expect(von(r, "k2")).toHaveLength(1);
    expect(von(r, "k1")[0].text).toContain("Nord"); expect(von(r, "k1")[0].text).not.toContain("Sued");
    expect(von(r, "k2")[0].text).toContain("Sued"); expect(von(r, "k2")[0].text).not.toContain("Nord");
    expect(r.wa[waMaIdKey(TAG, "k1")].s).toEqual(["Nord1", "Nord2"]); expect(r.wa[waMaIdKey(TAG, "k2")].s).toEqual(["Sued1", "Sued3"]);
    expect(new Set(r.avise.map((x) => x.an))).toEqual(new Set(["ma:k1", "ma:k2", "ma:a"]));
    expect(r.frage.text).toMatch(/^3 /); expect(r.lage.zuSenden).toEqual([]);
  });
  it("eine Zelle ohne Nummer geht an eine der beiden, nicht an beide", async () => {
    an(true); const r = await senden([...zwei, kasten("West", [4], [[N, ""]])]);
    expect(r.msgs.filter((m) => m.name === N)).toHaveLength(2); expect(r.msgs.filter((m) => m.text.includes("West"))).toHaveLength(1);
  });
  it("ohne doppelten Namen, oder Schalter aus : wie bisher", async () => {
    const eine = [kasten("Nord", [1, 2], [[N, "k1"], ["Sascha Probe", "a"]])], ohne = (r) => r.msgs.map((m) => ({ ...m, id: 0, ts: 0 }));
    an(true); const neu = await senden(eine); an(false); const alt = await senden(eine);
    expect(ohne(neu)).toEqual(ohne(alt)); expect(neu.frage).toEqual(alt.frage); expect(neu.msgs).toHaveLength(2);
    expect((await senden(zwei)).msgs).toHaveLength(2);
  });
});
