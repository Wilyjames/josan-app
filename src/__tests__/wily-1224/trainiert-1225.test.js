// Der Platz des trainierten Lesers (S1, 25.12.2026 ; josan:wily_trainiert_1225). Alle Namen erfunden.
import { describe, it, expect, vi, beforeEach } from "vitest";
const K = {}; vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => K, schalterAn: (k) => K[k] === "an" }));
const { trainiertLesen, nichtsErfunden, leserSetzen, trainiertLaden, TRAINIERT_SCHALTER } = await import("../../modules/assistent/trainiert1225.js");

const W = { personen: ["Max Muster", "Eva Probe"], baustellen: ["Testdorf BÜ"], kunden: ["Kunde Eins"] }, jetzt = new Date("2026-12-25T09:00:00");
const les = (roh, l, lies = () => "ja") => { leserSetzen({ trainiert: () => l }); return trainiertLesen(roh, { drole: "disponent", jetzt, woerter: W, lies }); };
beforeEach(() => { K[TRAINIERT_SCHALTER] = "an"; });

describe("der trainierte Leser", () => {
  it("Schlüssel aus : nichts geladen, nichts gefragt", async () => { K[TRAINIERT_SCHALTER] = "aus"; const t = vi.fn(() => []); leserSetzen({ trainiert: t }); expect(trainiertLesen("x y", { lies: () => "ja" })).toBeNull(); expect(t).not.toHaveBeenCalled(); expect(await trainiertLaden()).toBeNull(); });
  it("sicher : sie gilt ; unsicher oder knapp : Knöpfe ; schwach : nichts", () => {
    expect(les("wo steckt der max grad", [{ satz: "Wo arbeitet Max Muster heute?", sicher: 0.95 }])).toEqual({ satz: "Wo arbeitet Max Muster heute?" });
    expect(les("max grad", [{ satz: "Wo arbeitet Max Muster heute?", sicher: 0.85 }, { satz: "Ist Max Muster heute frei?", sicher: 0.8 }])).toEqual({ auswahl: ["Wo arbeitet Max Muster heute?", "Ist Max Muster heute frei?"] });
    expect(les("max grad", [{ satz: "Wo arbeitet Max Muster heute?", sicher: 0.5 }])).toEqual({ auswahl: ["Wo arbeitet Max Muster heute?"] }); expect(les("max grad", [{ satz: "Wo arbeitet Max Muster heute?", sicher: 0.1 }])).toBeNull();
  });
  it("nichts erfunden : Zahl, Name, Ort müssen im Satz stehen, auch als Wort", () => {
    const o = { woerter: W, jetzt };
    expect(nichtsErfunden("Gib Max Muster 300 Euro Vorschuss", "der muster will dreihundert euro", o)).toBe(true); expect(nichtsErfunden("Gib Max Muster 400 Euro Vorschuss", "der max will 300 euro", o)).toBe(false);
    expect(nichtsErfunden("Wo arbeitet Eva Probe?", "wo steckt der max", o)).toBe(false); expect(nichtsErfunden("Wer ist in Testdorf BÜ?", "wer is da draußen", o)).toBe(false);
    expect(les("der max will 300 euro", [{ satz: "Gib Max Muster 400 Euro Vorschuss", sicher: 0.99 }])).toBeNull();
  });
  it("die Türen bleiben dahinter : ungelesen fällt, verboten wird gesagt, eine zweite springt nicht ein", () => {
    const l = [{ satz: "Was verdient Max Muster?", sicher: 0.95 }, { satz: "Wo arbeitet Max Muster?", sicher: 0.4 }];
    expect(les("was kriegt max", l, (s) => (/verdient/.test(s) ? "recht" : "ja"))).toEqual({ satz: "Was verdient Max Muster?" });
    expect(les("was kriegt max", l, () => null)).toBeNull(); expect(les("was kriegt max", [{ ...l[0], sicher: 0.5 }, l[1]], (s) => (/verdient/.test(s) ? "recht" : "ja"))).toEqual({ auswahl: ["Wo arbeitet Max Muster?"] });
  });
  it("eine Panne des Lesers schweigt", () => { leserSetzen({ trainiert: () => { throw new Error("kaputt"); } }); expect(trainiertLesen("x y", { lies: () => "ja" })).toBeNull(); });
});
