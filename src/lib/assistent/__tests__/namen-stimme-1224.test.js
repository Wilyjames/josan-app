// FONCTIONS-2 + Z4, 24.12.2026 : was die Stimmerkennung im Gerät (Vosk) aus erfundenen Namen wirklich gemacht hat. Die Sätze stehen wörtlich auf dem Bus (fonctions2-outils/voix/noms-rates-vosk.tsv).
// Genommen wird ein Name nur, wenn ein Stück davon sicher ist und nur einer Person gehört ; sonst steht er zum Antippen da. Nie wird aus einem fremden Namen ein bekannter.
import { describe, expect, it } from "vitest";
import { namenRichten } from "../namen1224.js";
const W = { personen: ["Enno Sandmark","Alba Testmann","Bruno Probst-Probe","Linus Tannreich","Cleo Musterfeld","Dario Beispiel","Arvid Brachfeld","Elif Übungsberg","Falk Demowski","Joris Fernbach","Sverre Morgental","Ida Fantasius","Jaro Erfunden","Gesa Platzhalter","Hanno Scheinbar","Kira Vorlage","Lasse Attrappe","Mila Modellmann","Nico Versuch","Oda Skizze","Piet Entwurf","Quinn Schablone","Romy Kulisse","Silas Szenario"], baustellen: ["Musterstadt Gbf","Testdorf BÜ","Beispielhausen Bf","Probeheim Strecke","Übungstal Tunnel"], kunden: ["Kunde Eins","Kunde Zwei"], fahrzeuge: ["XX-UE 101"], haeuser: ["Haus Nord"] };
const M = { ...W, personen: ["Max Müller", "Karl Schwarzmann", "Peter Lang"] };
const R = (s, w = W) => namenRichten(s, w);

describe("die Stimme zerlegt Namen", () => {
  it.each([
    ["Plan arvid brach fällt am montag von sechs bis vierzehn uhr in test dorf ein", "Plan Arvid Brachfeld am montag von sechs bis vierzehn uhr in Testdorf BÜ ein"],
    ["Trade cleo muss der feld morgen als sicherungs posten in beispiel hausen bahnhof ein", "Trade Cleo Musterfeld morgen als sicherungs posten in Beispielhausen Bf ein"],
    ["Wer kann morgen für falk die muschi einspringen", "Wer kann morgen für Falk Demowski einspringen"],
    ["Hat linus tann reich ein gültigen", "Hat Linus Tannreich ein gültigen"],
    ["Verschiebe die schicht von da rio beispiel auf samstag", "Verschiebe die schicht von Dario Beispiel auf samstag"],
    ["Wie hoch sind die kosten für die baustelle probe heim", "Wie hoch sind die kosten für die baustelle Probeheim Strecke"],
  ])("genommen : %s", (ist, soll) => expect(R(ist)).toMatchObject({ text: soll, mehrere: null }));
  it.each([
    ["Wieviele stunden hat albert test man diese woche", "albert test man", "Alba Testmann"],
    ["Wie viele stunden hat als attest man diese woche", "als attest man", "Alba Testmann"],
    ["Genehmige den urlaub von lief übungs berg vom vierten bis zum achten januar", "lief übungs berg", "Elif Übungsberg"],
    ["Schreibe joris fern war dass er morgen am treffpunkt sein soll", "joris fern war", "Joris Fernbach"],
    ["Tausche wieder fantasie und yahoo erfunden am dienstag", "yahoo erfunden", "Jaro Erfunden"],
  ])("nur vorgeschlagen : %s", (ist, von, name) => { const r = R(ist); expect(r.mehrere).toMatchObject({ von, namen: [name], exakt: false }); expect(r.mehrere.saetze[0].ersetzen).toBe(ist.replace(von, name)); });
  it("zu weit weg : nichts geraten", () => { for (const s of ["Wo ist er nur samt mag heute eingeplant", "Der kann morgen für falsch demoskopie einspringen", "Streiche die nachtschicht am sonntag den test tester"]) expect(R(s)).toEqual({ text: s, ersetzt: [], mehrere: null }); });
  it("ein anderer Mensch mit demselben Vornamen bleibt ein anderer", () => {
    for (const s of ["Wie viele Stunden hat Max Wagner diese Woche?", "Hat Max Muster Urlaub?", "Plane Max Koch morgen ein", "Schreib max mustermann eine nachricht", "Fordere die Nachweise von Peter Becker an"]) expect(R(s, M).text).toBe(s);
  });
  it("gewöhnliche Sätze bleiben, wie sie sind", () => { for (const s of ["Spiele das Szenario Schnee durch", "Wer fällt am Montag aus?", "Die Übersetzung antwortet gerade nicht. Versuch es gleich noch einmal."]) expect(R(s, M).text).toBe(s); });
});
