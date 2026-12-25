// Z2, 25.12.2026 — die zweite Reihe : der Wunsch nach einer Datei gilt einmal, zwei Monate mit ihrem Jahr, die Hochrechnung und ihre Grenze, der kurze Name einer Baustelle.
import { describe, expect, it } from "vitest";
import { exportWuenschen, exportNehmen, exportAnker, exportSteht } from "../../modules/statistik/exportWunsch1225.js";
import { zweiMonate, geldZeit, zeitenVon } from "../../lib/assistent/wissen/fragen/geldZeit1224.js";
import { GELD_ZEITRAUM } from "../../lib/assistent/wissen/fragen/leser/geldZeitraum1224.js";
import { geldSatz } from "../../modules/assistent/voll1224/mundGeld1225.js"; import { TAKT } from "../../modules/assistent/voll1224/geldMehr1225.js"; import { WELT, JETZT } from "./_banc.js";
const zeit = { heute: "2026-12-25", monate: [], genannt: null, woche: { montag: "2026-12-21" } }, sagt = (s, drole = "chefin") => geldSatz(s, { welt: WELT, kontext: { drole }, jetzt: JETZT });
it("der Wunsch nach einer Datei : einmal, zwei Minuten, nur bekannte Arten", () => {
  expect(exportWuenschen({ art: "doc", periode: "monat", anker: "2026-11-01" })).toBe(false); expect(exportWuenschen({ art: "pdf", periode: "monat", anker: "2026-11-01" }, 1000)).toBe(true);
  expect(exportAnker(2000).getMonth()).toBe(10); expect(exportSteht(2000)).toBe(true); expect(exportSteht(999999)).toBe(false); expect(exportNehmen(2000)).toBe("pdf"); expect(exportNehmen(2000)).toBeNull(); expect(exportAnker(2000)).toBeNull();
});
describe("zwei Monate mit ihrem Jahr", () => {
  for (const [s, soll] of [["umsatz dezember gegen dezember letztes jahr", ["2026-12", "2025-12"]], ["umsatz dezember 2026 gegen dezember 2025", ["2026-12", "2025-12"]], ["umsatz im dezember verglichen mit dem vorjahr", ["2026-12", "2025-12"]], ["umsatz november gegen oktober", ["2026-11", "2026-10"]], ["umsatz im dezember", null]]) it(s, () => expect(zweiMonate(s, "2026-12-25")).toEqual(soll));
});
it("hochgerechnet wird aus den letzten drei ganzen Monaten ; ohne Zahl sagt Wily es", () => {
  const f = { roh: "Hochrechnung Umsatz bis März", zeit }, g = geldZeit(f); expect(zeitenVon(g).map((p) => p.key)).toEqual(["monat:2026-09", "monat:2026-10", "monat:2026-11"]); expect(g.bis).toBe("2027-03");
  const x = (e) => ({ f, heute: "2026-12-25", q: { statistikZeit: { zeiten: Object.fromEntries(zeitenVon(g).map((p) => [p.key, { erloes: e, kosten: 1, gewinn: e - 1 }])) } } });
  const a = GELD_ZEITRAUM["wi-f34"].leser(x(1000)); expect(a.kopf).toContain("4.000,00"); expect(a.kopf).toContain("März 2027"); expect(JSON.stringify(a)).toContain("Schätzung"); expect(GELD_ZEITRAUM["wi-f34"].leser(x(0)).kopf).toContain("geht noch nicht");
});
describe("was Z0 in Durchgang 1 falsch bekam", () => {
  for (const [s, id, teil, drole] of [["die 340 euro vom baumarkt gehören auf testdorf nicht auf musterstadt", "kosten_eine", "auf Testdorf BÜ"], ["die rechnung kann raus", "re_raus", "Lexoffice"], ["warum steht bei der a-9004 rechnung keine umsatzsteuer drauf", "re_steuer", "13b"], ["schick kunde zwei ne freundliche zahlungserinnerung", "re_erinnern", "Kunde Zwei"],
    ["stell mir mal zwei baustellen nebeneinander, kosten und stunden", "stat_frage", "zwei Baustellen", "statistiker"], ["mach mir die gleiche auswertung für den anderen zeitraum", "stat_frage", "Zeitraum", "statistiker"], ["druck mir ein leeres formular, ach mach gleich zehn", "ln_form", "Woche", "lnb"], ["da muss noch ne sicherungsaufsicht mit drauf", "ln_sa", "Leistungsnachweis", "lnb"],
    ["Freigabe zurücknehmen bei Testdorf vom 17., ich hab nen Fehler gefunden", "ln_frei_weg", "Testdorf BÜ", "lnb"], ["kunde zwei erstmal sperren, keine neuen aufträge bis der zahlt", "kunde_sperre", "Kunde"], ["bei kunde eins gibts ne neue ansprechpartnerin, frau mustermann", "kunde_kontakt", "Frau Mustermann"]]) it(s, () => { const r = sagt(s, drole); expect(r && r.id).toBe(id); expect(JSON.stringify(r)).toContain(teil); });
});
it("was kommt, ist keine zurückgenommene Leistung", () => expect((sagt("In Testdorf wird am Dienstag nicht gearbeitet, Kunde hat abgesagt") || {}).id).not.toBe("ln_leistung_weg"));
it("vierteljährlich ist nicht jährlich", () => expect(["vierteljährliche", "jährliche", "monatliche", "laufende"].map((w) => TAKT.find(([, re]) => re.test(w))[0])).toEqual(["quartalsweise", "jaehrlich", "monatlich", "monatlich"]));
