// 23.12.2026 — la liste des comptes ne se demande que chez qui la porte admin-accounts la donne : l'Einsatzleitung recevait un 403 à chaque passage du Leitwerk.
import { describe, it, expect, vi } from "vitest";
const gefragt = vi.fn(async () => ({ data: { profiles: [] }, error: null }));
vi.mock("../../../supabase.js", () => ({ supabase: { functions: { invoke: (...a) => gefragt(...a) } } }));
vi.mock("../../../lib/storage.js", async (o) => ({ ...(await o()), sGet: async () => ({ mitarbeiter: [] }) }));
vi.mock("../kontoOhneAkte1214.js", async (o) => { const m = await o(); return { ...m, kontoOhneAkteLesen: async () => { await gefragt("admin-accounts"); return { konten: [], mitarbeiter: [] }; } }; });
import { darfKontenliste } from "../zugaengeLesen.js";
import { QUELLEN } from "../../planspiel1215/host/plan1222/ville-module/quellen.js";

describe("die Kontenliste", () => {
  it("dieselben Profile wie admin-accounts « list »", () => {
    for (const p of ["master", "chefin", "verwaltung", "qm"]) expect(darfKontenliste(p), p).toBe(true);
    for (const p of ["einsatzleiter", "fuhrpark", "material", "", null]) expect(darfKontenliste(p), String(p)).toBe(false);
  });
  it("wer sie nicht bekommt, fragt nicht: null (nicht gelesen), nie eine leere Liste", async () => {
    expect(await QUELLEN.konten({ heute: "2030-01-09", profil: "einsatzleiter" })).toBe(null); expect(gefragt).not.toHaveBeenCalled();
    expect(await QUELLEN.konten({ heute: "2030-01-09", profil: "chefin" })).toEqual({ konten: [], mitarbeiter: [] }); expect(gefragt).toHaveBeenCalledTimes(1);
  });
});
