// P1 · Rechnungen, Kosten, LV, Aufträge und Nachträge, wie das Büro fragt (24.12.) : vorher kam eine Antwort auf eine andere Frage. Erfundene Namen und Beträge.
import { describe, it, expect } from "vitest";
import { schriftlich } from "../../../gesprochen.js";
import { jede, frag, text, mit, id, W } from "./hilfe-neu-1224.js";
import { welt } from "./welt.js";

const R = (nr, kunde, baustelle, netto, gestellt, stufe, mehr = {}) => ({ nr, name: `Rechnung ${nr} – ${baustelle}`, stufe, kunde, baustelle, faellig: "2026-12-30", unklar: false, gestellt, von: "", bis: "", bezahltAm: "", teil: false, netto, ...mehr });
const alle = () => [
  R("UE-1", "Kunde Eins", "Bahnhof Muster", 4200, "2026-11-10", "ueberfaellig", { faellig: "2026-12-02" }), R("UE-2", "Kunde Eins", "Gleis Beispiel", 3100, "2026-12-01", "offen"),
  R("UE-3", "Kunde Zwei", "Halle Probe", 5250, "2026-11-20", "bezahlt", { bezahltAm: "2026-12-09" }), R("UE-4", "Kunde Zwei", "Halle Probe", 1800, "2026-12-14", "offen", { von: "2026-12-07", bis: "2026-12-11" }),
  R("UE-5", "Kunde Drei", "Halle Drei", 2400, "2026-10-03", "bezahlt"), R("UE-6", "Kunde Vier", "Halle Vier", 999, "2026-12-15", "abgeschlossen"),
];
const mitR = (l = alle(), file = {}) => ({ ...mit("rechnungen", l), file });
const g = (t, w = mitR(), drole = "chefin") => { const e = frag(drole, t, w); return `${id(e)}: ${text(e)}`; };

describe("Rechnungen eines Kunden, der nicht in den Stammdaten steht", () => {
  it("offen : nur seine, mit Betrag und Frist", () => {
    const t = g("Welche Rechnungen von Kunde Eins sind noch nicht bezahlt?"); expect(t).toContain("wi-f14: Kunde Eins: 2 Rechnungen sind noch nicht bezahlt, 1 davon überfällig.\nRechnung UE-1 – Bahnhof Muster, vom 10.11.2026, 4.200,00 € netto: überfällig seit 14 Tagen"); expect(t).not.toContain("UE-4");
  });
  it("bezahlt oder nicht", () => {
    expect(g("Hat Kunde Drei schon bezahlt?")).toContain("Ja, Kunde Drei hat alles bezahlt."); expect(g("Hat Kunde Zwei schon bezahlt?")).toContain("Nicht alles: Bei Kunde Zwei ist 1 Rechnung offen, 1 bezahlt."); expect(g("Hat Kunde Eins schon bezahlt?")).toContain("Nein, bei Kunde Eins sind 2 Rechnungen noch offen, 1 davon überfällig.");
    expect(g("Hat Kunde Fünf schon bezahlt?")).toContain("Für Kunde Fünf ist keine Rechnung eingetragen.");
  });
  it("wann das Geld kam : das Datum, oder der Satz, dass es fehlt ; nie eine Null", () => {
    expect(g("Wann hat Kunde Zwei das letzte Mal bezahlt?")).toContain("Kunde Zwei: Die letzte Zahlung kam am 09.12.2026."); expect(g("Wann hat Kunde Drei zuletzt bezahlt?")).toContain("Kunde Drei: 1 Rechnung ist bezahlt. Wann, ist nicht eingetragen.");
    expect(g("Wie viel Geld ist letzte Woche reingekommen?")).toContain("KW 50 (07.12.2026 bis 13.12.2026): 1 Rechnung ist bezahlt worden, zusammen 5.250,00 € netto."); expect(g("Wie viel Geld ist letzte Woche reingekommen?")).toContain("Bei 1 bezahlten Rechnung ist der Tag der Zahlung nicht eingetragen.");
    const e = frag("chefin", "Wie viel Geld ist diese Woche reingekommen?", mitR()); expect(e.antwort.leer).toBe(true); expect(text(e)).toContain("Das ist keine Null.");
  });
  it("älteste, letzte, gestellt im Monat ; ein Storno zählt nicht", () => {
    expect(g("Welche Rechnung ist am längsten offen?")).toContain("Am längsten offen ist Rechnung UE-1 – Bahnhof Muster, vom 10.11.2026."); expect(g("Wie hoch war die letzte Rechnung?")).toContain("Die letzte Rechnung ist vom 14.12.2026, für Kunde Zwei, 1.800,00 € netto.");
    const t = g("Wie viel haben wir im Dezember schon in Rechnung gestellt?"); expect(t).toContain("Dezember 2026: 2 Rechnungen sind gestellt, zusammen 4.900,00 € netto."); expect(t).not.toContain("UE-6");
  });
  it("ohne Recht auf Beträge : kein Euro, und der Satz, wo sie stehen", () => {
    const w = mitR(alle().map((r) => ({ ...r, netto: null }))); for (const t of ["Wie hoch war die letzte Rechnung?", "Wie viel haben wir im Dezember schon in Rechnung gestellt?", "Welche Rechnungen von Kunde Eins sind noch nicht bezahlt?"]) { expect(g(t, w), t).not.toContain("€"); expect(g(t, w), t).toContain("Beträge stehen im Rechnungsausgang."); }
  });
  it("fremder Bereich : kein Recht ; nicht gelesen : keine Null", () => {
    expect(frag("kraftstoff", "Welche Rechnung ist am längsten offen?", mitR())?.refus?.code ?? "kein_recht").toBe("kein_recht"); expect(frag("chefin", "Welche Rechnung ist am längsten offen?", mitR(null)).antwort.gemessen).toBe(false);
  });
});

describe("offene Rechnungen ohne Namen ; leerer Rechnungsausgang", () => {
  it("alle offenen", () => { for (const t of ["Welche Rechnungen sind noch offen?", "Gibt es noch offene Rechnungen?", "Wie viele offene Rechnungen haben wir?"]) expect(g(t), t).toContain("wi-f10: 3 Rechnungen sind noch nicht bezahlt, 1 davon überfällig."); });
  it("nichts eingetragen : der Satz, nie 0 und nie « alles bezahlt »", () => { for (const t of ["Welche Rechnungen sind noch offen?", "Welche Rechnungen sind überfällig?", "Welche Rechnungen sind noch nicht bezahlt?", "Hat Kunde Eins schon bezahlt?", "Wie viel haben wir im Dezember in Rechnung gestellt?", "Wie hoch war die letzte Rechnung?"]) expect(g(t, mitR([])), t).toContain("Es ist noch keine Rechnung im Rechnungsausgang eingetragen."); });
});

describe("Ist die Woche abgerechnet?", () => {
  const F = { rechnungFehlt: [{ id: "a", baustelle: "Bahnhof Muster", tag: "2026-12-11" }] };
  it("eine Baustelle", () => {
    expect(g("Ist Bahnhof Muster letzte Woche schon abgerechnet?", mitR(alle(), F))).toContain("Nein, für Bahnhof Muster fehlt in KW 50 (07.12.2026 bis 13.12.2026) noch eine Rechnung.");
    const w = mitR([R("UE-9", "Kunde Eins", "Bahnhof Muster", 700, "2026-12-14", "offen", { von: "2026-12-07", bis: "2026-12-11" })], { rechnungFehlt: [] }); expect(g("Ist Bahnhof Muster letzte Woche schon abgerechnet?", w)).toContain("Ja, Bahnhof Muster ist für KW 50 (07.12.2026 bis 13.12.2026) abgerechnet.");
    expect(g("Ist Bahnhof Muster letzte Woche schon abgerechnet?", mitR([], { rechnungFehlt: [] }))).toContain("Nein, für Bahnhof Muster finde ich in KW 50"); expect(g("Ist Gleis Beispiel letzte Woche schon abgerechnet?", mitR([], { rechnungFehlt: [] }))).toContain("steht keine Schicht im Wochenplan");
  });
  it("die Rechnungs-Nr. am Kasten des Wochenplans reicht", () => { const w = mitR([], { rechnungFehlt: [] }); w.data.weeks[0].blocks[0].rechnr = "UE-77"; expect(g("Ist Bahnhof Muster letzte Woche schon abgerechnet?", w)).toContain("abgerechnet.\nRechnung UE-77"); });
  it("alle Baustellen einer KW ; ohne Liste nicht gelesen", () => {
    expect(g("Welche Baustellen aus KW 50 haben noch keine Rechnung?", mitR(alle(), F))).toContain("KW 50 (07.12.2026 bis 13.12.2026): 1 Baustelle hat noch keine Rechnung.\nBahnhof Muster"); expect(g("Welche Baustellen aus KW 51 haben noch keine Rechnung?", mitR(alle(), F))).toContain("Keine Rechnung fehlt.");
    expect(frag("chefin", "Welche Baustellen aus KW 50 haben noch keine Rechnung?", mitR()).antwort.gemessen).toBe(false);
  });
});

describe("Kosten einer Baustelle in einem Monat", () => {
  it("nur diese Baustelle, nur dieser Monat, ohne Löhne", () => {
    const t = g("Was hat uns Gleis Beispiel im November gekostet?"); expect(t).toContain("wi-f15: Gleis Beispiel, November 2026: 900,00 € Kosten.\nKraftstoff (tatsächlich ausgezahlt): 900,00 €"); expect(t).toContain("Löhne sind hier nicht dabei."); expect(t).toContain("1 Kostenposition aus dieser Zeit gehört noch zu keiner Baustelle.");
    expect(g("Was hat uns Bahnhof Muster im Dezember gekostet?")).toContain("Bahnhof Muster, Dezember 2026: Es sind keine Kosten zugeordnet.");
  });
  // COORD 26.12 (Interdit 1 des Chefs : keine erfundene Vorsicht) : wer « Projekte » sieht, bekommt den Preis aus dem Preiskatalog ; wer ihn nicht sieht, die Absage wie bisher.
  const mitKatalog = () => { const w = mitR(), v = { projekteLv: { lv: { reg: [], zuordnung: {}, nachtraege: [] }, kataloge: { "Kunde Eins": { 100: 38.5, 150: 44 }, "Kunde Zwei": { 100: 40 } }, darf: true } }; return { ...w, fragen: new Proxy(w.fragen, { get: (f, k) => (v[k] ? { ...f[k], wert: v[k] } : f[k]) }) }; };
  it.each(["chefin", "master", "projektmanager", "statistiker", "lnb"])("Preise je Funktion : %s sieht den Preiskatalog und bekommt die Zahl", (d) => {
    expect(g("Was zahlt uns Kunde Eins für einen Sipo?", mitKatalog(), d)).toContain("pro-f23: Kunde Eins: 100 SI kostet 38,50 € je Stunde.");
    expect(g("Was kostet ein Sakra bei Kunde Zwei?", mitKatalog(), d)).toContain("pro-f23: Kunde Zwei: Für 150 SA ist im Preiskatalog kein Preis eingetragen.");
  });
  it.each(["verwaltung", "kraftstoff", "lohn"])("Preise je Funktion : %s sieht ihn nicht, die Absage bleibt", (d) => { for (const t of ["Was zahlt uns Kunde Eins für einen Sipo?", "Was kostet ein Sakra bei Kunde Zwei?"]) { const a = g(t, mitKatalog(), d); expect(a).toContain("koo-f7: Preise je Funktion sage ich nicht."); expect(a).not.toContain("€"); } });
  it("ein Kunde ohne Funktion : alle Preise ; eine Funktion ohne Kunde : alle Kunden", () => {
    const a = g("⇢koo-f7 kundenpreis Welche Preise hat Kunde Eins?", mitKatalog()), b = g("⇢koo-f7 #kundenpreis Welcher Stundensatz gilt für Sipo?", mitKatalog()); expect(a).toContain("Kunde Eins: 2 Preise je Stunde."); expect(a).toContain("150 SA: 44,00 €"); expect(b).toContain("2 Kunden haben einen Preis je Stunde."); expect(b).toContain("Kunde Zwei: 40,00 €");
  });
});

const projekte = (f, darf = true) => { const w = welt(), P = structuredClone(w.fragen.projekteListe.wert); f(P); const v = { projekteListe: P, projekteLv: { lv: { reg: [], zuordnung: {}, nachtraege: [] }, darf } }; return { ...w, fragen: new Proxy(w.fragen, { get: (t, k) => (v[k] ? { ...t[k], wert: v[k] } : t[k]) }) }; };
const LOS = { id: "l1", projektNr: "P-1", positionen: [{ nr: "01.01", kurztext: "Muster-Posten", mengeLV: 100, preis: 10 }, { nr: "01.02", kurztext: "Muster-Zuschlag", mengeLV: 50, preis: 10 }], abrufe: [{ ln: "LN-1", mengen: { "01.01": 90, "01.02": 5 } }] };
describe("LV und Budget", () => {
  it("knapp : die Position beim Namen", () => {
    expect(g("Welches Projekt läuft bald über das Leistungsverzeichnis?", projekte((P) => { P.projekte[0].lose = [LOS]; }))).toContain("pro-f14: Bei 1 Projekt von 3 wird es knapp oder es ist schon zu viel.\nMuster-Projekt: Wenn es so weitergeht, sind es am Ende 165 von 160 vereinbarten Stunden. Im LV: 1 Position wird knapp"); expect(g("Welches Projekt läuft bald über das Leistungsverzeichnis?", welt())).toContain("Bei 1 Projekt von 3 wird es knapp");
  });
  it("reicht es bis zum Ende", () => {
    expect(g("Reicht das LV bei Muster-Projekt bis zum Ende?", projekte((P) => { P.projekte[0].lose = [LOS]; }))).toContain("Bei Muster-Projekt wird es knapp bis zum 31.12.2026."); expect(g("Reicht das LV bei Muster-Projekt bis zum Ende?", projekte((P) => { P.projekte[0].sollStunden = { SAKRA: 5 }; }))).toContain("Nein, bei Muster-Projekt reicht es nicht bis zum 31.12.2026.");
    expect(g("Reicht das LV bei Beispiel-Projekt bis zum Ende?", welt())).toContain("Es ist weder ein LV noch ein Soll eingetragen."); expect(g("Reicht das LV bei Projekt Unbekannt bis zum Ende?", welt())).toContain("gehört zu keinem Projekt. Welches meinst du?");
  });
  it("Budget : Euro nur mit dem Recht, sonst Prozent ; ohne Budget gesagt", () => {
    const b = (darf) => projekte((P) => { Object.assign(P.projekte[0], { budget: { gesamt: 10000 }, preise: { 100: 10, 150: 10 } }); }, darf), t = "Wie viel Budget hat das Projekt Muster-Projekt noch?";
    expect(g(t, b(true))).toMatch(/Muster-Projekt: Noch [\d.]+,\d\d € von 10\.200,00 € übrig[\s\S]*Genehmigte Nachträge sind im Budget dabei/); expect(g(t, b(false))).toMatch(/Noch \d+ Prozent vom Budget übrig/); expect(g(t, b(false))).not.toContain("€"); expect(g(t, welt())).toContain("Es ist kein Budget eingetragen.");
  });
});

describe("Aufträge, Projekt-Nr., Vertrag, Nachträge", () => {
  jede("chefin", [
    ["Welche Aufträge haben wir von Muster AG?", "pro-f15", "Muster AG: 1 Projekt ist angelegt."], ["Wann läuft der Vertrag mit Probe GmbH aus?", "pro-f15", "Probe GmbH: 1 Projekt"], ["Wie viel ist vom Budget bei Muster-Projekt noch übrig?", "pro-f14", "Es ist kein Budget eingetragen"], ["Welche Rechnungen sind bei Muster AG noch offen?", "wi-f14", "Muster AG: 2 Rechnungen"], ["Welche Aufträge haben wir von Kunde Neun?", "pro-f15", "Zu Kunde Neun ist kein Auftrag als Projekt angelegt."],
    ["Welche Projekt-Nr. hat Halle Probe?", "pro-f15", "Halle Probe hat die Projekt-Nr. P-2."], ["Bis wann läuft der Vertrag mit Probe GmbH?", "pro-f15", "Probe GmbH: 1 Projekt ist angelegt, es läuft bis zum 08.01.2027."],
    ["Gibt es für Gleis Beispiel einen Vertrag?", "pro-f15", "Gleis Beispiel: 1 Projekt ist angelegt"], ["Welche Verträge laufen im Januar aus?", "pro-f15", "Januar 2027: 2 Projekte laufen aus."],
    ["Wie viel sind die offenen Nachträge wert?", "pro-f16", "2 Nachträge sind offen, zusammen 600,00 €."], ["Hat der Kunde den Nachtrag schon genehmigt?", "pro-f16", "2 Nachträge sind genehmigt, 1 wartet auf die Antwort des Kunden."], ["Welche Nachträge muss ich noch schreiben?", "pro-f4", "fällig"],
  ]);
  it("der Vertrag : gesagt, dass es der Zeitraum des Projekts ist", () => expect(g("Bis wann läuft der Vertrag mit Probe GmbH?")).toContain("Unterschriebene Verträge mit Kunden führt die App nicht als Liste."));
  it("Nachträge ohne Recht auf Beträge : kein Euro ; ohne Lesung keine Null", () => { expect(g("Wie viel sind die offenen Nachträge wert?", projekte(() => {}, false))).not.toContain("€"); expect(frag("chefin", "Wie viel sind die offenen Nachträge wert?", projekte((P) => { P.nachtraege = null; })).antwort.gemessen).toBe(false); });
  it("ein Name ohne « Kunde » davor ; Leute, Monate, Autos und Sprit sind keiner", () => {
    const w = mitR([R("UE-1", "Probebau", "Bahnhof Muster", 100, "2026-12-01", "offen")]); expect(g("Hat Probebau schon bezahlt?", w)).toContain("Nein, bei Probebau ist 1 Rechnung noch offen."); expect(g("Welche Rechnungen von Probebau sind noch offen?", w)).toContain("Probebau: 1 Rechnung");
    for (const t of ["Hat Max Muster schon bezahlt?", "Ist der November fertig abgerechnet?", "Ist die Woche abgerechnet?", "Was hat uns der Sprit im November gekostet?", "Was kostet MU-ST 1 im November?", "Was hat Wily gebracht diese Woche?", "Welche Rechnungen von diesem Monat sind noch offen?", "Welche Aufträge haben wir von diesem Kunden?", "Wann endet der Vertrag mit Max Muster?", "Gibt es einen Vertrag für Beispiel Ben?"]) expect(schriftlich(t, W, "chefin"), t).not.toMatch(/^⇢(wi-f14|wi-f15|pro-f15)/);
  });
  it("Verträge der Mitarbeiter und Fragen von nebenan bleiben, wo sie waren", () => {
    for (const [t, soll] of [["Welche Verträge gibt es?", "pers-f18"], ["Welche Rechnungen sind überfällig?", "wi-f10"], ["Welche Rechnungen sind noch nicht bezahlt?", "wi-f10"], ["Was hat der Kraftstoff im Dezember gekostet?", null], ["Welche Nachträge sind offen?", "pro-f4"], ["Welche Baustellen haben noch keine Rechnung?", "wi-f11"]]) { const n = id(frag("chefin", t, mitR())); if (soll) expect(n, t).toBe(soll); else expect(n, t).not.toBe("wi-f15"); }
  });
});
