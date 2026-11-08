// notif-bout-en-bout · A3 — le toast nomme CEUX dont la cloche est perdue, pas toute la liste.
import { describe, it, expect, vi } from "vitest";
import { planAnAlleSenden } from "../../planSenden.js";

const WEEK = { tag: "02.11-08.11.26", monday: "2026-11-02", blocks: [] };
const EINS = [
  { id: "a", name: "Anna Muster", maId: "ma-anna", block: 0, tag: 2, baustelle: "B1", weekTag: WEEK.tag },
  { id: "b", name: "Bert Beispiel", maId: "ma-bert", block: 0, tag: 3, baustelle: "B1", weekTag: WEEK.tag },
];
const STAMM = { mitarbeiter: [{ id: "ma-anna", name: "Anna Muster" }, { id: "ma-bert", name: "Bert Beispiel" }] };
const lauf = async (opt) => {
  const toasts = []; let ws = {};
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  await planAnAlleSenden({ week: WEEK, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [], eins: EINS,
    setMsgs: () => {}, setWaState: (f) => { ws = f(ws); }, toast: (t, k) => toasts.push({ t, k }),
    antraege: [], freigaben: null, statusMap: new Map(), bestaetigen: async () => true, ...opt });
  warn.mockRestore();
  return toasts.filter((x) => x.k === "err").map((x) => x.t);
};

describe("A3 · qui n'a pas reçu sa cloche", () => {
  it("une cloche sur deux échoue : le toast dit 1 von 2 et nomme Bert seul", async () => {
    const err = await lauf({ melde: async (a) => { if (a.an === "ma:ma-bert") throw new Error("Failed to fetch"); } });
    expect(err).toHaveLength(1);
    expect(err[0]).toContain("1 von 2");
    expect(err[0]).toContain("Bert Beispiel");
    expect(err[0]).not.toContain("Anna Muster");
  });
  it("toutes partent : aucun toast d'erreur", async () => {
    expect(await lauf({ melde: async () => {} })).toEqual([]);
  });
});
