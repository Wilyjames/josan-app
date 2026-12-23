// A4 (23.12.2026) : clé allumée, une voiture ou un lit pris AUJOURD'HUI règle le besoin de la semaine entamée ; clé éteinte,
// le jugement porte sur toute la semaine, comme avant. Et la voiture d'une période en cours n'est plus « frei ».
import { describe, it, expect, afterEach, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { AB_HEUTE_SCHALTER } from "../abHeute1223.js";
import { fahrzeugBedarf } from "../../modules/fuhrpark/planBedarf.js";
import { befristetZugeordnet } from "../../modules/fuhrpark/logic.js";
import { ukBedarf } from "../../modules/unterkunft/ukBedarf.js";
const T = [0, 1, 2, 3, 4, 5, 6];
const WOCHE = { tag: "KW52", monday: new Date("2026-12-21T00:00:00"), blocks: [{ titles: T.map((t) => (t < 5 ? "Übungsbau" : "")), days: T.map((t) => (t < 5 ? { uhrzeit: "07:00-15:00", status: "" } : {})), mat: [],
  pers: [{ perDay: T.map((t) => (t < 5 ? { gemeldet: "Anna Probe", maId: "m1", auto: "x", funktion: "SiPo" } : {})) }] }] };
const MA = [{ id: "m1", name: "Anna Probe" }];
const FZ = [{ id: "f1", kennzeichen: "XX-UE 1", typ: "auto", sitze: 5, status: "verfuegbar", tuevBis: "2027-12-01" }];
const FS = { m1: { nummer: "PROBE", gueltigBis: "2030-01-01" } };
const karte = (an) => schalterLeserSetzen(() => (an ? { [AB_HEUTE_SCHALTER]: "an" } : {}));
const ZU = [{ id: "z", fahrzeugId: "f1", mitarbeiterId: "m1", mitarbeiterName: "Anna Probe", von: "2026-12-23", bis: "2026-12-25" }];
const auto = (zuordnungen = ZU) => fahrzeugBedarf({ data: { weeks: [WOCHE] }, montage: ["2026-12-21"], mitarbeiter: MA, fahrzeuge: FZ, zuordnungen, fuehrerscheine: FS })[0];
const bett = () => ukBedarf({ kw: "2026-W52", weeks: [WOCHE], mitarbeiter: MA, unterkuenfte: [{ id: "u1", name: "Haus Probe", baustelle: "Übungsbau", plaetze: 2, belegungen: [{ id: "b", maId: "m1", name: "Anna Probe", von: "2026-12-23", bis: "2026-12-25" }] }] }).personen[0];
beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-23T10:00:00Z")); });
afterEach(() => { schalterLeserSetzen(null); vi.useRealTimers(); });
describe("ressourcen:zuweisen_ab_heute_1223 · le jugement", () => {
  it("AUS : lundi et mardi sans voiture ni lit laissent la ligne ouverte, comme avant", () => {
    karte(false); expect(auto().motive).toContain("kein_fahrzeug"); expect(bett().status).not.toBe("versorgt");
  });
  it("AN : réglé à partir d'aujourd'hui", () => {
    karte(true); expect(auto().motive).not.toContain("kein_fahrzeug"); expect(auto()).toMatchObject({ status: "gedeckt", kennzeichen: "XX-UE 1", von: "2026-12-21" }); expect(bett()).toMatchObject({ status: "versorgt", von: "2026-12-21" });
  });
  it("AN, sans rien pour les jours qui restent : ouvert", () => { karte(true); expect(auto([]).motive).toContain("kein_fahrzeug"); });
});
describe("befristetZugeordnet", () => {
  it("période en cours : nom et dernier jour ; hors période, permanent identique, période ouverte : null", () => {
    expect(befristetZugeordnet(ZU, FZ[0], "2026-12-23")).toEqual({ maId: "m1", name: "Anna Probe", bis: "2026-12-25" });
    expect(befristetZugeordnet(ZU, FZ[0], "2026-12-26")).toBeNull();
    expect(befristetZugeordnet(ZU, { ...FZ[0], mitarbeiterId: "m1" }, "2026-12-23")).toBeNull();
    expect(befristetZugeordnet([{ ...ZU[0], bis: null }], FZ[0], "2026-12-23")).toBeNull();
  });
});
