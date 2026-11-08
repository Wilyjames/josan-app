// ============================================================
//  QCM R1 · Inhaber 30.10.2026 — « Taux de salaire : lecture et saisie liées au
//  menu » a) « Oui : lecture et saisie par des droits propres, donnés à ceux
//  qui les ont aujourd'hui sauf QM (⚠ retrait pour QM) ».
//  ROT AUF DER BASIS : darfLohnsaetze = Menü « loehne » (QM liest), kein
//  Schreibrecht `lohn.saetze_pflegen`, `darfLohnsaetzePflegen` fehlt.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { darfLohnsaetze, darfLohnsaetzePflegen } from "../../lib/lohnsaetze.js";
import { ansichtenVon } from "../../lib/roles.js";
import { standardRollen } from "../../lib/rechteKatalog.js";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
afterEach(() => setRechteZeilen([]));
const SAAT = ["administrator", "geschaeftsfuehrung", "lohn"].flatMap((rolle) =>
  [{ rolle, permission: "lohn.saetze_lesen" }, { rolle, permission: "lohn.saetze_pflegen" }]);

describe("R1 · Stundensätze : Lesen und Pflegen über eigene Rechte", () => {
  it("Standard : wer heute liest und pflegt, ohne QM", () => {
    for (const r of ["master", "chefin", "lohn"]) { expect(darfLohnsaetze(r), r).toBe(true); expect(darfLohnsaetzePflegen(r), r).toBe(true); }
    expect(ansichtenVon("qm"), "QM behält den Menüpunkt").toContain("loehne");
    expect(darfLohnsaetze("qm"), "⚠ retrait : QM liest die Sätze nicht mehr").toBe(false);
    expect(darfLohnsaetzePflegen("qm")).toBe(false);
    expect([...standardRollen("lohn.saetze_pflegen")].sort()).toEqual(["chefin", "lohn", "master"]);
  });
  it("nicht mehr am Menü : das Leserecht entscheidet", () => {
    setRechteZeilen([...SAAT, { rolle: "statistiker", permission: "lohn.saetze_lesen" }]);
    expect(ansichtenVon("statistiker")).not.toContain("loehne");
    expect(darfLohnsaetze("statistiker")).toBe(true);
    expect(darfLohnsaetzePflegen("statistiker"), "lesen ist nicht pflegen").toBe(false);
  });
  it("Pflegen einzeln entziehbar : Lohn liest weiter, pflegt nicht", () => {
    setRechteZeilen(SAAT.filter((z) => !(z.rolle === "lohn" && z.permission === "lohn.saetze_pflegen")));
    expect(darfLohnsaetze("lohn")).toBe(true);
    expect(darfLohnsaetzePflegen("lohn")).toBe(false);
  });
  it("die Schreib-Türen fragen das Pflege-Recht", () => {
    const repo = lies("../../modules/lohn/repository.js");
    expect((repo.match(/if \(!darfLohnsaetzePflegen\(drole\)\) throw/g) || []).length).toBe(3);
    expect(lies("../../modules/lohn/components/KonditionenGueltigAb.jsx")).toContain("const darf = darfLohnsaetzePflegen(drole) && !wacheFehler;");
    expect(lies("../../lib/lohnsaetze.js")).toContain('return darfLohnsaetzePflegen(drole) && darfSchreiben("lohn", drole, schreibRechteAktuell());');
    expect(lies("../../legacy/App.jsx")).toContain('!darfLohnsaetzePflegen(verlaufAkteur().drole)?tt("Recht „Stundensätze pflegen“ fehlt"):null)');
  });
});
