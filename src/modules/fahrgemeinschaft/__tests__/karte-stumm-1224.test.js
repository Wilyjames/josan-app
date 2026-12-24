// Z5 · 24.12.2026 — la carte refuse (429, « CORS », délai) : aucune adresse n'est accusée. Adresses INVENTÉES, aucun réseau.
import fs from "node:fs";
import { expect, it, vi } from "vitest";
import { adressenOrten, STUMM_MAX } from "../adressenOrten1224.js";
const P = { lat: 50, lon: 8 }, nein = { punkt: null, grund: "netz" }, leer = { punkt: null, grund: null, beantwortet: true };
it("trouvée → le point ; la carte répond « rien » → null ; la carte refuse → rien n'est retenu", async () => {
  const da = {}, antworten = { "Weg 1": { punkt: P, grund: null }, "Weg 2": leer, "Weg 3": nein };
  expect(await adressenOrten(["Weg 1", "Weg 2", "Weg 3", "", null], { fund: (a, p) => { da[a] = p; }, frage: async (a) => antworten[a] })).toBe(1);
  expect(da).toEqual({ "Weg 1": P, "Weg 2": null });
});
it("une carte muette et l'autre qui dit « rien » : on ne sait pas, on n'accuse pas", async () => {
  const fund = vi.fn(); expect(await adressenOrten(["Weg 1"], { fund, frage: async () => ({ punkt: null, grund: "netz", beantwortet: true }) })).toBe(1); expect(fund).not.toHaveBeenCalled();
});
it("la carte ne répond plus : trois essais, pas quarante ; une réponse remet le compte à zéro", async () => {
  const l = Array.from({ length: 40 }, (_, i) => `Weg ${i}`), frage = vi.fn(async () => { throw new Error("CORS"); });
  expect(await adressenOrten(l, { fund: () => {}, frage })).toBe(40); expect(frage).toHaveBeenCalledTimes(STUMM_MAX);
  let n = 0; const mal = vi.fn(async () => (++n % 3 ? nein : leer)); expect(await adressenOrten(l.slice(0, 9), { fund: () => {}, frage: mal })).toBe(6); expect(mal).toHaveBeenCalledTimes(9);
});
it("déjà connue : pas redemandée ; l'écran fermé : arrêt, sans verdict", async () => {
  const frage = vi.fn(async () => leer), fund = vi.fn(); expect(await adressenOrten(["a", "b"], { bekannt: (x) => x === "a", fund, frage })).toBe(0); expect(frage.mock.calls).toEqual([["b"]]);
  fund.mockClear(); expect(await adressenOrten(["c"], { fund, frage, lebt: () => false })).toBeNull(); expect(fund).not.toHaveBeenCalled();
});
it("l'écran n'accuse que ce que la carte a nié, et le dit quand elle se tait", () => {
  const s = fs.readFileSync(new URL("../components/FgVorschlaege.jsx", import.meta.url), "utf8");
  expect(s).toContain("koords[p.start] === null"); expect(s).toContain("tt(KARTE_STUMM)"); expect(s).not.toMatch(/\bgeocode\(/);
});
