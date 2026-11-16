// ============================================================
//  QCM LOS-R1 · 30.10.2026 (K1-QCM-LOS-B) — Rechte und Sicht, Client.
//   C4 c) « Laisser, avec le message « salaire non visible » » : die
//      Rentabilität zeigt ohne Lohndaten „Lohn nicht sichtbar“, kein „?“ ;
//   C7 a) « Avertissement « petit groupe » » : eine Baustelle mit weniger als
//      drei Personen trägt `kleineGruppe` (die Zahl bleibt stehen) ;
//   C6 a) « lecture des euros carburant » (Statistik, Fuhrpark) : wer den
//      Bilanz-Block 04 sieht, bekommt die Kraftstoff-Schlange, die ihn füllt ;
//   C5 b) « Seulement attribuer des tâches » : die Einsatzleitung hat „Alle
//      Aufgaben“ (zuweisen), die Ziele nicht ;
//   B7 b) « Les deux » : der Lohn sieht „Urlaub“, die Verwaltung entscheidet
//      Urlaubsanträge — und behält ihre ganze Antragsliste.
//  ROT auf ad11ace5f (jeder Fall einzeln). ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { rentabilitaetJeBaustelle } from "../../modules/statistik/logic.js";
import { ansichtenVon } from "../../lib/roles.js";
import { standardRollen } from "../../lib/rechteKatalog.js";
import { kannBearbeiten, siehtAltAntrag, nurUrlaubKrank } from "../../modules/antraege/logic.js";

const quelle = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
const laden = async (pfad) => { try { return await import(pfad); } catch { return null; } };

describe("QCM LOS-R1 · Rechte und Sicht", () => {
  it("① C4 : ohne Lohndaten sagt die Spalte „Lohn nicht sichtbar“, nie „?“", async () => {
    const src = quelle("../../modules/statistik/components/StatistikBereich.jsx");
    const i = src.indexOf("export function RentabilitaetTab");
    const tab = src.slice(i, src.indexOf("\nexport function ", i + 1));
    expect(tab, "keine Lohn-Zelle zeigt mehr ein nacktes „?“").not.toMatch(/lohnUnbekannt \? "\?"/);
    expect(tab.match(/lohnUnbekannt \? tt\(LOHN_NICHT_SICHTBAR\)/g) || [], "Zeile und Summe").toHaveLength(2);
    expect(tab).toContain("die Spalte „Lohn“ zeigt „Lohn nicht sichtbar“");
    const m = await laden("../../modules/statistik/lohnSichtbarkeit.js");
    expect(m && m.LOHN_NICHT_SICHTBAR).toBe("Lohn nicht sichtbar");
  });

  it("② C7 : weniger als drei Personen auf der Baustelle → kleineGruppe, die Lohnsumme bleibt", () => {
    const tag = (d) => new Date(`2026-10-${d}T08:00:00`);
    const ein = (id, name, baustelle, d) => ({ id, name, baustelle, date: tag(d), wi: 0, tag: d,
      wirk: { zaehlt: true }, net: 8 });
    const einsaetze = [
      ein("a1", "Erika Probe", "Klein", "05"), ein("a2", "Otto Test", "Klein", "05"), ein("a3", "Erika Probe", "Klein", "06"),
      ein("b1", "Anna Muster", "Gross", "05"), ein("b2", "Ben Muster", "Gross", "05"), ein("b3", "Cem Muster", "Gross", "05"),
    ];
    const lohnBy = Object.fromEntries(einsaetze.map((e) => [e.id, 200]));
    const res = rentabilitaetJeBaustelle({ einsaetze, lohnBy, periode: "jahr", ankerIso: tag("05") });
    const z = Object.fromEntries(res.zeilen.map((r) => [r.baustelle, r]));
    expect(z.Klein.personen, "zwei Personen, drei Einsätze").toBe(2);
    expect(z.Klein.kleineGruppe).toBe(true);
    expect(z.Klein.lohn, "nichts wird verborgen").toBe(600);
    expect(z.Gross.personen).toBe(3);
    expect(z.Gross.kleineGruppe).toBe(false);
    const src = quelle("../../modules/statistik/components/StatistikBereich.jsx");
    expect(src).toContain('data-testid="renta-kleine-gruppe"');
    expect(src).toContain('data-testid="renta-kleine-gruppe-hinweis"');
  });

  it("③ C6 : Statistik und Fuhrpark laden die Kraftstoff-Schlange des Blocks 04", async () => {
    const m = await laden("../../lib/bilanzKraftstoff.js");
    expect(m, "die Regel existiert").not.toBeNull();
    expect(m.bilanzBrauchtKraftstoff("statistiker")).toBe(true);
    expect(m.bilanzBrauchtKraftstoff("fuhrpark")).toBe(true);
    expect(m.bilanzBrauchtKraftstoff("kraftstoff"), "wie vorher").toBe(true);
    expect(m.bilanzBrauchtKraftstoff("verwaltung"), "kein Block 04, keine Ansicht fuel").toBe(false);
    expect(m.bilanzBrauchtKraftstoff(""), "kein Profil").toBe(false);
    const app = quelle("../../legacy/App.jsx");
    expect(app).toContain("const bilanzLt=useLeitstand({enabled:bilanzBrauchtKraftstoff(drole)});");
  });

  it("④ C5 : die Einsatzleitung hat „Alle Aufgaben“ (zuweisen), nicht die Ziele", () => {
    expect(ansichtenVon("einsatzleiter")).toContain("todosall");
    expect(ansichtenVon("einsatzleiter")).not.toContain("ziele");
    expect(standardRollen("ansicht.todosall")).toContain("einsatzleiter");
    expect(standardRollen("ansicht.ziele")).not.toContain("einsatzleiter");
    expect(ansichtenVon("einsatzleiter")[0], "die Startansicht bleibt").toBe("cockpit");
  });

  it("⑤ B7 : der Lohn sieht „Urlaub“ ; die Verwaltung entscheidet Urlaub und behält ihre Liste", () => {
    expect(ansichtenVon("lohn")).toContain("urlaubverw");
    expect(standardRollen("ansicht.urlaubverw")).toContain("lohn");
    expect(standardRollen("sonder.antrag_urlaub")).toContain("verwaltung");
    expect(kannBearbeiten("verwaltung", "urlaub")).toBe(true);
    expect(kannBearbeiten("verwaltung", "sonstige"), "nur Urlaub kommt dazu").toBe(false);
    expect(nurUrlaubKrank("verwaltung"), "die Verwaltung sieht weiter alle Anträge").toBe(false);
    for (const typ of ["urlaub", "krank", "sonstige", "gespraech"]) expect(siehtAltAntrag("verwaltung", typ), typ).toBe(true);
    expect(nurUrlaubKrank("lohn"), "der Lohn wie vorher").toBe(true);
    expect(kannBearbeiten("lohn", "urlaub"), "der Lohn wie vorher").toBe(true);
    expect(quelle("../../legacy/App.jsx")).toContain('rechtOderStandard("sonder.antrag_urlaub",drole,["chefin","teamleiter","master","lohn","verwaltung"])');
  });
});
