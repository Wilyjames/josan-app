// ============================================================
//  PROFILS 1111 · M2.p-ma-f · PR-ma-f-01 — BANC ROUGE VOULU.
//  Au téléphone (360 et 390 px), les champs de saisie du Mitarbeiter sont à 15 px (Profil, Suchen,
//  toutes les feuilles `.mx-fld`), 15 px (« Abweichung melden », `.mam-inp`) et 14 px (recherche de Team) :
//  iOS zoome tout champ sous 16 px au focus (règle déjà écrite pour `.inp`, src/styles.js l. 4386-4389).
//  Mesuré au navigateur : scripts/profils-1111/ma-f-css.mjs (16 champs fautifs à 360 px).
//  Ce banc lit la feuille entière avec le résolveur de cascade des bancs (_kaskade.js) : calcul, pas rendu.
//  VERT quand chaque champ vaut ≥ 16 px à 360 px ET à 390 px.
// ============================================================
import { describe, it, expect } from "vitest";
import { css } from "../../styles.js";
import { resolveur } from "../_kaskade.js";

const R = resolveur(css);
const el = (tag, classes = [], attrs = {}) => ({ tag, classes, attrs, etat: [] });
const MAAPP = el("div", ["maapp"]);

/** Taille gagnante en px : un var(--x) se lit sur .maapp (les jetons mx- et t- du Mitarbeiter y sont redéfinis), puis à la racine. */
function taille(pile, breite) {
  const ctx = { breite, thema: "hell", media: "screen", zeiger: "grob" };
  const lis = (v, tiefe = 0) => {
    const s = String(v || "").trim();
    const ref = /^var\((--[\w-]+)\)$/.exec(s);
    if (!ref || tiefe > 6) return s;
    const lokal = R.rechnen([MAAPP], ctx).get(ref[1]);
    return lis(lokal ? lokal.wert : R.jeton(ref[1]), tiefe + 1);
  };
  const g = R.rechnen(pile, ctx).get("font-size");
  const v = lis(g ? g.wert : "");
  const n = /^([\d.]+)px$/.exec(v);
  return { px: n ? Number(n[1]) : null, brut: g ? g.wert : null, sel: g ? g.sel : null };
}

const CHAMPS = [
  ["Profil / Suchen / feuilles : .mx-fld input", [MAAPP, el("label", ["mx-fld"]), el("input")]],
  ["Profil (Unterschrift) : .mx-fld textarea", [MAAPP, el("label", ["mx-fld"]), el("textarea")]],
  ["Abweichung melden : input.mam-inp", [MAAPP, el("div", ["mam"]), el("label", ["mam-feld"]), el("input", ["mam-inp"])]],
  ["Abweichung melden : textarea.mam-inp", [MAAPP, el("div", ["mam"]), el("label", ["mam-feld"]), el("textarea", ["mam-inp"])]],
  ["Team, recherche : .mx-team-suche > input", [MAAPP, el("label", ["mx-team-suche"]), el("input", [], { type: "search" })]],
];

describe("PR-ma-f-01 · aucun champ du Mitarbeiter sous 16 px au téléphone (iOS zoome)", () => {
  it("garde-fou : le résolveur lit bien la feuille (le champ .inp de la maison est à 16 px sous 640 px)", () => {
    const t = taille([el("div", ["app"]), el("input", ["inp"])], 360);
    expect(t.px).toBeGreaterThanOrEqual(16);
  });
  for (const [nom, pile] of CHAMPS) {
    for (const breite of [360, 390]) {
      it(`${nom} — ${breite} px`, () => {
        const t = taille(pile, breite);
        expect(t.px, `règle gagnante : ${t.sel} { font-size: ${t.brut} }`).not.toBeNull();
        expect(t.px, `règle gagnante : ${t.sel} { font-size: ${t.brut} }`).toBeGreaterThanOrEqual(16);
      });
    }
  }
});
