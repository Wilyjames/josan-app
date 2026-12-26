// MA-3, 26.12.2026 — Wily versteht, wohin jemand weiter will : Smart, Team, Zwilling. Erfundene Namen.
import { describe, it, expect } from "vitest";
import { andereApp } from "../../modules/assistent/voll1224/vierApps1226.js";
const namen = ["Enno Probe", "Alba Test", "Bahnhof Muster", "Testdorf BÜ"], kurz = (s) => { const r = andereApp(s, { namen }); return r ? `${r.app}:${r.tut}:${r.sache}${r.sache === "name" ? `:${r.name}` : ""}` : "-"; };
describe("weiter in einer anderen Anwendung", () => {
  it.each([
    ["zeig mir das im zwilling", "zwilling:oeffnen:das"], ["mach des amoi im Zwilling auf", "zwilling:oeffnen:das"], ["spring damit rüber in den Zwiling", "zwilling:oeffnen:das"], ["öffne das in smart", "smart:oeffnen:das"], ["bring mich im team chat zu der sache von eben", "team:oeffnen:das"],
    ["zeig mir bahnhof muster im zwilling", "zwilling:oeffnen:name:Bahnhof Muster"], ["flieg im zwilling nach testdorf", "zwilling:oeffnen:name:Testdorf BÜ"], ["enno in team bitte", "team:oeffnen:name:Enno Probe"],
    ["smart aufmachen", "smart:oeffnen:nichts"], ["Zwilling bitte", "zwilling:oeffnen:nichts"], ["schreib das ins team", "team:schreiben:das"], ["poste das bitte in Team, damit es alle sehen.", "team:schreiben:das"],
  ])("« %s »", (s, soll) => expect(kurz(s)).toBe(soll));
});
describe("keine Bitte, die Anwendung zu wechseln", () => {
  it.each(["was hat der zwilling heute getan", "zeig mir was der zwilling gemacht hat", "stopp den zwilling sofort", "ist der zwilling an", "schalte den zwilling aus", "Bitte den Zwilling auf Automatik stellen", "zeig mir mein team", "schreib dem team: treffpunkt ist tor 2", "Schreib Alba in Team, dass der Bus vollgetankt ist", "Bitte nicht in Team posten", "sag allen im team dass der strom weg ist", "Schicht morgen abgesagt, bitte Team informieren.", "team komplett", "schick mir das smartphone", "Smart nix gehen auf mein Handy"])("« %s »", (s) => expect(kurz(s)).toBe("-"));
});
