// PR-dispo-f-02 (11.11.2026, profil Einsatzleitung, axe F) — Bestätigungen ›
// « 💬 Rückmeldung erfassen » : une personne planifiée dans DEUX fonctions du
// même Kasten le même jour avait deux lignes mot pour mot identiques
// (« Sa 14:00-22:00 · BÜ Wiesloch »), chacune avec ✓ et ✕.
// Cause : UnbestaetigtBoard.jsx `schichtLabel` ignorait `e.funktion`.
// Attendu : chaque ligne se distingue — elle nomme la fonction.
// Le board monte sur le magasin : on lit `schichtLabel` là où elle est écrite
// et on la fait tourner (même méthode que agenten-bauD-verwerfen-und-grundfeld).
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const UB = fs.readFileSync(path.resolve(process.cwd(), "src/modules/bestaetigung/components/UnbestaetigtBoard.jsx"), "utf8");
const zeile = UB.split("\n").find((l) => l.startsWith("const schichtLabel = "));
const TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const schichtLabel = zeile ? new Function("TAGE", zeile.replace(/^const schichtLabel = /, "return ").replace(/;\s*(\/\/.*)?$/, ";"))(TAGE) : null;

describe("PR-dispo-f-02 — deux fonctions le même jour, deux lignes distinctes", () => {
  it("schichtLabel est lisible", () => { expect(typeof schichtLabel).toBe("function"); });

  it("deux Schichten du même jour, même Kasten, fonctions différentes → deux libellés différents", () => {
    const a = { tag: 5, uhrzeit: "14:00-22:00", baustelle: "Erfunden-Kasten", funktion: "SAS" };
    const b = { ...a, funktion: "SI" };
    expect(schichtLabel(a)).not.toBe(schichtLabel(b));
    expect(schichtLabel(a)).toContain("SAS");
  });

  it("témoin : sans fonction, le libellé d'hier", () => {
    expect(schichtLabel({ tag: 5, uhrzeit: "14:00-22:00", baustelle: "Erfunden-Kasten" })).toBe("Sa 14:00-22:00 · Erfunden-Kasten");
  });
});
