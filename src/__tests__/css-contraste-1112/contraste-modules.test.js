// ============================================================
//  W9-CONTRASTE (12.11.2026) — banc STATIQUE des familles corrigées dans
//  les COMPOSANTS (aucun navigateur, aucun réseau) : 5 (chiffre de tuile) et
//  6 (pastille d'icône de modale). Seuil 4,5:1, en CLAIR et en SOMBRE.
//  Avant le lot : le chiffre porte une teinte de la palette CLAIRE en ligne
//  (elle bat [data-theme=dark]) et le « ? » est blanc sur l'or (2,36:1).
//  Les familles de la feuille (styles.js) ont leur banc dans le PATCH
//  docs/patches/w9-contraste-styles-1112.patch (contraste-feuille.test.js).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { css } from "../../styles.js";
import { jetons, wert, paar } from "./_kontrast.js";

const SEUIL = 4.5;
const T = jetons(css);
const THEMEN = [["clair", T.hell], ["sombre", T.dunkel]];
const lies = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");

describe("W9 · famille 5 — le chiffre d'une tuile se lit à l'encre du thème", () => {
  const PORTEURS = ["../../components/KpiKachel.jsx", "../../modules/ln/components/RechnungAbgleich.jsx", "../../modules/kraftstoff/components/LeitstandBericht.jsx"];
  for (const p of PORTEURS) {
    it(`${p.split("/").pop()} : aucune couleur posée en ligne sur le chiffre .kv`, () => {
      // la ligne qui rend le chiffre : className "kv" (seule, ou suivie de « + … »)
      const kv = lies(p).split("\n").filter((l) => /className=\{?"kv"/.test(l));
      expect(kv.length, "le chiffre .kv est rendu").toBeGreaterThan(0);
      for (const l of kv) expect(l.slice(l.indexOf('"kv"')), "style en ligne sur .kv").not.toMatch(/style=\{\{[^}]*color/);
      // Sans style en ligne, la feuille donne au chiffre l'encre du thème : lisible sur la tuile, clair et sombre.
      expect(css).toMatch(/\.kpi \.kv\{[^}]*color:var\(--tinte\)/);
      for (const [n, th] of THEMEN) {
        const vorne = n === "sombre" ? (wert(css, "[data-theme=dark] .kv", "color") || "var(--tinte)") : "var(--tinte)";
        const r = paar(vorne, "var(--flaeche)", th);
        expect([n, r != null && r >= SEUIL, r]).toEqual([n, true, r]);
      }
    });
  }
});

describe("W9 · famille 6 — la pastille d'icône de modale prend l'encre de son aplat", () => {
  const PORTEURS = ["../../components/Bestaetigen.jsx", "../../components/GlobalSearch.jsx", "../../modules/dateien/components/BaustellenPostfach.jsx"];
  for (const p of PORTEURS) {
    it(`${p.split("/").pop()} : chaque .antrag-ic pose un aplat de thème ET son encre`, () => {
      const tags = [...lies(p).matchAll(/<span className="antrag-ic"[^>]*>/g)].map((m) => m[0]);
      expect(tags.length).toBeGreaterThan(0);
      for (const t of tags) {
        expect(t, "aplat en jeton de thème").toMatch(/background:[^,}]*var\(--(akzent|st-gefahr)\)/);
        expect(t, "encre posée avec l'aplat").toMatch(/color:/);
        expect(t, "aucune couleur de la palette claire").not.toMatch(/\bC\.\w+/);
        // Chaque couple aplat / encre posé passe 4,5:1, en clair et en sombre.
        const paare = [];
        if (/var\(--akzent\)/.test(t)) paare.push([/var\(--akzent-tinte\)/.test(t) ? "var(--akzent-tinte)" : null, "var(--akzent)"]);
        if (/var\(--st-gefahr\)/.test(t)) paare.push([/var\(--st-voll-tx\)/.test(t) ? "var(--st-voll-tx)" : null, "var(--st-gefahr)"]);
        for (const [encre, aplat] of paare) for (const [n, th] of THEMEN) {
          const r = encre ? paar(encre, aplat, th) : null;
          expect([n, aplat, encre, r != null && r >= SEUIL, r]).toEqual([n, aplat, encre, true, r]);
        }
      }
    });
  }
});
