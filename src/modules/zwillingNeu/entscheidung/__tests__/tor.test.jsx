import { it, expect } from "vitest";
import { entscheidungenNeuAn } from "../tor.jsx";
it("seulement la vue « entscheidungen », seulement clé AN", () => { expect(entscheidungenNeuAn("entscheidungen", () => true)).toBe(true); expect(entscheidungenNeuAn("gfcockpit", () => true)).toBe(false); expect(entscheidungenNeuAn("entscheidungen", () => false)).toBe(false); });
