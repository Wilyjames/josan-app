// Z2 (25.12.2026) — der Weg der App zur Tür des LN-Zeitraums : was hinausgeht, und welcher Satz bei einem Nein da steht.
import { it, expect, afterEach, vi } from "vitest"; import fs from "node:fs";
vi.mock("../../lib/leseFehler.js", () => ({ nachSchreibenNeuLesen: vi.fn() }));
import { lnZeitraumRpcErsetzen, lnZeitraumUeberTuer, lnZeitraumEigeneTuer, lnZeitraumJetzt } from "../../lib/lnZeitraumTuer.js"; import { nachSchreibenNeuLesen } from "../../lib/leseFehler.js"; import { mitLnZeitraum } from "../../lib/lnZeitraum.js";
afterEach(() => { vi.clearAllMocks(); delete globalThis.window; });
it("derselbe Schlüssel und derselbe Stand wie in den Stammdaten", async () => {
  const rufe = []; lnZeitraumRpcErsetzen(async (...a) => { rufe.push(a); }); const sd = mitLnZeitraum({}, "Testdorf  BÜ", { art: "monat" });
  await lnZeitraumUeberTuer("Testdorf  BÜ", lnZeitraumJetzt(sd, "Testdorf BÜ"), { art: "frei", von: "2026-12-01", bis: "2026-12-20" });
  expect(rufe).toEqual([["ln_zeitraum_setzen", { p_baustelle: "Testdorf  BÜ", p_schluessel: Object.keys(sd.lnZeitraeume)[0], p_alt: { art: "monat", von: null, bis: null }, p_neu: { art: "frei", von: "2026-12-01", bis: "2026-12-20" } }]]); expect(nachSchreibenNeuLesen).toHaveBeenCalledWith(["app:stammdaten"]);
});
it.each([["42501", /LN-Management/], ["PT409", /inzwischen geändert/], ["40001", /inzwischen geändert/], ["PGRST202", /nicht gespeichert/], [undefined, /nichts geändert/]])("Nein %s : ein Satz, kein Code", async (code, satz) => { lnZeitraumRpcErsetzen(async () => { throw Object.assign(new Error("roh"), { code }); }); await expect(lnZeitraumUeberTuer("A", {}, { art: "tag" })).rejects.toThrow(satz); expect(nachSchreibenNeuLesen).not.toHaveBeenCalled(); });
it("nur wer die Stammdaten zum Teil liest, geht durch die eigene Tür ; Schirm und Wily fragen dieselbe Stelle", () => {
  expect(lnZeitraumEigeneTuer()).toBe(false); globalThis.window = { storage: { alsTeilGelesen: (k) => k === "app:stammdaten" } }; expect(lnZeitraumEigeneTuer()).toBe(true);
  for (const f of ["src/modules/ln/components/LnZeitraumEinstellung.jsx", "src/modules/assistent/voll1224/lnSchalten1225.js"]) expect(fs.readFileSync(f, "utf8")).toMatch(/lnZeitraumEigeneTuer\(\)[^\n]*lnZeitraumUeberTuer\(/);
});
