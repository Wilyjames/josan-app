// JUMEAU-3 · 24.12 — « Ziel umgekehrt » et « Strategie » lisent les 15 sources du moteur (clé zwilling:ziel_alle_quellen_1224).
// DONNÉES INVENTÉES. Aucune paie.
import { describe, it, expect, afterEach } from "vitest";
import { mittelImHorizont, zustandMitMitteln, echtMitAllem, zielAlleQuellenAn, ZIEL_ALLE_QUELLEN_SCHALTER, _mittelLeeren } from "../alleQuellen1224.js";
import { realZustand } from "../../../ziel/lesen/realZustand.js";
import { _readFromFuerBank } from "../../../../../data/backendFlag.js";

const STAND = { weeks: [{}], sd: { mitarbeiter: [] }, maDokumente: [{ id: "d1" }], dokumentTypen: [{ id: "t1" }], antraege: [], qualis: [], schulungen: [] };
const dom = (z) => ({ zustand: z, fehlend: [] });
const G = { jeEngagement: [
  { engagementId: "a", minuten: { gefordert: 480 }, domaene: { personal: dom("bereit"), fahrzeug: dom("bereit"), bett: null, material: dom("bereit") } },
  { engagementId: "b", minuten: { gefordert: 480 }, domaene: { personal: dom("bereit"), fahrzeug: dom("bereit"), bett: dom("zu_bestaetigen"), material: null } },
  { engagementId: "c", minuten: { gefordert: 960 }, domaene: { personal: dom("bereit"), fahrzeug: dom("nicht_moeglich"), bett: null, material: dom("nicht_moeglich") } },
  { engagementId: "d", minuten: { gefordert: 480 }, domaene: { personal: dom("nicht_moeglich"), fahrzeug: null, bett: null, material: null } } ] };
const alle = { Fahrzeuge: "gelesen", "Fahrzeug-Zuordnungen": "gelesen", "Unterkünfte": "gelesen", Material: "gelesen", "Material-Bewegungen": "gelesen" };
const mit = (q = alle, an = () => true) => { _mittelLeeren(); return mittelImHorizont(STAND, "2026-12-24", "2027-01-21", { an, lesen: () => ({ quellen: q }), rechnen: () => ({ g: G }) }); };
afterEach(() => { _readFromFuerBank({}); _mittelLeeren(); });

describe("les 15 sources pour « Ziel umgekehrt » et « Strategie »", () => {
  it("clé éteinte, plan non chargé, état illisible : null, rien n'est lu", () => {
    expect(zielAlleQuellenAn()).toBe(false); _readFromFuerBank({ [ZIEL_ALLE_QUELLEN_SCHALTER]: "an" }); expect(zielAlleQuellenAn()).toBe(true);
    let gelesen = 0; const lesen = () => { gelesen += 1; return { quellen: alle }; };
    expect(mittelImHorizont(STAND, "2026-12-24", "2027-01-21", { an: () => false, lesen, rechnen: () => ({ g: G }) })).toBeNull();
    expect(mittelImHorizont({ weeks: [] }, "2026-12-24", "2027-01-21", { an: () => true, lesen, rechnen: () => ({ g: G }) })).toBeNull();
    expect(gelesen).toBe(0);
    _mittelLeeren(); expect(mittelImHorizont(STAND, "2026-12-24", "2027-01-21", { an: () => true, lesen: () => { throw new Error("kaputt"); }, rechnen: () => ({ g: G }) })).toBeNull();
  });
  it("l'état vrai des sources : lue seulement si toutes ses parts le sont", () => {
    expect(mit().quellen).toEqual({ Fahrzeuge: "gelesen", Unterkunft: "gelesen", Material: "gelesen" });
    expect(mit({ ...alle, "Material-Bewegungen": "nicht gelesen", "Unterkünfte": undefined }).quellen).toEqual({ Fahrzeuge: "gelesen", Unterkunft: "nicht gelesen", Material: "nicht gelesen" });
  });
  it("par Schicht et par domaine ; un domaine sans besoin ne compte pas ; le personnel n'est pas recompté", () => {
    const m = mit();
    expect(m.je.get("a")).toMatchObject({ zustand: "bereit", offen: [], blockiert: [] });
    expect(m.je.get("b")).toMatchObject({ zustand: "zu_bestaetigen", offen: ["Unterkunft"], blockiert: [] });
    expect(m.je.get("c")).toMatchObject({ zustand: "nicht_moeglich", offen: [], blockiert: ["Fahrzeug", "Material"] });
    expect(m.je.get("d").zustand).toBe("bereit");
    expect(m.zeilen).toEqual(["Fahrzeug: 2 bereit, 1 nicht möglich (16 Std.)", "Unterkunft: 0 bereit, 1 zu bestätigen", "Material: 1 bereit, 1 nicht möglich (16 Std.)"]);
  });
  it("une variante n'est « bereit » que si véhicule, lit et matériel de ses Schichten le sont ; jamais « nicht möglich » d'office", () => {
    const m = mit();
    expect(zustandMitMitteln("bereit", ["a"], m)).toBe("bereit");
    expect(zustandMitMitteln("bereit", ["a", "b"], m)).toBe("zu_bestaetigen");
    expect(zustandMitMitteln("bereit", ["a", "c"], m)).toBe("zu_bestaetigen");
    expect(zustandMitMitteln("nicht_moeglich", ["a"], m)).toBe("nicht_moeglich");
    expect(zustandMitMitteln("bereit", ["a", "c"], null)).toBe("bereit");   // clé éteinte : l'état d'hier
  });
  it("realZustand : sans l'état vrai, les trois « nicht gelesen » d'hier ; avec lui, ce que le moteur a lu ; les documents sont donnés au juge", () => {
    const q = (x) => { const z = realZustand({ wochen: [], von: "2026-12-24", bis: "2027-01-21", ...x }).zustand.quellen; return [z.Fahrzeuge, z.Unterkunft, z.Material]; };
    expect(q({})).toEqual(["nicht gelesen", "nicht gelesen", "nicht gelesen"]);
    expect(q({ mittelQuellen: null })).toEqual(["nicht gelesen", "nicht gelesen", "nicht gelesen"]);
    expect(q({ mittelQuellen: mit().quellen })).toEqual(["gelesen", "gelesen", "gelesen"]);
    expect(echtMitAllem(STAND, null, null)).toEqual({ echt: null, mittelQuellen: null });
    const v = echtMitAllem(STAND, null, mit());
    expect(v.echt.maDokumente).toBe(STAND.maDokumente); expect(v.echt.dokumentTypen).toBe(STAND.dokumentTypen); expect(typeof v.echt.richter.maPlanbar).toBe("function");
    expect(v.mittelQuellen).toEqual({ Fahrzeuge: "gelesen", Unterkunft: "gelesen", Material: "gelesen" });
  });
});
