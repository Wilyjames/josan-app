// BA-05 · E2E Tank : en ligne sans route, le récap ne dit plus « offline ».
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { kmOffenText, KM_OFFLINE } from "../kmOffen.js";

describe("kmOffenText", () => {
  it("hors ligne → offline", () => { expect(kmOffenText(false)).toBe(KM_OFFLINE); });
  it("en ligne → pas « offline »", () => { expect(kmOffenText(true)).not.toMatch(/offline/); });
  it("inconnu → pas « offline »", () => { expect(kmOffenText(undefined)).not.toMatch(/offline/); });
  it("le récap ⑤ de KraftstoffAnfrage l'utilise", () => {
    const src = fs.readFileSync(new URL("../components/KraftstoffAnfrage.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/kmOffenText\(typeof navigator/);
    expect(src).not.toMatch(/: tt\("Berechnung folgt \(offline eingereicht\)"\)\}/);
  });
});
