// ZWILLING-SMART-4 (25.12.2026) · die Tür « ersatzEinsetzen », wenn der Plan sich unter dem Knopf geändert hat. Motor und Hand gespielt, nichts geschrieben.
import { it, expect, vi, beforeEach } from "vitest";
const W = { alt: null, neu: null, tun: null, vergessen: 0 };
vi.mock("../../../../modules/zwillingFolgen/ersatzLoesen.js", () => ({ ersatzWege: async () => (W.vergessen ? W.neu : W.alt), doppeltWege: async () => null, ersatzVergessen: () => { W.vergessen += 1; }, wegeTun: async (auf) => W.tun(auf), wegeZurueck: async () => [] }));
vi.mock("../../../../lib/leseFehler.js", async (o) => ({ ...(await o()), zustandNeuLesen: async () => true })); vi.mock("../../../../data/repositories/planung.js", () => ({ planungRepository: { readWeek: async () => null } }));
const { TUEREN } = await import("../u-ersatz-tueren.js"), { ERSATZ_TUER, ersatzWissenSetzen, wegVon } = await import("../u-ersatz.js");
const w = (n, da = {}, mehr = {}) => ({ wege: n ? [{ kennung: `k-${n}`, namen: [n], folgen: [], rest: 0, schichten: ["W|1|2"] }] : [], ...(n ? {} : { grund: "Hier fehlt niemand mehr." }), da, ...mehr }), WER = { drole: "einsatzleiter", jetzt: new Date() };
const druck = (k) => TUEREN[ERSATZ_TUER.EINSETZEN]({ ursache: "person", dinge: [{ id: "a", kennung: k }] }, WER), nein = async (auf) => ({ getan: [], nicht: auf.map((x) => [x.ding, "kein Platz"]), eingesetzt: [], hinweise: [], ergebnisse: [] });
beforeEach(() => { W.vergessen = 0; W.tun = nein; ersatzWissenSetzen("person", null); });

it("der Platz ist weg, jemand fehlt noch : wer kam, wer jetzt frei ist ; der Knopf der Zeile nennt sie, die Nachbarzeile behält ihren Namen", async () => {
  W.alt = { je: { a: w("Ada", { "W|1|2": [] }) } }; W.neu = { je: { a: w("Cem", { "W|1|2": ["Petra"] }) } }; ersatzWissenSetzen("person", { ...W.alt.je, b: w("Bea") });
  const r = await druck("k-Ada"); expect(r).toMatchObject({ getan: [], neu: true, zurueck: null }); expect(r.nicht).toEqual([["a", "Inzwischen ist Petra dort eingeteilt. Es wurde nichts überschrieben. Neu gerechnet: Cem ist frei, ein Druck genügt."]]); expect(wegVon("person", "a").namen).toEqual(["Cem"]); expect(wegVon("person", "b").namen).toEqual(["Bea"]);
});
it("schon neu gerechnet, der Knopf war alt : niemand anderes kommt heimlich, der neue Name steht bereit ; der zweite Druck nimmt ihn", async () => {
  W.alt = { je: { a: w("Cem", { "W|1|2": [] }) } }; W.neu = W.alt; ersatzWissenSetzen("person", { a: w("Ada", { "W|1|2": [] }) }); let n = 0; W.tun = async () => { n += 1; return nein([]); };
  const r = await druck("k-Ada"); expect(n).toBe(0); expect(r.neu).toBe(true); expect(r.text).toContain("Neu gerechnet: Cem ist frei, ein Druck genügt."); expect(wegVon("person", "a").namen).toEqual(["Cem"]);
  W.tun = async (auf) => ({ getan: ["a"], nicht: [], eingesetzt: [{ name: auf[0].weg.namen[0], gesendet: true }], hinweise: [], ergebnisse: [{}] }); expect((await druck("k-Cem")).namen).toEqual(["Cem"]);
});
it("eine andere Panne : ihr Grund bleibt, nichts wird behauptet", async () => { W.alt = { je: { a: w("Ada", { "W|1|2": [] }) } }; W.neu = W.alt; const r = await druck("k-Ada"); expect(r.nicht).toEqual([["a", "kein Platz"]]); expect(r.neu).toBeUndefined(); });
