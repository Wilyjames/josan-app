// S2 24.12 — le plan dit comme on parle : la phrase devient celle que la porte du plan lit. Monde inventé.
import { it, expect, vi } from "vitest";
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
const { kartenLuecke } = await import("../../modules/assistent/voll1224/kartenWache.js"); const { uhrzeitDort, planFrei, uhrzeitIm, funktionIm, tageIm } = await import("../../modules/assistent/voll1224/planFrei.js");
const L = ["Alba Testmann", "Bruno Probst-Probe", "Cleo Musterfeld", "Elif Übungsberg", "Enno Sandmark", "Sverre Morgental", "Dario Beispiel", "Piet Entwurf"].map((name, i) => ({ id: `m${i}`, name }));
const sieben = (t) => Array.from({ length: 7 }, () => t); const welt = { data: { stammdaten: { mitarbeiter: L }, weeks: [{ monday: "2026-12-28", blocks: [{ titles: sieben("Testdorf BÜ") }, { titles: sieben("Modellingen Hbf") }, { titles: sieben("Musterstadt Gbf") }] }] } }, jetzt = new Date("2026-12-24T12:00:00+01:00");
const f = (s) => planFrei(s, { welt, jetzt }), satz = (s) => (f(s) || {}).satz;

it("mettre quelqu'un dans le plan, dans n'importe quel ordre des mots", () => {
  const ziel = "Plane Bruno Probst-Probe am 28.12.2026 in Testdorf BÜ ein";
  for (const s of ["pack den bruno montag auf testdorf", "tu den Bruno Montag nach Testdorf rein", "Testdorf am Montag mit Bruno einplanen", "bruno soll montag nach testdorf", "Setz Bruno am Montag in Testdorf ein."]) expect(satz(s), s).toBe(ziel);
  expect(satz("Setze Enno am Donnerstag von sieben bis fünfzehn Uhr in Testdorf als Sakra ein")).toBe("Plane Enno Sandmark am 24.12.2026 von 07:00 bis 15:00 Uhr in Testdorf BÜ als SA ein");
  expect(satz("Setz Enno am 28.12. in Modellingen als SiPo ein")).toBe("Plane Enno Sandmark am 28.12.2026 in Modellingen Hbf als SI ein");
});
it("sans Baustelle : Wily demande laquelle, avec l'ordre tout prêt", () => {
  const r = f("Setze Enno am Montag von sieben bis fünfzehn Uhr als Sakra ein"); expect(r.frage).toBe("Auf welche Baustelle soll Enno Sandmark?"); expect(r.wahl.map((x) => x[0]).sort()).toEqual(["Modellingen Hbf", "Musterstadt Gbf", "Testdorf BÜ"]); expect(r.wahl[0][1]).toContain("als SA ein");
});
it("sortir quelqu'un, et le libérer un jour", () => {
  for (const s of ["Nimm Sverre am Montag aus dem Plan.", "nimm Sverre montag raus", "mach sverre montag frei hat genug gerackert"]) expect(satz(s), s).toBe("Nimm Sverre Morgental am 28.12.2026 aus dem Plan");
});
it("plusieurs jours : un ordre par jour, une seule carte", () => {
  expect(satz("elif 3 nächte modellingen mo bis mi 22 bis 6")).toBe([28, 29, 30].map((d) => `Plane Elif Übungsberg am ${d}.12.2026 von 22:00 bis 06:00 Uhr in Modellingen Hbf ein`).join(". Dann "));
  expect(tageIm("Montag und Mittwoch", jetzt)).toEqual(["2026-12-28", "2026-12-30"]);
});
it("heures en mots et fonctions", () => {
  expect(uhrzeitIm("von halb sieben bis drei")).toEqual({ von: "06:30", bis: "03:00" }); expect(uhrzeitIm("vom 28.12. bis 30.12.")).toBe(null); expect(uhrzeitIm("22 bis 6")).toEqual({ von: "22:00", bis: "06:00" });
  expect(funktionIm("dario als sa in musterstadt statt als si")).toBe("SA"); expect(funktionIm("als Sicherungsposten")).toBe("SI");
});
it("ce qui n'est pas le plan reste à son geste", () => {
  for (const s of ["Wer arbeitet am Montag in Testdorf?", "Nimm Enno den Bus 6 weg", "Trag für Enno Urlaub ein, vom 28.12. bis 30.12.", "Sag Enno, er soll Montag nach Testdorf", "Setz den Stundensatz von Enno auf 18 €", "Weise Enno Sandmark eine Aufgabe zu: Montag nach Testdorf", "cleo is krank bis freitag", "Setz Enno auf die Schulung am 14. Januar", "Enno war am Montag in Testdorf", "Tausche Enno und Elif am Montag", "Plane Alba Testmann am 28.12.2026 in Testdorf BÜ ein"]) expect(f(s), s).toBe(null);
});
it("l'un sort, l'autre entre : un ordre, ou le choix si l'autre travaille déjà ; la Baustelle et la fonction viennent du plan ; les heures d'une Schicht se lisent", () => {
  const w = { data: { stammdaten: { mitarbeiter: L }, weeks: [{ monday: "2026-12-28", blocks: [{ titles: sieben("Testdorf BÜ"), days: sieben({ uhrzeit: "06:00-14:00" }), pers: [{ perDay: sieben({ gemeldet: "Enno Sandmark", funktion: "SA" }) }] }] }] } };
  const eins = { satz: "Ersetze Enno Sandmark am 28.12.2026 durch Bruno Probst-Probe" };   // A1 25.12 : hat die neue Person dort noch keine Schicht, ist es ein Auftrag mit einem Ja
  expect(planFrei("nimm Enno Montag raus und pack Bruno dafür rein", { welt: w, jetzt })).toEqual(eins); expect(planFrei("am Montag Bruno statt Enno", { welt: w, jetzt })).toEqual(eins);
  // S2 25.12 (fund von MA-1) : wer hinter « statt » genannt ist, geht ; steht dort ein Fürwort oder nichts, geht der zuerst Genannte
  for (const t of ["bei Enno am Montag bitte Bruno statt ihm hinstellen", "für Enno am Montag Bruno stattdessen einsetzen", "statt Enno am Montag den Bruno einsetzen", "statt dem Enno am Montag Bruno nehmen", "am Montag Bruno anstatt Enno einsetzen"]) expect(planFrei(t, { welt: w, jetzt }), t).toEqual(eins);
  const beide = structuredClone(w); beide.data.weeks[0].blocks.push({ titles: sieben("Musterstadt Gbf"), days: sieben({ uhrzeit: "06:00-14:00" }), pers: [{ perDay: sieben({ gemeldet: "Bruno Probst-Probe", funktion: "SI" }) }] });
  const r = planFrei("nimm Enno Montag raus und pack Bruno dafür rein", { welt: beide, jetzt }); expect(r.wahl.map((x) => x[1])).toEqual(["Tausche Enno Sandmark und Bruno Probst-Probe am 28.12.2026", "Nimm Enno Sandmark am 28.12.2026 aus dem Plan"]);
  expect(planFrei("am Montag Bruno statt Enno", { welt: beide, jetzt }).wahl.map((x) => x[0])).toEqual(["Die beiden tauschen", "Nur Enno Sandmark herausnehmen"]);
  expect(uhrzeitDort(w, "2026-12-28", "Testdorf BÜ")).toEqual([{ von: "06:00", bis: "14:00" }]);
  const b = { titel: "Im Plan schreiben", auftrag: { id: "plan-schreiben", schritte: [{ args: { was: "plane", person: "Enno Sandmark", ort: "Testdorf BÜ", zeit: { datum: { tag: 28, monat: 12, jahr: 2026 }, roh: "28.12.2026" } } }] }, entwurf: { zeilen: [["Person", "Enno Sandmark"]] } }; const s = (h) => `Plane Enno Sandmark am 28.12.2026 ${h} in Testdorf BÜ ein`;
  expect(kartenLuecke([s("von 22:00 bis 06:00 Uhr")], b, { welt: w, jetzt }).text).toContain("06:00 bis 14:00"); expect(kartenLuecke([s("von 6 bis 14 Uhr")], b, { welt: w, jetzt })).toBe(null);
});
it("qui ne vient pas n'est jamais mis dans le plan", () => {
  expect(satz("alba kommt heut nacht nich, such mir wen und setz den gleich rein")).toBe("Such einen Ersatz für Alba Testmann am 24.12.2026"); expect(f("Enno kann am Montag nicht nach Testdorf")).toBe(null);
});
it("déjà ailleurs ce jour-là : c'est un changement ; pas de Schicht là-bas : elle se planifie d'abord", () => {
  const b = (t, wer, d = [0, 1, 2, 3, 4, 5, 6]) => ({ titles: Array.from({ length: 7 }, (_, i) => (d.includes(i) ? t : "")), days: sieben({ uhrzeit: "06:00-14:00" }), pers: [{ perDay: sieben({ gemeldet: wer, funktion: "150 SA" }) }] });
  const w = { data: { stammdaten: { mitarbeiter: L }, weeks: [{ monday: "2026-12-28", blocks: [b("Testdorf BÜ", "Enno Sandmark"), b("Modellingen Hbf", "Alba Testmann"), b("Musterstadt Gbf", "Cleo Musterfeld", [2])] }] } }, p = (s) => planFrei(s, { welt: w, jetzt });
  expect(p("tu den Enno Montag nach Modellingen rein").satz).toBe("Verschieb Enno Sandmark am 28.12.2026 nach Modellingen Hbf"); expect(p("Setz Enno am Montag in Testdorf ein").frage).toContain("schon in Testdorf BÜ");
  const r = p("Setz Enno am Montag in Musterstadt ein"); expect(r.frage).toContain("noch keine Schicht"); expect(r.wahl[0][1]).toBe("Plane Musterstadt Gbf am 28.12.2026 von 06:00 bis 14:00 Uhr mit einer SA");
  const h = p("Setz Bruno am Montag von 22 bis 6 Uhr in Testdorf als SiPo ein"); expect(h.frage).toContain("von 06:00 bis 14:00 Uhr, nicht von 22:00 bis 06:00"); expect(h.wahl.map((x) => x[1])).toEqual(["Plane Bruno Probst-Probe am 28.12.2026 in Testdorf BÜ als SI ein", "Plane Testdorf BÜ am 28.12.2026 von 22:00 bis 06:00 Uhr mit einem SI"]); expect(p("Setz Bruno am Montag von 6 bis 14 Uhr in Testdorf ein").satz).toContain("von 06:00 bis 14:00");
  expect(p("Setz Bruno am Montag in Testdorf ein").satz).toBe("Plane Bruno Probst-Probe am 28.12.2026 in Testdorf BÜ ein");
});
it("wer ersetzt ist, steht nicht mehr da ; sein Ersatz steht da (« abgerechnet als » zuerst, Wortlaut 436)", () => {
  const w = { data: { stammdaten: { mitarbeiter: L }, weeks: [{ monday: "2026-12-28", blocks: [{ titles: sieben("Testdorf BÜ"), days: sieben({ uhrzeit: "06:00-14:00" }), pers: [{ perDay: sieben({ gemeldet: "Enno Sandmark", maId: "m4", abgerechnet: "Bruno Probst-Probe", abMaId: "m1", funktion: "SA" }) }] }] }] } }, p = (s) => planFrei(s, { welt: w, jetzt });
  expect(p("Setz Bruno am Montag in Testdorf ein").frage).toContain("schon in Testdorf BÜ"); expect(p("Setz Enno am Montag in Testdorf ein").satz).toBe("Plane Enno Sandmark am 28.12.2026 in Testdorf BÜ ein");
  expect(p("am Montag Alba statt Bruno").satz).toBe("Ersetze Bruno Probst-Probe am 28.12.2026 durch Alba Testmann"); expect(p("am Montag Alba statt Enno").frage).toContain("steht am 28.12.2026 nicht im Plan");
});
