// ============================================================
//  S-INDEX-18 (bus 20261111T041605Z-M2_s-index-…-j2yt, mesure M2.s-index :
//  Seq Scan) — DiagnoseView lisait TOUTE la table divergenz_marken, levées
//  comprises, sans ordre ni limite, à chaque rafraîchissement de l'écran.
//  L'écran n'en montre que les marques OUVERTES : leur nombre et la plus
//  ancienne (divergenzFuerDiagnose, sammler.js). Donc : filtre au serveur
//  (aufgehoben_am is null), ordre CROISSANT (la plus ancienne ouverte reste
//  dans la page même au-delà de la limite), limite 200.
//  Pourquoi pas l'ordre décroissant proposé : il garderait les 200 plus
//  récentes et ferait mentir « seit » dès la 201e marque.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";

const SRC = fs.readFileSync("src/modules/diagnose/components/DiagnoseView.jsx", "utf8");

describe("S-INDEX-18 · la lecture des marques de divergence est bornée", () => {
  it("le texte fautif du banc .rouge de M2.s-index (m2/s-index-1111, n°18) n'est plus là", () => {
    expect(SRC).not.toMatch(/from\("divergenz_marken"\)\s*\.select\("gesetzt_am, geste, wer, grund, aufgehoben_am"\)(?![\s\S]{0,80}\.(limit|range)\()/);
  });
  it("seules les marques ouvertes, la plus ancienne d'abord, 200 au plus", () => {
    const m = SRC.match(/from\("divergenz_marken"\)[\s\S]{0,300}?;/);
    expect(m).toBeTruthy();
    expect(m[0]).toMatch(/\.is\("aufgehoben_am", null\)/);
    expect(m[0]).toMatch(/\.order\("gesetzt_am", \{ ascending: true \}\)/);
    expect(m[0]).toMatch(/\.limit\(200\)/);
  });
});
