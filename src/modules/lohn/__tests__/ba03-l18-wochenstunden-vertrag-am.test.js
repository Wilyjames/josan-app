// M1.ba-03 · L18 (audit M2 lohn.md, MAJEURE) — interrupteur AUS `lohn:wochenstunden_vertrag_am`.
// Le Soll hebdomadaire d'une semaine d'octobre sous Werkstudent se lit au contrat de cette semaine. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach, vi } from "vitest";
const schalter = vi.hoisted(() => ({ an: {} }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true }));
import { vertragWechsel } from "../../../lib/vertrag.js";
import { vertragsWochenstunden, WOCHENSTUNDEN_VERTRAG_AM_SCHALTER } from "../vertragsWochen.js";

beforeEach(() => { schalter.an = {}; });
const ma0 = { id: "x-2", name: "Ma Test", vertrag: "werkstudent_80" };
const ma = { ...ma0, ...vertragWechsel(ma0, "vollzeit_168", "2026-11-01") };

describe("L18 · Soll de la semaine au contrat de la semaine", () => {
  it("la clé", () => expect(WOCHENSTUNDEN_VERTRAG_AM_SCHALTER).toBe("lohn:wochenstunden_vertrag_am"));
  it("AUS : comme aujourd'hui, le contrat d'aujourd'hui (38,8 h)", () => {
    expect(vertragsWochenstunden({}, ma, "2026-10-05").stunden).toBe(38.8);
  });
  it("AN : 05.10.2026 sous Werkstudent 80 → 18,5 h ; 02.11.2026 sous Vollzeit → 38,8 h", () => {
    schalter.an[WOCHENSTUNDEN_VERTRAG_AM_SCHALTER] = true;
    expect(vertragsWochenstunden({}, ma, "2026-10-05").stunden).toBe(18.5);
    expect(vertragsWochenstunden({}, ma, "2026-11-02").stunden).toBe(38.8);
  });
  it("AN : un réglage propre (eigen) prime toujours", () => {
    schalter.an[WOCHENSTUNDEN_VERTRAG_AM_SCHALTER] = true;
    expect(vertragsWochenstunden({ vertragsWochenstunden: { "x-2": [{ ab: "2026-01-01", stunden: 20 }] } }, ma, "2026-10-05")).toMatchObject({ stunden: 20, quelle: "eigen" });
  });
});
