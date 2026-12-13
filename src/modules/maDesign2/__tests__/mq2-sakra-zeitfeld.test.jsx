// ============================================================
//  09.11 · MA-DESIGN-2c (APRÈS-A 01:04Z) — Zeiterfassung de la Sakra (Plan MA, sicht="sakra") : Ist von / Ist bis étaient
//  des <input type="time"> nus. Dans la vue sakra : ZeitFeld (.zeit-feld, champ maison) ; vues Dispo inchangées.
//   ① source : IstFeld = ZeitFeld chez la Sakra, input[time] (inp ze-inp) dans les autres vues ; une ancre, écrite une fois ;
//   ② sonde (scripts/css-mobil/ma-sakra-zeitfeld.mjs, MA-13 Sakra, 412/1440, clair/sombre) : 0 input[time] nu ;
//   ③ mutants : la branche retirée (source et relevé) → rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const ZE = readFileSync(new URL("../../zeitbefund/components/Zeiterfassung.jsx", import.meta.url), "utf8");
const json = (f) => JSON.parse(readFileSync(new URL(`../../../../scripts/css-mobil/${f}`, import.meta.url), "utf8"));
// N4 (13.12, audit app-A MOYEN « dans Zeiterfassung l.1131 : ZeitFeld pour toutes les vues ») : la vue bureau prend
// aussi le champ de la maison ; la garde reste « la Sakra a ZeitFeld », et elle exige maintenant aussi le bureau.
const SAKRA = 'const IstFeld = ZeitFeld; const istKlasse = sicht === "sakra" ? "inp ze-zf" : "inp ze-inp";';
const quelle = (s) => s.includes(SAKRA) && s.includes('<IstFeld className={istKlasse} type="time" value={von} aria-label={tt("Ist von")}')
  && s.includes('<IstFeld className={istKlasse} type="time" value={bis} aria-label={tt("Ist bis")}') && s.includes('import ZeitFeld from "../../../components/ZeitFeld.jsx";');

describe("MA-DESIGN-2c · Zeiterfassung Sakra : champ d'heure de la maison", () => {
  it("① source", () => { expect(quelle(ZE)).toBe(true); });
  it("② sonde : 0", () => {
    const j = json("ma-sakra-zeitfeld.json"); expect(j.mutant).toBe(false); expect(j.rot).toBe(0);
    for (const f of Object.values(j.faelle)) { expect(f.felder).toBeGreaterThan(0); expect(f.nackt).toBe(0); }
  });
  it("③ mutants → rouge", () => {
    expect(quelle(ZE.replace(SAKRA, SAKRA.replace('const IstFeld = ZeitFeld;', 'const IstFeld = sicht === "sakra" ? ZeitFeld : "input";')))).toBe(false);
    const mu = json("ma-sakra-zeitfeld-mutant.json"); expect(mu.mutant).toBe(true); expect(mu.rot).toBeGreaterThan(0);
  });
});
