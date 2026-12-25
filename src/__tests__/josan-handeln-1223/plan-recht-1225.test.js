// Z0, 25.12.2026 — Chef 13:18/13:30 : der Plan gehört der Einsatzleitung und dem Administrator. Alle anderen bekommen « weitergeben », nie eine Plan-Karte. Erfundene Namen.
import { afterAll, beforeAll, describe, expect, it } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
beforeAll(() => schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" }))); afterAll(() => schalterLeserSetzen(null));
import { bueroBefehl } from "../../modules/assistent/handelnBuero.js"; import { zweiBitten } from "../../modules/assistent/voll1224/zweiAuftraege1225.js"; import { unterwegs } from "../../modules/assistent/unterwegs.js";
import { planTagZahl, planGesprochen, planFremdWort } from "../../modules/assistent/voll1224/planRecht1225.js";
const MA = ["Bruno Probst-Probe", "Linus Tannreich", "Enno Sandmark", "Sverre Morgental", "Alba Testmann"].map((name, i) => ({ id: `m${i}`, name })), t7 = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const WELT = { data: { stammdaten: { mitarbeiter: MA, kunden: [] }, weeks: [{ monday: "2026-12-28", blocks: ["Testdorf BÜ", "Musterstadt Gbf", "Probeheim Strecke"].map((o) => ({ titles: t7((d) => (o === "Testdorf BÜ" && d === 0 ? "" : o)), days: t7(() => ({ uhrzeit: "06:00-14:00" })), pers: [] })) }] } }, JETZT = new Date("2026-12-25T09:00:00Z");
const z = (drole) => ({ welt: WELT, kontext: { drole, person: { name: "Vera Büro" } }, jetzt: JETZT });
const karte = (drole, q) => { const o = { ...z(drole), faden: [], ordre: (s) => !!bueroBefehl(s, z(drole)) }, u = unterwegs(q, o); if (u && u.f) return { f: u.f }; const b = bueroBefehl((u && u.satz) || q, z(drole)); return b ? { titel: b.titel, fremd: !!(b.buero && b.buero.fremd) } : null; };
const FREMDE = ["verwaltung", "lohn", "fuhrpark", "kraftstoff", "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm", "statistiker", "teamleiter"];
const SAETZE = ["setz enno montag auf testdorf", "leg am 31. zwei leute nach musterstadt", "tausch montag enno gegen linus in musterstadt", "plan für dienstag noch einen mehr in probeheim", "zieh sverre am montag von der baustelle ab und plan jemand anderen", "nimm linus am 29. raus", "verschieb die nachtschicht von alba auf sonntag", "mach am 29. zwei leute weniger in probeheim", "stell den plan für nächste woche fertig und gib ihn frei"];
describe("der Plan bei allen, die ihn nicht schreiben", () => {
  for (const d of FREMDE) it(`${d} : jeder Auftrag geht an die Einsatzleitung`, () => { for (const s of SAETZE) { const q = s === "nimm linus am 29. raus" && /^(?:unterkunft|fahrgemeinschaft)$/u.test(d) ? "nimm linus am 29. aus dem plan" : s; if (d === "fahrgemeinschaft" && s.startsWith("tausch")) continue;   /* « raus » allein ist dort das Bett oder die Fahrt */ expect([q, (karte(d, q) || {}).fremd]).toEqual([q, true]); } });
  it("zwei Hälften, ein Wunsch : nicht in zwei Karten geschnitten", () => { const q = "zieh sverre am montag von der baustelle ab und plan jemand anderen"; expect(zweiBitten(q, z("qm"))).toBe(null); expect(zweiBitten("trag alba heute krank ein und schick bruno eine nachricht: komm bitte", z("verwaltung"))).not.toBe(undefined); });
  it("wer plant, wird nicht weggeschickt", () => { for (const d of ["einsatzleiter", "master"]) for (const q of SAETZE) expect([d, q, !!(karte(d, q) || {}).fremd]).toEqual([d, q, false]); });
  it("« tausch … gegen … » sind Leute, kein Fahrzeug", () => { const k = unterwegs("tausch montag enno gegen linus in musterstadt", { ...z("einsatzleiter"), faden: [] }); expect(k.satz).toBe("Ersetze Enno Sandmark am 28.12.2026 durch Linus Tannreich"); });
});
describe("« am 28. » ohne Monat", () => {
  it("ist der nächste solche Tag", () => {
    expect(planTagZahl("nimm linus am 29. raus", JETZT)).toBe("nimm linus am 29.12.2026 raus"); expect(planTagZahl("nimm linus am 4. raus", JETZT)).toBe("nimm linus am 04.01.2027 raus");
    expect(planTagZahl("am 31. frei", new Date("2027-01-31T20:00:00Z"))).toBe("am 31.01.2027 frei"); expect(planTagZahl("am 31. frei", new Date("2027-02-03T09:00:00Z"))).toBe("am 31.03.2027 frei");
    for (const s of ["am 29.12. raus", "am 29. Dezember raus", "am 29.12.2026 raus", "vom 2. bis 5. frei"]) expect(planTagZahl(s, JETZT)).toBe(s);
  });
  it("die Einsatzleitung wird nicht mehr nach dem Tag gefragt", () => { const u = unterwegs("nimm linus am 29. raus", { ...z("einsatzleiter"), faden: [] }); expect(u.satz).toBe("Nimm Linus Tannreich am 29.12.2026 aus dem Plan"); });
});
describe("was kein Plan-Auftrag ist, bleibt, wo es war", () => {
  it("eine andere Karte geht vor", () => { for (const [d, q] of [["lohn", "Trag für Bruno am 28.12. acht Stunden ein"], ["unterkunft", "Sverre zieht morgen aus"]]) expect([q, (karte(d, q) || {}).fremd]).toEqual([q, false]); });
  it("Fahrzeug, Bett, Papier, Frage, Anzeige", () => { for (const s of ["tausch den kombi 3 gegen den kombi 4", "leg für montag zwei leute in das zimmer 3", "mach für morgen zwei nachrichten an enno", "gib mir den plan für nächste woche", "druck den plan für montag", "mach den plan für montag auf", "leg für testdorf montag bis mittwoch die lns an", "trag enno montag zehn stunden auf den zettel", "wer arbeitet montag in testdorf?"]) expect([s, planGesprochen(s, WELT), planFremdWort(s, { welt: WELT, jetzt: JETZT })]).toEqual([s, null, null]); });
});
describe("Mitarbeiter", () => {
  it("sein Wunsch für den Plan geht an das Büro", () => { for (const [q, s] of [["plan mich montag in testdorf ein", "Schreib der Disposition: Plan mich montag in testdorf ein"], ["nimm mich am 28. aus dem plan", "Schreib der Disposition: Nimm mich am 28. aus dem plan"]]) expect((unterwegs(q, { ...z(""), faden: [] }) || {}).satz).toBe(s); });
});
