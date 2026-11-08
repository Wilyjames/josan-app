// 08.11.2026 · LAUF 4 · B1-r4 — ordre de Wilfrid (seed et contenu comme team.png) : la ligne « Alle Mitarbeiter ».
//  ① coche = MON dernier message (`mein` de team_alle_lesen) ; pas de coche sur le message d'un autre ;
//  ② seed : une non lue (pastille rouge 1) et, en dernier, mon « Verstanden, gebe ich an meine Kolonne weiter. ».
//  Contre-preuve : ①② ROUGES sur 747388b13b/d12f9bf528 (la coche n'était jamais calculée, seed sans `mein`).
import { describe, it, expect } from "vitest";
import { chatsZeilen } from "../chatsZeilen.js";
import { SEED_MA_TEAM_B1 as S } from "../seedPalette.maTeamB1.js";

const alle = (ns) => chatsZeilen({ alle: { nachrichten: ns } }).find((r) => r.id === "alle");
describe("Team MA · Alle Mitarbeiter comme team.png", () => {
  it("① coche sur mon dernier message seulement", () => {
    expect(alle([{ id: "a", text: "x", gelesen: true, mein: true }]).eigene).toBe(true);
    expect(alle([{ id: "a", text: "x", gelesen: false, mein: false }]).eigene).toBe(false);
  });
  it("② seed : 1 non lue, dernier message à moi", () => {
    const r = chatsZeilen({ ...S, jetzt: new Date(S.jetzt) }).find((z) => z.id === "alle");
    expect(r.ungelesen).toBe(1);
    expect(r.eigene).toBe(true);
    expect(r.vorschau).toBe("Verstanden, gebe ich an meine Kolonne weiter.");
  });
});
