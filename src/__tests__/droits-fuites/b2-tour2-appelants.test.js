// ============================================================
//  DROITS-FUITES B2 · tour 2, point ① — CHAQUE APPEL DU JUGE PORTE LA PERSONNE.
//
//  Relecture B2 (06.11.2026) : pour un profil qui ne lit pas le médical,
//  `maPlanbar` demande au serveur — par la personne (`opt.maId`). Un appel sans
//  `maId` ne peut pas être posé : « Prüfung nicht möglich » pour toujours (la
//  paie ne se libère plus, tout est gesperrt). Ce banc ÉNUMÈRE, par lecture du
//  code, chaque appel de maPlanbar / maPlanbarFuerEinsaetze / funktionsLage
//  hors de leur définition, et échoue si ses arguments ne nomment pas `maId`.
//  Le seul appel permis sans personne : le calcul local de medizinUrteil.js
//  (`{ lokal: true }`), qui ne demande rien au serveur.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync, statSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join } from "node:path";
import process from "node:process";

const RACINE = join(process.cwd(), "src");
const JUGES = ["maPlanbar", "maPlanbarFuerEinsaetze", "funktionsLage"];

function fichiers(dir, out = []) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) { if (n !== "__tests__" && n !== "node_modules") fichiers(p, out); }
    else if (/\.(js|jsx)$/.test(n) && !/\.test\./.test(n)) out.push(p);
  }
  return out;
}

/** Les appels `nom(` d'un texte, avec leurs arguments (parenthèses équilibrées,
 *  chaînes et gabarits sautés). Les définitions (`function nom(`) et les
 *  mentions en commentaire (`// … nom(` ou dans des backticks) ne comptent pas. */
export function appels(texte, nom) {
  const out = [];
  const re = new RegExp(`(^|[^A-Za-z0-9_$.])${nom}\\(`, "g");
  let m;
  while ((m = re.exec(texte))) {
    const debut = m.index + m[1].length;
    const zeileStart = texte.lastIndexOf("\n", debut) + 1;
    const zeile = texte.slice(zeileStart, debut);
    if (/\bfunction\s*$/.test(zeile)) continue;                       // définition
    if (/\/\/|^\s*\*|\/\*/.test(zeile) && !/\/\*.*\*\//.test(zeile)) continue; // commentaire
    if ((zeile.match(/`/g) || []).length % 2 === 1) continue;           // `maPlanbar(` dans un texte
    let i = re.lastIndex, tiefe = 1, q = null;
    for (; i < texte.length && tiefe > 0; i += 1) {
      const c = texte[i];
      if (q) { if (c === "\\") i += 1; else if (c === q) q = null; continue; }
      if (c === '"' || c === "'" || c === "`") q = c;
      else if (c === "(") tiefe += 1;
      else if (c === ")") tiefe -= 1;
    }
    out.push({ zeile: texte.slice(0, debut).split("\n").length, args: texte.slice(re.lastIndex, i - 1) });
  }
  return out;
}

describe("B2 tour 2 ① — chaque appel du juge médical porte maId", () => {
  const liste = [];
  for (const f of fichiers(RACINE)) {
    const t = readFileSync(f, "utf8");
    for (const nom of JUGES) for (const a of appels(t, nom)) liste.push({ datei: f.slice(RACINE.length + 1), nom, ...a });
  }
  it("l'énumération trouve les appelants connus (le banc lit vraiment le code)", () => {
    const wo = new Set(liste.map((x) => x.datei));
    for (const d of ["legacy/App.jsx", "lib/bedarfsprognose.js", "lib/zwilling/machbarkeit.js", "lib/smart/beifahrerPlan.js",
      "lib/smart/verbunden.js", "lib/vorschauAblauf.js", "modules/verwaltung/regimeVorschau.js",
      "modules/verwaltung/angefragteSperren.js", "modules/verwaltung/components/VerwaltungBereich.jsx",
      "modules/einsatzsteuerung/logic.js", "modules/lohn/repository.js", "modules/lohn/sammelfreigabe.js",
      "modules/lohn/lohnSperrenBaustelle.js", "modules/lohn/components/LohnBereich.jsx", "modules/verwaltung/logic.js"]) {
      expect(wo.has(d), d).toBe(true);
    }
    expect(liste.length).toBeGreaterThanOrEqual(20);
  });
  it("aucun appel sans maId (hors calcul local de medizinUrteil.js)", () => {
    const ohne = liste.filter((x) => !/\bmaId\b/.test(x.args) && !/lokal:\s*true/.test(x.args)
      // la définition récursive de logic.js passe `opt` reçu de l'appelant (qui porte maId)
      && !(x.datei === "modules/verwaltung/logic.js" && /,\s*opt\s*$/.test(x.args.trim())));
    expect(ohne.map((x) => `${x.datei}:${x.zeile} ${x.nom}(${x.args.replace(/\s+/g, " ").slice(0, 90)})`)).toEqual([]);
  });
});
