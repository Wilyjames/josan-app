// Z0 · 24.12.2026 — « Was wäre, wenn … nächste Woche krank ist? » : die nächste Woche, nicht « von heute bis Sonntag ». Erfundene Namen.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import * as F from "../../data/backendFlag.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { personSzenario } from "../../lib/assistent/wissen/szenario.js";
const K = { "josan:zwilling_eins_1223": "an", "josan:voll_handeln_1213": "an", "zwilling:stundenkette_1213": "an" }, vor = { ...F.readFromKarte() };
beforeEach(() => { F._readFromFuerBank(K); schalterLeserSetzen(() => K); }); afterEach(() => { F._readFromFuerBank(vor); schalterLeserSetzen(F.readFromKarte); });
const tage = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const woche = (monday, n) => ({ tag: monday, monday, blocks: [{ titles: tage((d) => (d < n ? "Bahnhof Muster" : "")), days: tage((d) => (d < n ? { uhrzeit: "06:00-14:00", anr: "1" } : {})), pers: [{ perDay: tage((d) => (d < n ? { gemeldet: "Beispiel Ben", maId: "m4", funktion: "325 BÜP" } : {})) }] }] });
const welt = { jetzt: new Date("2026-12-16T05:00:00Z"), data: { weeks: [woche("2026-12-14", 5), woche("2026-12-21", 3)], stammdaten: { mitarbeiter: [{ id: "m4", name: "Beispiel Ben" }] } } };
const frag = (text) => personSzenario("Beispiel Ben", welt, { drole: "einsatzleiter", person: { name: "Muster" } }, text);
describe("Ausfall in der nächsten Woche", () => {
  it("« nächste Woche » : Montag bis Sonntag der nächsten Woche, ihre drei Schichten ; diese Woche zählt nicht", () => {
    const a = frag("Was wäre, wenn Beispiel Ben nächste Woche krank ist?"); expect(a.kopf).toMatch(/^Ausfall Beispiel Ben \(nächste Woche, 21\.12\.2026 bis 27\.12\.2026\): .+ fallen aus, in 3 Schichten\.$/); expect(a.zeilen).toHaveLength(3);
    expect(frag("Was ist, wenn Beispiel Ben kommende Woche ausfällt?").kopf).toContain("nächste Woche, 21.12.2026 bis 27.12.2026");
  });
  it("ohne « nächste Woche » : wie bisher, von heute bis Sonntag", () => { expect(frag("Was passiert, wenn Beispiel Ben ausfällt?").kopf).toMatch(/\(von heute bis Sonntag, 20\.12\.2026\): .+ in 3 Schichten\.$/); expect(frag("").kopf).toContain("von heute bis Sonntag"); });
});
