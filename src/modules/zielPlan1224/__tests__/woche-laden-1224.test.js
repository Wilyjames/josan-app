// T4 : la semaine du but se charge toute seule. Monde inventé, dépôt en mémoire.
import { describe, it, expect } from "vitest";
import { wocheLadenFuer } from "../wocheLaden.js";


describe("wocheLadenFuer", () => {
  const repo = (f) => async () => ({ readWeek: f });
  it("lue, absente, tombée : trois issues dites", async () => {
    const gesehen = [];
    expect(await wocheLadenFuer("2027-01-11", { repo: repo(async (t, o) => { gesehen.push([t, o]); return { blocks: [] }; }) })).toEqual({ ok: true, woche: { blocks: [], tag: "11.01-17.01.27", monday: "2027-01-11" } });
    expect(gesehen).toEqual([["11.01-17.01.27", { basis: false }]]);
    expect(await wocheLadenFuer("2027-01-11", { repo: repo(async () => null) })).toMatchObject({ ok: false, fehlt: true });
    expect(await wocheLadenFuer("2027-01-11", { repo: repo(async () => { throw new Error("aus"); }) })).toMatchObject({ ok: false, text: expect.stringMatching(/nicht lesbar/) });
  });
});
