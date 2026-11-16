// 09.11.2026 · FIX-TEAM — A 01:32Z, passe SOMBRE de Team : rien de pâle ou d'illisible. Mesure (sonde, clair et sombre, 412) :
// icône blanche sur avatar Baustelle #E68B00 = 2,61:1, Schwarzes Brett (--mx-avatar-neu sombre) = 2,12:1, groupe (--tx-muted sombre) = 2,52:1
// → sous le 3:1 d'un pictogramme. Après : Baustelle = or-brun de la maquette team-app.html#ma (#B7832F, 3,33:1), Brett et groupe lus dans
// la table partagée (indigo 7,9:1, ardoise 4,76:1). Sonde : 0 avatar sous 3:1, clair et sombre.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { MA_APP_TOKENS_CSS } from "../../../styles/ma-app-tokens.js";
import { ABTEILUNG_IKONEN, ABTEILUNG_IKONE_LEER } from "../../../lib/abteilungIkonen.js";

const lum = (hex) => { const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
const aufWeiss = (hex) => 1.05 / (lum(hex) + 0.05);

describe("Team · contrastes des avatars (clair = sombre)", () => {
  it("Baustelle : l'or-brun de la maquette, ≥ 3:1 sous l'icône blanche", () => {
    const m = MA_APP_TOKENS_CSS.match(/--mx-team-bau:(#[0-9A-Fa-f]{6});/);
    expect(m && m[1]).toBe("#B7832F");
    expect(aufWeiss(m[1])).toBeGreaterThanOrEqual(3);
  });
  it("groupe et Brett : la table partagée, plus les jetons qui pâlissent en sombre", () => {
    for (const f of ["TeamChats.jsx", "NeuNachrichtBlatt.jsx"]) {
      const s = readFileSync(new URL("../" + f, import.meta.url), "utf8");
      expect(s, f).toContain("gruppe: ABTEILUNG_IKONE_LEER.farbe");
      expect(s, f).not.toContain('gruppe: "var(--tx-muted)"');
    }
    expect(readFileSync(new URL("../TeamChats.jsx", import.meta.url), "utf8")).toContain("brett: ABTEILUNG_IKONEN.brett.farbe");
    expect(aufWeiss(ABTEILUNG_IKONE_LEER.farbe)).toBeGreaterThanOrEqual(3);
    for (const [id, v] of Object.entries(ABTEILUNG_IKONEN)) expect(aufWeiss(v.farbe), id).toBeGreaterThanOrEqual(3);
  });
  it("(relecture premium) pictogrammes pleins dans la feuille Neue Nachricht et l'en-tête des fils", () => {
    const CSS = readFileSync(new URL("../../../styles/ma-app.js", import.meta.url), "utf8");
    expect(CSS).toContain('.maapp [data-anker="ma-team-b1.neu-blatt"] .mx-cav svg,.maapp :is(.mx-team-fil,.mx-team-dispo)>.mx-ch-h .mx-cav svg{fill:currentColor;stroke:none}');
  });
});
