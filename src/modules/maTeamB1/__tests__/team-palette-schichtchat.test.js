// 08.11.2026 · LAUF 4 · B1-r4 — demande de A (6ak0) : monde palette, magasin Team. Le fil Schicht-Chat BS-014 KW 46 porte
//  3 non-lus pour MA-13 (heute-*.png « Schicht-Chat · 3 »), dans les DONNÉES : le compte vient de chatBilanz, comme
//  useSchichtUnread le calcule (kv). ① l'id = le fil de maBaustellen (BS-014, KW 46) ; ② 3 non-lus pour ma-13, 0 pour
//  l'auteur du dernier ; ③ un fil déjà posé par une autre fenêtre est gardé. Contre-preuve : ①② ROUGES sur 8ea4b4e30d (fragment absent).
import { describe, it, expect } from "vitest";
import { paletteWelt } from "../../ma-design/seedPalette.js";
import * as heute from "../../ma-design/seedPalette.heute.js";
import * as team from "../seedPalette.maTeamB1.js";
import { maBaustellen, chatBilanz } from "../../chat/logic.js";
import { CHAT_KONV_KEY } from "../../chat/repository.js";

const welt = (vorher = null) => paletteWelt({ stammdaten: {} }, { "../ma-design/seedPalette.heute.js": heute, "../maTeamB1/seedPalette.maTeamB1.js": team,
  ...(vorher ? { "../x/seedPalette.vorher.js": { reihenfolge: 91, default: (w) => { w.demoStates[CHAT_KONV_KEY("b_09-11-15-11-26_b0")] = vorher; } } } : {}) });
describe("Team MA · monde palette : Schicht-Chat BS-014 KW 46", () => {
  it("① le fil est celui de maBaustellen", () => {
    const w = welt(), id = team.schichtChatBs014(w);
    const b = maBaustellen(w, "MA-13", new Date(2026, 10, 9)).find((x) => x.id === id);
    expect(b && b.baustelle).toMatch(/^BS-014/);
    expect(b.vonISO >= "2026-11-09" && b.vonISO <= "2026-11-15").toBe(true);
  });
  it("② 3 non-lus pour ma-13, dans les données", () => {
    const w = welt(), st = w.demoStates[CHAT_KONV_KEY(team.schichtChatBs014(w))];
    expect(chatBilanz(st, "ma-13").ungelesen).toBe(3);
    expect(chatBilanz(st, "ma-17").ungelesen).toBe(2);
  });
  it("③ fil déjà posé : gardé", () => {
    const vor = { messages: [] };
    expect(welt(vor).demoStates[CHAT_KONV_KEY("b_09-11-15-11-26_b0")]).toBe(vor);
  });
});
