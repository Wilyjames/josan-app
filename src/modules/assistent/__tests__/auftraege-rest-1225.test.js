// S2 25.12.2026 — was beim Spielen aller Aufträge in der App noch hängen blieb. Erfundene Personen.
import { it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
schalterLeserSetzen(() => KARTE);
const { MEM } = await import("../../../lib/storage.js"); void MEM;
const { unterwegs } = await import("../unterwegs.js"); const { bueroBefehl } = await import("../handelnBuero.js"); const { gewacht } = await import("../voll1224/kartenWache.js"); const { klarSatz } = await import("../voll1224/klarSatz1225.js");
const { istFreieFrage } = await import("../../../lib/assistent/freieSaetze1225.js"); const { typGenannt } = await import("../voll1224/personalPapier.js");
const JETZT = new Date("2026-12-25T10:00:00Z"), sieben = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const MA = [{ id: "m1", name: "Enno Sandmark" }, { id: "m2", name: "Falk Demowski" }, { id: "m3", name: "Elif Übungsberg" }, { id: "m4", name: "Arvid Brachfeld" }];
const WELT = { file: {}, wissen: {}, antraege: [], data: { stammdaten: { mitarbeiter: MA, kunden: [] }, weeks: [{ tag: "21.12-27.12.26", monday: "2026-12-21", blocks: [{ titles: sieben(() => "Modellingen Hbf"), days: sieben(() => ({ uhrzeit: "07:00-15:00" })), pers: [{ perDay: sieben(() => ({})) }] }] }] } };
const K = (drole) => ({ drole, person: { name: "Eva Probe" } }), o = (drole, faden = []) => ({ welt: WELT, kontext: K(drole), jetzt: JETZT, faden, ordre: (s) => !!bueroBefehl(s, { welt: WELT, kontext: K(drole), jetzt: JETZT }), kennt: () => false }), u = (q, drole, faden, folge) => unterwegs(q, o(drole, faden), folge);
const id = (s, drole) => ((bueroBefehl(s, { welt: WELT, kontext: K(drole), jetzt: JETZT }) || {}).buero || {}).id;
beforeEach(() => { schalterLeserSetzen(() => KARTE); for (const k of ["josan:zwilling_eins_1223", "assistent:handeln_1221"]) KARTE[k] = "an"; });
it("« Enno ist heute krank », dann « Ja, eintragen » : die Karte, nicht noch einmal dieselbe Frage", () => {
  const a = u("Enno Sandmark ist heute krank", "verwaltung"); expect(a.f.vorschlaege[0].text).toBe("Ja, eintragen"); const faden = [{ text: "Enno Sandmark ist heute krank", f: a.f }], b = u("Ja, eintragen", "verwaltung", faden);
  expect(b.satz).toBe("Trag eine Krankmeldung für Enno Sandmark ein am 25.12.2026"); expect(u(b.satz, "verwaltung", faden, true)).toBeNull(); expect(id(b.satz, "verwaltung")).toBe("krank_eintragen");
});
it("eine Schulung heißt, wie sie gesagt wurde, nicht wie die Person", () => { for (const w of ["die", "eine"]) expect(u(`Trag für Falk Demowski ${w} Schulung Brandschutz am 15.01.2027 ein`, "verwaltung").satz).toBe("Lege eine Schulung für Falk Demowski an: Brandschutz, am 15.01.2027"); });
it("eine Frage an eine Person oder eine Abteilung geht dorthin", () => {
  expect(istFreieFrage("Frag Arvid Brachfeld zur Abweichung in Probeheim: Wer hat abgesperrt?")).toBe(false); expect(istFreieFrage("Frag den Fuhrpark, ob Kombi 3 morgen frei ist")).toBe(false); expect(klarSatz("Frag Arvid Brachfeld: Wer hat abgesperrt?", "chefin")).toBe("Schick Arvid Brachfeld eine Nachricht: Wer hat abgesperrt?");
  expect(id("Frag Arvid Brachfeld zur Abweichung in Probeheim: Wer hat abgesperrt?", "qm")).toBe("nk-fragen"); expect(u("Frag den Fuhrpark, ob Kombi 3 morgen frei ist", "teamleiter")).toMatchObject({ klar: true, satz: expect.stringContaining("Frag den Fuhrpark: ") });
});
it("wer den Wochenplan nicht sieht, wird mit dem Vornamen verstanden", () => { expect(u("dr elif da kleinwaga siebe, aber bloß freitag nächschte woch", "fuhrpark")).toMatchObject({ klar: true, satz: "Gib Elif Übungsberg den Kleinwagen 7 nur am Freitag nächste woche" }); });
it("der eigene Knopf « Auf Donnerstag kopieren » geht durch die Kontrolle", () => {
  const s = "Kopiere Modellingen Hbf von Montag, den 28.12.2026 auf Donnerstag, den 31.12.2026", b = bueroBefehl(s, { welt: WELT, kontext: K("einsatzleiter"), jetzt: JETZT }); expect(b.entwurf.zeilen).toEqual(expect.arrayContaining([["Baustelle", "Modellingen Hbf"], ["Von", "28.12.2026"], ["Auf", "31.12.2026"]])); expect(gewacht([s], b, { welt: WELT, jetzt: JETZT })).toBe(b);
});
it("ein Papier mit Zusatz in Klammern wird am kurzen Namen erkannt", () => { expect(typGenannt("Lösch den Nachweis BÜP-Schein", [{ id: "a", name: "BÜP-Schein (Übung)" }, { id: "b", name: "SiPo-Schein (Übung)" }]).map((t) => t.id)).toEqual(["a"]); });
