// A1 · 24.12.2026 — la Schicht sans Besetzung d'hier n'est plus « Zuerst » : elle reste dans la liste, après aujourd'hui et demain.
import { describe, expect, it, vi } from "vitest";
import { ausfallVorbei } from "../ausfallVorbei1224.js";
import { entscheidungRang } from "../entscheidungen.js";
import { bandStand } from "../../modules/zwillingRegler/etape5/gesten.js";
import { bandMitStunden } from "../../modules/zwillingRegler/conceptReste/bandReste.js";

const JETZT = new Date("2026-12-24T09:20:00+01:00");
const fall = (tag, mehr = {}) => ({ id: `a:${tag}`, regel: "ausfall", schwere: "rot", text: `Schicht ohne Besetzung · ${tag}`, tag, frist: tag, ziel: "plan", ...mehr });

describe("Schicht ohne Besetzung, jour passé", () => {
  it("hier est passé, aujourd'hui et demain non ; la nuit se compte à Berlin ; une autre règle n'est pas touchée", () => {
    expect(ausfallVorbei(fall("2026-12-23"), JETZT)).toBe(true);
    expect(ausfallVorbei(fall("2026-12-24"), JETZT)).toBe(false);
    expect(ausfallVorbei(fall("2026-12-25"), JETZT)).toBe(false);
    expect(ausfallVorbei(fall("2026-12-23"), new Date("2026-12-23T23:30:00+01:00"))).toBe(false);
    expect(ausfallVorbei(fall("2026-12-23"), new Date("2026-12-24T00:30:00+01:00"))).toBe(true);
    expect(ausfallVorbei(fall("2026-12-23", { regel: "ln_fehlt" }), JETZT)).toBe(false);
    expect(ausfallVorbei(fall(""), JETZT)).toBe(false);
  });
  it("le rang : aujourd'hui, puis demain, puis hier, aussi quand seule la Frist dit le jour (zwillingNeu/kern/liste.js)", () => {
    const r = (t, m) => entscheidungRang(fall(t, m), JETZT);
    expect(r("2026-12-24")).toBeGreaterThan(r("2026-12-25"));
    expect(r("2026-12-25")).toBeGreaterThan(r("2026-12-23"));
    expect(entscheidungRang({ ...fall("2026-12-23"), tag: null, beginn: null }, JETZT)).toBe(r("2026-12-23"));
  });
  it("la bande du Wochenplan : « Zuerst » dit aujourd'hui ; les trois cas restent dans la liste et dans le compte", () => {
    const s = bandStand({ profil: "einsatzleiter", view: "plan", welt: {}, jetzt: JETZT, faelle: ["2026-12-23", "2026-12-24", "2026-12-25"].map((t) => fall(t)) });
    expect(s.beste.tag).toBe("2026-12-24");
    expect(s.faelle.map((e) => e.tag)).toEqual(["2026-12-24", "2026-12-25", "2026-12-23"]);
    expect(s.anzahl).toBe(3);
  });
  it("les deux tris de l'écran : sans instant donné (la bande n'en donne pas), et avec les heures mesurées du plan", () => {
    vi.useFakeTimers({ now: JETZT, toFake: ["Date"] });
    try {
      const s = bandStand({ profil: "einsatzleiter", view: "plan", welt: {}, faelle: ["2026-12-23", "2026-12-24"].map((t) => fall(t)) });
      expect(s.beste.tag).toBe("2026-12-24");
      expect(bandMitStunden({ ...s, faelle: [...s.faelle].reverse() }, { schichten: [] }).beste.tag).toBe("2026-12-24");
    } finally { vi.useRealTimers(); }
  });
});
