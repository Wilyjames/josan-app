// BUGS-947 / L03 — JOSAN-V2-R06
// `arbzgMessung` jetait les lacunes de repos NEGATIVES. Une lacune negative
// veut dire que deux services se chevauchent : le pire manquement au repos
// possible. La regle du repos ne se declenchait donc jamais pour lui.
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { arbzgMessung, arbzgPruefung, ARBZG_MINUTEN, ARBZG_URTEIL } from "../../../lib/arbzg.js";

const MONTAG = new Date(2026, 7, 17); // KW 34
const MO = 0;
const NAME = "P-R06-MA Muster";

function block(tag, uhrzeit) {
  const b = emptyBlock();
  b.titles[tag] = "P-R06-MUSTERSTADT";
  b.days[tag] = { ...b.days[tag], uhrzeit, status: "Erfolgreich" };
  const perDay = Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  perDay[tag] = { funktion: "100 SI", gemeldet: NAME, abgerechnet: "", auto: "" };
  b.pers = [{ perDay }];
  return b;
}

/** Deux services du MEME jour qui se chevauchent : 06:00-18:00 et 10:00-14:00. */
const wocheMitUeberlappung = () => ({
  tag: "17.08-23.08.26",
  monday: MONTAG.toISOString(),
  blocks: [block(MO, "06:00-18:00"), block(MO, "10:00-14:00")],
});

/** Deux services separes de 12 h : le repos est tenu. */
const wocheOhneUeberlappung = () => ({
  tag: "17.08-23.08.26",
  monday: MONTAG.toISOString(),
  blocks: [block(MO, "06:00-10:00"), block(1, "06:00-10:00")],
});

describe("JOSAN-V2-R06 — un chevauchement de services est un manquement au repos", () => {
  it("la lacune du chevauchement est mesuree, et vaut zero minute", () => {
    const m = arbzgMessung(wocheMitUeberlappung(), NAME);
    expect(m.gemessen).toBe(true);
    expect(m.ruheLuecken.length).toBe(1);
    expect(m.ruheLuecken[0].tag).toBe(MO);
    expect(m.ruheLuecken[0].minuten).toBe(0);
  });

  it("la regle du repos se declenche sur ce chevauchement", () => {
    const p = arbzgPruefung({ name: NAME, tag: MO, woche: wocheMitUeberlappung(), einstellungen: { arbzg: { torAktiv: true } } });
    const ruhe = p.befunde.filter((b) => b.regel === "ruhe");
    expect(ruhe.length).toBe(1);
    expect(ruhe[0].gemessen).toBe(0);
    expect(ruhe[0].erlaubt).toBe(ARBZG_MINUTEN.ruhe);
    expect(ruhe[0].urteil).toBe(ARBZG_URTEIL.verweigert);
  });

  it("un vrai repos de douze heures ne declenche rien", () => {
    const m = arbzgMessung(wocheOhneUeberlappung(), NAME);
    expect(m.ruheLuecken.length).toBe(1);
    expect(m.ruheLuecken[0].minuten).toBeGreaterThanOrEqual(ARBZG_MINUTEN.ruhe);
    const p = arbzgPruefung({ name: NAME, tag: 1, woche: wocheOhneUeberlappung(), einstellungen: { arbzg: { torAktiv: true } } });
    expect(p.befunde.filter((b) => b.regel === "ruhe").length).toBe(0);
  });
});
