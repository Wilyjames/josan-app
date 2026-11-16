// ============================================================
//  08.11 · MA-DESIGN-2c (A, décision 17:01Z : « l'image prime, y compris sur le semis ») — aucune image palette
//  (plan, dk-plan, heute-*, dk-heute, stunden…) ne montre d'Unterkunft dans les semaines qu'elles affichent (KW45 :
//  heute-frei ; KW46 : plan, dk-plan, heute-vor/waehrend/nach). Le séjour pseudonyme du semis MA-C1 commence donc
//  en KW48 (lun. 23.11) : la carte Unterkunft du Plan s'affiche les semaines où il y a un séjour, jamais sur les images.
//   ① aucun jour de KW45–KW47 (02.11 → 22.11) n'a de nuit à l'Unterkunft pour MA-13 ; KW48 en a ;
//   ② la sonde du Profil (ma-c1-unterkunft) se cale dans le séjour (lun. 23.11) : ses rangées restent mesurées ;
//   ③ mutant : le séjour remis au 02.11 → rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { profilPalette, PROFIL_UNTERKUNFT } from "../../ma-profil/seedPalette.profil.js";
import { maUnterkunftAm } from "../../unterkunft/logic.js";

const SONDE = readFileSync(new URL("../../../../scripts/css-mobil/ma-c1-unterkunft.mjs", import.meta.url), "utf8");
const tage = (von, bis) => { const r = []; for (let d = new Date(von + "T12:00:00Z"); d <= new Date(bis + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + 1)) r.push(d.toISOString().slice(0, 10)); return r; };
const nachtIn = (uk, von, bis) => tage(von, bis).filter((t) => maUnterkunftAm(uk, "ma-13", t) || maUnterkunftAm(uk, "MA-13", t));
const uk = () => profilPalette().unterkunft.unterkuenfte;

describe("MA-DESIGN-2c · le semis Unterkunft hors des semaines des images", () => {
  it("① KW45–KW47 sans nuit à l'Unterkunft ; KW48 en a", () => {
    expect(nachtIn(uk(), "2026-11-02", "2026-11-22")).toEqual([]);
    expect(nachtIn(uk(), "2026-11-23", "2026-11-29").length).toBeGreaterThan(0);
  });
  it("② la sonde du Profil se cale dans le séjour", () => {
    expect(SONDE).toContain('await p.clock.setFixedTime(new Date("2026-11-23T07:30:00+01:00"));');
    expect(nachtIn(uk(), "2026-11-23", "2026-11-23")).toEqual(["2026-11-23"]);
  });
  it("③ mutant : séjour remis au 02.11 → rouge", () => {
    const alt = PROFIL_UNTERKUNFT.map((u) => ({ ...u, belegungen: u.belegungen.map((b) => ({ ...b, von: "2026-11-02" })) }));
    expect(nachtIn(alt, "2026-11-02", "2026-11-22")).not.toEqual([]);
  });
});
