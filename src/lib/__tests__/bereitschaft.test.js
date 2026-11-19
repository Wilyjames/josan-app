// ============================================================
//  SCHICHT-BEREITSCHAFT — Konzept Optimierung 08.08 §3.1 au banc.
//  L'exemple du concept : « Schicht 4711 — Bereitschaft 78 % — offen :
//  2 MA non confirmés, aucun conducteur validé, Unterkunft insuffisante ».
//  Quatre niveaux, les blocages d'abord, les solutions PROPOSÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { schichtBereitschaft, BEREITSCHAFT_WORT } from "../bereitschaft.js";

const P = (name, o = {}) => ({ name, funktion: "100 SI", bestaetigt: true,
  nichtPlanbar: null, warnung: null, abwesend: null, doppelt: false, ...o });

describe("le score et les quatre niveaux", () => {
  it("tout en ordre : 100 % — Bereit", () => {
    const b = schichtBereitschaft({ personen: [P("Anna"), P("Bernd")],
      fahrer: { noetig: true, vorhanden: true, name: "Anna" },
      unterkunft: { fehlt: 0, pruefen: 0 }, stundenBisStart: 12 });
    expect(b.prozent).toBe(100);
    expect(b.stufe).toBe("bereit");
    expect(b.offen).toEqual([]);
  });

  it("l'exemple du concept : confirmations + conducteur + Unterkunft ouverts", () => {
    const b = schichtBereitschaft({
      personen: [P("Anna", { bestaetigt: false }), P("Bernd", { bestaetigt: false }), P("Carl")],
      fahrer: { noetig: true, vorhanden: false },
      unterkunft: { fehlt: 1, pruefen: 0 },
      stundenBisStart: 60 });
    expect(b.prozent).toBeLessThan(100);
    expect(b.prozent).toBeGreaterThan(50);
    const bereiche = b.offen.map((c) => c.bereich);
    expect(bereiche).toContain("bestaetigung");
    expect(bereiche).toContain("fahrer");
    expect(bereiche).toContain("unterkunft");
    expect(b.offen.find((c) => c.bereich === "bestaetigung").text).toContain("2 nicht bestätigt");
  });

  it("un BLOCAGE (nicht planbar) proche du départ = Kritisch", () => {
    const b = schichtBereitschaft({
      personen: [P("Anna", { nichtPlanbar: "Aufenthaltstitel abgelaufen" })],
      stundenBisStart: 10 });
    expect(b.stufe).toBe("kritisch");
    expect(b.blockiert).toBe(true);
    expect(b.offen[0].text).toContain("Aufenthaltstitel");
  });

  it("des points ouverts non bloquants et loin du départ : Beobachten", () => {
    const b = schichtBereitschaft({
      personen: [P("Anna", { bestaetigt: false })], stundenBisStart: 120 });
    expect(b.stufe).toBe("beobachten");
  });

  it("la même chose à moins de 72 h : Heute bearbeiten ; à moins de 24 h : Kritisch", () => {
    expect(schichtBereitschaft({ personen: [P("A", { bestaetigt: false })],
      stundenBisStart: 48 }).stufe).toBe("heute");
    expect(schichtBereitschaft({ personen: [P("A", { bestaetigt: false })],
      stundenBisStart: 12 }).stufe).toBe("kritisch");
  });

  it("personne d'inscrit ou horaire invalide : blocage, jamais un faux Bereit", () => {
    const leer = schichtBereitschaft({ personen: [], stundenBisStart: 100 });
    expect(leer.blockiert).toBe(true);
    expect(leer.offen.map((c) => c.bereich)).toContain("personal");
    const ohneZeit = schichtBereitschaft({ personen: [P("Anna")], zeitOk: false });
    expect(ohneZeit.offen.map((c) => c.bereich)).toContain("zeit");
    expect(ohneZeit.offen[0].text).toContain("0 Stunden");
  });
});

describe("§3.1 — les solutions se PROPOSENT, elles ne se devinent pas", () => {
  it("nicht planbar / absent → les remplaçants disponibles sont nommés", () => {
    const b = schichtBereitschaft({
      personen: [P("Anna", { abwesend: "Urlaub bis 16.08" })],
      ersatzKandidaten: ["Sverre Morgental", "Linus Tannreich"] });
    const abw = b.offen.find((c) => c.bereich === "abwesenheit");
    expect(abw.loesung).toContain("Sverre Morgental");
  });
  it("pas de conducteur → les candidats possibles ; pas de toit → les places libres", () => {
    const b = schichtBereitschaft({
      personen: [P("Anna")], fahrer: { noetig: true, vorhanden: false },
      fahrerKandidaten: ["Enno Sandmark"],
      unterkunft: { fehlt: 2, pruefen: 0 }, unterkunftFrei: 3 });
    expect(b.offen.find((c) => c.bereich === "fahrer").loesung).toContain("Enno Sandmark");
    expect(b.offen.find((c) => c.bereich === "unterkunft").loesung).toContain("3 freie Plätze");
  });
  it("une Fahrgemeinschaft en Vorschlag pointe vers sa validation", () => {
    const b = schichtBereitschaft({ personen: [P("Anna")], fahrgemeinschaft: "vorschlag" });
    const fg = b.offen.find((c) => c.bereich === "fahrgemeinschaft");
    expect(fg.loesung).toContain("bestätigen");
  });
});

describe("les doubles, les documents, le matériel", () => {
  it("un homme dans deux Kästen le même jour se signale", () => {
    const b = schichtBereitschaft({ personen: [P("Anna", { doppelt: true })] });
    expect(b.offen.find((c) => c.bereich === "konflikt").text).toContain("mehrfach eingeplant");
  });
  it("une Warnung documentaire pèse sans bloquer", () => {
    const b = schichtBereitschaft({ personen: [P("Anna", { warnung: "Schein läuft in 5 Tagen ab" })],
      stundenBisStart: 200 });
    expect(b.blockiert).toBe(false);
    expect(b.stufe).toBe("beobachten");
  });
  it("le matériel à problème compte ; sans matériel planifié, pas de contrôle inventé", () => {
    const mit = schichtBereitschaft({ personen: [P("A")], material: { geplant: 3, problem: 1 } });
    expect(mit.offen.some((c) => c.bereich === "material")).toBe(true);
    const ohne = schichtBereitschaft({ personen: [P("A")], material: { geplant: 0, problem: 0 } });
    expect(ohne.checks.some((c) => c.bereich === "material")).toBe(false);
  });
  it("les quatre mots du concept existent", () => {
    expect(Object.values(BEREITSCHAFT_WORT)).toEqual(["Kritisch", "Heute bearbeiten", "Beobachten", "Bereit"]);
  });
});
