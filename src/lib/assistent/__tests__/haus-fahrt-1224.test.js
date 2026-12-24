// A5 24.12.2026 : Unterkunft und Fahrgemeinschaft, das Thema des Satzes nennt die Frage. Sätze aus dem Examen (Z0) und eigene daneben ; erfundene Namen.
import { describe, it, expect } from "vitest";
import { schriftlich } from "../gesprochen.js";
import { hausEinsetzen } from "../gesprochenHausFahrt1224.js";

const W = { baustellen: ["Musterstadt Gbf", "Beispielhausen Bf", "Modellingen Hbf", "Übungstal Tunnel", "Testdorf BÜ", "Probeheim Strecke"], personen: ["Bruno Probst-Probe", "Linus Tannreich", "Elif Übungsberg", "Sverre Morgental", "Joris Fernbach", "Alba Testmann", "Cleo Musterfeld", "Dario Beispiel", "Enno Sandmark"], haeuser: ["Haus Übungsblick", "Pension Probe", "Wohnung Modell"], kunden: [] };
const ziel = (s, p) => { const m = /^⇢(\S+)[\s\S]*?(#[a-z]+)?$/.exec(schriftlich(s, W, p)); return m ? `${m[1]}${m[2] ? ` ${m[2]}` : ""}` : ""; };
const U = [
  ["bis wann muss ich haus übungsblick kündigen", "unt-f15"], ["was kost die pension probe pro nase und nacht", "unt-f17"], ["wer reist sonntag an", "unt-f8"], ["Hat jeder, der am Montag in Modellingen arbeitet, ein Bett?", "unt-f3"],
  ["schlüssel wohnung modell wer hat den", "unt-f14 #schluessel"], ["Welche Unterkunft liegt am nächsten an Übungstal Tunnel?", "fg-f10 #weg"], ["kann elif n einzelzimmer kriegen irgendwo ab 4.1.", "unt-f2 #einzel"], ["wer pennt mit linus im zimmer", "unt-f3"],
  ["ab wann kann man da rein morgen, pension probe", "unt-f18 #checkin"], ["Ist eine der Unterkünfte im Januar überbucht?", "unt-f2"], ["gibts da wlan und ne küche in haus übungsblick", "unt-f18 #ausstattung"], ["Wie viele Nächte war Sverre im November auswärts?", "nb-f3"],
  ["heizung wohnung modell is das schon gemeldet", "unt-f18 #mangel"], ["was is billiger für 4 mann drei wochen, pension oder wohnung", "unt-f19 #vergleich"], ["Wie war die Auslastung unserer Unterkünfte im letzten Quartal?", "unt-f19 #auslastung"], ["kann man bei der pension noch absagen für montag ohne zahlen", "unt-f18 #storno"],
  ["wo soll ich eigentlich pennen nächste woche", "unt-f3 #ich"], ["Wie viele Zimmer und Betten hat die Wohnung Modell genau?", "unt-f18 #zimmer"], ["wann war zuletzt putzen in haus übungsblick", "unt-f18 #reinigung"], ["Reisen am Mittwoch Leute ab, und wird dann etwas frei?", "unt-f8"],
  ["wie is die adresse von der pension, steh hier im dunkeln", "unt-f11"], ["is über weihnachten irgendwer in haus übungsblick", "unt-f12"], ["wann is bruno ausgezogen, der sagt donnerstag, vermieter sagt freitag", "unt-f19 #auszug"], ["Welche Mietrechnungen von Vermietern sind noch offen?", "unt-f9"],
  // eigene, nicht aus dem Examen
  ["hat die wohnung ne waschmaschine", "unt-f18 #ausstattung"], ["wo is der schlüssel für die pension", "unt-f14 #schluessel"], ["wann kann ich in der pension einchecken", "unt-f18 #checkin"], ["sind unsere häuser gut ausgelastet", "unt-f19 #auslastung"], ["mit wem wohnt elif zusammen", "unt-f3"], ["wie weit ist die pension von musterstadt weg", "unt-f16"], ["wie lange fahre ich von der pension nach musterstadt", "fg-f10 #weg"], ["wer zieht nächste woche ein", "unt-f8"], ["ist in der wohnung was kaputt gemeldet", "unt-f18 #mangel"],
];
const F = [
  ["joris wo steigt der ein", "fg-f1"], ["sind irgendwo zu viele im auto", "fg-f5 #voll"], ["Fahren am Montag zwei Autos halb leer zur selben Baustelle?", "fg-f10 #zusammenlegen"], ["Wie lange braucht man von Haus Übungsblick bis Übungstal Tunnel?", "fg-f10 #weg"], ["treffpunkt beispielhausen is das immer noch der parkplatz oder wurd das geändert", "fg-f10 #treffpunkt"],
  ["wer kann denn noch fahren am samstag", "fg-f10 #fahrerfrei"], ["Welche Wagen haben am Montag noch keinen Fahrer?", "fz-f1"], ["wieviel leute passen in kastenwagen 2", "fz-f15"], ["haben alle bescheid gesagt für morgen früh", "fg-f10 #bestaetigt"], ["wer pennt in der wohnung modell, die könnten ja zusammen los", "unt-f3"],
  ["Gibt es jemanden, der am Montag in zwei Autos gleichzeitig steht?", "fg-f10 #doppelt"], ["testdorf wieviel autos fahren da hin nächste woche", "fg-f10 #anzahl"], ["nimmt der fahrer nach musterstadt auch die absperrgitter mit oder is kein platz", "koo-f7 #ladung"], ["Bei welchen Fahrten in den nächsten Tagen fehlt noch der Treffpunkt?", "fg-f10 #ohnetreffpunkt"],
  ["alba und cleo passen die zusammen in eine fahrt am mittwoch, gleiche schicht?", "fg-f10 #zusammen"], ["dario fährt der selber oder fährt der mit", "fg-f1"], ["um wieviel uhr fährt der früheste am montag", "fg-f10 #frueheste"], ["Welche Leute wohnen in der Nähe von Enno und könnten zusammen mit ihm fahren?", "fg-f10 #zusammen"],
  ["wer fährt morgen als erster los", "fg-f10 #frueheste"], ["ist irgendein bus überfüllt", "fg-f5 #voll"], ["steht jemand doppelt in den autos", "fg-f10 #doppelt"], ["wo ist der treffpunkt für probeheim", "fg-f10 #treffpunkt"],
];
describe("Unterkunft und Fahrgemeinschaft : das Thema zählt", () => {
  it("Unterkunft", () => { expect(U.filter(([s, z]) => ziel(s, "unterkunft") !== z).map(([s, z]) => [s, z, schriftlich(s, W, "unterkunft")])).toEqual([]); });
  it("Fahrgemeinschaft", () => { expect(F.filter(([s, z]) => ziel(s, "fahrgemeinschaft") !== z).map(([s, z]) => [s, z, schriftlich(s, W, "fahrgemeinschaft")])).toEqual([]); });
  it("« die Pension » ist das einzige Haus dieser Art ; zwei davon : nichts wird geraten", () => {
    expect(hausEinsetzen("was kostet die pension", W.haeuser)).toBe("was kostet die Pension Probe"); expect(hausEinsetzen("was kostet die Pension Probe", W.haeuser)).toBe("was kostet die Pension Probe");
    expect(hausEinsetzen("was kostet die pension", [...W.haeuser, "Pension Muster"])).toBe("was kostet die pension");
  });
  it("Aufträge und andere Berufe bleiben, wie sie sind", () => {
    for (const s of ["Kündige Haus Übungsblick", "Buche die Pension Probe für Elif", "Trag ein, dass Elif den Schlüssel von der Wohnung Modell hat"]) expect(schriftlich(s, W, "unterkunft"), s).not.toMatch(/^⇢/);
    for (const [s, p] of [["Welcher Kunde ist am teuersten?", "statistiker"], ["Wer kann morgen fahren?", "chefin"], ["Wie viele Abweichungen sind doppelt?", "qm"], ["Wann ist die Rechnung fällig?", "lohn"]]) expect(schriftlich(s, W, p), s).not.toMatch(/⇢(?:unt-f1[89]|fg-f10)/);
  });
});
