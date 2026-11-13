// FAUTE-A2-partiels-29 (audit 13.11, mineure) — l'heure de la Frist suit le changement de jour. Monde inventé.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import * as A from "../../modules/anforderungen/dispoAnsicht.js";

const JETZT = new Date(2026, 10, 13, 15, 10);   // heure de l'appareil : 13.11.2026 15:10

describe("FAUTE-A2-partiels-29 · Frist : jour changé pour aujourd'hui", () => {
  it("« 2026-11-13T12:00 » (l'heure de demain gardée) à 15:10 → le prochain créneau, 15:30", () => {
    expect(A.fristKorrigiert).toBeTypeOf("function");
    expect(A.fristKorrigiert("2026-11-13T12:00", JETZT)).toBe("2026-11-13T15:30");
  });
  it("l'écran corrige la Frist à chaque écriture (setFrist passe par fristKorrigiert)", () => {
    const d = fs.readFileSync(path.resolve(process.cwd(), "src/modules/anforderungen/components/DispoAnforderungen.jsx"), "utf8");
    expect(d).toContain('const setFrist = (v) => setFristRoh((alt) => fristKorrigiert(typeof v === "function" ? v(alt) : v));');
  });
  it("témoins : une heure encore à venir, un autre jour, une Frist vide restent", () => {
    expect(A.fristKorrigiert("2026-11-13T18:00", JETZT)).toBe("2026-11-13T18:00");
    expect(A.fristKorrigiert("2026-11-14T12:00", JETZT)).toBe("2026-11-14T12:00");
    expect(A.fristKorrigiert("", JETZT)).toBe("");
  });
});
