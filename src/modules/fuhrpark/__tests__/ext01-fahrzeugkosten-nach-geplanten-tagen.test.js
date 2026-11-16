// EXT-01 · 28.10.2026 — INHABER-ENTSCHEID : les coûts d'un véhicule pèsent sur
// les chantiers AU PRORATA DE SES JOURS PLANIFIÉS (Kasten / Fuhrpark-Periode),
// le reste dans l'Umlage.
//
// Avant : Leasing, Reparatur, Versicherung, Ereignis partaient `baustelle: null`
// et TOUT le montant tombait dans la Pauschal-Umlage — le chantier où le
// véhicule a roulé payait comme celui où il n'est jamais venu.
//
// Monde : octobre 2026, MA-VT 2602 tenu par Paul toute la période (31 jours
// planifiés). Paul roule « mit Auto » 5 jours sur A ; 2 jours sur B SANS Auto
// (le Kasten ne compte pas) ; une Kraftstoff-Anfrage genehmigt le 14.10 nomme
// MA-VT 2602 et B (le cas du Bildschirmtest) → 1 jour sur B.
// Leasing 310 € le 01.10 → A 5/31 = 50 €, B 1/31 = 10 €, Umlage 25/31 = 250 €.
// Septembre : même Leasing, aucun jour planifié → 310 € restent dans l'Umlage.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fahrzeugTageImMonat, fahrzeugKostenAnteilig, fahrzeugAnteilText, fahrzeugHerkunftText } from "../kostenAnteil.js";
import { kostenAusFuhrpark } from "../../statistik/hooks.js";
import { kostenAusEreignissen, kostenAusKraftstoff } from "../../statistik/sammler.js";
import { rentabilitaetGesamt } from "../../statistik/firmenkosten.js";

const fahrzeuge = [{ id: "fz2", kennzeichen: "MA-VT 2602", mitarbeiterId: "m09" },
  { id: "fz3", kennzeichen: "MA-VT 2603" }];
const zuordnungen = [{ id: "z1", fahrzeugId: "fz2", mitarbeiterId: "m09", von: "2026-10-01T00:00:00.000Z", bis: null }];
const mitarbeiter = [{ id: "m09", name: "Paul Kurz" }];
const tag = (iso) => new Date(iso + "T00:00:00");
const einsatz = (iso, baustelle, auto, i) => ({ id: "e" + i + iso, name: "Paul Kurz", maId: "m09", date: tag(iso),
  baustelle, auto, net: 480, wirk: { zaehlt: true, fuel: true } });
const einsaetze = [
  ...["05", "06", "07", "08", "09"].map((d, i) => einsatz("2026-10-" + d, "A", true, i)),
  einsatz("2026-10-12", "B", false, 7), einsatz("2026-10-13", "B", false, 8),
  einsatz("2026-09-15", "A", false, 9),   // septembre : un chantier existe, le véhicule n y est pas planifié
];
const anfragen = [{ id: "an1", fahrzeugId: "fz2", status: "angenommen", createdAt: "2026-10-14T08:00:00.000Z",
  schichtInfo: { baustelle: "B" } }];
const plan = { fahrzeuge, zuordnungen, anfragen, mitarbeiter };
const fp = { fahrzeuge, zuordnungen, kfzKosten: [
  { id: "k10", fahrzeugId: "fz2", art: "leasing", betrag: 310, datum: "2026-10-01" },
  { id: "k09", fahrzeugId: "fz2", art: "leasing", betrag: 310, datum: "2026-09-01" },
  { id: "k3", fahrzeugId: "fz3", art: "reparatur", betrag: 99.99, datum: "2026-10-20" },
], versicherungen: [], ereignisse: [] };
const geld = { all: einsaetze, lohnBy: {}, fuelBy: {}, erloes: {}, lohnTeileBy: {} };
const st = { alleKosten: kostenAusFuhrpark(fp), fahrzeugPlan: plan };
const sum = (l) => Math.round(l.reduce((s, p) => s + (+p.betrag || 0), 0) * 100) / 100;

describe("EXT-01 — die Tage eines Fahrzeugs im Monat", () => {
  it("Periode = geplant ; Kasten mit Auto und Anfrage = auf der Baustelle", () => {
    const t = fahrzeugTageImMonat({ ...plan, einsaetze, fahrzeugId: "fz2", monat: "2026-10" });
    expect(t.geplant).toHaveLength(31);
    expect(t.jeBaustelle).toEqual({ A: 5, B: 1 });
    expect(t.ohneBaustelle).toBe(25);
    expect(t.tage.B).toEqual(["2026-10-14"]);
  });
  it("ein Monat ohne Plan hat keinen Tag", () => {
    expect(fahrzeugTageImMonat({ ...plan, einsaetze, fahrzeugId: "fz2", monat: "2026-09" }).geplant).toHaveLength(0);
  });
});

describe("EXT-01 — Σ Anteile + Umlage = Gesamtkosten, keine Doppelzählung", () => {
  const roh = kostenAusFuhrpark(fp);
  const geteilt = fahrzeugKostenAnteilig(roh, { ...plan, einsaetze });
  it("Oktober : A 50 €, B 10 €, Umlage 250 € unter der alten id", () => {
    const k10 = geteilt.filter((p) => (p.fahrzeugAnteil || {}).ursprungId === "fuhrpark:k10");
    expect(k10.map((p) => [p.id, p.baustelle, p.betrag])).toEqual([
      ["fuhrpark:k10:fz:A", "A", 50], ["fuhrpark:k10:fz:B", "B", 10], ["fuhrpark:k10", null, 250]]);
    expect(sum(k10)).toBe(310);
    expect(k10[0].fahrzeugAnteil.tage).toEqual(["2026-10-05", "2026-10-06", "2026-10-07", "2026-10-08", "2026-10-09"]);
    expect(fahrzeugAnteilText(k10[1])).toContain("MA-VT 2602 · B · 2026-10 · Tage: 14.10.");
  });
  it("ohne geplante Tage oder ohne Fahrzeug-Plan : die Position bleibt, wie sie war", () => {
    expect(geteilt.find((p) => p.id === "fuhrpark:k09")).toEqual(roh.find((p) => p.id === "fuhrpark:k09"));
    expect(geteilt.find((p) => p.id === "fuhrpark:k3")).toEqual(roh.find((p) => p.id === "fuhrpark:k3"));
  });
  it("Σ über alle Positionen bleibt auf den Cent", () => { expect(sum(geteilt)).toBe(sum(roh)); });
  it("eine manuell zugeordnete Position wird nicht angetastet", () => {
    const g = fahrzeugKostenAnteilig(roh, { ...plan, einsaetze }, { decisions: { "fuhrpark:k10": { status: "manuell", baustelle: "Z" } } });
    expect(g.filter((p) => String(p.id).startsWith("fuhrpark:k10"))).toHaveLength(1);
  });
  it("Kfz-Ereignis (Panne) folgt derselben Regel", () => {
    const ev = kostenAusEreignissen({ fahrzeuge, ereignisse: [{ id: "ev1", fahrzeugId: "fz2", typ: "panne", kosten: 62, datum: "2026-10-20" }] });
    const g = fahrzeugKostenAnteilig(ev, { ...plan, einsaetze });
    expect(g.map((p) => [p.baustelle, p.betrag])).toEqual([["A", 10], ["B", 2], [null, 50]]);
  });
});

describe("EXT-01 — die Rentabilität je Baustelle und Monat", () => {
  const okt = rentabilitaetGesamt({ geld, st, periode: "monat", anker: new Date("2026-10-15T12:00:00") });
  const sep = rentabilitaetGesamt({ geld, st, periode: "monat", anker: new Date("2026-09-15T12:00:00") });
  const jahr = rentabilitaetGesamt({ geld, st, periode: "jahr", anker: new Date("2026-10-15T12:00:00") });
  it("Oktober : nur der ungeplante Rest (250 € + Reparatur 99,99 €) geht in die Umlage", () => {
    expect(okt.pauschal.kosten).toBe(349.99);
    const B = okt.zeilen.find((z) => z.baustelle === "B");
    expect(B.kfz).toBeGreaterThanOrEqual(10);
    expect(okt.summe.kosten).toBe(409.99);
  });
  it("die direkten Anteile tragen ihre Position « Fahrzeug »", () => {
    const A = okt.zeilen.find((z) => z.baustelle === "A");
    expect(A.kategorien.find((k) => k.kategorie === "leasing").betrag).toBeGreaterThanOrEqual(50);
  });
  it("Σ Monate = Gesamt", () => {
    expect(Math.round((okt.summe.kosten + sep.summe.kosten) * 100) / 100).toBe(jahr.summe.kosten);
    expect(jahr.summe.kosten).toBe(719.99);
  });
});

// Koordinator, 28.10 (PR #7, FRAGE 1) : « Eine Kraftstoff-Position mit `fahrzeugId`
// ohne Baustelle wird ebenfalls nach Fahrzeugtagen verteilt … Eine Position ohne
// `fahrzeugId` bleibt pauschal in der Umlage. »
describe("EXT-01 — Flottenkraftstoff (FRAGE 1)", () => {
  const fuelreq = { anfragen: [
    { id: "bf1", fahrzeugId: "fz2", status: "angenommen", besonderheit: true, createdAt: "2026-10-21T09:00:00.000Z", betragFreigegeben: 31 },
    { id: "bf2", status: "angenommen", besonderheit: true, createdAt: "2026-10-21T09:00:00.000Z", betragFreigegeben: 40 },
  ] };
  const pos = kostenAusKraftstoff(fuelreq);
  it("die Kraftstoff-Position trägt das Fahrzeug der Anfrage", () => {
    expect(pos.find((p) => p.quelleId === "bf1").fahrzeugId).toBe("fz2");
  });
  it("mit Fahrzeug : nach Fahrzeugtagen verteilt (A 5, B 1 von 31) ; ohne : pauschal", () => {
    const g = fahrzeugKostenAnteilig(pos, { ...plan, einsaetze });
    expect(g.filter((p) => p.quelleId === "bf1").map((p) => [p.baustelle, p.betrag])).toEqual([["A", 5], ["B", 1], [null, 25]]);
    expect(g.filter((p) => p.quelleId === "bf2").map((p) => [p.baustelle, p.betrag])).toEqual([[null, 40]]);
    expect(sum(g)).toBe(71);
  });
});

// Koordinator, 28.10 (PR #7, FRAGE 3) : « Die Anzeige (Klick → Fahrzeug + Tage)
// übernimmst du selbst … die Herkunft-Klicks aus S4 sind dort das Muster. »
// La Herkunft d'une cellule Sonstige nomme, pour une part de véhicule, le
// véhicule, le mois et les jours qui la fondent.
describe("EXT-01 — Klick → Fahrzeug + Tage (Herkunft S4)", () => {
  const okt = rentabilitaetGesamt({ geld, st, periode: "monat", anker: new Date("2026-10-15T12:00:00") });
  const A = okt.zeilen.find((z) => z.baustelle === "A");
  const h = A.herkunft.find((x) => x.id === "fuhrpark:k10:fz:A");
  it("die Herkunft-Zeile trägt Fahrzeug, Monat und Tage", () => {
    expect(h.spalte).toBe("sonstige");
    expect(h.fahrzeug).toMatchObject({ kennzeichen: "MA-VT 2602", monat: "2026-10", tageBaustelle: 5, tageGeplant: 31 });
    expect(h.fahrzeug.tage).toHaveLength(5);
  });
  it("der Text nennt Fahrzeug, Anteil und Tage", () => {
    expect(fahrzeugHerkunftText(h.fahrzeug)).toBe("🚗 MA-VT 2602 · 5 von 31 Fahrzeugtagen 2026-10 · Tage: 05.10., 06.10., 07.10., 08.10., 09.10.");
  });
  it("eine Umlage-Herkunft trägt kein Fahrzeug", () => {
    expect(A.herkunft.filter((x) => x.fahrzeug && !x.id.includes(":fz:"))).toEqual([]);
  });
  it("das Statistik-Fenster zeigt den Text in der Herkunft-Liste", () => {
    const src = readFileSync(new URL("../../statistik/components/StatistikBereich.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/h\.fahrzeug \? .*fahrzeugHerkunftText\(h\.fahrzeug\)/);
  });
});

// Koordinator, 28.10 02:42Z (PR #7) : « Belegdifferenz und Rückzahlung derselben
// Anfrage gehen mit (dieselbe fahrzeugId, dieselbe Regel). »
describe("EXT-01 — Belegdifferenz und Rückzahlung folgen dem Fahrzeug", () => {
  const fuelreq = {
    anfragen: [{ id: "bf3", fahrzeugId: "fz2", status: "beleg_erhalten", besonderheit: true, createdAt: "2026-10-21T09:00:00.000Z", betragFreigegeben: 62 }],
    transaktionen: [{ id: "tx3", anfrageId: "bf3" }],
    belege: [{ id: "b3", transaktionId: "tx3", status: "geprueft", belegBetrag: 93, geprueftAm: "2026-10-22T10:00:00.000Z" }],
    rueckzahlungen: [{ id: "r3", anfrageId: "bf3", status: "erledigt", betrag: 31, erledigtAm: "2026-10-23T10:00:00.000Z" }],
  };
  const pos = kostenAusKraftstoff(fuelreq);
  it("die drei Positionen der Anfrage tragen das Fahrzeug", () => {
    expect(pos.map((p) => [p.quelle, p.fahrzeugId])).toEqual([
      ["kraftstoff_anfrage", "fz2"], ["kraftstoff_belegdifferenz", "fz2"], ["kraftstoff_rueckzahlung", "fz2"]]);
  });
  it("jede wird nach Fahrzeugtagen verteilt, die Summe bleibt (62 + 31 − 31 = 62)", () => {
    const g = fahrzeugKostenAnteilig(pos, { ...plan, einsaetze });
    const je = (q) => g.filter((p) => p.quelle === q).map((p) => [p.baustelle, p.betrag]);
    expect(je("kraftstoff_belegdifferenz")).toEqual([["A", 5], ["B", 1], [null, 25]]);
    expect(je("kraftstoff_rueckzahlung")).toEqual([["A", -5], ["B", -1], [null, -25]]);
    expect(sum(g)).toBe(sum(pos));
  });
});

// Koordinator, 28.10 03:18Z (PR #7) : « Ja, die Spalte Kraftstoff bekommt den
// Herkunft-Knopf … Klick zeigt die Tankbelege/Zuordnungen, die die Zelle
// bilden, und ihre Summe = Zelleninhalt ; ohne Fix rot. » La cellule se
// remplit de DEUX sources : les positions carburant (payé) ET l'estimation
// hebdomadaire `fuelBy` là où le réel manque — les deux doivent se nommer.
describe("EXT-01 — Herkunft der Kraftstoff-Spalte", () => {
  const geldMitSchaetzung = { ...geld, fuelBy: { [einsaetze[6].id]: 12.34 } };   // B, 13.10, sans Auto : estimation seule
  const fuel = kostenAusKraftstoff({ anfragen: [{ id: "an9", status: "angenommen", createdAt: "2026-10-06T08:00:00.000Z",
    betragFreigegeben: 45.5, schichtInfo: { baustelle: "A" } }] });
  const st2 = { ...st, alleKosten: [...st.alleKosten, ...fuel] };
  const okt = rentabilitaetGesamt({ geld: geldMitSchaetzung, st: st2, periode: "monat", anker: new Date("2026-10-15T12:00:00") });
  const summeKraftstoff = (z) => Math.round(z.herkunft.filter((h) => h.spalte === "kraftstoff").reduce((s, h) => s + h.betrag, 0) * 100) / 100;
  it("A : der bezahlte Kraftstoff (Anfrage) — Summe = Zelle", () => {
    const A = okt.zeilen.find((z) => z.baustelle === "A");
    expect(A.kraftstoff).toBe(45.5);
    expect(summeKraftstoff(A)).toBe(A.kraftstoff);
  });
  it("B : die Schätzung nennt sich selbst — Summe = Zelle", () => {
    const B = okt.zeilen.find((z) => z.baustelle === "B");
    expect(B.kraftstoff).toBe(12.34);
    expect(summeKraftstoff(B)).toBe(B.kraftstoff);
    expect(B.herkunft.find((h) => h.spalte === "kraftstoff").quelle).toBe("schaetzung");
  });
  it("die Zelle Kraftstoff ist ein Herkunft-Knopf, und die Liste nennt die Spalte", () => {
    const src = readFileSync(new URL("../../statistik/components/StatistikBereich.jsx", import.meta.url), "utf8");
    expect(src).toContain('data-lbl={tt("Kraftstoff")}>{herkunftKnopf(r, "kraftstoff")}</td>');
    expect(src).toMatch(/herkunftAuf\.endsWith\("\|kraftstoff"\) \? "Kraftstoff"/);
  });
});
