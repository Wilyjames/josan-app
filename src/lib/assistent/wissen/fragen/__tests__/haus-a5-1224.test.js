// A5 · JOSAN, UNTERKUNFT UND FAHRGEMEINSCHAFT (24.12.2026) : Sätze, die in der montierten App die Übersicht statt der Antwort bekamen, oder keine. Erfundene Namen.
import { describe, it, expect } from "vitest";
import { jede, frag, id, text } from "./hilfe-neu-1224.js";
import { schriftlich } from "../../../gesprochen.js";
import { ausNebensatz } from "../../../../../modules/assistent/unterwegs.js";

describe("Unterkunft und Fahrgemeinschaft, wie man fragt", () => {
  jede("unterkunft", [
    ["Wer wohnt in welcher Unterkunft?", "unt-f12", "wohnt in 1 Unterkunft"], ["Welche Unterkunft läuft bald aus?", "unt-f7", "Als Nächstes endet"], ["Wann endet der Mietvertrag?", "unt-f7", "Als Nächstes endet"],
    ["Was kostet die Unterkunft im Monat?", "unt-f10", "für 1 Unterkunft"], ["Welche Angaben fehlen bei den Unterkünften?", "unt-f1", "ist der Bedarf zu klären"], ["Gibt es eine Unterkunft in der Nähe von Hanau?", "unt-f16", "Für Hanau"],
    ["Wie ist die Adresse der Unterkunft von Max Muster?", "unt-f3", "Max Muster wohnt"], ["Kündige die leere Unterkunft", "unt-f15", "noch gebraucht"], ["Welche Unterkünfte haben wir?", "unt-f16", "Insgesamt sind 2 Unterkünfte eingetragen"],
  ]);
  jede("fahrgemeinschaft", [
    ["Wer ist morgen der Fahrer?", "fg-f1", "1 Fahrt ist eingetragen"], ["Welches Auto ist überfüllt?", "fg-f5", "Kein Auto ist überfüllt"], ["Welche Fahrten passen nicht mehr zum Plan?", "fg-f3", "Planänderung"], ["Wie viele Autos brauchen wir morgen?", "fg-f9", "Auto"], ["Wie komme ich morgen zur Baustelle?", "fg-f1", "Fahrt"], ["Wann muss ich morgen los?", "fg-f1", "Fahrt"],
  ]);
  jede("unterkunft", [
    ["Wann zieht Max Muster aus?", "unt-f3", "Max Muster wohnt bis"], ["Wer kommt nächste Woche neu?", "unt-f8", ""], ["Wie lange wohnt Max Muster noch in der Unterkunft?", "unt-f3", "Max Muster wohnt bis"], ["Welche Unterkunft gehört zur Baustelle Hanau?", "unt-f16", "Für Hanau"],
    ["Gibt es Doppelbelegungen?", "unt-f2", "Kein Bett ist doppelt belegt"], ["Zeig mir die Belegung", "unt-f12", "wohnt in 1 Unterkunft"], ["Wer wohnt nächste Woche wo?", "unt-f12", ""],
  ]);
  jede("fahrgemeinschaft", [
    ["Wann fährt das Auto von Max Muster morgen los?", "fg-f1", ""], ["Wie viele Leute sitzen im Auto von Max Muster?", "nb-f5", "2 Personen sitzen"], ["Wo wird Max Muster morgen abgeholt?", "fg-f1", ""], ["Ist für morgen alles eingeteilt?", "fg-f2", "keinen Platz im Auto"], ["Gibt es morgen Fahrten ohne Fahrer?", "fg-f1", "hat einen Fahrer"],
  ]);
  it("ein Brief an eine Person steht in der Du-Form ; an ein Team bleibt der Satz", () => {
    expect(ausNebensatz("dass er am Freitag ausziehen muss", { anPerson: true })).toBe("du musst am Freitag ausziehen"); expect(ausNebensatz("dass sie morgen ihre Schuhe mitbringt", { anPerson: true })).toBe("du bringst morgen deine Schuhe mit");
    expect(ausNebensatz("dass sie später kommen", { anPerson: true })).toBe("sie kommen später"); expect(ausNebensatz("dass er morgen kommt.")).toBe("er kommt morgen");
  });
  it("« Pension Linde » ist ein Haus, nicht die Person, die Linde heißt", () => {
    const w = { personen: ["Bruno Linde", "Max Muster"], baustellen: ["Hanau"], haeuser: ["Pension Linde"] }; for (const h of [w, { ...w, haeuser: [] }]) for (const t of ["Wer wohnt in Pension Linde?", "Was kostet die Pension Linde?", "Wann endet der Vertrag von Pension Linde?"]) expect(schriftlich(t, h, "unterkunft"), t).not.toContain("Bruno");
    expect(schriftlich("Wo schläft Linde?", w, "unterkunft")).toContain("Bruno Linde");
  });
  it("die Adresse des Hauses einer Person steht nur da, wo der Bildschirm Unterkunft im Menü ist", () => {
    expect(text(frag("unterkunft", "Wie ist die Adresse der Unterkunft von Max Muster?"))).toMatch(/Adresse: /); for (const d of ["lohn", "kraftstoff", "material"]) expect((() => { const r = frag(d, "Wie ist die Adresse der Unterkunft von Max Muster?"); return (r && text(r)) || ""; })(), d).not.toMatch(/Adresse: /);
    expect(text(frag("unterkunft", "Wo schläft Max Muster?"))).not.toMatch(/Adresse: /); expect(id(frag("unterkunft", "Wo schläft Max Muster?"))).toBe("unt-f3");
  });
});
