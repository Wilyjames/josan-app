// rev-mateam (X3, reste des correctifs antraege 7a7de5daf2) : Schicht 22:00-06:00 commencée la veille, arrivée à 00:05 —
// la carte verte de Team prend CETTE Schicht et le check-in passe (avant : « Check-in nur am Tag der Schicht »).
globalThis.process.env.TZ = "Europe/Berlin";
import { describe, it, expect } from "vitest";
import { checkinTagFehler, schichtFindetStatt, CHECKIN_NUR_HEUTE } from "../../modules/antraege/logic.js";
import { heutigeSchicht } from "../../modules/chat/teamHeld.js";
import { laufendeSchicht, schichtZeit } from "../../modules/maTeamB1/heldImmer.js";

const W = { tagFehler: checkinTagFehler, findetStatt: schichtFindetStatt, heutige: heutigeSchicht };
const tag = (iso) => new Date(iso + "T00:00:00");
const NACHT = { id: "n", datum: tag("2026-11-10"), uhrzeit: "22:00-06:00", baustelle: "BS-1" };
const FRUEH = { id: "f", datum: tag("2026-11-11"), uhrzeit: "07:00–15:00", baustelle: "BS-2" };

describe("rev-mateam X3 · Schicht de nuit après minuit dans Team", () => {
  it("l'horaire se lit dans uhrzeit (tiret ou demi-cadratin), sinon null", () => {
    expect(schichtZeit(NACHT)).toEqual({ von: "22:00", bis: "06:00" });
    expect(schichtZeit(FRUEH)).toEqual({ von: "07:00", bis: "15:00" });
    expect(schichtZeit({ uhrzeit: "" })).toBeNull();
  });
  it("00:05 : la Schicht de nuit d'hier est celle de la carte (avant celle de 07:00), et son check-in passe", () => {
    const jetzt = new Date("2026-11-11T00:05:00");
    const s = laufendeSchicht([NACHT, FRUEH], jetzt, W);
    expect(s.id).toBe("n");
    expect(checkinTagFehler(s.datum, jetzt)).toBe(CHECKIN_NUR_HEUTE);   // l'appel d'avant (sans horaire)
    expect(checkinTagFehler(s.datum, jetzt, schichtZeit(s))).toBe("");
  });
  it("06:30 : la nuit est finie → la Schicht du jour ; sans Schicht du jour → null", () => {
    expect(laufendeSchicht([NACHT, FRUEH], new Date("2026-11-11T06:30:00"), W).id).toBe("f");
    expect(laufendeSchicht([NACHT], new Date("2026-11-11T06:30:00"), W)).toBeNull();
  });
  it("une Schicht de jour d'hier ne repasse jamais", () => {
    const gestern = { id: "g", datum: tag("2026-11-10"), uhrzeit: "07:00-15:00" };
    expect(laufendeSchicht([gestern], new Date("2026-11-11T00:05:00"), W)).toBeNull();
  });
});
