// Tests de la logique pure Antraege (sonstige) : types/statuts, routage
// (Tausch→Einsatzleiter, Vorschuss→Lohn/GF), validation, filtres, et
// check-in → Pünktlichkeit (schichtStartIso, écart, palier).
import { describe, it, expect } from "vitest";
import {
  ANTRAG_TYP, ANTRAG_STATUS, typInfo, statusInfo,
  zustaendigFuer, kannBearbeiten, antraegeFuer, antragFehler, antraegeVon, offeneAnzahl,
  schichtStartIso, puenktlichkeit, puenktlichkeitInfo, schonEingecheckt,
} from "../logic.js";

describe("enums & infos", () => {
  it("types & statuts", () => {
    expect(ANTRAG_TYP).toEqual(["tausch", "vorschuss"]);
    expect(ANTRAG_STATUS).toEqual(["beantragt", "genehmigt", "abgelehnt"]);
    expect(typInfo("vorschuss").ic).toBe("💶");
    expect(statusInfo("genehmigt").farbe).toBe("gruen");
    expect(statusInfo("x").farbe).toBe("orange");
  });
});

describe("routage & compétence", () => {
  it("Tausch → Einsatzleiter, Vorschuss → Lohn/GF", () => {
    expect(zustaendigFuer("tausch")).toEqual(["einsatzleiter"]);
    expect(zustaendigFuer("vorschuss")).toEqual(["lohn", "chefin"]);
  });
  it("kannBearbeiten selon le type", () => {
    expect(kannBearbeiten("einsatzleiter", "tausch")).toBe(true);
    expect(kannBearbeiten("einsatzleiter", "vorschuss")).toBe(false);
    expect(kannBearbeiten("lohn", "vorschuss")).toBe(true);
    expect(kannBearbeiten("teamleiter", "tausch")).toBe(true); // voit tout
    expect(kannBearbeiten("master", "vorschuss")).toBe(true);
  });
  it("antraegeFuer filtre par compétence", () => {
    const A = [{ typ: "tausch" }, { typ: "vorschuss" }];
    expect(antraegeFuer(A, "einsatzleiter")).toHaveLength(1);
    expect(antraegeFuer(A, "lohn")).toHaveLength(1);
    expect(antraegeFuer(A, "teamleiter")).toHaveLength(2);
  });
});

describe("validation", () => {
  it("type obligatoire", () => {
    expect(antragFehler({})).toMatch(/Art/);
  });
  it("Vorschuss exige un Betrag > 0", () => {
    expect(antragFehler({ typ: "vorschuss" })).toMatch(/Betrag/);
    expect(antragFehler({ typ: "vorschuss", betrag: 0 })).toMatch(/Betrag/);
    expect(antragFehler({ typ: "vorschuss", betrag: 200 })).toBeNull();
  });
  it("Tausch exige un motif ou une Schicht", () => {
    expect(antragFehler({ typ: "tausch" })).toMatch(/Grund/);
    expect(antragFehler({ typ: "tausch", grund: "Familientermin" })).toBeNull();
    expect(antragFehler({ typ: "tausch", schichtRef: "z1" })).toBeNull();
  });
});

describe("listes & compteurs", () => {
  const A = [
    { id: "a", mitarbeiterId: "m1", typ: "tausch", status: "beantragt", createdAt: "2026-07-10" },
    { id: "b", mitarbeiterId: "m1", typ: "vorschuss", status: "genehmigt", createdAt: "2026-07-12" },
    { id: "c", mitarbeiterId: "m2", typ: "vorschuss", status: "beantragt", createdAt: "2026-07-11" },
  ];
  it("antraegeVon d'un MA, récent d'abord", () => {
    expect(antraegeVon(A, "m1").map((x) => x.id)).toEqual(["b", "a"]);
  });
  it("offeneAnzahl par profil", () => {
    expect(offeneAnzahl(A, "einsatzleiter")).toBe(1); // le Tausch beantragt
    expect(offeneAnzahl(A, "lohn")).toBe(1);          // le Vorschuss beantragt (c)
  });
});

describe("check-in → Pünktlichkeit", () => {
  it("schichtStartIso combine jour + Uhrzeit (heure locale)", () => {
    const d = new Date(schichtStartIso(new Date("2026-07-20T00:00:00"), "07:30-15:30"));
    expect(d.getHours()).toBe(7);
    expect(d.getMinutes()).toBe(30);
  });
  it("schichtStartIso défaut 07:00 si Uhrzeit illisible", () => {
    expect(new Date(schichtStartIso(new Date("2026-07-20T00:00:00"), "")).getHours()).toBe(7);
  });
  it("écart & palier", () => {
    const start = "2026-07-20T07:00:00";
    expect(puenktlichkeit("2026-07-20T06:57:00", start).stufe).toBe("puenktlich");
    expect(puenktlichkeit("2026-07-20T07:10:00", start)).toMatchObject({ minuten: 10, stufe: "knapp" });
    expect(puenktlichkeit("2026-07-20T07:40:00", start).stufe).toBe("spaet");
  });
  it("puenktlichkeitInfo couleurs", () => {
    expect(puenktlichkeitInfo("spaet").farbe).toBe("rot");
    expect(puenktlichkeitInfo("puenktlich").farbe).toBe("gruen");
  });
  it("schonEingecheckt détecte un pointage existant", () => {
    const ci = [{ zuweisungRef: "z1" }];
    expect(schonEingecheckt(ci, "z1")).toBe(true);
    expect(schonEingecheckt(ci, "z2")).toBe(false);
  });
});
