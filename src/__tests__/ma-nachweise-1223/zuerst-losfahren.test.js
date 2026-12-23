// MA-2 · 23.12.2026 — um 06:20, vierzig Minuten vor der Fahrt ohne Führerschein, stand unter « Als Nächstes » die PSA. Zuerst kommt, was ihn nicht losfahren lässt. Welt erfunden.
import { it, expect } from "vitest";
import { maKette, naechsterSchritt } from "../../modules/maHeute/maKette.js";
import { beiDirRechnen } from "../../modules/zwillingMa/beiDir1222.js";
const S = { datum: "2026-12-23", von: "07:00", ort: "Musterstadt Gbf", duFaehrst: true }, PSA = { id: "psa", g: 0, verb: "PSA & Kleidung bestätigen", tuer: () => {} };
const TUEV = { stand: "gesperrt", kennzeichen: "XX-UE 1", grund: "TÜV abgelaufen" }, SEH = [{ name: "Sehtest", bis: "2026-12-22", schichtTage: ["2026-12-23"], sperrt: true }];
const k = (x = {}) => maKette({ schicht: S, fahrt: null, fahrzeug: { kennzeichen: "XX-UE 1" }, fuehrerschein: { status: x.fs || "gueltig" }, unterkunft: null, material: [], dokumente: { ablauf: x.ablauf || [], unterschreiben: 0, aushaenge: 0 }, heute: "2026-12-23", jetzt: new Date(2026, 11, 23, 6, 20), wagen: x.wagen });
const beide = (kette) => [naechsterSchritt(kette, PSA, {}).verb, beiDirRechnen({ aufgaben: [PSA], glieder: kette.glieder }).naechste.verb];
it("Führerschein oder Fahrzeug zuerst, dann die PSA — in beiden Ansichten", () => {
  expect(beide(k({ fs: "fehlt" }))).toEqual(["Führerschein vorzeigen", "Führerschein vorzeigen"]);
  const [a, b] = beide(k({ fs: "abgelaufen" })); expect(a).toBe("Neuen Führerschein vorzeigen"); expect(b).toBe(a);
  expect(beide(k({ fs: "fehlt", ablauf: SEH }))).toEqual(["Führerschein vorzeigen", "Führerschein vorzeigen"]);
  const [c, d] = beide(k({ wagen: TUEV })); expect(c).toBe("Anderes Fahrzeug klären"); expect(d).toBe(c);
  expect(beiDirRechnen({ aufgaben: [PSA], glieder: k({ fs: "fehlt" }).glieder }).zeilen.map((z) => z.verb)).toEqual(["Führerschein vorzeigen", PSA.verb]);   // die PSA bleibt, gleich danach
});
it("kann er losfahren, bleibt die PSA vorn", () => {
  expect(beide(k())).toEqual([PSA.verb, PSA.verb]);
  expect(naechsterSchritt(k({ fs: "laeuft_ab" }), PSA, {}).verb).toBe(PSA.verb); expect(naechsterSchritt(k({ ablauf: SEH }), PSA, {}).verb).toBe(PSA.verb);
});
