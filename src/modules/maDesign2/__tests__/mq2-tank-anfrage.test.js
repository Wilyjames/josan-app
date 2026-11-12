// ============================================================
//  09.11 · MA-DESIGN-2c — le propriétaire en prod (via A 08.11 23:58Z), Tank « Neue Kraftstoff-Anfrage » : le cadre d'aide
//  « Keine anstehende Schicht gefunden… » sans marge intérieure (texte collé au bord, coupé en bas), la carte « Schicht »
//  à l'icône mal placée, les motifs hors plan inégaux. Finitions palette (maB3/ma-b3.css, sous .mxb3-nk).
//   ① règles : aide avec marge, carte en grille icône | titre + ligne, motifs en deux colonnes égales ;
//   ② sonde ma-tank-anfrage (MA-2 sans Schicht : l'aide ; MA-13 : la liste ; 390/1440, clair/sombre) : 0 ;
//   ③ mutants : règle de marge retirée (source) ; ancien dessin (relevé) → rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const CSS = readFileSync(new URL("../../maB3/ma-b3.css", import.meta.url), "utf8");
const json = (f) => JSON.parse(readFileSync(new URL(`../../../../scripts/css-mobil/${f}`, import.meta.url), "utf8"));
const HILFE = ".maapp .mxb3-nk .kfs-list>.hint{padding:var(--sp-3) var(--sp-4);";
const KARTE = ".maapp .mxb3-nk .kfs-opts .kfs-opt{display:grid;grid-template-columns:auto minmax(0,1fr);";
const MOTIVE = ".maapp .mxb3-nk .kfs-motive{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}";
const ok = (css) => [HILFE, KARTE, MOTIVE].every((r) => css.includes(r)) && !/\d+px/.test(css.slice(css.indexOf("09.11 MA-DESIGN-2c")));

describe("MA-DESIGN-2c · Tank, Neue Kraftstoff-Anfrage : finitions", () => {
  it("① règles en jetons", () => { expect(ok(CSS)).toBe(true); });
  it("② sonde : aide lisible, icône à gauche, motifs égaux — MA-2 et MA-13, 390/1440, clair/sombre", () => {
    const j = json("ma-tank-anfrage.json");
    expect(j.mutant).toBe(false); expect(j.rot).toBe(0); expect(Object.keys(j.faelle).length).toBe(8);
    for (const [k, f] of Object.entries(j.faelle)) if (k.startsWith("ma-2-")) { expect(f.hilfe.links).toBeGreaterThanOrEqual(12); expect(f.hilfe.gekappt).toBe(false); }
  });
  it("③ mutants → rouge", () => {
    expect(ok(CSS.replace(HILFE, ".maapp .mxb3-nk .kfs-list>.hint{"))).toBe(false);
    expect(ok(CSS.replace(MOTIVE, ""))).toBe(false);
    const mu = json("ma-tank-anfrage-mutant.json");
    expect(mu.mutant).toBe(true); expect(mu.rot).toBeGreaterThan(0);
    expect(mu.faelle["ma-2-390-hell"].fehler).toEqual(expect.arrayContaining(["icône pas à gauche du titre"]));
  });
});
