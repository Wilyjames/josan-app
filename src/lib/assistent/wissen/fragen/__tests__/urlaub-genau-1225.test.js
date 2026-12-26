// A1 · Urlaub ist nur Urlaub, eine laufende Meldung ohne Entscheidung wird gesagt, ein Name in zwei Stücken bleibt ein Name (Z0, 25.12.). Erfundene Namen.
import { it, expect } from "vitest";
import { frag, text } from "./hilfe-neu-1224.js";
import { welt } from "./welt.js";
import { gehoertRichten } from "../../../gehoert1225.js";

const mit = (antraege) => ({ ...welt(), antraege }), a = (o) => ({ status: "genehmigt", name: "Max Muster", maId: "m1", createdAt: "2026-12-01T08:00:00Z", ...o });
const KRANK = a({ id: "k", typ: "krank", von: "2026-12-14", bis: "2026-12-18", status: "eingereicht" }), URLAUB = a({ id: "u", typ: "urlaub", von: "2027-01-11", bis: "2027-01-15" });
const sag = (q, l) => text(frag("verwaltung", q, mit(l)));

it("« wann hat Max Urlaub » nennt den Urlaub, nicht die Krankmeldung", () => {
  expect(sag("Wann hat Max Muster Urlaub?", [KRANK, URLAUB])).toMatch(/Max Muster: Urlaub 11\.01\.2027 bis 15\.01\.2027/);
  const nur = sag("Wann hat Max Muster Urlaub?", [KRANK]); expect(nur).toMatch(/Für Max Muster ist kein Urlaub eingetragen/); expect(nur).toMatch(/andere Abwesenheit ist eingetragen, das ist kein Urlaub/);
});
it("« bis wann ist Max krank » : die Meldung läuft, entschieden ist sie noch nicht", () => {
  const t = sag("Bis wann ist Max Muster krank?", [KRANK]); expect(t).toMatch(/18\.12\.2026/); expect(t).toMatch(/noch nicht entschieden/); expect(t).not.toMatch(/nicht abwesend gemeldet/);
});
it("« wann kommt Max wieder » nennt den Tag, an dem Max wieder da ist", () => {
  for (const q of ["Wann kommt Max Muster wieder?", "Wann ist Max Muster wieder da?", "⇢plan-f8 Bis wann ist Max Muster abwesend"]) expect(sag(q, [{ ...KRANK, status: "genehmigt" }]), q).toMatch(/Max Muster ist ab Samstag, 19\.12\.2026 wieder da/);
  expect(sag("Wann hat Max Muster wieder Urlaub?", [URLAUB])).toMatch(/Urlaub 11\.01\.2027/);
});
it("« wer hat im Januar Urlaub » nennt nur Urlaub", () => {
  const t = sag("Wer hat im Januar Urlaub?", [URLAUB, a({ id: "k2", typ: "krank", name: "Beispiel Ben", maId: "m2", von: "2027-01-12", bis: "2027-01-13" })]);
  expect(t).toMatch(/Max Muster hat Urlaub/); expect(t).not.toMatch(/Beispiel Ben:/);
});
it("Urlaubsanträge sind nur Urlaubsanträge", () => {
  const t = sag("Welche Urlaubsanträge muss ich noch genehmigen?", [KRANK, a({ ...URLAUB, status: "eingereicht" })]); expect(t).toMatch(/1 /); expect(t).not.toMatch(/14\.12\.2026/);
});
it("ein Name in zwei Stücken, nur neben dem anderen Teil desselben Namens", () => {
  const namen = ["Alba Testmann", "Dario Neuhaus"], r = (s) => gehoertRichten(s, { namen });
  expect(r("äh die alba test mann wann hat denn die urlaub")).toBe("äh die alba Testmann wann hat denn die urlaub");
  expect(r("test mann alba ist krank")).toBe("Testmann alba ist krank");
  expect(r("der dario fährt zum neu haus")).toBe("der dario fährt zum neu haus"); expect(r("mach einen test, mann")).toBe("mach einen test, mann");
});
it("« nächste wo » ist die nächste Woche, « wo » bleibt sonst die Frage nach dem Ort", () => {
  expect(gehoertRichten("wer hat nächste wo urlaub")).toMatch(/nächste Woche urlaub/i); expect(gehoertRichten("die nächste, wo ist sie")).toBe("die nächste, wo ist sie");
});
it("Überschneidungen beim Urlaub, und wer im Büro da ist", () => {
  const zwei = [URLAUB, a({ id: "b", typ: "urlaub", name: "Beispiel Ben", maId: "m2", von: "2027-01-14", bis: "2027-01-20" })], t = sag("⇢plan-f8 Urlaub überschneidet sich im Januar", zwei); expect(t).toMatch(/1 Überschneidung/); expect(t).toMatch(/Max Muster und Beispiel Ben: 14\.01\.2027 bis 15\.01\.2027/);
  expect(sag("⇢plan-f8 Urlaub überschneidet sich im Januar", [URLAUB, { ...KRANK, von: "2027-01-12", bis: "2027-01-13", name: "Beispiel Ben", maId: "m2" }])).toMatch(/Kein Urlaub überschneidet sich/);
  const b = sag("⇢pers-f13 Büro anwesend am 28.12.2026", [a({ id: "p", typ: "urlaub", name: "Muster Planerin", von: "2026-12-28", bis: "2026-12-29" })]); expect(b).toMatch(/Muster Planerin: abwesend/); expect(b).toMatch(/nicht abwesend gemeldet/); expect(b).toMatch(/Beispiel Lohn/);
});
