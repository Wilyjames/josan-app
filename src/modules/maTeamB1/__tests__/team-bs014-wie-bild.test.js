// 08.11.2026 · FIX-TEAM (A : « l'image prime ») — le fil Schicht-Chat BS-014 du monde palette ASSEMBLÉ (Heute 90,
//  B1 95, 2b chat), versé au magasin comme paletteVersen le fait, lu comme neuInTeamDaten le lit (tri par ts,
//  neuInTeamGemischt) à l'horloge de dk-heute.png (lun. 09.11 06:40 Berlin, portes-geometrie UHR) :
//  ① l'entrée BS-014 de « Neu in Team » = « MA-14 · BS-014 », la veille (gestern), « Ich bringe die zweite Warnleuchten-Kiste mit. » ;
//  ② un seul fil de 3 messages (3 non lus pour ma-13), aucun daté après « maintenant » ; ③ chaque message a un auteur nommé.
//  MUTANT : l'ancien semis B1 (pal-sc-1 MA-3 06:30, pal-sc-3 MA-17 06:58 sans vonName) → ① ROUGE (« Team », 06:58 > 06:40).
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { paletteWelt } from "../../ma-design/seedPalette.js";
import * as heute from "../../ma-design/seedPalette.heute.js";
import * as team from "../seedPalette.maTeamB1.js";
import * as plan from "../../maDesign2/seedPalette.plan.js";
import * as stunden from "../../maDesign2/seedPalette.stunden.js";
import * as chat from "../../maDesign2/seedPalette.chat.js";
import { versenPlan } from "../../maDesign2/paletteVersen.js";
import { sortNachrichten, chatBilanz } from "../../chat/logic.js";
import { neuInTeamGemischt } from "../../maHeute/logic.js";

const JETZT = new Date("2026-11-09T05:40:00Z");   // 06:40 Berlin = UHR.Heute.bureau
beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"], now: JETZT }); });
afterAll(() => { vi.useRealTimers(); });

const KEY = "chat:konv:" + "b_09-11-15-11-26_b0";
function fil() {
  const w = paletteWelt({ stammdaten: {} }, { "../ma-design/seedPalette.heute.js": heute, "../maTeamB1/seedPalette.maTeamB1.js": team,
    "../maDesign2/seedPalette.plan.js": plan, "../maDesign2/seedPalette.stunden.js": stunden, "../maDesign2/seedPalette.chat.js": chat });
  expect(team.schichtChatBs014(w)).toBe(KEY.slice("chat:konv:".length));
  const magasin = {};
  for (const [k, neu] of versenPlan(w)) magasin[k] = neu(magasin[k] ?? null);
  return { messages: sortNachrichten(magasin[KEY]) };
}

describe("Team MA · BS-014 du monde palette = dk-heute.png", () => {
  it("① Neu in Team : MA-14 · BS-014 · gestern", () => {
    const st = fil();
    const [e] = neuInTeamGemischt({ maId: "ma-13", michId: "ma-13", name: "MA-13", baustellen: [{ konvId: "x", baustelle: "BS-014", messages: st.messages }] });
    expect(e).toMatchObject({ art: "baustelle", wer: "MA-14", wo: "BS-014", text: "Ich bringe die zweite Warnleuchten-Kiste mit." });
    const tag = (d) => new Date(d).toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
    expect(tag(e.ts)).toBe("2026-11-08");
  });
  it("② un seul fil de 3 messages, 3 non lus, rien après maintenant", () => {
    const st = fil();
    expect(st.messages).toHaveLength(3);
    expect(chatBilanz(st, "ma-13").ungelesen).toBe(3);
    for (const m of st.messages) expect(new Date(m.ts).getTime()).toBeLessThanOrEqual(JETZT.getTime());
  });
  it("③ chaque message a un auteur nommé", () => {
    for (const m of fil().messages) expect(m.vonName).toMatch(/^MA-\d+$/);
  });
});
