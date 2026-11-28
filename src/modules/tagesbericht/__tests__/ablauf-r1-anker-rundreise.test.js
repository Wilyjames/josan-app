// ============================================================
//  R1 (réserve du relecteur, M3 t24p, 28.11.2026) — l'écran « Abläufe » reconstruisait les étapes SANS aufgabe_id :
//  modifier à l'écran un modèle ancré (NETZ 1a, 20261128900100) effaçait ses ancres sans le dire.
//   ① le round-trip du formulaire garde l'ancre, jusqu'à la charge utile envoyée au serveur ;
//   ② changer la FONCTION d'une étape retire son ancre (le serveur refuserait une Aufgabe d'une autre fonction) ;
//      tout autre champ la garde ;
//   ③ une étape sans ancre part exactement comme avant ;
//   ④ l'écran passe par ces deux fonctions (aucune reconstruction à la main ne reste).
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { schritteAusFormular, schrittFeldSetzen, ablaufNutzlast, ablaufPruefen } from "../ablauf.js";

const A = "8d0f4e2a-1b3c-4d5e-8f60-718293a4b5c6";
const F = [{ id: "tank", name: "Tank" }, { id: "ln", name: "LN" }];
const FORM = [
  { nr: 1, funktion_id: "tank", titel: " Tankbelege abschließen ", frist_werktage: "2", aufgabe_id: A },
  { nr: 2, funktion_id: "ln", titel: "LN prüfen", frist_werktage: 1 },
];

describe("R1 · l'ancre fait le round-trip de l'écran", () => {
  it("① le formulaire garde aufgabe_id jusqu'à la charge utile", () => {
    const schritte = schritteAusFormular(FORM);
    expect(schritte).toEqual([
      { nr: 1, funktion_id: "tank", titel: "Tankbelege abschließen", frist_werktage: 2, aufgabe_id: A },
      { nr: 2, funktion_id: "ln", titel: "LN prüfen", frist_werktage: 1 },
    ]);
    const modell = { id: "monatsabschluss", name: "Monatsabschluss", version: 3, schritte };
    expect(ablaufPruefen(modell, { funktionen: F }).refus).toBeFalsy();
    expect(ablaufNutzlast(modell).schritte[0].aufgabe_id).toBe(A);
  });
  it("② changer la fonction retire l'ancre ; le titre, la frist ou la même fonction la gardent", () => {
    expect(schrittFeldSetzen(FORM[0], "funktion_id", "ln")).not.toHaveProperty("aufgabe_id");
    expect(schrittFeldSetzen(FORM[0], "funktion_id", "tank").aufgabe_id).toBe(A);
    expect(schrittFeldSetzen(FORM[0], "titel", "Neu").aufgabe_id).toBe(A);
    expect(schrittFeldSetzen(FORM[0], "frist_werktage", 5).aufgabe_id).toBe(A);
    expect(FORM[0].aufgabe_id).toBe(A);   // l'étape d'origine n'est pas modifiée
  });
  it("③ une étape sans ancre part exactement comme avant (aucune clé neuve)", () => {
    expect(Object.keys(schritteAusFormular([FORM[1]])[0])).toEqual(["nr", "funktion_id", "titel", "frist_werktage"]);
    expect(schritteAusFormular([{ ...FORM[1], aufgabe_id: "" }])[0]).not.toHaveProperty("aufgabe_id");
    expect(schritteAusFormular(null)).toEqual([]);
  });
  it("④ l'écran passe par schritteAusFormular et schrittFeldSetzen", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/components/AblaufVerwaltung.jsx"), "utf8");
    expect(src).toMatch(/schritte: schritteAusFormular\(form\.schritte\)/);
    expect(src).toMatch(/schrittFeldSetzen\(s, k, v\)/);
    expect(src).not.toMatch(/form\.schritte\.map\(\(s, i\) => \(\{ nr: i \+ 1/);
  });
});
