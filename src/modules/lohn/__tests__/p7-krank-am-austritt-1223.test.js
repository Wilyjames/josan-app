// P7-LOHN (23.12.2026) — le Hinweis à la sortie quand la personne est krank ce jour-là (EFZG § 8). Monde inventé.
import { beforeEach, describe, expect, it, vi } from "vitest";
const lager = vi.hoisted(() => ({ wert: [], gefallen: null }));
vi.mock("../../../lib/storage.js", async (o) => ({ ...(await o()), sGetStand: async () => ({ ...lager }) }));
import { krankAmTag, krankAmAustrittHinweis } from "../krankAmAustritt.js";

const ma = { id: "m1", name: "Emil Probemann" }, k = { typ: "krank", status: "genehmigt", maId: "m1", name: ma.name, von: "2026-12-10", bis: "2026-12-18" };
beforeEach(() => { lager.wert = [k]; lager.gefallen = null; });
describe("krank le jour de la sortie", () => {
  it("du premier au dernier jour oui, avant et après non", () => { expect(["2026-12-09", "2026-12-10", "2026-12-18", "2026-12-19"].map((t) => krankAmTag([k], ma, t))).toEqual([false, true, true, false]); });
  it("ni un Urlaub, ni une demande ouverte ou archivée, ni celle d'un homonyme", () => {
    for (const x of [{ typ: "urlaub" }, { status: "eingereicht" }, { deletedAt: "x" }, { maId: "m2" }]) expect(krankAmTag([{ ...k, ...x }], ma, "2026-12-10")).toBe(false);
    expect(krankAmTag([{ ...k, maId: undefined }], ma, "2026-12-10")).toBe(true);
  });
  it("le texte nomme § 8 EFZG ; lecture tombée : il le dit", async () => {
    expect(await krankAmAustrittHinweis(ma, "2026-12-12")).toContain("§ 8 EFZG"); expect(await krankAmAustrittHinweis(ma, "2026-12-20")).toBe("");
    lager.gefallen = "netz"; expect(await krankAmAustrittHinweis(ma, "2026-12-12")).toContain("nicht gelesen");
  });
});
