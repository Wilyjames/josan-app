import { it, expect } from "vitest"; import { nkListeGelesen } from "../nkGelesen1226.js";
it("leer und nicht gelesen ist ein Fehler, keine Null", async () => { await expect(nkListeGelesen({ liste: async () => [], gelesen: () => false })).rejects.toThrow("nicht gelesen"); });
it("wirklich leer bleibt leer ; was da ist, bleibt da", async () => { expect(await nkListeGelesen({ liste: async () => [], gelesen: () => true })).toEqual([]); expect(await nkListeGelesen({ liste: async () => [{ id: "a" }], gelesen: () => false })).toEqual([{ id: "a" }]); });
