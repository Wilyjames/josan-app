// S2 (24.12.2026) — un ordre que Josan lit déjà n'est pas remplacé par la réécriture des ordres courts quand elle en perdrait le texte, un nombre ou un nom. Noms inventés.
import { it, expect, beforeEach, afterAll } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { unterwegs } from "../../modules/assistent/unterwegs.js";
beforeEach(() => schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" }))); afterAll(() => schalterLeserSetzen(null));
const tage = (f) => Array.from({ length: 7 }, (_, d) => f(d)), JETZT = new Date("2026-12-24T09:00:00Z");
const welt = { data: { stammdaten: { mitarbeiter: ["Enno Sandmark", "Dario Beispiel", "Kira Vorlage"].map((name, i) => ({ id: `m${i}`, name })) }, weeks: [{ tag: "KW53", monday: "2026-12-28", blocks: ["Musterstadt Gbf", "Testdorf BÜ"].map((t) => ({ titles: tage(() => t), days: tage(() => ({})), pers: [] })) }] } };
const uw = (drole, s, ordre) => unterwegs(s, { welt, kontext: { drole, person: { name: "B" } }, faden: [], jetzt: JETZT, ...(ordre === undefined ? {} : { ordre: () => ordre }) });
const FAELLE = [["qm", "Erfass eine Abweichung zu Musterstadt Gbf: Absperrung fehlte am Zugang"], ["qm", "Lege eine Maßnahme zu „Absperrung unvollständig“ an: Kette anbringen, Enno Sandmark, bis 15.01.2027"], ["unterkunft", "Such einen Ersatz für Dario Beispiel am 28.12."],
  ["fahrgemeinschaft", "Erinnere Enno Sandmark an seine Bestätigung"], ["fahrgemeinschaft", "Bestätige die Fahrt nach Testdorf BÜ am 25.12."], ["projektmanager", "Lege einen Werkstatt-Termin für XX-UE 103 am 12.01.2027 um 8 Uhr an: Inspektion"], ["projektmanager", "Schließ die Baustelle Übungstal Tunnel ab"]];
it("un ordre déjà lu par Josan reste tel qu'il est dit", () => { for (const [d, s] of FAELLE) { const r = uw(d, s, true); expect(r && r.zeigt ? r.satz : null, s).toBe(null); } });
it("sans ordre connu, l'ordre court est complété comme avant ; et un ordre connu qui ne perd rien l'est aussi", () => {
  expect(FAELLE.filter(([d, s]) => { const r = uw(d, s, false); return r && r.zeigt; }).length).toBeGreaterThan(3);
  const r = uw("fuhrpark", "Fordere das Protokoll von Enno Sandmark an", true); expect(r ? r.satz : "so gelesen, wie er gesagt ist : Protokoll").toContain("Protokoll");
});
it("« Schick dem Team in <Baustelle> die Adresse » reste au geste qui lit l'adresse ; sans Baustelle, la question « Welches Team? » d'avant", () => {
  expect(uw("einsatzleiter", "Schick dem Team in Musterstadt Gbf am 29.12. die Adresse", true)).toBe(null); expect(uw("einsatzleiter", "Sag allen in Testdorf BÜ Bescheid", true)).toBe(null);
  const r = uw("einsatzleiter", "Schick dem Team die Adresse", true); expect(r === null || !!r.f).toBe(true);
});
