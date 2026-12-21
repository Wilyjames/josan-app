// W9-POSTFACH-SOMBRE (12.11.2026) — AUCUNE COULEUR EN LIGNE DANS LE COMPOSANT.
// Lecture STATIQUE de la source : aucun navigateur, aucune base, aucun réseau.
//
// Le banc navigateur dit que l'écran est juste AUJOURD'HUI, et seulement là où les
// données de démonstration l'amènent. Ce banc-ci tient la règle partout, y compris
// sur les deux cibles que la démonstration ne montre pas (l'avis « même jour » et
// les barres de tuile Kraftstoff) : une couleur en ligne ne peut pas être reprise
// par [data-theme=dark], puisqu'un style en ligne bat toute règle de la feuille.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";

const REL = "src/modules/dateien/components/BaustellenPostfach.jsx";
const SRC = fs.readFileSync(path.resolve(process.cwd(), REL), "utf8");
const sansKommentar = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^[ \t]*\/\/.*$/gm, "");

describe("css-postfach-sombre · le thème sombre ne peut plus être court-circuité", () => {
  const code = sansKommentar(SRC);

  it("① aucune couleur brute (hex, rgb, hsl) dans le composant", () => {
    const bruts = [...code.matchAll(/(#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?)\([^)]*\))/g)].map((m) => m[1]);
    expect(bruts).toEqual([]);
  });

  it("② aucune teinte de la palette claire `C` : elle n'a pas de variante sombre", () => {
    // src/styles/tokens.js est une palette CLAIRE. Posée en ligne, elle gagne
    // contre [data-theme=dark] et fige l'écran dans le thème clair.
    const palette = [...code.matchAll(/\bC\.[a-zA-Z][\w]*/g)].map((m) => m[0]);
    expect(palette).toEqual([]);
    expect(code).not.toMatch(/\blesbar\s*\(/);          // corrige une couleur claire, pas le thème
  });

  it("③ toute couleur posée en ligne passe par une variable de thème", () => {
    const enLigne = [...code.matchAll(/\b(?:color|background|backgroundColor|borderColor|fill|stroke)\s*:\s*([^,}\n]+)/g)]
      .map((m) => m[1].trim())
      .filter((v) => !/^["'`]?\s*(inherit|transparent|currentColor|none|unset|initial)\s*["'`]?$/i.test(v));
    expect(enLigne.length, "le composant doit encore poser des couleurs, sinon ce cas ne mesure rien").toBeGreaterThan(0);
    for (const v of enLigne) expect(v, `couleur posée hors d'une variable de thème : ${v}`).toMatch(/var\(--/);
  });

  it("④ chaque variable employée est définie dans LES DEUX thèmes", () => {
    // Découper la feuille au premier `:root` / au premier `[data-theme=dark]`
    // serait faux : la feuille en porte plusieurs, et les jetons de statut vivent
    // loin derrière. On extrait donc TOUS les blocs sombres par leurs accolades,
    // et ce qui reste est le clair.
    const feuille = fs.readFileSync(path.resolve(process.cwd(), "src/styles.js"), "utf8");
    let clair = "", sombre = "", i = 0;
    const re = /\[data-theme\s*=\s*["']?dark["']?\]/g;
    let m;
    while ((m = re.exec(feuille))) {
      const ouvre = feuille.indexOf("{", m.index);
      if (ouvre < 0) break;
      let p2 = 0, fin = ouvre;
      for (let k = ouvre; k < feuille.length; k++) { if (feuille[k] === "{") p2++; else if (feuille[k] === "}" && --p2 === 0) { fin = k; break; } }
      clair += feuille.slice(i, m.index);
      sombre += feuille.slice(ouvre, fin + 1);
      i = fin + 1;
      re.lastIndex = fin + 1;
    }
    clair += feuille.slice(i);
    expect(sombre.length, "aucun bloc sombre trouvé : le découpage est cassé").toBeGreaterThan(500);

    // Seules les variables de COULEUR sont concernées : --fs-* vit dans
    // src/styles/tokens.js et index.html, pas dans les blocs de thème.
    const noms = [...new Set([...code.matchAll(/\b(?:color|background|backgroundColor|borderColor|fill|stroke)\s*:\s*[^,}\n]*?var\((--[\w-]+)\)/g)].map((x) => x[1]))];
    expect(noms.length).toBeGreaterThan(3);
    for (const n of noms) {
      expect(clair.includes(`${n}:`), `${n} n'est pas défini en thème clair`).toBe(true);
      expect(sombre.includes(`${n}:`), `${n} n'est pas défini en thème sombre`).toBe(true);
    }
  });
});
