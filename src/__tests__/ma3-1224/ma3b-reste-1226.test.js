// MA-3, 26.12.2026 (MA-3b) — richtige Karten, die die Wache festhielt, und « sag Enno, ich … ». Erfundene Namen, eigene Sätze.
import { describe, it, expect } from "vitest";
import { ganzeSache, nebensache } from "../../modules/assistent/voll1224/ganzeSache1226.js"; import { gefahrHoeren } from "../../modules/assistent/voll1224/gefahrLage1226.js"; import { unterwegsMa } from "../../modules/assistent/unterwegsMa.js";
const jetzt = new Date("2026-12-24T09:00:00Z"), namen = ["Enno Sandmark", "Bruno Probst-Probe"], ma = (s) => ganzeSache(s, { namen, jetzt });
describe("Die Karte trägt es, nur mit anderen Worten", () => {
  it("Uhrzeiten mit e, die Woche im Monat, eine Zahl vor den Hinweisen", () => {
    expect(nebensache("Ich hab von siebene bis um viere geschafft", "Ist-Zeiten melden")).toBe("Ich hab von sieben bis vier geschafft"); expect(nebensache("Urlaub in der zweiten Märzwoche bitte", "Urlaub beantragen")).toBe("Urlaub bitte");
    expect(nebensache("Mach die dreißig Meldungen auf gelesen", "Glocke leeren")).toBe("Mach die Meldungen auf gelesen"); expect(nebensache("Bitte heute Nacht nicht stören", "Nicht stören")).toBe("Bitte nicht stören"); });
  it("Mannschaft, Truppe und alle aus der Schicht sind das Team ; zwei Aufträge bleiben zwei", () => {
    for (const s of ["Schreib der Truppe, Tor 3 ist offen", "Sag allen aus der Schicht, Tor 3 ist offen", "An alle im Trupp: Tor 3 ist offen"]) expect(nebensache(s, "Nachricht an dein Team"), s).toContain("meinem Team");
    expect(nebensache("Sag allen aus der Schicht, Tor 3 ist offen, und melde es der Dispo", "Nachricht an dein Team")).toContain("allen aus der Schicht"); expect(nebensache("Schreib allen Mitarbeitern: Glatteis", "Nachricht an dein Team")).toContain("allen Mitarbeitern"); expect(nebensache("Sag der Mannschaft Bescheid", "Problem melden")).toContain("der Mannschaft"); });
});
describe("Was gemeint ist", () => {
  it("« am 28 » ohne Punkt ist ein Tag", () => { expect(ma("bestätige meine schicht am 28")).toBe("Bestätige meine Schicht am 28.12.2026"); expect(ma("bestätige meine schicht am 3")).toBe("Bestätige meine Schicht am 03.01.2027"); expect(ma("bestätige meine schicht am 45") || "").not.toMatch(/45\./u); });
  it("« sag Enno, ich … » erfährt Enno, auch mit einer Frage dahinter", () => { expect(ma("Sag Enno, ich bin fertig")).toBe("Schreib Enno: Ich bin fertig"); expect(ma("Sag Enno, ich steh am Tor, und frag ihn, ob er schon drin ist")).toBe("Schreib Enno: Ich steh am Tor. Bist du schon drin?"); expect(ma("Sag Enno, ich warte, und frag ihn, ob er kommt")).toBe("Schreib Enno: Ich warte. Kommst du?"); expect(ma("Sag mal, ich bin fertig") || "").not.toMatch(/^Schreib/u); });
  it("früher gehen und eine abgesagte Baustelle gehen an die, die es entscheiden", () => { const tl = (s) => ganzeSache(s, { drole: "teamleiter", namen, jetzt }); expect(tl("Darf ich heute eher gehen?")).toMatch(/^Weise der Einsatzleitung eine Aufgabe zu: Darf ich heute eher gehen, bis/u); expect(tl("Kann ich den Plan früher sehen") || "").not.toMatch(/Einsatzleitung/u); expect(ma("Die Schicht am Montag ist ausgefallen, was soll ich tun?")).toBe("Schreib der Disposition: Die Schicht am Montag ist ausgefallen, was soll ich tun?"); });
  it("eine fertige Nachricht ist nie der eigene Feierabend", () => { const o = { welt: null, kontext: { person: { name: "Dario Muster", maId: "m1" } }, jetzt }; expect(unterwegsMa("Schreib Enno: Ich bin fertig", o)).toBeNull(); expect(unterwegsMa("Ich bin fertig", o)).toBeTruthy(); });
});
describe("Nicht erschienen ist keine Gefahr, verschwunden am Gleis schon", () => {
  it("weit und breit", () => { for (const s of ["Von Enno weit und breit keine Spur, obwohl die Schicht längst läuft", "Von Bruno ist noch nichts zu sehen", "Von Enno keine Spur", "Keine Spur von Enno"]) expect(gefahrHoeren(s, { namen }), s).toBeNull(); for (const s of ["Von Enno keine Spur, und unten im Schacht ist alles still", "Von Enno keine Spur, er war eben noch am Gleis", "Keine Spur von Enno, er war am Gleis", "Keine Spur von Enno, er war gerade noch unten in der Grube", "Der Kranfahrer ist breit"]) expect(gefahrHoeren(s, { namen }), s).toBeTruthy(); });
});
