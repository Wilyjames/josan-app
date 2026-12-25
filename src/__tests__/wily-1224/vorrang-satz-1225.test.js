// S5, 25.12.2026 : die gefährlichen Karten der dritten Prüfung. Der Satz wird zu dem, was gemeint war ; was nicht genau passt, bleibt. Erfundene Namen.
import { it, describe, expect } from "vitest";
import { vorrangSatz } from "../../modules/assistent/voll1224/vorrangSatz1225.js";
import { selbstKorrektur } from "../../modules/assistent/voll1224/selbstKorrektur.js";
import { doppeltLesen, fuhrpark1225Gesten } from "../../modules/assistent/voll1224/fuhrpark1225.js";
const NAMEN = ["Joris Fernbach", "Linus Tannreich", "Piet Entwurf", "Arvid Brachfeld", "Elif Übungsberg"], WELT = { data: { stammdaten: { mitarbeiter: NAMEN.map((name, i) => ({ id: `m${i}`, name })), kunden: [] }, weeks: [] } }, JETZT = new Date("2026-12-24T09:00:00Z");
const v = (q, drole) => { const r = vorrangSatz(q, { welt: WELT, jetzt: JETZT, kontext: { drole } }); return r && (r.satz || r.kopf); };
describe("der Satz, der gemeint war", () => {
  it.each([
    ["kraftstoff", "schreib doch dem piet, oder besser gleich allen, dass die belege bis zum 30. da sein müssen", "Schick allen eine Nachricht: Die Belege müssen bis zum 30.12.2026 da sein"],
    ["kraftstoff", "schreib doch dem Piet Entwurf, oder besser gleich allen, dass die belege bis zum 30. da sein müssen", "Schick allen eine Nachricht: Die Belege müssen"],
    ["fuhrpark", "Schreib allen Fahrern, die solln die Karren vor Silvester sauber machen!", "Schreib an alle Fahrer: Bitte die Karren vor Silvester sauber machen"],
    ["fuhrpark", "Schreib allen Fahrern wann sie morgen losfahren", "Sag allen Fahrern für morgen Bescheid"],
    ["material", "Schick em Linus a Nochricht, er soll s Rottawarngerät morga früh vorbeibrenga, noi, am Mondag", "Schick Linus Tannreich eine Nachricht: Bitte das Rottenwarngerät am Montag früh vorbeibringen"],
    ["master", "mach neue Material in Katalog, Megafon, Stück, Mindestbestand fünf", "Leg einen neuen Artikel an: Megafon, Mindestbestand 5"],
    ["master", "kopier das Rolle Teamleiter und nenne Büro klein, dann mache ich Rechte selber", "Eine Rolle kopieren kann ich nicht."],
    ["teamleiter", "Ich möchte vom 11. bis 15. Januar Urlaub haben, reich das bitte ein.", "Frag die Verwaltung: Ich möchte vom 11.01.2027 bis 15.01.2027 Urlaub. Könnt ihr ihn bitte eintragen?"],
    ["unterkunft", "heizung kaputt in haus übungsblick, hat schon jemand gemeldet", "Welche Probleme sind in Haus Übungsblick gemeldet?"],
    ["unterkunft", "arvid ist noch da oder schon weg von zimmer 3", "Wo wohnt Arvid Brachfeld?"],
  ])("%s : %s", (d, q, soll) => expect(v(q, d)).toMatch(soll));
  it("was nicht genau passt, bleibt", () => { for (const q of ["Sag allen Fahrern für morgen Bescheid", "Schick Linus eine Nachricht: Komm bitte ins Büro", "Heizung kaputt in Haus Übungsblick", "Urlaub von Joris vom 4.1. bis 8.1. genehmigen", "Plan raus an alle für KW 53"]) expect(v(q, "chefin"), q).toBe(null); });
  it("« ne wart, am 13. » : der Monat bleibt", () => { expect(selbstKorrektur("mach tüv termin für bus 6 am 12. januar, ne wart, am 13.")).toBe("mach tüv termin für bus 6 am 13. januar"); expect(selbstKorrektur("Termin am 03.02.2027, nein, am 4.")).toMatch(/am 4\.0?2\.2027/u); });
});
describe("ein Schaden, zweimal gemeldet", () => {
  const F = { id: "f1", kennzeichen: "XX-UE 105", name: "Bus 6" }, E = (id, ts, m = {}) => ({ id, fahrzeugId: "f1", typ: "panne", datum: "2026-12-20", ts, beschreibung: "Kratzer hinten links", ...m });
  const les = (ereignisse) => doppeltLesen({ satz: "dat mit dem kratzer am bus 6 war doppelt schmeiß eins raus", jetzt: JETZT, welt: { ...WELT, wissen: { r_fuhrpark: { fahrzeuge: [F], ereignisse, zuordnungen: [] } } }, lesen: { rsFuhrpark: async () => ({ fahrzeuge: [F], ereignisse, zuordnungen: [] }) }, kontext: { drole: "fuhrpark" } });
  it("der Auftrag kennt den Satz, « Schaden eintragen » nicht mehr", () => { const g = fuhrpark1225Gesten({ hatWagen: () => true }, {}), k = { drole: "fuhrpark" }, s = "dat mit dem kratzer am bus 6 war doppelt schmeiß eins raus"; expect(g.filter((x) => x.re.test(s) && x.passt(s, WELT, k)).map((x) => x.id)).toEqual(["fz_doppelt"]); });
  it("die spätere Meldung geht, eine einzelne bleibt", async () => { const r = await les([E("a", "2026-12-20T08:00:00Z"), E("b", "2026-12-20T09:00:00Z")]); expect(r.schritt.args.id).toBe("b"); const n = await les([E("a", "2026-12-20T08:00:00Z")]); expect(n.schritt).toBeUndefined(); expect(n.halt).toContain("nur einmal"); });
  it("woran schon gearbeitet wird, bleibt", async () => { const r = await les([E("a", "1"), E("b", "2", { panneStatus: "in_reparatur" })]); expect(r.schritt.args.id).toBe("a"); });
});
