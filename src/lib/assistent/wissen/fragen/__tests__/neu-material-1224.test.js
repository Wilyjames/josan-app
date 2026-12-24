// S1-FRAGEN · zwanzig neue Fragen für das Material (24.12.), wie man spricht : ein Test je Frage. Erfundene Namen.
import { describe, it, expect } from "vitest";
import { jede, frag, text, mit } from "./hilfe-neu-1224.js";
import { artikelWie } from "../leser/mehrMaterial.js";
import { mitMaterial } from "./welt-material.js";
import { welt } from "./welt.js";

const M = (f) => { const m = structuredClone(welt().fragen.material.wert); f(m); return mit("material", m); };
describe("Material", () => {
  jede("material", [
    ["wo sind die funkgeräte", "mat-f12", "GSM-R 7: nichts im Lager, 1 Stück draußen"], ["Wie viele Warnwesten haben wir noch?", "mat-f12", "Einen Artikel „Warnwesten“ gibt es im Lager nicht"], ["was muss ich morgen packen", "mat-f1", "Donnerstag, 17.12.2026"], ["Was geht am Montag raus?", "mat-f1", "Montag, 21.12.2026"], ["Wer hat das letzte Funkgerät genommen?", "mat-f12", "zuletzt am 16.12.2026 an Beispiel Ben"],
    ["Was fehlt im Lager?", "mat-f3", "Ob etwas fehlt, lässt sich so nicht sagen"], ["Welches Gerät ist kaputt?", "mat-f8", "Kein Artikel ist als defekt gebucht"], ["Was kommt heute zurück?", "mat-f13", "Keine Baustelle mit Material endet. Schon überfällig: 1"], ["Wer schuldet mir noch Material?", "mat-f11", "3 Positionen sind noch nicht zurück"], ["Welche Baustelle hat am meisten Material?", "mat-f15", "Alle 3 Baustellen haben gleich viele Artikel"],
    ["Was muss ich nachbestellen?", "mat-f7", "unter dem Mindestbestand"], ["Wann kommt die nächste Lieferung?", "koo-f7", "Einen Liefertermin für Material führt die App nicht"], ["Ist für Bahnhof Muster alles gepackt?", "mat-f3", "für Bahnhof Muster"], ["Welche Geräte müssen geprüft werden?", "mat-f8", "defekt"], ["wieviel kostet ein funkgerät", "mat-f12", "Es ist kein Preis eingetragen"],
    ["Was wurde gestern ausgegeben?", "mat-f1", "Es ist kein Material hinausgegangen"], ["Welches Material ist seit Wochen draußen?", "mat-f14", "1 Position ist seit mehr als zwei Wochen draußen"], ["Hat Max Muster noch Material?", "mat-f4", "Max Muster hat 1 Position"], ["Co trzeba przygotować na jutro?", "mat-f1", "Donnerstag, 17.12.2026"], ["Was brauchen wir für nächste Woche?", "mat-f1", "KW 52"],
  ]);
  it("ein Artikel : im Lager, auf der Baustelle, bei wem ; Mehrzahl und Endung stören nicht", () => { const t = text(frag("material", "Wo sind die Warnbaken?")); expect(t).toContain("Warnbake: 14 Stück im Lager, 6 Stück draußen"); expect(t).toContain("Bahnhof Muster: 4 Stück bei Max Muster"); expect(artikelWie([{ name: "Warnweste gelb" }, { name: "Helm" }], "Warnwesten").map((a) => a.name)).toEqual(["Warnweste gelb"]); expect(artikelWie([{ name: "Helm" }], "")).toEqual([]); });
  it("der Preis : nur, wer Beträge im Material sieht", () => { const w = M((m) => { m.inventar[1].preis = 250; }); expect(frag("material", "wieviel kostet ein funkgerät", w).antwort.kopf).toContain("GSM-R 7: 250,00 € je Stück"); expect(frag("teamleiter", "wieviel kostet ein funkgerät", w).antwort.kopf).not.toContain("250"); });
  it("zurück : der letzte Tag der Baustelle, mit der Grenze", () => { const e = frag("material", "Was kommt am Freitag zurück?"); expect(text(e)).toMatch(/Freitag, 18.12.2026: 1 Position wird frei/); expect(text(e)).toContain("GSM-R 7: 1 Stück, Gleis Beispiel, letzter Tag 18.12.2026"); expect(e.antwort.grenze).toContain("führt die App nicht"); });
  it("packen : das Material aus dem Plan ; ein Zeitraum ohne Plan ist keine Null", () => { expect(frag("material", "was muss ich heute packen", mitMaterial(welt())).antwort.kopf).toContain("1 Position ist geplant"); expect(frag("material", "Was brauchen wir im Februar?").antwort.kopf).toContain("noch keinen Wochenplan"); });
  it("nicht gelesen ist nie nichts", () => { for (const t of ["wo sind die funkgeräte", "Was kommt heute zurück?", "Welche Baustelle hat am meisten Material?", "Welches Material ist seit Wochen draußen?"]) expect(frag("material", t, mit("material", null)).antwort.gemessen, t).toBe(false); });
});
