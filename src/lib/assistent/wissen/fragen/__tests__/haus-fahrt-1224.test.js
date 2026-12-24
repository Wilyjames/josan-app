// A5 24.12.2026 : die Antworten zu Haus und Fahrt (unt-f18, unt-f19, fg-f10). Erfundene Namen und Beträge (welt-unterkunft.js, welt-fahrt.js). Heute ist Mittwoch, 16.12.2026.
import { describe, it, expect } from "vitest";
import { fragenStellen } from "../index.js";
import { welt } from "./welt.js";

const k = { drole: "unterkunft", person: { name: "Max Muster" } };
const frag = (t, aendern = null, kontext = k) => { const w = welt(), neu = {}; if (aendern) { aendern(new Proxy(neu, { get: (o, n) => o[n] || (o[n] = w.fragen[n]) }), w); w.fragen = new Proxy(w.fragen, { get: (o, n) => neu[n] || o[n] }); } return fragenStellen(t, kontext, w); };
const text = (e) => (e.refus ? e.refus.text : [e.antwort.kopf, ...e.antwort.zeilen.map((z) => z.text), e.antwort.grenze || ""].join("\n"));
const setz = (F, name, wert) => { F[name] = { wert, stand: F.unterkunft.stand }; };

describe("Ein Haus im Einzelnen (unt-f18)", () => {
  it("WLAN : aus der Notiz ; ohne Notiz ein klarer Satz, nie ein Nein", () => {
    expect(text(frag("⇢unt-f18 hat Haus Muster WLAN #ausstattung", (F) => { F.unterkunft.wert.liste[0].notiz = "WLAN vorhanden. Müll am Dienstag."; }))).toMatch(/^Haus Muster, Ausstattung: WLAN vorhanden\.\n/);
    const o = text(frag("⇢unt-f18 hat Haus Muster WLAN #ausstattung")); expect(o).toMatch(/^Haus Muster: WLAN, Küche und andere Ausstattung sind nicht eingetragen\./); expect(o).toMatch(/Notiz der Unterkunft/);
  });
  it("Einzug, Storno, Reinigung, Türcode : nicht eingetragen heißt nicht eingetragen", () => { for (const [w, s] of [["checkin", "Uhrzeit für den Einzug"], ["storno", "Stornobedingungen"], ["reinigung", "geputzt"], ["tuercode", "Türcode"]]) expect(text(frag(`⇢unt-f18 Haus Muster #${w}`)), w).toMatch(new RegExp(`^Haus Muster: .*${s}.*nicht eingetragen\\.`)); });
  it("ein gemeldetes Problem mit seinem Stand ; nicht gelesen ist kein Nein", () => {
    const P = [{ id: "p1", unterkunftId: "u1", haus: "Haus Muster", text: "Die Heizung bleibt kalt", status: "in_bearbeitung", von: "Max Muster", ts: "2026-12-14T08:00:00Z" }];
    expect(text(frag("⇢unt-f18 heizung Haus Muster schon gemeldet #mangel", (F) => setz(F, "unterkunftProbleme", P)))).toMatch(/^Haus Muster: Ja, Heizung: 1 Problem ist gemeldet und noch nicht erledigt\.\nHaus Muster: Die Heizung bleibt kalt, in Bearbeitung, gemeldet am 14\.12\.2026 von Max Muster/);
    expect(text(frag("⇢unt-f18 dusche Haus Muster schon gemeldet #mangel", (F) => setz(F, "unterkunftProbleme", P)))).toMatch(/^Haus Muster: Zu „Dusche“ ist nichts gemeldet\./);
    expect(text(frag("⇢unt-f18 heizung Haus Muster schon gemeldet #mangel", (F) => setz(F, "unterkunftProbleme", null)))).toMatch(/nicht gelesen/);
  });
  it("Betten ja, Zimmer nicht eingetragen", () => { expect(text(frag("⇢unt-f18 wie viele Zimmer hat Haus Muster #zimmer"))).toMatch(/^Haus Muster hat 4 Plätze, heute 1 belegt\.\nWie viele Zimmer es sind, ist nicht eingetragen/); });
});
describe("Nächte, Auslastung, Vergleich (unt-f19)", () => {
  it("die Nächte einer Person, bis heute", () => { expect(text(frag("⇢unt-f19 Wie viele Nächte war Max Muster im Dezember auswärts #naechte"))).toMatch(/^Dezember 2026, bis heute: Max Muster war 10 Nächte in einer Unterkunft\./); });
  it("die Auslastung zählt alle Plätze", () => { const t = text(frag("⇢unt-f19 Auslastung im Dezember #auslastung")); expect(t).toMatch(/^Dezember 2026 \(bis heute\): 13 Prozent der Betten belegt\./); expect(t).toContain("Haus Muster: 16 Prozent, 10 Nächte von 64"); });
  it("der Vergleich nennt die Personen und die Nächte ; ohne Kosten kein Betrag", () => { const t = text(frag("⇢unt-f19 was ist billiger für 4 Mann drei Wochen #vergleich")); expect(t).toMatch(/^4 Personen, 21 Nächte: Am günstigsten ist Haus Muster mit 677,42 €\./); expect(t).toContain("Haus Beispiel: keine Kosten eingetragen"); });
  it("ausgezogen oder nicht", () => { expect(text(frag("⇢unt-f19 wann ist Max Muster ausgezogen #auszug"))).toMatch(/^Max Muster ist nach den Eintragungen noch nicht ausgezogen: Haus Muster, bis Freitag, 18\.12\.2026\./); });
  it("wer die Unterkünfte nicht sieht, bekommt sie auch hier nicht", () => { expect(frag("⇢unt-f19 Auslastung #auslastung", null, { drole: "lohn", person: { name: "Max Muster" } }).refus).toBeTruthy(); });
});
describe("Die Fahrten geprüft (fg-f10)", () => {
  const f = { drole: "fahrgemeinschaft", person: { name: "Max Muster" } }, g = (t, a) => text(frag(t, a, f));
  it("die früheste, die ohne Treffpunkt, die Zahl der Autos", () => {
    expect(g("⇢fg-f10 wer fährt morgen als erster #frueheste")).toMatch(/^Donnerstag, 17\.12\.2026: Als Erster fährt Max Muster um 05:15 Uhr nach Bahnhof Muster\./);
    expect(g("⇢fg-f10 fehlt ein Treffpunkt #ohnetreffpunkt")).toMatch(/^In den nächsten 7 Tagen: Jede Fahrt hat einen Treffpunkt\./);
    expect(g("⇢fg-f10 wie viele Autos fahren morgen #anzahl")).toMatch(/^Donnerstag, 17\.12\.2026: 1 Auto fährt\./);
  });
  it("Treffpunkt einer Baustelle, Bestätigung, zwei Autos für eine Person", () => {
    expect(g("⇢fg-f10 Treffpunkt Bahnhof Muster #treffpunkt")).toMatch(/Treffpunkt Tor Nord, 05:15 Uhr\./); expect(g("⇢fg-f10 haben morgen alle Bescheid gesagt #bestaetigt")).toMatch(/Ja, die Fahrt ist bestätigt/);
    expect(g("⇢fg-f10 steht morgen jemand doppelt #doppelt")).toMatch(/Niemand steht am selben Tag in mehreren Fahrten/);
    expect(g("⇢fg-f10 steht morgen jemand doppelt #doppelt", (F) => { F.fahrtListe.wert.gemeinschaften.push({ ...F.fahrtListe.wert.gemeinschaften[0], id: "g9", baustelle: "Gleis Beispiel", fahrer: { maId: "m2", name: "Beispiel Ben" }, abfahrtZeit: "06:00" }); })).toMatch(/1 Person steht am selben Tag in mehreren Fahrten[\s\S]*Anna Musterfrau/);
  });
  it("Haus und Baustelle : die eingetragene Entfernung ; keine : kein erfundener Weg", () => {
    expect(g("⇢fg-f10 wie lange von Haus Muster bis Bahnhof Muster #weg", (F) => { F.unterkunft.wert.liste[0].entfernungKm = 25; })).toMatch(/^Von Haus Muster nach Bahnhof Muster sind es 25 km, etwa 30 Minuten\./);
    expect(g("⇢fg-f10 wie lange von Haus Muster bis Gleis Beispiel #weg")).toMatch(/noch nicht berechnet/);
  });
  it("ohne Tag die nächste Fahrt der Person", () => { expect(g("⇢fg-f1 wo steigt Anna Musterfrau ein")).toMatch(/Anna Musterfrau fährt um 05:15 Uhr mit Max Muster[\s\S]*Treffpunkt: Tor Nord/); });
});
it("Belegungsliste für einen Monat : jeder Aufenthalt, der ihn berührt, mit Anfang und Ende", () => { const t = text(frag("⇢unt-f3 Wer wohnt in welcher Unterkunft im Dezember")); expect(t).toMatch(/^Dezember 2026.*Person/); expect(t).toMatch(/Haus Muster: Max Muster, \d\d\.\d\d\.\d{4} bis 18\.12\.2026/); });
