// ============================================================
//  08.11 · MA-DESIGN-2b (A, relevé C.rel-k4 qs0z) — Heute « nach » (lun. 16:30) : les DONNÉES du monde palette.
//   ① Schicht-Chat BS-014 : 3 messages non lus par MA-13, versés au fil canonique de la Schicht du lundi
//     (chat:konv:<baustelleKonvId>) ; mutant : lus (gelesenVon ma-13) → 0 ;
//   ② Fahrgemeinschaft du mardi : « Ich komme? » ouverte à vor (06:30) et läuft (11:30), répondue à nach (16:30) ;
//     mutant : réponse à 17:00 → encore ouverte à 16:30 ;
//   ③ LN BS-014 Mo/Di KW 46 : digital (« Zur Unterschrift ») → pas « offen » après la Schicht (3, pas 4).
// ============================================================
import { describe, it, expect } from "vitest";
import { versenPlan, schichtChatEintrag } from "../paletteVersen.js";
import { paletteWelt } from "../../ma-design/seedPalette.js";
import * as plan from "../seedPalette.plan.js";
import * as stunden from "../seedPalette.stunden.js";
import * as chat from "../seedPalette.chat.js";
import { chatBilanz } from "../../chat/logic.js";
import { fgOffen } from "../../maHeute/logic.js";
import { weekTagFor } from "../../../lib/dates.js";

const MONTAG = new Date("2026-11-09T00:00:00");
const um = (hhmm) => new Date(`2026-11-09T${hhmm}:00`);
const welt = () => paletteWelt({ stammdaten: {} }, { "../maDesign2/seedPalette.plan.js": plan, "../maDesign2/seedPalette.stunden.js": stunden, "../maDesign2/seedPalette.chat.js": chat });
const fgDi = (jetzt) => fgOffen(plan.planPalette(MONTAG, jetzt).fahrgemeinschaften.fahrgemeinschaften, { maId: "ma-13", name: plan.PALETTE_ICH, heuteIso: "2026-11-09" })
  .filter((f) => f.datum === "2026-11-10");

describe("MA-DESIGN-2b · Heute nach (lun. 16:30) — données du monde palette", () => {
  it("① Schicht-Chat BS-014 : 3 non lus au fil canonique du lundi", () => {
    const w = welt();
    const e = versenPlan(w).find(([k]) => k.startsWith("chat:konv:"));
    expect(e).toBeTruthy();
    expect(e[0]).toMatch(new RegExp(`^chat:konv:b_.*${weekTagFor(MONTAG).replace(/[^\w]/g, ".")}.*_b\\d+$`));
    const store = e[1](null);
    expect(chatBilanz(store, "ma-13").ungelesen).toBe(3);
    expect(e[1](store).messages).toHaveLength(3);   // versé deux fois : pas de doublon
    // mutant : les mêmes messages déjà lus par MA-13
    const lu = { ...store, messages: store.messages.map((m) => ({ ...m, gelesenVon: ["ma-13"] })) };
    expect(chatBilanz(lu, "ma-13").ungelesen).toBe(0);
    expect(schichtChatEintrag({ weeks: [] }, chat.chatPalette().schichtChat)).toBe(null);
  });
  it("② FG du mardi : ouverte à 06:30 et 11:30, répondue à 16:30", () => {
    expect(fgDi(um("06:30"))).toHaveLength(1);
    expect(fgDi(um("11:30"))).toHaveLength(1);
    expect(fgDi(um("16:30"))).toHaveLength(0);
    // mutant : si MA-13 ne répondait qu'à 17:00, la ligne resterait à nach
    const fg = plan.planPalette(MONTAG, um("16:30")).fahrgemeinschaften.fahrgemeinschaften.map((f) => f.id === "palette-fg-bs014-1" ? { ...f, empfangen: {} } : f);
    expect(fgOffen(fg, { maId: "ma-13", name: plan.PALETTE_ICH, heuteIso: "2026-11-09" }).filter((f) => f.datum === "2026-11-10")).toHaveLength(1);
  });
  it("③ LN BS-014 Mo/Di KW 46 : digital (préparé dans l'app), donc pas « offen »", () => {
    const ln = stunden.stundenPalette().ln; const t = weekTagFor(MONTAG.toISOString());
    expect(ln[`${t}|0|0`]).toMatchObject({ st: "digital" });
    expect(ln[`${t}|0|1`]).toMatchObject({ st: "digital" });
    expect(plan.planPalette(MONTAG, um("10:00")).week.blocks[0].titles[0]).toContain("BS-014");
  });
});
