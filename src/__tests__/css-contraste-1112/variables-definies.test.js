// ============================================================
//  W12-VAR (M3 @10b17f0020, PATCH de M2.fautes-app, posé sous le jeton
//  styles.js par M2.smart-f3, 12.11.2026) — banc STATIQUE, sans navigateur.
//  Quatre noms de variables étaient lus par la feuille sans être définis nulle
//  part : la propriété tombait (fond, trait ou survol pas peints, taille sans
//  effet, tuile Kraftstoff de l'accueil MA sans fond en clair).
//  Chaque nom mort ne doit plus être lu ; chaque jeton qui le remplace doit
//  être défini dans le thème CLAIR et dans le thème SOMBRE.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { css } from "../../styles.js";
import { jetons } from "./_kontrast.js";

const T = jetons(css);
const ERSATZ = [
  ["--slate", "--st-neutral", ".fuss-fremd (styles.js:4883)"],
  ["--t-basis", "--t-text", ".ze-abr-vor b / .ze-abr-end b (styles.js:13619)"],
  ["--line-soft", "--linie-weich", ".vb-kopf:hover, .vb-zeile, .vb-geh:hover (styles.js:18249, 18280, 18295)"],
  ["--st-err", "--st-gefahr", ".cak-ic.ton-kraftstoff (styles/maPremium.js:126)"],
];
const lus = (texte, nom) => (String(texte).match(new RegExp(`var\\(${nom}[,)]`, "g")) || []).length;

describe("W12-var · aucune variable lue sans définition", () => {
  for (const [mort, jeton, ou] of ERSATZ) {
    it(`${mort} → ${jeton} — ${ou}`, () => {
      expect([mort, "lu par la feuille", lus(css, mort)]).toEqual([mort, "lu par la feuille", 0]);
      expect([jeton, "clair", T.hell[jeton] != null, "sombre", T.dunkel[jeton] != null]).toEqual([jeton, "clair", true, "sombre", true]);
    });
  }
  it("la source collée de Verbunden (src/modules/smart/verbunden.css.txt) suit la feuille", () => {
    const quelle = fs.readFileSync(new URL("../../modules/smart/verbunden.css.txt", import.meta.url), "utf8");
    expect(lus(quelle, "--line-soft")).toBe(0);
    expect(lus(quelle, "--linie-weich")).toBeGreaterThanOrEqual(3);
  });
});
