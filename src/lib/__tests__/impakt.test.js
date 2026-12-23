// ============================================================
//  ANALYSE D'IMPACT — Konzept Optimierung 08.08 §2.4 / §3.3 au banc.
//  L'exemple du concept : « Abwesenheit du 12.08 au 16.08 → 4 Schichten,
//  1 Fahrgemeinschaft, 1 Fahrzeugzuordnung, 2 Materialplanungen,
//  1 Unterkunft-Zuordnung » — plus la règle absolue : AUCUN détail
//  médical ne sort vers les autres modules.
// ============================================================
import { describe, it, expect } from "vitest";
import { abwesenheitsImpakt, abwesenheitOeffentlich, schichtAenderungsImpakt } from "../impakt.js";

const ABW = { name: "Bashar", von: "2026-08-12", bis: "2026-08-16",
  typ: "krank", diagnose: "Bandscheibenvorfall", notiz: "AU bis Freitag" };

const E = (datum, baustelle = "Speyer Bf", o = {}) =>
  ({ name: "Bashar", baustelle, datum, status: "", ...o });

describe("§3.3 — la cloison médicale, d'abord", () => {
  it("vers les autres modules : « nicht verfügbar » et RIEN d'autre", () => {
    const o = abwesenheitOeffentlich(ABW);
    expect(o.text).toBe("nicht verfügbar 2026-08-12 – 2026-08-16");
    expect(JSON.stringify(o)).not.toContain("Bandscheiben");
    expect(JSON.stringify(o)).not.toContain("krank");
    expect(JSON.stringify(o)).not.toContain("AU bis");
  });
  it("l'analyse complète ne laisse pas fuir le motif non plus", () => {
    const r = abwesenheitsImpakt({ abwesenheit: ABW, einsaetze: [E("2026-08-12")] });
    expect(JSON.stringify(r)).not.toContain("Bandscheiben");
    expect(JSON.stringify(r)).not.toContain("Diagnose");
  });
});

describe("§3.3 — l'exemple du concept, chiffré", () => {
  const DATEN = {
    abwesenheit: ABW, maId: "ma-bashar",
    einsaetze: [E("2026-08-12"), E("2026-08-13"), E("2026-08-14"), E("2026-08-17")],
    fahrgemeinschaften: [{ id: "fg1", datum: "2026-08-13", baustelle: "Speyer Bf",
      status: "Bestätigt", fahrer: { name: "Bashar" }, mitfahrer: [{ name: "Anna" }] }],
    fahrzeugZuordnungen: [{ id: "z1", fahrzeugId: "DA-AB 1", mitarbeiterId: "ma-bashar",
      von: "2026-01-01", bis: "" }],
    materialPlanungen: [{ id: "m1", baustelle: "Speyer Bf", datum: "2026-08-12", name: "Kabel" },
      { id: "m2", baustelle: "Speyer Bf", datum: "2026-08-13", name: "ATWS" }],
    unterkuenfte: [{ id: "u1", name: "Pension Speyer",
      belegungen: [{ maId: "ma-bashar", name: "Bashar", von: "2026-08-01", bis: "" }] }],
    ersatzKandidaten: ["Sverre Morgental", "Linus Tannreich"],
  };

  it("les cinq domaines touchés sont nommés — le 17.08 hors période ne compte pas", () => {
    const r = abwesenheitsImpakt(DATEN);
    const bereiche = r.betroffen.map((b) => b.bereich);
    expect(bereiche).toEqual(["einsatzplanung", "fahrgemeinschaft", "fuhrpark", "material", "unterkunft"]);
    expect(r.betroffen.find((b) => b.bereich === "einsatzplanung").anzahl,
      "3 Schichten dans la période, pas 4").toBe(3);
    expect(r.betroffen.find((b) => b.bereich === "material").anzahl).toBe(2);
  });

  it("conducteur tombé : le vrai risque est dit, pas seulement compté", () => {
    const r = abwesenheitsImpakt(DATEN);
    expect(r.betroffen.find((b) => b.bereich === "fahrgemeinschaft").text).toContain("als FAHRER");
    expect(r.vorschlaege.find((v) => v.bereich === "fahrgemeinschaft").text)
      .toContain("ohne Fahrt da");
  });

  it("§3.3 : les remplaçants disponibles sont proposés, nommément", () => {
    const r = abwesenheitsImpakt(DATEN);
    expect(r.vorschlaege.find((v) => v.bereich === "einsatzplanung").text).toContain("Sverre Morgental");
  });

  it("un lit payé pour quelqu'un qui ne vient pas : dit franchement", () => {
    const r = abwesenheitsImpakt(DATEN);
    expect(r.vorschlaege.find((v) => v.bereich === "unterkunft").text).toContain("leeres Bett");
  });

  it("une Schicht STORNIERT ne compte pas comme un impact", () => {
    const r = abwesenheitsImpakt({ ...DATEN,
      einsaetze: [E("2026-08-12", "Speyer Bf", { status: "Storniert" })] });
    expect(r.betroffen.some((b) => b.bereich === "einsatzplanung")).toBe(false);
  });

  it("ce que l'appelant ne fournit pas ne produit AUCUN impact inventé", () => {
    const r = abwesenheitsImpakt({ abwesenheit: ABW });
    expect(r.betroffen).toEqual([]);
    expect(r.anzahl).toBe(0);
  });

  it("une absence sans nom ni date ne fabrique rien", () => {
    expect(abwesenheitsImpakt({ abwesenheit: { name: "", von: "" } }).anzahl).toBe(0);
  });
});

describe("§2.4 — le Mitarbeiter retiré d'une Schicht, l'exemple littéral", () => {
  it("les sept conséquences du concept, dans l'ordre", () => {
    const r = schichtAenderungsImpakt({ name: "Bashar", baustelle: "Speyer Bf",
      datum: "2026-08-12",
      zustand: { bestaetigt: true, inFahrgemeinschaft: true, istFahrer: true,
        unterkunft: true, materialGeplant: 2, kraftstoffAnfrage: true, lnOffen: true } });
    const bereiche = r.folgen.map((f) => f.bereich);
    expect(bereiche).toEqual(["bestaetigung", "fahrgemeinschaft", "unterkunft",
      "material", "kraftstoff", "lohn", "ln"]);
    expect(r.titel).toBe("Bashar aus Speyer Bf am 12.08.2026 entfernt");   // A1 23.12 : la date se lit en allemand, pas « 2026-08-12 »
    expect(r.folgen.find((f) => f.bereich === "fahrgemeinschaft").text).toContain("ohne Fahrer");
  });
  it("un état vide ne montre que ce qui est TOUJOURS vrai : les heures", () => {
    const r = schichtAenderungsImpakt({ name: "Anna" });
    expect(r.folgen.map((f) => f.bereich)).toEqual(["lohn"]);
  });
  it("passager (pas conducteur) : une place se libère, rien ne s'effondre", () => {
    const r = schichtAenderungsImpakt({ name: "Anna",
      zustand: { inFahrgemeinschaft: true, istFahrer: false } });
    expect(r.folgen.find((f) => f.bereich === "fahrgemeinschaft").text).toContain("Platz wird frei");
  });
});
