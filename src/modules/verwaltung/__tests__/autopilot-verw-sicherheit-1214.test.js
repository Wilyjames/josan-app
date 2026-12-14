// Z1 · AUTO-VERW (14.12.2026) — Sicherheitsrisiko côté client : clés AUS = rien ; AN = la porte serveur, le panneau GF.
import { describe, it, expect, afterEach } from "vitest";
import * as F from "../../../data/backendFlag.js";
import { autopilotVerwAn } from "../autopilot/schalter.js";
import { sicherheitsrisikoMelden, sicherheitBefund } from "../autopilot/sicherheit.js";
import { STOERUNGEN, stoerungMelden } from "../../zwillingRegler/conceptReste/reglerReste.js";

afterEach(() => F._readFromFuerBank({}));
const AN = { "autopilot:verwaltung_1214": "an", "zwilling:autopilot_1214": "an" };

describe("AUTO-VERW · clés", () => {
  it("les DEUX clés, sinon AUS", () => {
    for (const o of [{}, { "autopilot:verwaltung_1214": "an" }, { "zwilling:autopilot_1214": "an" }, { ...AN, "zwilling:autopilot_1214": "aus" }]) {
      F._readFromFuerBank(o); expect(autopilotVerwAn(), JSON.stringify(o)).toBe(false);
    }
    F._readFromFuerBank(AN); expect(autopilotVerwAn()).toBe(true);
  });
});

describe("AUTO-VERW · Sicherheitsrisiko melden", () => {
  it("AUS : rien n'appelle le serveur, même par la Störung", async () => {
    const appels = [];
    const rpc = async (n, a) => { appels.push([n, a]); return {}; };
    expect(await sicherheitsrisikoMelden("schicht", "s-1", { rpc })).toBeNull();
    F._readFromFuerBank({ "zwilling:concept_reste_1213": "an" });
    expect(await stoerungMelden("sicherheitsrisiko", "s-1")).toBeNull();
    expect(appels).toEqual([]);
    expect(STOERUNGEN.sicherheitsrisiko.autopilot).toBe(true);
  });
  it("AN : la porte verw_sicherheitsrisiko_melden ; format refusé avant le serveur ; refus rendu, jamais levé", async () => {
    F._readFromFuerBank(AN);
    const appels = [];
    const rpc = async (n, a) => { appels.push([n, a]); return { id: "ereignis:sicherheitsrisiko:schicht:s-1", profile: ["chefin"] }; };
    expect((await sicherheitsrisikoMelden("schicht", "s-1", { rpc })).profile).toEqual(["chefin"]);
    expect(appels).toEqual([["verw_sicherheitsrisiko_melden", { p_objekt_art: "schicht", p_objekt_ref: "s-1" }]]);
    expect(await sicherheitsrisikoMelden("person", "s-1", { rpc })).toEqual({ fehler: true, code: "22023" });
    expect(await sicherheitsrisikoMelden("schicht", "a b", { rpc })).toEqual({ fehler: true, code: "22023" });
    const nein = async () => { const e = new Error("x"); e.code = "42501"; throw e; };
    expect(await sicherheitsrisikoMelden("schicht", "s-1", { rpc: nein })).toEqual({ fehler: true, code: "42501" });
  });
});

describe("AUTO-VERW · panneau GF (jour de Berlin)", () => {
  it("seulement les Sicherheitsrisiken ouverts ; heute = jour de Berlin, même à 23:30 UTC", () => {
    const fakten = [
      { id: "ereignis:sicherheitsrisiko:schicht:s-1", herkunft: "sicherheitsrisiko", objekt_art: "schicht", objekt_ref: "s-1", erste_am: "2026-12-13T23:30:00Z" },
      { id: "ereignis:panne:fahrzeug:f-1", herkunft: "panne", objekt_art: "fahrzeug", objekt_ref: "f-1", erste_am: "2026-12-14T08:00:00Z" },
      { id: "ereignis:sicherheitsrisiko:baustelle:b-1", herkunft: "sicherheitsrisiko", objekt_art: "baustelle", objekt_ref: "b-1", erste_am: "2026-12-10T08:00:00Z", offen: false },
    ];
    const b = sicherheitBefund({ fakten, heute: "2026-12-14" });
    expect(b.titel).toBe("1 offenes Sicherheitsrisiko");
    expect(b.zahlen.map((z) => z.n)).toEqual([1, 1]);
    expect(b.zeilen).toHaveLength(1);
    expect(b.zeilen[0]).toMatchObject({ tag: "14.12.", klein: "00:30 Uhr", wer: "Schicht s-1", ton: "rot" });
    expect(sicherheitBefund({ fakten: [], heute: "2026-12-14" }).ruhig).toBe(true);
  });
});
