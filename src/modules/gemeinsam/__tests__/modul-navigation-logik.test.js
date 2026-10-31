// ============================================================
//  INHABER-AUFTRAG 30.10.2026 (~22:55 Paris) — LA NAVIGATION COMMUNE.
//  « il doit avoir un système de navigation, de recherche et de filtre …
//  Baustelle par Baustelle … Kalenderwoche par Kalenderwoche »
//
//  Material, Leistungsnachweis, Unterkunft et Kraftstoff reçoivent la MÊME
//  tête : recherche, filtres, regroupement, compteurs, sélecteur de KW. Ce
//  banc tient sa LOGIQUE (modulNavigation.js), sans écran :
//   · la recherche trouve, sans majuscules ni accents, sur plusieurs champs ;
//   · le filtre filtre (un choix, plusieurs choix, une règle propre) ;
//   · le regroupement range par Baustelle et par KW, avec son compteur ;
//   · le sélecteur de KW avance, recule, passe l'an (2026 a 53 semaines) ;
//   · l'état se garde par module, et un stockage refusé ne casse rien.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  MERK_PRAEFIX, suchPasst, filterPasst, treffer, gruppieren, optionenAus,
  kwVon, kwMontag, kwVerschieben, kwSchluessel, kwLabel, inKw, kwGleich,
  zahlDe, datumDe, zaehlerText, navReduzieren, navStart, aktiveFilterZahl,
  zustandLesen, zustandMerken,
} from "../modulNavigation.js";

const BUCHUNGEN = [
  { id: 1, artikel: "Bohrhammer Hilti", baustelle: "Erfurt Hbf", art: "Ausgabe", am: "2026-10-26", ma: "Max Müller-Muster" },
  { id: 2, artikel: "Schutzweste", baustelle: "Erfurt Hbf", art: "Rückgabe", am: "2026-10-29", ma: "Udo Rühlmuster" },
  { id: 3, artikel: "Funkgerät", baustelle: "Gera Süd", art: "Ausgabe", am: "2026-11-03", ma: "Max Müller-Muster" },
  { id: 4, artikel: "Bohrer-Satz", baustelle: "", art: "Ausgabe", am: "2026-10-27", ma: "Erika Weißmuster" },
];
const FELDER = ["artikel", "baustelle", "ma"];

describe("Suche findet — ohne Groß/klein und ohne Akzente, über mehrere Felder", () => {
  it("findet über Akzente und Großschreibung hinweg", () => {
    expect(treffer(BUCHUNGEN, { suche: "MULLER" }, { felder: FELDER }).map((b) => b.id)).toEqual([1, 3]);
    expect(treffer(BUCHUNGEN, { suche: "rühl" }, { felder: FELDER }).map((b) => b.id)).toEqual([2]);
    expect(treffer(BUCHUNGEN, { suche: "ruhl" }, { felder: FELDER }).map((b) => b.id)).toEqual([2]);
    expect(treffer(BUCHUNGEN, { suche: "weiss" }, { felder: FELDER }).map((b) => b.id)).toEqual([4]);
    expect(treffer(BUCHUNGEN, { suche: "gera sud" }, { felder: FELDER }).map((b) => b.id)).toEqual([3]);
  });
  it("jedes Wort muss irgendwo stehen, in beliebigen Feldern und beliebiger Reihenfolge", () => {
    expect(treffer(BUCHUNGEN, { suche: "erfurt bohr" }, { felder: FELDER }).map((b) => b.id)).toEqual([1]);
    expect(treffer(BUCHUNGEN, { suche: "bohr erfurt" }, { felder: FELDER }).map((b) => b.id)).toEqual([1]);
    expect(treffer(BUCHUNGEN, { suche: "bohr" }, { felder: FELDER }).map((b) => b.id)).toEqual([1, 4]);
  });
  it("leere Suche lässt alles durch; Felder dürfen Funktionen oder Pfade sein", () => {
    expect(treffer(BUCHUNGEN, { suche: "   " }, { felder: FELDER })).toHaveLength(4);
    expect(suchPasst({ a: { b: "Kränkel" } }, "krankel", ["a.b"])).toBe(true);
    expect(suchPasst({ n: 42 }, "42", [(e) => `Nr. ${e.n}`])).toBe(true);
    expect(suchPasst({ x: null }, "x", ["x"])).toBe(false);
  });
});

describe("Filter filtert", () => {
  it("ein Wert je Filter; leer heißt alle", () => {
    expect(treffer(BUCHUNGEN, { filter: { art: "Rückgabe" } }, { felder: FELDER }).map((b) => b.id)).toEqual([2]);
    expect(treffer(BUCHUNGEN, { filter: { art: "" } }, { felder: FELDER })).toHaveLength(4);
  });
  it("mehrere Werte (Mehrfachwahl) und eigene Prüfregel", () => {
    expect(filterPasst(BUCHUNGEN[2], { baustelle: ["Erfurt Hbf", "Gera Süd"] })).toBe(true);
    expect(filterPasst(BUCHUNGEN[3], { baustelle: ["Erfurt Hbf", "Gera Süd"] })).toBe(false);
    const pruefer = { offen: (e, w) => (w === "ja" ? e.art === "Ausgabe" : true) };
    expect(treffer(BUCHUNGEN, { filter: { offen: "ja" } }, { felder: FELDER, pruefer }).map((b) => b.id)).toEqual([1, 3, 4]);
  });
  it("Suche, Filter und KW wirken zusammen", () => {
    const r = treffer(BUCHUNGEN, { suche: "muller", filter: { art: "Ausgabe" }, kw: { jahr: 2026, kw: 44 } },
      { felder: FELDER, datum: "am" });
    expect(r.map((b) => b.id)).toEqual([1]);
  });
  it("Optionen mit Zähler, deutsch sortiert, Leeres nur auf Wunsch", () => {
    expect(optionenAus(BUCHUNGEN, "baustelle")).toEqual([
      { wert: "Erfurt Hbf", label: "Erfurt Hbf", anzahl: 2 },
      { wert: "Gera Süd", label: "Gera Süd", anzahl: 1 },
    ]);
    expect(aktiveFilterZahl({ a: "", b: "x", c: [], d: ["y", "z"] })).toBe(2);
  });
});

describe("Gruppierung je Baustelle und je KW, mit Zähler je Gruppe", () => {
  it("je Baustelle: deutsch sortiert, Zähler, ‚ohne Baustelle‘ zuletzt", () => {
    const g = gruppieren(BUCHUNGEN, "baustelle", { ohne: "Ohne Baustelle" });
    expect(g.map((x) => [x.label, x.anzahl])).toEqual([["Erfurt Hbf", 2], ["Gera Süd", 1], ["Ohne Baustelle", 1]]);
    expect(g[0].eintraege.map((b) => b.id)).toEqual([1, 2]);
    expect(g[2].ohne).toBe(true);
  });
  it("je KW: Schlüssel 2026-W44, neueste zuerst auf Wunsch", () => {
    const g = gruppieren(BUCHUNGEN, (b) => kwSchluessel(kwVon(b.am)), {
      label: (s) => kwLabel(s), absteigend: true });
    expect(g.map((x) => [x.schluessel, x.anzahl])).toEqual([["2026-W45", 1], ["2026-W44", 3]]);
    expect(g[1].label).toBe("KW 44 · 26.10.–01.11.2026");
  });
});

describe("KW-Schalter ◀ KW nn ▶", () => {
  it("rechnet nach ISO und nach Berliner Kalender (dates.js)", () => {
    expect(kwVon("2026-10-30")).toEqual({ jahr: 2026, kw: 44 });
    expect(kwVon("2027-01-01")).toEqual({ jahr: 2026, kw: 53 });
    expect(kwVon("2025-12-29")).toEqual({ jahr: 2026, kw: 1 });
    expect(kwVon("kein Datum")).toBe(null);
    expect(kwMontag({ jahr: 2026, kw: 44 })).toBe("2026-10-26");
    expect(kwMontag({ jahr: 2026, kw: 1 })).toBe("2025-12-29");
  });
  it("vor und zurück, auch über den Jahreswechsel (2026 hat 53 Wochen)", () => {
    expect(kwVerschieben({ jahr: 2026, kw: 44 }, 1)).toEqual({ jahr: 2026, kw: 45 });
    expect(kwVerschieben({ jahr: 2026, kw: 53 }, 1)).toEqual({ jahr: 2027, kw: 1 });
    expect(kwVerschieben({ jahr: 2027, kw: 1 }, -1)).toEqual({ jahr: 2026, kw: 53 });
    expect(kwVerschieben({ jahr: 2026, kw: 1 }, -1)).toEqual({ jahr: 2025, kw: 52 });
    expect(kwGleich({ jahr: 2026, kw: 1 }, { jahr: 2026, kw: 1 })).toBe(true);
  });
  it("inKw, Schlüssel und Beschriftung", () => {
    expect(inKw("2026-11-01", { jahr: 2026, kw: 44 })).toBe(true);
    expect(inKw("2026-11-02", { jahr: 2026, kw: 44 })).toBe(false);
    expect(inKw("2026-11-02", null)).toBe(true);
    expect(kwSchluessel({ jahr: 2026, kw: 4 })).toBe("2026-W04");
    expect(kwLabel({ jahr: 2026, kw: 53 })).toBe("KW 53 · 28.12.2026–03.01.2027");
  });
});

describe("Deutsche Zahlen und Daten", () => {
  it("Tausenderpunkt, Datum TT.MM.JJJJ, Zähler-Satz", () => {
    expect(zahlDe(1234)).toBe("1.234");
    expect(zahlDe(1234.5)).toBe("1.234,5");
    expect(datumDe("2026-10-30")).toBe("30.10.2026");
    expect(datumDe("2026-10-30T22:15:00Z")).toBe("30.10.2026");
    expect(zaehlerText({ treffer: 12, gesamt: 1200, einheit: "Buchungen" })).toBe("12 von 1.200 Buchungen");
    expect(zaehlerText({ treffer: 3, gesamt: 3, einheit: "Buchungen" })).toBe("3 Buchungen");
  });
});

describe("Zustand je Modul: Reduzierer und Merken", () => {
  it("der Reduzierer setzt, schaltet und setzt zurück", () => {
    let z = navStart({ gruppe: "baustelle" });
    z = navReduzieren(z, { typ: "suche", wert: "bohr" });
    z = navReduzieren(z, { typ: "filter", id: "art", wert: "Ausgabe" });
    z = navReduzieren(z, { typ: "filter", id: "bs", wert: "A", mehrfach: true });
    z = navReduzieren(z, { typ: "filter", id: "bs", wert: "B", mehrfach: true });
    z = navReduzieren(z, { typ: "filter", id: "bs", wert: "A", mehrfach: true });
    expect(z.filter).toEqual({ art: "Ausgabe", bs: ["B"] });
    z = navReduzieren(z, { typ: "kw", wert: { jahr: 2026, kw: 53 } });
    z = navReduzieren(z, { typ: "kwSchritt", n: 1 });
    expect(z.kw).toEqual({ jahr: 2027, kw: 1 });
    z = navReduzieren(z, { typ: "sheet", offen: true });
    expect(z.sheetOffen).toBe(true);
    z = navReduzieren(z, { typ: "zuruecksetzen", standard: { gruppe: "baustelle" } });
    expect(z.suche).toBe("");
    expect(z.filter).toEqual({});
    expect(z.gruppe).toBe("baustelle");
    expect(z.kw).toEqual({ jahr: 2027, kw: 1 });   // die Woche bleibt: Zurücksetzen löscht nur Suche und Filter
  });
  it("merkt Filter, Gruppe und KW unter app:modulnav:<modul>, nicht die Suche", () => {
    const m = new Map();
    const speicher = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) };
    zustandMerken("material", { suche: "geheim", filter: { art: "Rückgabe" }, gruppe: "baustelle", kw: { jahr: 2026, kw: 44 }, sheetOffen: true }, speicher);
    expect([...m.keys()]).toEqual([MERK_PRAEFIX + "material"]);
    expect(MERK_PRAEFIX).toBe("app:modulnav:");
    expect(m.get("app:modulnav:material")).not.toContain("geheim");
    const z = zustandLesen("material", { gruppe: "keine" }, speicher);
    expect(z).toMatchObject({ suche: "", filter: { art: "Rückgabe" }, gruppe: "baustelle", kw: { jahr: 2026, kw: 44 }, sheetOffen: false });
    expect(zustandLesen("unterkunft", { gruppe: "kw" }, speicher).gruppe).toBe("kw");
  });
  it("ein verweigerter oder kaputter Speicher fällt auf den Standard zurück, ohne Fehler", () => {
    const wirft = { getItem: () => { throw new Error("SecurityError"); }, setItem: () => { throw new Error("QuotaExceeded"); } };
    expect(() => zustandMerken("material", navStart({}), wirft)).not.toThrow();
    expect(zustandLesen("material", { gruppe: "baustelle" }, wirft).gruppe).toBe("baustelle");
    const kaputt = { getItem: () => "{nicht json", setItem: () => {} };
    expect(zustandLesen("material", { gruppe: "baustelle" }, kaputt).gruppe).toBe("baustelle");
    const fremd = { getItem: () => JSON.stringify({ filter: "falsch", kw: { jahr: "x" } }), setItem: () => {} };
    expect(zustandLesen("material", {}, fremd)).toMatchObject({ filter: {}, kw: null });
    expect(zustandLesen("material", {}, null).filter).toEqual({});
  });
  it("Standard-KW ‚heute‘ ist die laufende Woche", () => {
    const heute = kwVon(new Date());
    expect(navStart({ kw: "heute" }).kw).toEqual(heute);
  });
});
