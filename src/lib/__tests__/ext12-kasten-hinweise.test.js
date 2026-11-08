// ============================================================
//  EXT-12 · Wochenplan — Hinweise im Baustellenkasten (28.10.2026).
//
//  Le Hinweis d'adresse existe déjà (R34 · U1, `adresseHinweis`, même juge
//  que la Kraftstoff-Anfrage). Ce banc garde ce que le Los demande :
//  « Adresse unvollständig (Straße fehlt) » quand seul un Ort ou une gare
//  est saisi.
//
//  LE DÉFAUT QU'IL A FAIT ÉCRIRE. « 67346 Speyer » — PLZ + Ort, sans rue —
//  recevait « (Ort fehlt) » : la PLZ à cinq chiffres comptait comme numéro
//  de maison. L'Einsatzleiter lisait qu'il manquait la ville qu'il venait
//  d'écrire, et ne savait pas que c'était la rue que la demande refuserait.
//
//  ① nur Ort / Bahnhof (avec ou sans PLZ) → « Straße fehlt » ;
//  ② rue sans Ort → « Ort fehlt » (inchangé) ;
//  ③ Straße + Ort, ou vide → rien (inchangé) ;
//  ④ le Hinweis tombe exactement là où la Kraftstoff-Anfrage refuserait ;
//  ⑤ le Kasten l'affiche sans bloquer et sans écrire (ligne d'App.jsx).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { adresseHinweis, adresseGenau } from "../../modules/kraftstoff/logic.js";

const STRASSE = "Adresse unvollständig (Straße fehlt)";
const ORT = "Adresse unvollständig (Ort fehlt)";

describe("① nur Ort oder Bahnhof → « Straße fehlt »", () => {
  for (const a of ["Speyer", "Bahnhof Speyer", "Mannheim Hbf", "Mannheim Hauptbahnhof", "Bf Ludwigshafen",
    "67346 Speyer", "Speyer 67346", "Speyer, Deutschland", "Bahnhof Speyer, Gleis 3"]) {
    it(`« ${a} »`, () => expect(adresseHinweis(a)).toBe(STRASSE));
  }
});

describe("② Straße ohne Ort → « Ort fehlt »", () => {
  for (const a of ["Hauptstraße 1", "Bahnhofstr. 5 67346"]) {
    it(`« ${a} »`, () => expect(adresseHinweis(a)).toBe(ORT));
  }
});

describe("③ Straße + Ort, oder leer → kein Hinweis", () => {
  for (const a of ["Bahnhofstr. 5, 67346 Speyer", "Hauptstraße 12 10115 Berlin", "Am Markt 3, Fulda", "", "   "]) {
    it(`« ${a} »`, () => expect(adresseHinweis(a)).toBe(""));
  }
});

describe("④ derselbe Richter wie die Kraftstoff-Anfrage", () => {
  it("Hinweis ⇔ adresseGenau refuse (adresse non vide)", () => {
    for (const a of ["Speyer", "67346 Speyer", "Hauptstraße 1", "Bahnhofstr. 5, 67346 Speyer", "Am Markt 3, Fulda"]) {
      expect(adresseHinweis(a) !== "", a).toBe(!adresseGenau(a));
    }
  });
});

describe("⑤ App.jsx : reine Anzeige im Kasten", () => {
  it("à la ligne de l'adresse, sans bloquer et sans geste d'écriture", () => {
    const APP = readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
    const z = APP.split("\n").find((l) => l.includes('ankerName="kasten-adresse"'));
    // 28.10.2026 · train-r35 : r35 W1 (fix/r34-lesen-a4-a8) fait passer l'adresse par la
    // porte du mois clos (`kastenUrteil(bi)`, gewollt) — comme r34-u1 ③. Le hinweis, lui,
    // ne bloque toujours pas : le juge de l'adresse n'entre jamais dans `pruefen`.
    expect(z).toMatch(/pruefen=\{\(\)=>(""|kastenUrteil\(bi\))\}/);
    expect(z).not.toMatch(/pruefen=\{[^}]*adresse/i);
    const i = z.indexOf("{adresseHinweis(b.addr)&&");
    expect(i).toBeGreaterThan(-1);
    const ausdruck = z.slice(i);
    expect(ausdruck).toContain("{tt(adresseHinweis(b.addr))}");
    expect(ausdruck).not.toMatch(/setAddr|setDay|\bmut\(|updateWeek|onClick|onChange|useEffect/);
  });
});
