// ============================================================
//  09.11 · MA-DESIGN-2c (le propriétaire en prod, via A 23:58Z) — Material, monde vide : « Noch bei mir (0) » était une carte
//  creuse (phrase « Diese Positionen wurden dir zugeordnet … » au-dessus d'une liste vide). Rien chez le MA → un état
//  vide soigné : tuile or au trait, « Gerade ist kein Material bei dir. », le geste (QR-Code) ; aucune liste vide.
//   ① source : l'état vide (data-anker ma-material-leer) à zéro, la liste seulement s'il y a du matériel ;
//   ② CSS (ma-b3.css) : marges, tuile à fond, texte — tout en jetons ;
//   ③ sonde navigateur (scripts/css-mobil/ma-material-leer.mjs, MA-2 vide + MA-13 réel, 390/1440, clair/sombre) : 0 ;
//   ④ mutants : état vide collé, sans fond, sans geste → rouge ; retrait de la source → rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const MAT = readFileSync(new URL("../../maB3/MaterialMa.jsx", import.meta.url), "utf8");
const CSS = readFileSync(new URL("../../maB3/ma-b3.css", import.meta.url), "utf8");
const json = (f) => JSON.parse(readFileSync(new URL(`../../../../scripts/css-mobil/${f}`, import.meta.url), "utf8"));
const LEER = '<div className="mxb3-leer" data-anker="ma-material-leer">';
const LISTE = '{mein.length > 0 && <div className="mx-mtl">';
const BOX = ".maapp .mxb3-leer{display:flex;align-items:center;gap:var(--sp-3);margin:var(--sp-1) var(--sp-4) var(--sp-4);padding:var(--sp-3) var(--sp-4);";
const TUILE = ".maapp .mxb3-leer .mx-tic{flex:none;display:grid;place-items:center;";
const quelle = (s) => s.includes("{!mein.length ? (") && s.includes(LEER) && s.includes("Gerade ist kein Material bei dir.") && s.includes(LISTE);

describe("MA-DESIGN-2c · Material : état vide soigné, jamais de carte creuse", () => {
  it("① source", () => { expect(quelle(MAT)).toBe(true); });
  it("② CSS en jetons", () => {
    expect(CSS).toContain(BOX); expect(CSS).toContain(TUILE);
    const regeln = CSS.split("\n").filter((z) => z.includes("mxb3-leer")).join("\n");
    expect(regeln).not.toMatch(/\d+px|#[0-9a-f]{3,6}\b/i);
  });
  it("③ sonde navigateur : vide et réel, 390/1440, clair/sombre, 0", () => {
    const j = json("ma-material-leer.json");
    expect(j.mutant).toBe(false); expect(j.rot).toBe(0); expect(Object.keys(j.faelle).length).toBe(8);
    for (const [k, f] of Object.entries(j.faelle)) {
      if (k.startsWith("ma-2-")) { expect(f.titel).toBe("Noch bei mir (0)"); expect(f.liste).toBe(false); expect(Math.min(f.leer.links, f.leer.rechts, f.leer.unten)).toBeGreaterThanOrEqual(12); }
      else { expect(f.leer).toBe(null); expect(f.karten).toBeGreaterThan(0); }
    }
  });
  it("④ mutants → rouge", () => {
    expect(quelle(MAT.replace(LEER, "<div>"))).toBe(false);
    expect(quelle(MAT.replace(LISTE, '<div className="mx-mtl">'))).toBe(false);
    const mu = json("ma-material-leer-mutant.json");
    expect(mu.mutant).toBe(true); expect(mu.rot).toBeGreaterThan(0);
    expect(mu.faelle["ma-2-390-hell"].fehler).toEqual(expect.arrayContaining(["geste (QR-Code) absent"]));
  });
});
