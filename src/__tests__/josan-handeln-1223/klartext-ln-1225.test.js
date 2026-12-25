// Z0 25.12 — « nachweis », « zettel » und « lns » im Mund der LN-Abteilung. Erfundene Welt.
import { it, expect, vi } from "vitest";
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
const { klartext, klartextVor, frageText } = await import("../../modules/assistent/voll1224/klartext1225.js");
const jetzt = new Date("2026-12-24T10:00:00Z"), welt = { data: { stammdaten: { mitarbeiter: ["Enno Sandmark", "Bruno Probst", "Elif Übungsberg", "Dario Beispiel", "Arvid Brachfeld"].map((name, i) => ({ id: `m${i}`, name })) }, weeks: [{ tag: "x", monday: "2026-12-20T23:00:00Z", blocks: [{ titles: ["Testdorf BÜ"] }, { titles: ["Probeheim Strecke"] }, { titles: ["Modellingen Hbf"] }, { titles: ["Musterstadt Gbf"] }] }] } };
const z = (drole) => ({ welt, jetzt, kontext: { drole } }), k = (s, d = "lnb") => klartext(s, z(d)), f = (s, d = "lnb") => frageText(s, z(d));
it("Aufträge der LN-Abteilung", () => {
  for (const [s, y] of [["dario sacht er hat's am sonntag abgeschickt komma seh ich aber nich komma guck ma", "Welche Leistungsnachweise sind von Dario Beispiel vom 20.12.2026?"], ["auf wen seine unterschrift wart mer bei a neun tausend eins", "Welche Leistungsnachweise warten auf die Unterschrift des Kunden?"], ["ich brauch ma urlaub vom vierten bis achten januar", "Ich möchte Urlaub vom 04.01.2027 bis 08.01.2027"], ["fordere die nachweise für testdorf kw 51 an", "Mahne die fehlenden Leistungsnachweise für Testdorf BÜ der KW 51 an"], ["alle die ihren leistungsnachweis noch schulden erinnern", "Mahne die fehlenden Leistungsnachweise an"], ["bereite die nachweise für nächste woche vor", "Bereite alle Leistungsnachweise für nächste Woche vor"],
    ["leg für testdorf montag bis mittwoch die lns an", "Bereite die Leistungsnachweise der KW 53 für Testdorf BÜ vor, Montag bis Mittwoch"], ["für probeheim am 24.12. brauchts keinen ln fiel aus", "Für Probeheim Strecke am 24.12.2026 kommt kein Leistungsnachweis: Schicht ausgefallen"], ["testdorf hab ich aus versehen genehmigt mach das okay weg", "Nimm die Freigabe des Leistungsnachweises von Testdorf BÜ zurück"],
    ["den zeitraum für probeheim auf montag bis freitag festlegen", "Übernimm den Leistungszeitraum für Probeheim Strecke vom 21.12.2026 bis 25.12.2026"], ["der zeitraum von modellingen gehört zu musterstadt", "Häng den Leistungszeitraum von Modellingen Hbf auf Musterstadt Gbf um"]]) { expect(k(s), s).toBe(y); expect(klartextVor(s, z("lnb")), s).toBe(y); }
});
it("Fragen der LN-Abteilung", () => {
  for (const [s, y] of [["wie viele lns liegen bei mir zur kontrolle", "Welche Leistungsnachweise muss ich prüfen?"], ["ist noch was zum gegenprüfen da", "Welche Leistungsnachweise muss ich prüfen?"], ["wo seh ich meine lns", "Welche Leistungsnachweise muss ich prüfen?"], ["welche baustelle hängt mit den nachweisen am meisten hinterher", "Welche Baustelle hat die meisten offenen LN?"],
    ["hat arvid seinen nachweis geschickt", "Hat Arvid Brachfeld seinen Leistungsnachweis abgegeben?"], ["zeich ma den zettel vom bruno von gestern abend", "Welche Leistungsnachweise sind von Bruno Probst vom 23.12.2026?"], ["elif ihr zettel von montag is der da und is der unterschrieben", "Welche Leistungsnachweise sind von Elif Übungsberg vom 21.12.2026?"]]) expect(f(s), s).toBe(y);
});
it("andere Nachweise und andere Profile bleiben", () => {
  for (const s of ["fordere den sipo nachweis von bruno an", "mahne die fehlenden tankbelege an", "erinnere mich morgen an die nachweise", "leg den scan zu testdorf"]) expect(String(k(s)), s).not.toMatch(/Leistungsnachweis/);
  expect(String(k("fordere die nachweise von bruno an", "verwaltung"))).not.toMatch(/Leistungsnachweis/); expect(String(f("hat arvid seinen nachweis geschickt", "verwaltung"))).not.toMatch(/Leistungsnachweis/);
});
it("Zugang sperren und öffnen, wie man es sagt", () => {
  expect(k("sperr den Zujang vom Enno, Handy jeklaut", "master")).toBe("Sperr den Zugang von Enno Sandmark"); expect(k("Entsperr ma Bruno wieder", "master")).toBe("Entsperr den Zugang von Bruno Probst"); expect(k("warum ist der zugang von enno gesperrt", "master")).toBe(null);
});
