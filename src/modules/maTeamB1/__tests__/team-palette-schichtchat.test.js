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
  it("④ Unterweisung de Team ouverte pour MA-13 : « Arbeiten im Gleisbereich », im Team, due le 10.11.", () => {
    const l = welt().demoStates[team.TEAM_UNTERWEISUNGEN_KEY].items.filter((x) => x.maId === "ma-13" && x.status === "offen");
    expect(l).toHaveLength(1);
    expect(l[0]).toMatchObject({ titel: "Arbeiten im Gleisbereich", ort: "im Team", frist: "2026-11-10" });
    expect(new Date(l[0].frist + "T12:00:00").getDay()).toBe(2);   // mardi
  });
  it("④b ligne team_gruppen_meine : typ unterweisung, offen > 0, frist 2026-11-10, thema", () => {
    const g = welt().demoStates[team.TEAM_UNTERWEISUNGEN_KEY].gruppen[0];
    expect(g).toMatchObject({ typ: "unterweisung", frist: "2026-11-10", thema: "Arbeiten im Gleisbereich" });
    expect(g.offen).toBeGreaterThan(0);
  });
  it("⑤ magasin déjà posé : gardé", () => {
    const w = paletteWelt({ stammdaten: {} }, { "../x/seedPalette.v.js": { reihenfolge: 91, default: (x) => { x.demoStates[team.TEAM_UNTERWEISUNGEN_KEY] = { items: [] }; } }, "../maTeamB1/seedPalette.maTeamB1.js": team });
    expect(w.demoStates[team.TEAM_UNTERWEISUNGEN_KEY].items).toEqual([]);
  });
});
