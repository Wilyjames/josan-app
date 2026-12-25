// Z0, 25.12.2026 — den Plan sagen, wie man spricht ; jedes Fach behält seine Arbeit (Chef 14:56). Erfundene Namen.
import { afterAll, beforeAll, describe, expect, it } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
beforeAll(() => schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" }))); afterAll(() => schalterLeserSetzen(null));
import { bueroBefehl } from "../../modules/assistent/handelnBuero.js"; import { unterwegs } from "../../modules/assistent/unterwegs.js";
import { planTagZahl, tauschLeute } from "../../modules/assistent/voll1224/planRecht1225.js";
const MA = ["Bruno Probst-Probe", "Linus Tannreich", "Enno Sandmark", "Sverre Morgental", "Alba Testmann"].map((name, i) => ({ id: `m${i}`, name })), t7 = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const WELT = { data: { stammdaten: { mitarbeiter: MA, kunden: [] }, weeks: [{ monday: "2026-12-28", blocks: ["Testdorf BÜ", "Musterstadt Gbf", "Probeheim Strecke"].map((o) => ({ titles: t7((d) => (o === "Testdorf BÜ" && d === 0 ? "" : o)), days: t7(() => ({ uhrzeit: "06:00-14:00" })), pers: [] })) }] } }, JETZT = new Date("2026-12-25T09:00:00Z");
const z = (drole) => ({ welt: WELT, kontext: { drole, person: { name: "Vera Büro" } }, jetzt: JETZT });
const karte = (drole, q) => { const o = { ...z(drole), faden: [], ordre: (s) => !!bueroBefehl(s, z(drole)) }, u = unterwegs(q, o); if (u && u.f) return { f: u.f }; const b = bueroBefehl((u && u.satz) || q, z(drole)); return b ? { titel: b.titel, fremd: !!(b.buero && b.buero.fremd) } : null; };
describe("jedes Fach behält seine Arbeit", () => {
  it("Fahrzeug, Bett, Fahrt, Material gehen nicht an die Einsatzleitung", () => { for (const [d, q] of [["fuhrpark", "Tausche die Fahrzeuge von Enno Sandmark und Linus Tannreich"], ["unterkunft", "Bruno Probst-Probe zieht am 30.12. aus"], ["unterkunft", "nimm linus am 29. raus"], ["lohn", "Trag für Bruno am 28.12. acht Stunden ein"]]) { const k = karte(d, q); expect([q, !!k && !!k.fremd]).toEqual([q, false]); } });
  it("wer den Plan schreibt, bekommt die Karte des Plans", () => { for (const d of ["einsatzleiter", "master", "chefin"]) for (const q of ["nimm linus am 29. raus", "tausch montag enno gegen linus in musterstadt"]) expect([d, q, (karte(d, q) || {}).fremd]).toEqual([d, q, false]); });
  it("« tausch … gegen … » sind Leute, kein Fahrzeug", () => { const k = unterwegs("tausch montag enno gegen linus in musterstadt", { ...z("einsatzleiter"), faden: [] }); expect(k.satz).toBe("Ersetze Enno Sandmark am 28.12.2026 durch Linus Tannreich"); expect(tauschLeute("tausch den kombi 3 gegen den kombi 4", z("einsatzleiter"))).toBe(null); });
});
describe("« am 28. » ohne Monat", () => {
  it("ist der nächste solche Tag", () => {
    expect(planTagZahl("nimm linus am 29. raus", JETZT)).toBe("nimm linus am 29.12.2026 raus"); expect(planTagZahl("nimm linus am 4. raus", JETZT)).toBe("nimm linus am 04.01.2027 raus");
    expect(planTagZahl("am 31. frei", new Date("2027-01-31T20:00:00Z"))).toBe("am 31.01.2027 frei"); expect(planTagZahl("am 31. frei", new Date("2027-02-03T09:00:00Z"))).toBe("am 31.03.2027 frei");
    for (const s of ["am 29.12. raus", "am 29. Dezember raus", "am 29.12.2026 raus", "vom 2. bis 5. frei"]) expect(planTagZahl(s, JETZT)).toBe(s);
  });
  it("die Einsatzleitung wird nicht mehr nach dem Tag gefragt", () => { const u = unterwegs("nimm linus am 29. raus", { ...z("einsatzleiter"), faden: [] }); expect(u.satz).toBe("Nimm Linus Tannreich am 29.12.2026 aus dem Plan"); });
});
describe("Mitarbeiter", () => {
  it("sein Wunsch für den Plan geht an das Büro", () => { for (const [q, s] of [["plan mich montag in testdorf ein", "Schreib der Disposition: Plan mich montag in testdorf ein"], ["nimm mich am 28. aus dem plan", "Schreib der Disposition: Nimm mich am 28.12.2026 aus dem plan"]]) expect((unterwegs(q, { ...z(""), faden: [] }) || {}).satz).toBe(s); });
});
