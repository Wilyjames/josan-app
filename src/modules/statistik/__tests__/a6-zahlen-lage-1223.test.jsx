// A6 · 23.12.2026 — INFO-STANDARD § 3 : « Monat », « Eingegangen », « Kosten-Zuordnung » : jede Zahl mit ihrem Ganzen, was fehlt mit seiner Liste. Erfundene Daten.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { eingangLage, inventarSatz, monatLage, vorschlagSatz } from "../zahlenLage.js";
import { MonatInfo } from "../components/ZahlenInfo.jsx";
const E = (name, d, x = {}) => ({ name, date: new Date(d + "T12:00:00"), baustelle: "Nord", net: 450, status: "Erfolgreich", wirk: { zaehlt: true }, ...x });
const plan = [E("Anna B", "2026-12-01"), E("Bert C", "2026-12-02", { status: "" }), E("Cleo D", "2026-12-03", { status: "", wirk: { zaehlt: false }, unbestaetigt: true }), E("Anna B", "2026-12-28", { status: "" }), E("Bert C", "2026-12-29", { status: "", wirk: { zaehlt: false }, unbestaetigt: true })];
const liste = plan.filter((e) => e.wirk.zaehlt), basis = { liste, plan, heute: "2026-12-23", zeitraum: "Dezember 2026" };
describe("Monat", () => {
  const l = monatLage({ ...basis, ohneIst: (e) => e.name === "Bert C" });
  it("Stunden mit dem, was noch nicht zählt ; bis heute getrennt von geplant", () => {
    expect(l.satz).toBe("Dezember 2026: 22:30 Std. aus 3 Einsätzen zählen, 15:00 Std. aus 2 Einsätzen noch nicht."); expect(l.stand).toBe("Bis heute 1 von 2 erfolgreich, 1 ohne eingetragenes Ergebnis oder mit anderem Status; 1 ist erst geplant.");
  });
  it("die Zahl der Zeile = ihre Liste ; eine Schicht von morgen ist nicht « nicht bestätigt »", () => {
    expect(l.faelle.map((f) => [f.typ, f.liste.length, +f.was.match(/^\d+/)[0]])).toEqual([["unbestaetigt", 1, 1], ["ist", 1, 1]]); expect(l.faelle[0].was).toBe("1 von 3 Einsätzen bis heute nicht bestätigt");
  });
  it("Ist-Zeiten nicht gelesen : gesagt, nicht 0", () => { const n = monatLage(basis); expect(n.luecke).toContain("nicht gelesen"); expect(n.faelle.find((f) => f.typ === "ist")).toBeUndefined(); });
  it("Schlüssel aus : die Kacheln von bisher", () => expect(renderToStaticMarkup(<MonatInfo {...basis} agg={{ perB: {} }}><i>KACHELN</i></MonatInfo>)).toBe("<i>KACHELN</i>"));
});
describe("Eingegangen", () => {
  const z = (title, von, x = {}) => ({ title, von, bis: von, n: 2, net: 900, ein: 0, rechnr: "", ...x });
  it("bezahlt von allen ; ohne Nummer und fakturiert sind zwei Ursachen", () => {
    const l = eingangLage({ zeilen: [z("Nord", "2026-12-01"), z("Nord", "2026-12-07", { rechnr: "R-1" }), z("Süd", "2026-12-07", { ein: 10 }), z("Süd", "2026-12-28")], zeitraum: "Dezember 2026", eingegangen: 10, heute: "2026-12-23" });
    expect(l.satz).toMatch(/10,00.€ eingegangen \(netto\), 1 von 4 Wocheneinsätzen bezahlt\.$/); expect(l.faelle.map((f) => [f.typ, f.liste.length])).toEqual([["ohne_nummer", 1], ["ohne_geld", 1]]); expect(l.stand).toContain("1 beginnt erst noch");
  });
  it("Register nicht geladen : der Satz sagt es", () => expect(eingangLage({ zeilen: [], zeitraum: "x", heute: "2026-12-23", registerDa: false }).luecke).toContain("nicht geladen"));
});
it("Kosten-Zuordnung : Posten, Arten und Betrag ; ein Satz ist kein Betrag von 0 €", () => {
  expect(inventarSatz([{ anzahl: 3, summe: 16 }, { anzahl: 0, summe: 0 }], "2026")).toMatch(/^2026: 3 Kostenposten in 1 von 2 Kostenarten, zusammen 16,00.€\.$/);
  expect(vorschlagSatz([{ betrag: 5, datum: "2026-12-11" }, { betrag: null, datum: "2026-12-12" }], 9)).toMatch(/^2 von 9 Kostenposten warten auf deine Entscheidung: 5,00.€ und 1 Posten mit Satz, ältester vom 11\.12\.2026\./);
});
