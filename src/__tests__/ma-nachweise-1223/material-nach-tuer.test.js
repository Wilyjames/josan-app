// MA-2 · 23.12.2026 — nach der Antwort über die enge Tür (material_uebergabe_beantworten) las der Schirm bis zu 15 s die alte
// Kopie : die Übergabe blieb « zu bestätigen », ein zweiter Tipp bekam « bereits beantwortet ». Welt erfunden.
import { describe, it, expect, vi, beforeEach } from "vitest";
import fs from "node:fs"; import { nichtGesendetHinweisIds } from "../../modules/material/rueckgabeTuer.js";
const H = vi.hoisted(() => ({ mem: {}, vergessen: [], rpc: null }));
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()), DEMO: false, istTeamModus: () => true,
  sGet: async (k, fb) => (k in H.mem ? structuredClone(H.mem[k]) : fb), sSet: async (k, v) => { H.mem[k] = structuredClone(v); return true; },
  versionVergessen: (k, relesen) => { H.vergessen.push([k, relesen]); }, seriellesRepository: (_k, roh) => roh }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => d === "material:uebergabe_tuer" }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: (...a) => H.rpc(...a) } }));
vi.mock("../../lib/verlauf.js", async (orig) => ({ ...(await orig()), logEreignis: async () => {} }));
vi.mock("../../modules/notifications/repository.js", async (orig) => { const o = await orig(); return { ...o, notificationsRepository: { ...o.notificationsRepository, sende: async () => {} } }; });
const { materialRepository, MATERIAL_KEY } = await import("../../modules/material/repository.js");
beforeEach(() => { H.vergessen = []; H.rpc = vi.fn(async () => ({ data: { ok: true, version: 9 }, error: null, status: 200 }));
  H.mem = { [MATERIAL_KEY]: { inventar: [{ id: "a", name: "Absperrgitter", kategorie: "absperrung", einheit: "Stück", bestand: 40, mindest: 2 }], rueckgaben: [], verbrauch: [], audit: [],
    bewegungen: [{ id: "u", artikelId: "a", typ: "ausgabe", menge: 4, baustelle: "Musterstadt", wer: "Mona Lager", empfaenger: "Berta Muster", uebergabeArt: "depot", ts: "2026-12-20T08:00:00.000Z" }] } }; });
describe("Übergabe beantwortet : die nächste Lesung kommt vom Server", () => {
  for (const [annahme, opt] of [["voll", {}], ["teilweise", { mengeErhalten: 2, notiz: "zwei fehlen" }], ["abgelehnt", { notiz: "kaputt" }]])
    it(annahme, async () => { await materialRepository.uebergabeBestaetigen("u", "Berta Muster", { annahme, ...opt }); expect(H.rpc).toHaveBeenCalled(); expect(H.vergessen).toEqual([[MATERIAL_KEY, false]]); });
  it("Tür lehnt ab : nichts wird vergessen, der Fehler kommt an", async () => {
    H.rpc = vi.fn(async () => ({ data: null, error: { code: "42501", message: "nein" }, status: 403 }));
    await expect(materialRepository.uebergabeBestaetigen("u", "Berta Muster", {})).rejects.toThrow("nein"); expect(H.vergessen).toEqual([]); });
});
it("eine Rückgabe, die nur auf das Netz wartet, fordert nicht zum zweiten Mal zurückzugeben auf", () => {
  expect(nichtGesendetHinweisIds(null).size).toBe(0);
  const q = fs.readFileSync("src/modules/material/components/MaterialMaBereich.jsx", "utf8");
  expect(q).toContain("nichtGesendetHinweisIds(geparkt).size ? \"Bitte erneut zurückgeben — der Server hat diese Rückgabe nie erhalten.\" : \"Sie geht von selbst hinaus, sobald Netz da ist. Nicht noch einmal zurückgeben.\""); });
