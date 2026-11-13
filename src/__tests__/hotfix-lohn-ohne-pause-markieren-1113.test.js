// HOTFIX 13.11 — l'outil de marquage (à blanc, sans réseau) pose « ohne Pause » sur les seuls postes 12 h du Kasten choisi,
// et la semaine relue par l'app paie alors 12 h (interrupteur AN) — 11 h (AUS).
import { describe, it, expect, afterEach } from "vitest";
import { ohnePauseMarkieren } from "../../scripts/hotfix-1113/ohne-pause-markieren.mjs";
import { emptyBlock, packWeek, unpackWeek, weekEinsaetze } from "../lib/woche.js";
import { ohnePauseSchichtSetzen } from "../lib/ohnePauseSchicht.js";

afterEach(() => ohnePauseSchichtSetzen(null));
const woche = () => {
  const k = emptyBlock(), n = emptyBlock();
  k.titles = Array(7).fill("Main KORIDOR"); n.titles = Array(7).fill("Andere Baustelle");
  [0, 1].forEach((d) => { k.days[d] = { ...k.days[d], uhrzeit: d ? "18:00-06:00" : "06:00-18:00", kunde: "K" }; n.days[d] = { ...n.days[d], uhrzeit: "06:00-18:00", kunde: "K" }; });
  k.days[2] = { ...k.days[2], uhrzeit: "07:00-15:00", kunde: "K" };
  const perDay = Array.from({ length: 7 }, () => ({})); [0, 1, 2].forEach((d) => { perDay[d] = { funktion: "150 SA", gemeldet: "Person A" }; });
  k.pers = [{ perDay }]; n.pers = [{ perDay: perDay.map((x, d) => (d < 2 ? { ...x } : {})) }];
  return packWeek({ tag: "16.11-22.11.26", monday: new Date(2026, 10, 16).toISOString(), blocks: [k, n] });
};

describe("hotfix 13.11 · outil ohne-pause-markieren", () => {
  it("marque les 2 postes 12 h du Kasten KORIDOR, rien d'autre ; idempotent ; l'entrée n'est pas modifiée", () => {
    const w = woche(); const vor = JSON.stringify(w);
    const { woche: neu, aenderungen } = ohnePauseMarkieren(w);
    expect(JSON.stringify(w)).toBe(vor);
    expect(aenderungen.map((x) => [x.block, x.tag, x.nachher])).toEqual([[0, 0, "06:00-18:00 ohne Pause"], [0, 1, "18:00-06:00 ohne Pause"]]);
    expect(JSON.stringify(neu.blocks[1])).toBe(JSON.stringify(w.blocks[1]));
    expect(ohnePauseMarkieren(neu).aenderungen).toEqual([]);
  });
  it("relue par l'app : AN → 720 min par poste marqué, AUS → 660 ; le 8 h et l'autre Kasten ne bougent pas", () => {
    const neu = unpackWeek(ohnePauseMarkieren(woche()).woche);
    ohnePauseSchichtSetzen(true);
    expect(weekEinsaetze(neu).map((e) => [e.block, e.tag, e.von, e.bis, e.net])).toEqual([
      [0, 0, "06:00", "18:00", 720], [0, 1, "18:00", "06:00", 720], [0, 2, "07:00", "15:00", 450],
      [1, 0, "06:00", "18:00", 660], [1, 1, "06:00", "18:00", 660]]);
    ohnePauseSchichtSetzen(false);
    expect(weekEinsaetze(neu).map((e) => e.net)).toEqual([660, 660, 450, 660, 660]);
  });
});
