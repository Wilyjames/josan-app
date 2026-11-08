// AUDIT-NOTIFICATIONS · A3 — « Plan senden » : si l'envoi des cloches échoue
// (réseau, 5xx, RPC refusée), la semaine est marquée « envoyée » (waState),
// le toast a déjà dit « gesendet », et la perte ne laisse QUE console.warn :
// pas de Verlauf (n°158), pas de toast d'erreur, pas de reprise (nurNeue saute
// ces hommes ensuite). ROUGE attendu sur a1f95e4a4.
import { describe, it, expect, vi } from "vitest";
import { planAnAlleSenden } from "../../planSenden.js";

const WEEK = { tag: "02.11-08.11.26", monday: "2026-11-02", blocks: [] };
const EINS = [
  { id: "02.11-08.11.26_0_2_0", name: "Anna Muster", maId: "ma-anna", block: 0, tag: 2, baustelle: "B1", weekTag: WEEK.tag },
];
const STAMM = { mitarbeiter: [{ id: "ma-anna", name: "Anna Muster" }] };

describe("A3 · une cloche d'affectation perdue au Plan senden ne se tait pas", () => {
  it("meldeAlle rejette → l'écran le dit (toast err) OU la semaine n'est pas marquée reçue", async () => {
    const toasts = []; let ws = {};
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const r = await planAnAlleSenden({ week: WEEK, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [], eins: EINS,
      setMsgs: () => {}, setWaState: (f) => { ws = f(ws); }, toast: (t, k) => toasts.push({ t, k }),
      antraege: [], freigaben: null, statusMap: new Map(),
      bestaetigen: async () => true, meldeAlle: async () => { throw new Error("Failed to fetch"); } });
    warn.mockRestore();
    const gesagt = toasts.some((x) => x.k === "err");
    const nichtMarkiert = Object.keys(ws).length === 0;
    expect({ r, waState: Object.keys(ws).length, gesagt, nurConsole: !gesagt && !nichtMarkiert })
      .toMatchObject({ nurConsole: false });
  });
});
