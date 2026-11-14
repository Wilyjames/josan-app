// ============================================================
//  14.11.2026 · M1.allumage · TRAIN 42 · ST-22 = c-stat 08 (couloir C4) — ROUGE D'ABORD.
//
//  L'ITEM (registre TRAIN-42, l.99) : « au bureau les boutons de la Statistik tombent à 35 px ».
//  Le dépôt T42/ST-22.txt ne donnait AUCUNE ligne : « le plan ne cite aucun numéro et le banc
//  .rouge nomme l'écran, pas la règle CSS ». La sonde scripts/css-mobil/stat-ziele-bureau.mjs
//  remplace l'estimation par une mesure.
//
//  CE QUE LA MESURE DIT, aux deux largeurs de bureau (1440 et 1280), sur les quatre vues de la
//  Statistik (rentab, statzuord, statkosten, defizit) :
//   · 45 boutons sous 44 px, TOUS dans la vue Rentabilität, TOUS de la même sorte : `.btn.ghost`,
//     33,4 px (min-height 0, padding 7/7, police 12 px). C'est le bouton qui ouvre l'origine d'un
//     montant (StatistikBereich.jsx l.989, `{wert} ▸`), répété sur chaque ligne du tableau ;
//   · 0 dans les trois autres vues ; 0 sous 24 px (le plancher légal, WCAG 2.5.8) nulle part.
//
//  TROIS CHIFFRES DE L'ITEM CORRIGÉS, parce qu'on les a mesurés :
//   · c'est 33,4 px, pas 35 ;
//   · « les boutons » est juste — il y en a 45 — mais ils sont tous dans UN tableau d'UNE vue ;
//   · la coque (barre du haut, pastilles de Zentrale, cloche, loupe) a bien des cibles de 34 et
//     40 px, mais ce sont des choix ÉCRITS de la maison (kopf.js : width:40px;height:40px) et
//     elle est partagée par tous les écrans. La compter ferait de ST-22 un chantier de coque.
//     Elle est relevée à part, dans le champ `schale` de la sonde : rien n'est caché, rien n'est
//     compté. Premier jet de ma sonde : 58 « cibles » dont 57 de coque — corrigé.
//
//  LA CORRECTION : une ligne REMPLACÉE, 0 insertion, styles.js l.3345, la règle qui désigne
//  exactement l'élément fautif et lui seul.
//
//  CE QUE LA LIGNE DÉPLACE, mesuré et non supposé (recensement de TOUTES les cibles, avant/après) :
//  les 45 boutons passent de 33,4 à 44 px, et RIEN d'autre ne bouge — statzuord (200 cibles),
//  statkosten (9) et defizit (36) sont identiques au pixel. Le total de cibles ne change pas non
//  plus (67 → 67) : rien n'apparaît, rien ne disparaît.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const W = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const STYLES = readFileSync(resolve(W, "src/styles.js"), "utf8");
// `wc -l` compte les SAUTS de ligne : un fichier qui finit par un saut rend un dernier element vide.
const Z = STYLES.replace(/\n$/, "").split("\n");
const lies = (p) => JSON.parse(readFileSync(resolve(W, p), "utf8"));

describe("ST-22 · au bureau, les boutons de la Statistik tiennent la cible de 44 px", () => {
  it("① la règle .stk .btn.ghost porte min-height:44px", () => {
    const l = Z.find((z) => z.startsWith(".stk .btn.ghost{background:transparent"));
    expect(l, "la règle de styles.js l.3345 doit se lire").toBeTruthy();
    expect(l, "c est elle qui tient la cible, parce qu elle designe l element mesure et lui seul").toContain("min-height:44px");
  });

  it("② elle est à la racine, pas dans une @media : au bureau aussi, donc", () => {
    const n = Z.findIndex((z) => z.startsWith(".stk .btn.ghost{background:transparent"));
    expect(n, "la ligne existe").toBeGreaterThan(0);
    // On compte les accolades de media ouvertes avant elle : zero = la regle joue partout.
    let tiefe = 0;
    for (let i = 0; i < n; i++) {
      const z = Z[i];
      for (const c of z) { if (c === "{") tiefe++; else if (c === "}") tiefe--; }
      if (tiefe < 0) tiefe = 0;
    }
    expect(tiefe, "aucune @media ouverte au-dessus : la garde vaut aussi au bureau").toBe(0);
  });

  it("③ la garde du téléphone n'est pas touchée : elle reste dans son @media(max-width:640px)", () => {
    expect(STYLES, "la garde d origine reste mot pour mot").toContain(".btn,.btn-ghost,.btn-dark,.stk .btn{min-height:44px}");
    const i = STYLES.indexOf(".btn,.btn-ghost,.btn-dark,.stk .btn{min-height:44px}");
    const avant = STYLES.slice(0, i);
    expect(avant.lastIndexOf("@media(max-width:640px){"), "elle est bien sous le @media du telephone").toBeGreaterThan(avant.lastIndexOf("}@media(max-width:1024px)"));
  });

  it("④ styles.js garde ses 21440 lignes : on remplace, on n'insère pas", () => {
    expect(Z.length).toBe(21440);
  });

  it("⑤ TÉMOIN — 45 boutons à 33,4 px sans la ligne, 0 avec, et rien d'autre ne bouge", () => {
    const nom = lies("scripts/css-mobil/stat-ziele-bureau.json");
    const kor = lies("scripts/css-mobil/stat-ziele-bureau-mit-korrektur.json");
    expect(nom.rot, "sans la ligne : 45 boutons x 2 largeurs de bureau").toBe(90);
    expect(kor.rot, "avec la ligne : plus un").toBe(0);

    for (const w of [1440, 1280]) {
      const r = nom.out.find((e) => e.w === w && e.v === "rentab");
      expect(r.nElemente, `${w}px : 45 boutons sous 44 px dans Rentabilitat`).toBe(45);
      expect(r.nArten, "une seule SORTE : .btn.ghost — ne pas confondre les deux comptes").toBe(1);
      expect(r.kleinste, "et la hauteur vraie est 33,4 px, pas 35").toBe(33.4);
      expect(r.nElemente24, "aucun sous 24 px : le plancher legal est tenu").toBe(0);
      expect(r.unter44[0].minH, "la cause : aucune hauteur minimale").toBe("0px");
      for (const v of ["statzuord", "statkosten", "defizit"]) {
        expect(nom.out.find((e) => e.w === w && e.v === v).nElemente, `${w}px ${v} : rien a corriger`).toBe(0);
      }
    }

    // LE RECENSEMENT, AVANT ET APRES : la ligne ne touche QUE les 45 boutons.
    const compte = (l) => l.reduce((a, x) => ((a[x] = (a[x] || 0) + 1), a), {});
    for (const a of nom.out) {
      const b = kor.out.find((e) => e.w === a.w && e.v === a.v);
      expect(b.nAlle, `${a.w}px ${a.v} : aucune cible n apparait ni ne disparait`).toBe(a.nAlle);
      const ca = compte(a.alle), cb = compte(b.alle);
      const bouges = [...new Set([...Object.keys(ca), ...Object.keys(cb)])].filter((k) => (ca[k] || 0) !== (cb[k] || 0));
      if (a.v === "rentab") {
        expect(ca["btn.ghost:33.4"], "avant : 45 boutons a 33,4").toBe(45);
        expect(cb["btn.ghost:33.4"] || 0, "apres : plus aucun a 33,4").toBe(0);
        expect(cb["btn.ghost:44"], "apres : 45 de plus a 44, et celui qui y etait deja").toBe(46);
      } else {
        expect(bouges, `${a.w}px ${a.v} : pas un pixel ne bouge`).toEqual([]);
      }
    }
  });
});
