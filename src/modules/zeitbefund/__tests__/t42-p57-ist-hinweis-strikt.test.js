// T42 · P1 P57 — le seuil « > » de la règle de pause se reconnaît à TOUTE minute, pas seulement à
// l'heure pleine (maIstHinweis.js, sonde `pausenStufen`). Sous read_from["zeit:ist_hinweis_strikt"], AUS par défaut.
import { describe, it, expect, vi, beforeEach } from "vitest";

const schalter = new Set();
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.has(d) }));
const { pausenStufen, maIstHinweise, IST_HINWEIS_STRIKT_SCHALTER } = await import("../maIstHinweis.js");
const { pauseMinFor } = await import("../../../lib/lohn.js");

const mehrAls530 = (m) => (m > 330 ? 15 : 0);    // « plus de 5 h 30 » : la pause change à 5 h 31
const ab530 = (m) => (m >= 330 ? 15 : 0);        // « dès 5 h 30 »

describe("P57 AN · « > » reconnu à toute minute", () => {
  beforeEach(() => { schalter.clear(); schalter.add(IST_HINWEIS_STRIKT_SCHALTER); });
  it("l'interrupteur s'appelle zeit:ist_hinweis_strikt", () => { expect(IST_HINWEIS_STRIKT_SCHALTER).toBe("zeit:ist_hinweis_strikt"); });
  it("« plus de 5 h 30 » : mehr als 5,5 Std. (et non « ab 5,52 Std. »)", () => {
    expect(pausenStufen(null, mehrAls530)).toEqual([{ std: 5.5, strikt: true, min: 15 }]);
    expect(maIstHinweise({}, null, mehrAls530)[1]).toContain("mehr als 5,5 Std. → 15 Min.");
  });
  it("TÉMOIN : « dès 5 h 30 » reste « ab 5,5 Std. »", () => {
    expect(pausenStufen(null, ab530)).toEqual([{ std: 5.5, strikt: false, min: 15 }]);
  });
  it("la règle réelle de la maison : AN et AUS disent la même phrase (seuils à l'heure pleine)", () => {
    for (const d of ["2026-11-20", "2026-08-15", null]) {
      const an = maIstHinweise({}, d)[1];
      schalter.clear(); const aus = maIstHinweise({}, d)[1]; schalter.add(IST_HINWEIS_STRIKT_SCHALTER);
      expect(an, String(d)).toBe(aus);
    }
  });
  it("la phrase annoncée = pauseMinFor, minute par minute autour de chaque seuil", () => {
    for (const f of [mehrAls530, ab530, pauseMinFor]) {
      for (const s of pausenStufen("2026-11-20", f)) {
        const m = Math.round(s.std * 60);
        const vor = f(m - 1, "2026-11-20"), auf = f(m, "2026-11-20"), nach = f(m + 1, "2026-11-20");
        if (s.strikt) { expect(auf).toBe(vor); expect(nach).toBe(s.min); }
        else { expect(auf).toBe(s.min); }
      }
    }
  });
});

describe("P57 AUS · aujourd'hui", () => {
  beforeEach(() => { schalter.clear(); });
  it("« plus de 5 h 30 » : la phrase d'aujourd'hui (« ab 5,52 Std. »), inchangée", () => {
    expect(pausenStufen(null, mehrAls530)).toEqual([{ std: 331 / 60, strikt: false, min: 15 }]);
    expect(maIstHinweise({}, null, mehrAls530)[1]).toContain("ab 5,52 Std. → 15 Min.");
  });
});
