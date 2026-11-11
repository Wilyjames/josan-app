// ============================================================
//  U-ROLES 11.11.2026 · P040-05 (docs/PARCOURS-1111/040.md, a/parcours-040-1111).
//
//  Ein Dispositions-Konto ohne Profil las in « Mein Konto » : « Kein Profil
//  hinterlegt — bitte bei der Disposition melden. » — es IST die Disposition.
//  Die Zeile darunter sagt, wer Rollen vergibt : Administrator /
//  Geschäftsführung. Der Text nennt jetzt dieselben zwei.
//  Nur ein Text : kein Recht, keine Ansicht, kein Profil ändert sich.
//  Rot auf 2a8b95bc09, grün mit roles.js Zeile 903 (ersetzt, 1901 Zeilen).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { KEIN_PROFIL, KEIN_PROFIL_TEXT, istProfil, ansichtenVon, DROLE_LABEL } from "../../lib/roles.js";

describe("P040-05 · das Konto ohne Profil weiß, an wen es sich wendet", () => {
  it("der Text sagt weiter, dass kein Profil hinterlegt ist", () => {
    expect(KEIN_PROFIL_TEXT).toMatch(/^Kein Profil hinterlegt/);
  });
  it("er schickt die Disposition nicht zu sich selbst", () => {
    expect(KEIN_PROFIL_TEXT).not.toMatch(/bei der Disposition/);
  });
  it("er nennt die zwei, die Rollen vergeben — mit den Namen der Profile", () => {
    expect(KEIN_PROFIL_TEXT).toContain(DROLE_LABEL.master);
    expect(KEIN_PROFIL_TEXT).toContain(DROLE_LABEL.chefin);
  });
  it("nur der Text ändert sich : kein Profil, keine Ansicht", () => {
    expect(istProfil(KEIN_PROFIL)).toBe(false);
    expect(ansichtenVon(KEIN_PROFIL)).toEqual([]);
  });
  it("roles.js behält seine 1901 Zeilen", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src", "lib", "roles.js"), "utf8");
    expect(src.split("\n").length - 1).toBe(1901);
  });
});
