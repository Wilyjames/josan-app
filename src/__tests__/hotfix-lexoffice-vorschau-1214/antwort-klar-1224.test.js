// A4 24.12 : après « An Lexoffice senden », la ligne relue au serveur juge — réponse perdue, serveur muet, deux personnes.
import { afterEach, expect, it, vi } from "vitest";
vi.mock("../../supabase.js", () => ({ supabase: { from: () => ({ select: () => ({ eq: async () => lesung() }) }) } }));
let lesung = async () => ({ data: [], error: null });
const K = await import("../../modules/kraftstoff/lexofficeFreigabeKlar1224.js");
const netz = new TypeError("Failed to fetch"), spaet = new Error("Nicht mehr änderbar — dieser Tankbeleg wartet nicht mehr auf die Freigabe");
afterEach(() => vi.useRealTimers());

it("Antwort verloren, Server hat angenommen : freigegeben, nie « Nicht gesendet »", async () => {
  for (const st of ["wartet", "fehler", "gesendet"]) {
    lesung = async () => ({ data: [{ teil_id: "x", status: "wartet_freigabe" }, { teil_id: "t", status: st }], error: null });
    expect(await K.freigabeKlaeren("b", "t", netz)).toEqual({ frei: true, grund: "", text: "An Lexoffice freigegeben" });
  }
});
it("zweite Person : schon freigegeben, und welche Angaben gelten", () => {
  const u = K.freigabeUrteil(spaet, "wartet"); expect(u.frei).toBe(true); expect(u.text).toMatch(/^Schon an Lexoffice freigegeben — es gelten die zuerst gesendeten Angaben$/);
});
it("nicht angekommen : nicht gesendet ; nicht lesbar : es steht noch nicht fest", async () => {
  expect(K.freigabeUrteil(netz, "wartet_freigabe")).toMatchObject({ frei: false, text: "Nicht gesendet." });
  lesung = async () => ({ data: null, error: { message: "503" } }); const u = await K.freigabeKlaeren("b", null, netz);
  expect(u.frei).toBe(false); expect(u.text + u.grund).not.toMatch(/Nicht gesendet/); expect(u.grund).toMatch(/noch einmal senden/);
  lesung = async () => { throw netz; }; expect((await K.freigabeKlaeren("b", null, netz)).text).toBe("Keine Antwort vom Server.");
});
it("eine Ablehnung des Servers bleibt mit seinem Grund", () => {
  expect(K.freigabeUrteil(new Error("Keine Berechtigung"), "wartet_freigabe")).toEqual({ frei: false, text: "Nicht gesendet.", grund: "Keine Berechtigung" });
  expect(K.freigabeUrteil(spaet, "bereits_in_lexoffice").text).toMatch(/bereits in Lexoffice — nicht gesendet/);
  expect(K.freigabeUrteil(spaet, "verworfen").frei).toBe(false);
});
it("ein stummer Server gibt die Knöpfe nach der Frist zurück", async () => {
  vi.useFakeTimers(); const p = K.mitAntwortFrist(new Promise(() => {})).catch((e) => e); await vi.advanceTimersByTimeAsync(30_000); expect(K.ohneAntwort(await p)).toBe(true);
  await expect(K.mitAntwortFrist(Promise.resolve(7))).resolves.toBe(7); expect(vi.getTimerCount()).toBe(0);
});
