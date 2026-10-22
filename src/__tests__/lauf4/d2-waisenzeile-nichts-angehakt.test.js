// ============================================================
//  LAUF 4 · D2 — LA PHRASE ORPHELINE « Es ist noch nichts angehakt. »
//
//  §2 de LANCEMENT-CLOUD-LAUF-4.md, ligne « app / D2 » : la retirer du
//  dictionnaire, dans les cinq langues.
//
//  CE QU'ELLE EST, VÉRIFIÉ CHEZ SON LECTEUR (un mot se vérifie chez celui
//  qui le lit). Le train 61 (4a3f36fa0) a inséré QUATRE phrases pour la
//  feuille « ⇄ Übertragen », cinq langues chacune, par
//  `scripts/smart/i18n-einfuegen.mjs`. Trois ont leur lecteur :
//    · « Keine Unterschiede: die gewählten Tage haben das schon. »
//        → src/legacy/App.jsx, bouton « ≠ Nur Unterschiede » (title)
//    · « Keine geplanten Tage in dieser Auswahl. »
//        → src/legacy/App.jsx, boutons « Auf welche Tage? » (title)
//    · « Änderung übertragen »
//        → src/modules/verlauf/aktionen.js (libellé de l'acte)
//  La quatrième, « Es ist noch nichts angehakt. », n'en a AUCUN : le bouton
//  « ⇄ Übertragen » refuse avec une AUTRE phrase, qui a bien ses cinq
//  langues — « Zuerst mindestens eine Änderung anhaken. ». La phrase
//  orpheline est donc un presque-doublon mort, jamais affiché.
//
//  POURQUOI UN BANC, ET PAS UN SIMPLE RETRAIT : deux dédoublonnages
//  successifs effacent la clef. Ce banc fixe les trois faits qui rendent le
//  retrait légitime, et le dernier les tient :
//    ① la phrase n'a aucun lecteur dans les sources ;
//    ② la phrase que l'écran montre VRAIMENT est, elle, toujours au
//       dictionnaire dans les cinq langues (rien ne devient muet) ;
//    ③ la phrase orpheline n'est plus au dictionnaire, dans aucune langue.
//  Si un jour quelqu'un écrit le lecteur de la phrase orpheline, ① rougit
//  AVANT ③ : le banc dira de remettre la clef, pas de l'effacer deux fois.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const RACINE = process.cwd();
const DICO_REL = "src/i18n.auto.js";
// Ce banc NOMME la phrase : il est le juge, pas un lecteur. Sans cette ligne,
// la clause ① se compterait elle-même et resterait rouge pour toujours.
const JUGE_REL = "src/__tests__/lauf4/d2-waisenzeile-nichts-angehakt.test.js";
const DICO = path.resolve(RACINE, DICO_REL);
const SRC = fs.readFileSync(DICO, "utf8");

const LANGUES = ["fr", "en", "tr", "pl", "ro"];
const ORPHELINE = "Es ist noch nichts angehakt.";
const LUE_A_L_ECRAN = "Zuerst mindestens eine Änderung anhaken.";

/** Les clés telles qu'elles sont ÉCRITES, par langue : l'objet chargé a déjà
 *  perdu les doublons, or c'est le fichier qui doit être propre. Même lecture
 *  que `i18n.doublons.test.js`. */
const RE_LANG = /^\s{2}"([a-z]{2})":\s*\{\s*$/;
const RE_KEY = /^\s{4}("(?:[^"\\]|\\.)*")\s*:\s*("(?:[^"\\]|\\.)*")\s*,?\s*$/;
function clesEcrites() {
  const par = {};
  let lang = null;
  for (const l of SRC.split("\n")) {
    const m = l.match(RE_LANG);
    if (m) { lang = m[1]; par[lang] = new Map(); continue; }
    if (!lang) continue;
    const k = l.match(RE_KEY);
    if (k) par[lang].set(JSON.parse(k[1]), JSON.parse(k[2]));
  }
  return par;
}

/** Tous les fichiers de source susceptibles de LIRE une clé, le dictionnaire
 *  exclu : c'est lui qui est jugé. */
function fichiersSource() {
  const sortie = [];
  const exts = new Set([".js", ".jsx", ".mjs", ".cjs", ".ts", ".tsx", ".json", ".sql", ".html"]);
  const ignorés = new Set(["node_modules", ".git", "dist", "coverage", ".vite"]);
  const parcourir = (rel) => {
    for (const e of fs.readdirSync(path.resolve(RACINE, rel), { withFileTypes: true })) {
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) { if (!ignorés.has(e.name)) parcourir(r); continue; }
      if (!e.isFile()) continue;
      if (r === DICO_REL || r === JUGE_REL) continue;
      if (exts.has(path.extname(e.name))) sortie.push(r);
    }
  };
  for (const racine of ["src", "scripts", "supabase", "public"]) {
    if (fs.existsSync(path.resolve(RACINE, racine))) parcourir(racine);
  }
  return sortie;
}

function lecteursDe(phrase) {
  const trouvés = [];
  for (const rel of fichiersSource()) {
    const texte = fs.readFileSync(path.resolve(RACINE, rel), "utf8");
    if (!texte.includes(phrase)) continue;
    texte.split("\n").forEach((ligne, i) => {
      if (ligne.includes(phrase)) trouvés.push(`${rel}:${i + 1}`);
    });
  }
  return trouvés;
}

describe("LAUF 4 · D2 — la phrase orpheline « Es ist noch nichts angehakt. »", () => {
  it("① n'a aucun lecteur dans les sources (hors dictionnaire)", () => {
    expect(lecteursDe(ORPHELINE)).toEqual([]);
  }, 300000);

  it("② la phrase que le bouton « ⇄ Übertragen » montre vraiment garde ses cinq langues", () => {
    const lecteurs = lecteursDe(LUE_A_L_ECRAN);
    expect(lecteurs.length).toBeGreaterThan(0);
    const par = clesEcrites();
    for (const lg of LANGUES) {
      expect(par[lg], `bloc de langue ${lg} absent du dictionnaire`).toBeTruthy();
      expect(par[lg].get(LUE_A_L_ECRAN), `${lg} : la phrase du refus manque`).toBeTruthy();
    }
  });

  it("③ n'est plus au dictionnaire, dans aucune des cinq langues", () => {
    const par = clesEcrites();
    const restes = LANGUES.filter((lg) => par[lg] && par[lg].has(ORPHELINE));
    expect(restes).toEqual([]);
  });

  it("③bis aucune ligne du fichier ne porte encore la phrase", () => {
    const lignes = SRC.split("\n")
      .map((l, i) => [i + 1, l])
      .filter(([, l]) => l.includes(ORPHELINE))
      .map(([n]) => `${DICO_REL}:${n}`);
    expect(lignes).toEqual([]);
  });
});
