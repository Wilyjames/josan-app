// ============================================================
//  F12f (abwesenheit H1) — UN CHAMP TEXTE QUI COMMENCE PAR = + - @ NE PART
//  PAS COMME FORMULE VERS EXCEL. (Reprise de 106b97db78, a/rev-lib-1111, avec
//  une frontière de plus.)
//
//  `csvFeld` est l'échappement de la maison pour les CSV lus dans un tableur
//  (Abwesenheiten, Miete). Un nom « =HYPERLINK(…) » y était exécuté.
//
//  LA FRONTIÈRE : les fichiers DATEV (Lohn-CSV, Buchungsstapel EXTF) sont lus
//  par l'IMPORT de DATEV, pas par Excel — R34 (27.10.2026) : « DATEV-Dateien
//  bleiben … (Import-Verträglichkeit) ». Une apostrophe y changerait une ligne
//  exportée (un Belegfeld « -RE12 » n'admet que A-Z 0-9 $ & % * + - /) : ces
//  fichiers restent identiques à l'octet près, et ce banc le tient.
//  Aucun nom de personne, aucune donnée de paie réelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { csvFeld, datevLohnCsv, datevBuchungenCsv } from "../datev.js";

describe("F12f · csvFeld — injection de formule (CSV de tableur)", () => {
  it("un texte commençant par =, +, -, @, tabulation est préfixé d'une apostrophe", () => {
    expect(csvFeld("=HYPERLINK(\"x\")")).toBe("\"'=HYPERLINK(\"\"x\"\")\"");
    expect(csvFeld("+49 Muster")).toBe("'+49 Muster");
    expect(csvFeld("-Muster")).toBe("'-Muster");
    expect(csvFeld("@Muster")).toBe("'@Muster");
    expect(csvFeld("\t=1+1")).toBe("'\t=1+1");
    expect(csvFeld("=1+1", { immerQuote: true })).toBe("\"'=1+1\"");
  });
  it("les montants et les nombres restent des nombres", () => {
    expect(csvFeld("-12,50")).toBe("-12,50");
    expect(csvFeld("+3")).toBe("+3");
    expect(csvFeld("-1.234,56")).toBe("-1.234,56");
    expect(csvFeld(-5)).toBe("-5");
    expect(csvFeld(-0.5)).toBe("-0.5");
  });
  it("un « nombre » suivi d'une formule n'est pas un nombre", () => {
    expect(csvFeld("-1+cmd|' /C calc'!A0")).toBe("'-1+cmd|' /C calc'!A0");
    expect(csvFeld("+1,5,5")).toBe("'+1,5,5");
  });
  it("le reste ne change pas", () => {
    expect(csvFeld("Max Muster")).toBe("Max Muster");
    expect(csvFeld("a;b")).toBe("\"a;b\"");
    expect(csvFeld(null)).toBe("");
    expect(csvFeld("a=b")).toBe("a=b");
    expect(csvFeld("=x", { formelSchutz: false })).toBe("=x");
  });
});

describe("F12f · les fichiers DATEV restent identiques à l'octet près (import, pas tableur)", () => {
  it("Lohn-CSV : nom et Personalnummer tels quels, montants inchangés", () => {
    const csv = datevLohnCsv([{ personalnummer: "-7", name: "-Muster, P.", stunden: -1.5, brutto: -12.5 },
      { personalnummer: "P-01", name: "=Muster", stunden: 8, brutto: 100 }], { von: "2026-10-01", bis: "2026-10-31" });
    const z = csv.split("\r\n");
    expect(z[1].split(";").slice(0, 2)).toEqual(["-7", "-Muster, P."]);
    expect(z[1].split(";").slice(4)).toEqual(["-1,50", "-12,50"]);
    expect(z[2].split(";").slice(0, 2)).toEqual(["P-01", "=Muster"]);
    expect(csv).not.toContain("'");
  });
  it("Buchungsstapel : Belegfeld et Buchungstext tels quels", () => {
    const csv = datevBuchungenCsv([{ betrag: 100, sollHaben: "S", konto: 8400, gegenkonto: 10000, datum: "2026-10-05",
      belegfeld1: "-RE12", belegfeld2: "+A", buchungstext: "@Test =1" }], { berater: "1", mandant: "2", wjBeginn: "2026-01-01", von: "2026-10-01", bis: "2026-10-31" });
    const letzte = csv.split("\r\n").pop();
    expect(letzte).toContain("\"-RE12\"");
    expect(letzte).toContain("\"+A\"");
    expect(letzte).toContain("\"@Test =1\"");
    expect(csv).not.toContain("'");
  });
});
