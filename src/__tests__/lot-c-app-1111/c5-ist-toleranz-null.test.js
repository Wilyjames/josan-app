// C5 (zeitbefund H1) — une tolérance Ist réglée à 0 était lue 15 (`istToleranz || 15`).
// Attendu : 0 reste 0 ; vide ou illisible = 15 (comme App.jsx `tol` de l'écran Ist).
import { describe, it, expect } from "vitest";
import { zeile, ausfuehren } from "./_app.js";

const code = zeile("return istAbweichungFuerLohn(befunde,{toleranz:");
const toleranz = (stammdaten) => ausfuehren(code, { befunde: [], data: stammdaten === undefined ? null : { stammdaten }, istAbweichungFuerLohn: (_b, o) => o.toleranz });

describe("LOT C · C5 — la tolérance Ist réglée à 0 est respectée", () => {
  it("0 (nombre ou texte) reste 0", () => {
    expect(toleranz({ istToleranz: 0 })).toBe(0);
    expect(toleranz({ istToleranz: "0" })).toBe(0);
  });
  it("une valeur réglée est lue telle quelle ; vide, absente ou illisible = 15", () => {
    expect(toleranz({ istToleranz: 5 })).toBe(5);
    expect(toleranz({ istToleranz: "30" })).toBe(30);
    expect(toleranz({ istToleranz: "" })).toBe(15);
    expect(toleranz({})).toBe(15);
    expect(toleranz({ istToleranz: "abc" })).toBe(15);
    expect(toleranz(undefined)).toBe(15);
  });
});
