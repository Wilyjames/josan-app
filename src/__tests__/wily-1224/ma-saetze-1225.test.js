// S5, 25.12.2026 : was Mitarbeiter und Teamleiter wirklich sagen, wird IHRE Karte. Erfundene Namen und Sätze.
import { it, describe, expect, vi, beforeEach } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = { "josan:zwilling_eins_1223": "an" };
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
beforeEach(() => schalterLeserSetzen(() => KARTE)); schalterLeserSetzen(() => KARTE);
const { bueroBefehl } = await import("../../modules/assistent/handelnBuero.js"), { unterwegs } = await import("../../modules/assistent/unterwegs.js"), { MA6_HINTEN } = await import("../../modules/assistent/voll1224/ma6.js"), { dingVerloren } = await import("../../modules/assistent/notfall1225.js"), { zweiBitten } = await import("../../modules/assistent/voll1224/zweiAuftraege1225.js"), { tafelSatz } = await import("../../modules/assistent/voll1224/auftragTafel1225.js");
const JETZT = new Date("2026-12-24T09:00:00Z"), t7 = (x) => Array.from({ length: 7 }, () => x), STAMM = ["Cleo Musterfeld", "Arvid Brachfeld", "Enno Sandmark"].map((name, i) => ({ id: `m${i}`, name }));
const WEEKS = ["2026-12-21", "2026-12-28"].map((monday, i) => ({ tag: `w${i}`, monday, blocks: ["Musterstadt Gbf", "Testdorf BÜ", "Übungstal Tunnel"].map((o) => ({ titles: t7(o), days: t7({ uhrzeit: "07:00-15:00" }), pers: [] })) }));
const WELT = { data: { weeks: WEEKS, stammdaten: { mitarbeiter: STAMM, kunden: [] } }, ma: { maId: "m2", name: "Enno Sandmark", stamm: STAMM, weeks: WEEKS, wochen: WEEKS } };
const id = (s) => { const b = bueroBefehl(s, { welt: WELT, jetzt: JETZT, kontext: { drole: null } }); return b && b.buero ? b.buero.id : null; }, O = { welt: WELT, jetzt: JETZT, kontext: { drole: null }, faden: [], ordre: (s) => !!id(s), karte: id };
const liest = (q) => { const u = unterwegs(q, O), satz = u ? u.satz : q; return [satz ? id(satz) : null, satz]; };
describe("der Satz wird seine Karte und verliert nichts", () => {
  it.each([
    ["sind jetzt vor ort in übungstal", "ma_vorort", "Ich bin vor Ort"],
    ["plant mich freitags nicht ein", "ma_verf_nein", "Ich bin freitags nicht verfügbar"],
    ["über weihnachten könnt ihr mich einplanen", "ma_verf_ja", "Ich kann vom 25.12.2026 bis 26.12.2026 arbeiten"],
    ["da fehlen zwei stunden bei mir am freitag", "ma_zeit_falsch", "Meine Stunden vom 18.12.2026 sind falsch: Da fehlen zwei stunden bei mir am freitag"],
    ["war bis 17 uhr da steht aber 15", "ma_zeit_falsch", "Meine Stunden sind falsch: Ich war bis 17 uhr da steht aber 15"],
    ["übergabe zum teil angekommen einer fehlt", "ma_uebergabe_teil", "Ich habe nur einen Teil vom Material bekommen: einer fehlt"],
    ["hab die warnjacke gekriegt danke", "ma_uebergabe_ja", "Ich nehme das Material an: Warnjacke"],
    ["sogs da dispo i bin wieda fit", "ma_nachricht", "Schreib der Disposition: Ich bin wieder fit"],
    ["frag mal die lohnabteilung warum weniger geld", "ma_abteilung", "frag mal die lohnabteilung warum weniger geld"],
    ["urlaub zwei wochen im august", "ma_urlaub", "Ich möchte Urlaub beantragen im August, 2 wochen"],
    ["bericht für heute alles normal keine störung", "ma_buch", "Schreib ins Bautagebuch: Für heute alles normal keine störung"],
    ["rücken kaputt ich kann nicht stehen heute frei machen", "ma_krank", "Ich bin am 24.12.2026 krank"],
  ])("%s", (q, karte, satz) => { expect(liest(q)).toEqual([karte, satz]); });
  it("eine Frage danach nimmt nichts an, und « 8 Stunden gearbeitet, der Tag fehlt » bleibt der fehlende Tag", () => { expect(id("Am 19.12. habe ich 8 Stunden in Übungstal gearbeitet, der Tag fehlt")).toBe("ma_tag_fehlt"); expect(tafelSatz("hab ich schon sicherheitsschuhe bekommen", O)).toBe(null); });
});
describe("« freitags » : jeder Tag steht auf der Karte", () => {
  const lesen = (satz, weeks = []) => MA6_HINTEN.find((g) => g.id === "ma_verf_nein").lesen({ satz, jetzt: JETZT, welt: { ma: { ...WELT.ma, weeks, wochen: weeks } }, lesen: { maBestaetigung: async () => new Map() } });
  it("die nächsten vier Freitage, geschrieben wie gezeigt", async () => { const r = await lesen("Ich bin freitags nicht verfügbar"); expect(r.schritt.args).toEqual({ tage: ["2026-12-25", "2027-01-01", "2027-01-08", "2027-01-15"], wert: "nein" }); expect(r.zeilen[0][1]).toBe("25.12.2026, 01.01.2027, 08.01.2027, 15.01.2027"); });
});
describe("ein verlorenes Ding ist kein Unfall, ein Mensch bleibt einer", () => {
  it.each([["ich habe meinen helm verloren", true], ["linus ist umgekippt schnell", false], ["ich bin vom gerüst gefallen", false]])("%s", (q, soll) => { expect(!!dingVerloren(q)).toBe(soll); });
  it("der Unfall wird nie geteilt", () => { expect(zweiBitten("bin ausgerutscht und hab mir den arm gebrochen", O)).toBe(null); expect(liest("bin ausgerutscht und hab mir den arm gebrochen")[0]).not.toBe("ma_krank"); });
});
describe("Teamleiter", () => {
  const T = { welt: { data: { weeks: WEEKS, stammdaten: { mitarbeiter: [...STAMM, { id: "x1", name: "Kira Vorlage" }, { id: "x2", name: "Lasse Attrappe" }], kunden: [] } } }, jetzt: JETZT, kontext: { drole: "teamleiter" }, faden: [] }, tid = (s) => { const b = bueroBefehl(s, T); return b && b.buero ? b.buero.id : null; }, TO = { ...T, ordre: (s) => !!tid(s) || /frag mal$/u.test(s), karte: tid };
  it("« Kira Vorlage und Lasse Attrappe » sind zwei Namen, nicht zwei Aufträge", () => { expect(zweiBitten("Buche im Haus Übungsblick ein Bett für Kira Vorlage und Lasse Attrappe vom 28.12. bis 30.12.", TO)).toBe(null); });
  it("die Frage ans Lager geht ans Lager, die Tankbelege ans Team", () => { expect(unterwegs("kann das lager uns was bringen frag mal", TO).satz).toBe("Frag die Materialwirtschaft: Kann das lager uns was bringen?"); expect(tafelSatz("erinner die leute an die tankbelege", TO).satz).toBe("Sag meinen Leuten Bitte schickt eure Tankbelege"); });
  it("« mach den Leistungsnachweis … fertig » bereitet vor und schließt keine Woche", () => { expect(tid("mach den leistungsnachweis für musterstadt fertig KW 52")).toBe("lnbereit"); expect(tid("Mach die KW 52 bei den Leistungsnachweisen fertig")).toBe("ln_woche_zu"); });
});
describe("nach dem Ja", () => {
  it("die neue Nummer einer Person ist keine Änderung", async () => { const { vorJaNeuLesen } = await import("../../modules/assistent/handelnFrisch.js"), b = (nr, name) => ({ buero: { id: "aufnahme" }, auftrag: { id: "x", schritte: [{ porte: "personAufnehmen", args: { id: nr, neueId: true, felder: { name } }, text: "anlegen" }] } }); expect(await vorJaNeuLesen(b("a1", "Bernd Neuling"), {}, { buero: async () => b("a2", "Bernd Neuling") })).toBe(null); expect(await vorJaNeuLesen(b("a1", "Bernd Neuling"), {}, { buero: async () => b("a2", "Bernd Anders") })).toBeTruthy(); });
});
