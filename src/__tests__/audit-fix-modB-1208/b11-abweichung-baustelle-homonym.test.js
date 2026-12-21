// ============================================================
//  AUDIT-FIX modB 08.12.2026 · B11 / B12 — « ABWEICHUNG MELDEN » (MA) :
//  DIE BAUSTELLE DES TAGES NACH DEM NAMEN.
//  B11 `baustelleDesTages` suchte die Schicht des Mitarbeiters über den
//  NAMEN. Zwei Mitarbeiter gleichen Namens (n°152, Homonyme) : der zweite
//  bekam die Baustelle des ERSTEN vorgeschlagen — und die Meldung, die die
//  Deutsche Bahn liest, nannte den falschen Ort. Jetzt : die Id zuerst
//  (`e.maId` ↔ `me.id`), der Name nur, wenn die Zelle keine Id trägt.
//  B12 Der Tag « heute » des Formulars war der Tag des GERÄTS (isoDay) —
//  jetzt der Berliner Tag.
//  ROT auf c7856fce90.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { baustelleDesTages } from "../../modules/audit/maMeldung.js";

const MONTAG = new Date(2026, 11, 7);   // Mo 07.12.2026 (lokal, wie der Plan)
const zelle = (name, maId) => ({ perDay: { 0: { gemeldet: name, maId } } });
const WOCHE = { monday: MONTAG, blocks: [
  { titles: ["Bahnhof Nord"], days: { 0: { uhrzeit: "07:00-16:00" } }, pers: [zelle("MA-Homonym", "ma-1")] },
  { titles: ["Brücke Süd"], days: { 0: { uhrzeit: "07:00-16:00" } }, pers: [zelle("MA-Homonym", "ma-2")] },
] };

describe("B11 · die Id vor dem Namen", () => {
  it("ma-2 bekommt SEINE Baustelle, nicht die des gleichnamigen ma-1", () => {
    expect(baustelleDesTages([WOCHE], "MA-Homonym", "2026-12-07", "ma-2")).toBe("Brücke Süd");
    expect(baustelleDesTages([WOCHE], "MA-Homonym", "2026-12-07", "ma-1")).toBe("Bahnhof Nord");
  });
  it("ohne Id (alte Aufrufer) : wie bisher über den Namen", () => {
    expect(baustelleDesTages([WOCHE], "MA-Homonym", "2026-12-07")).toBe("Bahnhof Nord");
  });
  it("das Formular reicht me.id weiter", () => {
    const s = readFileSync("src/modules/audit/components/MaAbweichungMelden.jsx", "utf8");
    expect(s).toMatch(/baustelleDesTages\(weeks, name, heute, maId\)/);
  });
});

describe("B12 · heute = Berliner Tag", () => {
  it("MaAbweichungMelden rechnet « heute » mit berlinTag", () => {
    const s = readFileSync("src/modules/audit/components/MaAbweichungMelden.jsx", "utf8");
    expect(s).toMatch(/const heute = berlinTag\(/);
  });
});
