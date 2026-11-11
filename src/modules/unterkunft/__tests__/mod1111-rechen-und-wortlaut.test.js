// MOD-UNTERKUNFT-1111 — audit du domaine, fautes de calcul et de libellé.
// Bancs de COMPORTEMENT : on appelle la fonction, on lit ce qu'elle rend.
import { describe, it, expect } from "vitest";
import { fahrtKosten, fahrtRegelStand, kandidatPruefen, dringlichkeit, entfernungLesen } from "../entscheidung.js";
import { tankBudgetVon } from "../neubewertung.js";
import { kandidatenAuswahl, PRUEFUNG_AKTEUR } from "../pruefung.js";

describe("① un nombre allemand porte une virgule, dans la formule comme à côté", () => {
  it("la formule Tankgeld écrit 469,2 km et 7,5 l/100 km", () => {
    const r = fahrtKosten({ distanzKm: 78.2, fahrten: 3,
      regeln: { fahrtRegel: "tankgeld", verbrauchL100: 7.5, preisEurL: 1.8 } });
    expect(r.formel).toContain("469,2 km × 7,5 l/100 km");
    expect(r.formel).not.toMatch(/\d\.\d/);
  });
  it("la formule Kilometersatz écrit 469,2 km, et un entier reste nu", () => {
    const r = fahrtKosten({ distanzKm: 78.2, fahrten: 3, regeln: { fahrtRegel: "km_satz", kmSatzEuro: 0.3 } });
    expect(r.formel.startsWith("469,2 km × ")).toBe(true);
    const g = fahrtKosten({ distanzKm: 100, fahrten: 20, regeln: { fahrtRegel: "km_satz", kmSatzEuro: 0.3 } });
    expect(g.formel.startsWith("4000 km × ")).toBe(true);
  });
  it("l'état de la règle écrit 7,5 l/100 km", () => {
    expect(fahrtRegelStand({ fahrtRegel: "tankgeld", verbrauchL100: 7.5, preisEurL: 1.8 }).text)
      .toContain("Tankgeld 7,5 l/100 km");
  });
  it("le motif du candidat écrit 412,5 km, et le seuil aussi", () => {
    const e = entfernungLesen({ routeKm: 412.5 });
    const k = kandidatPruefen({ entfernung: e, tageInFolge: 3, regeln: { kandidatAbKm: 400.5 } });
    expect(k.gruende.join(" | ")).toContain("412,5 km ≥ 400,5 km (einfache Fahrt)");
    const d = dringlichkeit({ abfahrtDatum: "2026-11-13", heute: "2026-11-11", tageInFolge: 3, entfernung: e });
    expect(d.gruende.join(" | ")).toContain("412,5 km einfache Fahrt");
    expect(d.gruende.join(" | ")).not.toMatch(/\d\.\d/);
  });
});

describe("② le budget Tank d'une décision se compte au cent", () => {
  it("10,05 + 22 + 10,05 = 42,10 — pas 42,099999…", () => {
    expect(tankBudgetVon({ tankBudget: { anreiseEuro: 10.05, lokaleFahrtenEuro: 22, abreiseEuro: 10.05 } })).toBe(42.1);
  });
  it("un poste absent ne compte pas, aucun poste ne rend pas zéro", () => {
    expect(tankBudgetVon({ tankBudget: { anreiseEuro: 10.05 } })).toBe(10.05);
    expect(tankBudgetVon({ tankBudget: {} })).toBe(null);
  });
});

describe("③ un cas toujours au plan, écarté faute d'adresse, n'a pas « disparu »", () => {
  const fall = (x = {}) => ({ mitarbeiterName: "Anton Muster", baustelle: "Musterstadt",
    tageInFolge: { von: "2026-10-05", bis: "2026-10-09", laenge: 5 }, orientierung: "unterkunft_pruefen",
    stand: "kein_kandidat", motiv: [], signalFamilien: ["ruhe"], ...x });
  const kandidat = { id: "k1", mitarbeiterName: "Anton Muster", baustelle: "Musterstadt",
    von: "2026-10-05", bis: "2026-10-09", quelle: "automatisch" };
  it("domicile inconnu : le candidat automatique reste, le compte rendu nomme la cause", () => {
    const r = kandidatenAuswahl({ faelle: [fall({ plzStufe: "", _start: "", _ziel: "Musterstadt" })], kandidaten: [kandidat] });
    expect(r.entfernen).toEqual([]);
    expect(r.uebergangen.map((u) => u.grund)).toEqual(["wohnort_unbekannt"]);
  });
  it("adresse du chantier inconnue : de même", () => {
    const r = kandidatenAuswahl({ faelle: [fall({ plzStufe: "", _start: "Dorf", _ziel: "" })], kandidaten: [kandidat] });
    expect(r.entfernen).toEqual([]);
    expect(r.uebergangen.map((u) => u.grund)).toEqual(["baustellen_adresse_unbekannt"]);
  });
  it("il habite à côté : là le lit n'est plus nécessaire, le retrait de la machine tient", () => {
    const r = kandidatenAuswahl({ faelle: [fall({ plzStufe: "nah", _start: "Dorf", _ziel: "Musterstadt" })], kandidaten: [kandidat] });
    expect(r.entfernen.map((e) => e.id)).toEqual(["k1"]);
  });
  it("le cas vraiment parti du plan se retire toujours", () => {
    const r = kandidatenAuswahl({ faelle: [], kandidaten: [kandidat] });
    expect(r.entfernen.map((e) => e.id)).toEqual(["k1"]);
    expect(PRUEFUNG_AKTEUR).toBeTruthy();
  });
});

describe("④ les paramètres lisent un nombre comme la maison l'écrit", () => {
  it("« 1.200 » vaut 1200, « 1.200,50 » vaut 1200,5 — plus 1,2 € sans un mot", async () => {
    const { patchAus, formularAus } = await import("../parameterFormular.js");
    const lese = (feld, text) => patchAus({ ...formularAus({}), [feld]: text });
    expect(lese("tankHochAbEuro", "1.200").patch.tankHochAbEuro).toBe(1200);
    expect(lese("tankHochAbEuro", "1.200,50").patch.tankHochAbEuro).toBe(1200.5);
    expect(lese("tankHochAbEuro", "250,5").patch.tankHochAbEuro).toBe(250.5);
    expect(lese("kmSatzEuro", "0,30").patch.kmSatzEuro).toBe(0.3);
    expect(lese("kmSatzEuro", "0.30").patch.kmSatzEuro).toBe(0.3);
    expect(lese("tankHochAbEuro", "ca. 300").fehler.tankHochAbEuro).toBe("Keine lesbare Zahl.");
  });
});
