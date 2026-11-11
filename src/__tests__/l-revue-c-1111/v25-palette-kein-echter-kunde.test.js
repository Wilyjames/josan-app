// l-revue-c 11.11 — V-25 (M1.r17b, vidéo MA) : le monde de démo « palette » portait un nom d'entreprise réel
// comme client (PROTOCOLE §7). Attendu : un nom inventé, et le LN de la palette garde son gabarit.
// Rouge avant : PALETTE_KUNDE / mitPaletteKunde n'existaient pas, le texte portait le nom réel.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { PALETTE_KUNDE, mitPaletteKunde } from "../../lib/demo/palette.demodata.js";
import { kundeEntscheidung, LNW_INFRAGO } from "../../lib/kunden.js";

describe("V-25 · palette : un client inventé", () => {
  it("le client de la démo est « Auftraggeber A », pas un nom d'entreprise", () => {
    expect(PALETTE_KUNDE).toBe("Auftraggeber A");
    const src = readFileSync(new URL("../../lib/demo/palette.demodata.js", import.meta.url), "utf8");
    expect(src).not.toMatch(/"InfraGo"/);
    expect(src).not.toMatch(/client de la palette est InfraGo/);
  });
  it("sa fiche de démo règle le même gabarit qu'avant (InfraGO), sans toucher les Stammdaten d'origine", () => {
    const sd = { kundenStammdaten: [] };
    const e = kundeEntscheidung(mitPaletteKunde(sd), PALETTE_KUNDE);
    expect(e.geregelt).toBe(true);
    expect(e.kunde.lnwTyp).toBe(LNW_INFRAGO);
    expect(sd.kundenStammdaten).toEqual([]);
    expect(kundeEntscheidung(sd, PALETTE_KUNDE).geregelt).toBe(false);
  });
});
