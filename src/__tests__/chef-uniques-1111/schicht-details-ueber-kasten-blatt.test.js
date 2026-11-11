// BLOQUANT TERRAIN (M1.ba-02, 11.11) : au téléphone (≤620 px), la feuille du Kasten (.k2-detail) est à z 70.
// Le dialogue Schicht-Details (.modal-bg, z 50 de base) et les panneaux ouverts depuis lui (.phc-voile, z 60)
// passaient DESSOUS : la Dispo ne pouvait rien saisir. Dans le même bloc média, après .k2-detail, le dialogue
// passe à 80 et le voile à 90 — et tous deux restent sous les menus, toasts et bandeaux (100+).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const CSS = readFileSync(new URL("../../styles.js", import.meta.url), "utf8");
const z = (re) => { const m = re.exec(CSS); return m ? { at: m.index, z: +m[1] } : null; };

describe("Schicht-Details au téléphone : devant la feuille du Kasten", () => {
  const blatt = z(/ \.k2-detail\{position:fixed;[^}]*z-index:(\d+)/g);
  it("la feuille du Kasten est à 70 dans le bloc téléphone", () => {
    expect(blatt && blatt.z).toBe(70);
  });
  it("après elle, le dialogue (.modal-bg) passe à 80 et le voile (.phc-voile) à 90", () => {
    const rest = CSS.slice(blatt.at);
    const dlg = /\.modal-bg\{z-index:(\d+)\}/.exec(rest);
    const voile = /\.phc-voile\{z-index:(\d+)\}/.exec(rest);
    expect(dlg && +dlg[1]).toBe(80);
    expect(voile && +voile[1]).toBe(90);
    expect(+dlg[1]).toBeGreaterThan(blatt.z);
    expect(+voile[1]).toBeGreaterThan(+dlg[1]);
    expect(+voile[1]).toBeLessThan(100);
    // même bloc média : pas de fermeture de bloc entre la feuille et les deux règles
    const zwischen = rest.slice(0, voile.index);
    expect(zwischen.split("\n").length).toBe(1);
  });
});
