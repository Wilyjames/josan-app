// JOSAN VOLL (Z1, 13.12.2026) — le cœur : intention, domaine, droit, aperçu, AUS = hier.
import { describe, it, expect, vi, beforeEach } from "vitest";

let karte = {};
vi.mock("../../../schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => karte[k] === "an" }));
vi.mock("../../../roles.js", async (orig) => ({ ...(await orig()), ansichtenVon: (d) => (d === "chefin" ? ["fuhrpark", "plan"] : ["plan"]) }));
vi.mock("../gruppe-betrieb.js", () => ({ DOMAENEN: [] }));
vi.mock("../gruppe-kaufmaennisch.js", () => ({ DOMAENEN: [] }));
vi.mock("../gruppe-zwilling.js", () => ({ DOMAENEN: [] }));
vi.mock("../gruppe-ressourcen.js", () => ({ DOMAENEN: [{
  id: "test_fz", titel: "Fahrzeuge", ansicht: "fuhrpark", beispiel: "Welche Fahrzeuge sind frei?", quelle: "test",
  objekte: { de: ["fahrzeug", "transporter"], fr: ["vehicule"] },
  leser: (p, welt) => (welt.wissen && welt.wissen.fz ? { gemessen: true, kopf: `${welt.wissen.fz.length} Fahrzeuge`, zeilen: welt.wissen.fz.map((t) => ({ text: t })), ziel: { view: "fuhrpark" } }
    : { gemessen: false, kopf: "Fahrzeuge: noch nicht gelesen.", zeilen: [] }),
}] }));

const { absichtenAus, ABSICHT } = await import("../vertrag.js");
const { wissenStellen } = await import("../stellen.js");
const { frageStellen } = await import("../../faktenraum.js");
const { formulieren } = await import("../../formulierung.js");

beforeEach(() => { karte = {}; });

describe("Wily voll — le cœur", () => {
  it("lit l'intention en plusieurs langues", () => {
    expect(absichtenAus("Wie viele Fahrzeuge?")).toContain(ABSICHT.ZAEHLEN);
    expect(absichtenAus("Où perdons-nous des heures ?")).toContain(ABSICHT.VERLUST);
    expect(absichtenAus("Fahrzeuge")).toEqual([ABSICHT.LISTE]);
  });
  it("reconnaît le domaine, lit welt.wissen, formule en allemand avec « öffnen »", () => {
    const e = wissenStellen("Welche Transporter haben wir?", { drole: "chefin" }, { wissen: { fz: ["A", "B"] } });
    expect(e.frage).toBe("wissen:test_fz");
    expect(e.antwort.kopf).toBe("2 Fahrzeuge");
    const f = formulieren(e, "de");
    expect(f.art).toBe("antwort");
    expect(f.saetze.map((s) => s.text)).toEqual(["2 Fahrzeuge", "A", "B"]);
    expect(f.gesten[0]).toMatchObject({ art: "navigation", ziel: { view: "fuhrpark" } });
  });
  it("une source non lue se dit non lue", () => {
    const e = wissenStellen("véhicule", { drole: "chefin" }, {});
    expect(e.antwort.gemessen).toBe(false);
  });
  it("sans la vue, refus kein_recht avec Relais", () => {
    const e = wissenStellen("Fahrzeug", { drole: "lnb" }, {});
    expect(e.refus.code).toBe("kein_recht");
    expect(e.antwort).toBeUndefined();
  });
  it("« Was kannst du? » nomme les domaines du profil seulement", () => {
    expect(wissenStellen("Was kannst du?", { drole: "chefin" }, {}).antwort.vorschlaege).toHaveLength(2);   // S5 24.12 : die Frage des Bereichs zum Antippen, dann « Alles, was ich kann »
    expect(wissenStellen("Was kannst du?", { drole: "lnb" }, {}).antwort.vorschlaege).toHaveLength(1);
  });
  it("le Mitarbeiter (drole null, une personne) lit les domaines « soi-même », pas ceux d'une vue", () => {
    const e = wissenStellen("Fahrzeug", { drole: null, person: { name: "Muster" } }, {});
    expect(e.refus.code).toBe("kein_recht");
  });
  it("Faktenraum : « fehlt » + un domaine nommé va au domaine ; « Was fehlt für meine Schicht? » reste la Mappe", () => {
    karte["josan:wissen_voll_1213"] = "an";
    expect(frageStellen("Welche Transporter fehlen?", { drole: "chefin" }, { wissen: { fz: ["A"] } }).frage).toBe("wissen:test_fz");
    expect(frageStellen("Was fehlt für meine Schicht?", { drole: "chefin" }, {}).frage).toBe("was_fehlt");
  });
  it("Faktenraum : AUS = le refus d'hier ; AN = la réponse du domaine", () => {
    expect(frageStellen("Welche Transporter haben wir?", { drole: "chefin" }, { wissen: { fz: ["A"] } }).refus.code).toBe("nicht_erkannt");
    karte["josan:wissen_voll_1213"] = "an";
    const e = frageStellen("Welche Transporter haben wir?", { drole: "chefin" }, { wissen: { fz: ["A"] } });
    expect(e.refus).toBeNull();
    expect(e.antwort.art).toBe("wissen");
  });
});
