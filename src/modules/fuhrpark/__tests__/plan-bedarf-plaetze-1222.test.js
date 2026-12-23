// C2-PS-INNEN-W2 · 23.12.2026 — le Fahrzeugbedarf compte la place du conducteur (clé fix:v2_fahrzeug_plaetze_1222). Données inventées.
import { describe, it, expect, afterEach } from "vitest";
import { fahrzeugBedarf, plaetzeFuerTeam } from "../planBedarf.js";
import { bedarfGedeckt } from "../../zwillingRegler/q3/fuhrparkMit.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";

const KEY = "fix:v2_fahrzeug_plaetze_1222", N = [1, 2, 3, 4, 5].map((i) => ({ id: `m${i}`, name: `Test ${i}` }));
const welt = (koepfe) => ({
  data: { weeks: [{ monday: new Date("2026-03-09T00:00:00"), blocks: [{ titles: ["Feld A", "", "", "", "", "", ""], days: Array.from({ length: 7 }, () => ({ uhrzeit: "07:00-15:00", status: "" })), mat: [],
    pers: N.slice(0, koepfe).map((p, i) => ({ perDay: Array.from({ length: 7 }, (_, d) => (d ? {} : { funktion: "SiPo", gemeldet: p.name, abgerechnet: "", auto: i ? "" : "x", maId: p.id })) })) }] }] },
  montage: ["2026-03-09"], mitarbeiter: N, fuehrerscheine: { m1: { nummer: "PROBE", gueltigBis: "2030-01-01" } },
  fahrzeuge: [{ id: "f1", kennzeichen: "TT 1", typ: "auto", status: "verfuegbar", tuevBis: "2030-01-01" }, { id: "f2", kennzeichen: "TT 2", typ: "auto", status: "verfuegbar", tuevBis: "2030-01-01" }],
  zuordnungen: [{ id: "z", fahrzeugId: "f1", mitarbeiterId: "m1", von: "2026-03-01" }],
});
afterEach(() => schalterLeserSetzen(null));

describe("Fahrzeugbedarf · la place du conducteur", () => {
  it("AUS : comme avant, cinq personnes ne tiennent pas dans une voiture à cinq sièges", () => {
    schalterLeserSetzen(() => ({})); expect(fahrzeugBedarf(welt(5))[0]).toMatchObject({ status: "offen", motive: ["plaetze"], plaetzeNoetig: 5, vorschlaege: [] }); expect(fahrzeugBedarf(welt(4))[0].status).toBe("gedeckt");
  });
  it("AN : elles tiennent ; sans voiture, la voiture libre est proposée", () => {
    schalterLeserSetzen(() => ({ [KEY]: "an" })); expect(plaetzeFuerTeam({ typ: "auto" })).toBe(5); expect(fahrzeugBedarf(welt(5))[0]).toMatchObject({ status: "gedeckt", motive: [] });
    const w = welt(5); expect(fahrzeugBedarf({ ...w, zuordnungen: [] })[0].vorschlaege.length).toBeGreaterThan(0);
    expect(bedarfGedeckt({ maId: "m1", datum: "2026-03-09", plaetzeNoetig: 5 }, w)).toBe(true); expect(bedarfGedeckt({ maId: "m1", datum: "2026-03-09", plaetzeNoetig: 6 }, w)).toBe(false);
  });
});
