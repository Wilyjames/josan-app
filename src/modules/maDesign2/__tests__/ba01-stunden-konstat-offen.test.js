// 12.11.2026 · M1.ba-01 — FAUTE TERRAIN (trouvée par M1.ba-03b, bus …z2sz ; décision M1 02:08Z) :
// Stunden du Mitarbeiter : « NETTO-ARBEITSSTUNDEN 18:57 h » ; le Lohn-Monat : 10:57 h. L'écart = la Nachtschicht du 10.11
// (20:00–04:30, « Ist fehlt ») que la paie RETIENT (D2, 26.10 : Schicht passée sans constat de Durchführung ni pointage,
// `lib/lohn.js konstatOffen`). L'écran MA l'additionnait depuis le plan, sous « So rechnet die Lohnabrechnung ».
// Décision : affichage seul — la ligne dit « zählt erst nach Prüfung », ses heures sortent du Netto / du total / du
// Stundenkonto et se lisent à part ; aucun chiffre de paie ne change. Cas inventé.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import * as S from "../stunden/Stunden.jsx";

const NACHT = { id: "n1", name: "P", von: "20:00", bis: "04:30", net: 480, konstatOffen: true, status: "Erfolgreich",
  wirk: { zaehlt: true, lohn: true, zuschl: true }, date: new Date(2026, 10, 10), monday: new Date(2026, 10, 9).toISOString(), tag: 1, wi: 0, block: 0 };
const OHNE_IST = { istFuer: () => null };
const MIT_IST = { istFuer: () => ({ von: "20:00", bis: "04:30", st: "ok" }) };

describe("ba-01 · Stunden : une Schicht en attente de constat ne compte pas encore, et le dit", () => {
  it("konstatWartet : vrai pour la nuit du 10.11 sans Ist, faux dès qu'un Ist existe", () => {
    expect(typeof S.konstatWartet).toBe("function");
    expect(S.konstatWartet(OHNE_IST, NACHT)).toBe(true);
    expect(S.konstatWartet(MIT_IST, NACHT)).toBe(false);
    expect(S.konstatWartet(OHNE_IST, { ...NACHT, konstatOffen: undefined })).toBe(false);
  });
  it("la ligne porte la source « konstat » (« zählt erst nach Prüfung »)", () => {
    const z = S.zeile({ ...NACHT, sp: { echt: 480, konstat: true } }, "2026-11-12");
    expect(z.src).toBe("konstat");
  });
  it("stundenSumme : le Netto ne la compte pas, « wartet » la porte à part", () => {
    expect(typeof S.stundenSumme).toBe("function");
    const rows = [{ src: "ist", net: 480, boden: 0 }, { src: "plan", net: 177, boden: 0 }, { src: "konstat", net: 480, boden: 0 }];
    expect(S.stundenSumme(rows)).toEqual({ net: 657, wartet: 480 });
  });
  it("l'écran montre la part en attente (data-testid ma-stunden-konstat)", () => {
    const src = readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "../stunden/Stunden.jsx"), "utf8");
    expect(src).toContain('data-testid="ma-stunden-konstat"');
    expect(src).toContain("zählt erst nach Prüfung");
  });
});
