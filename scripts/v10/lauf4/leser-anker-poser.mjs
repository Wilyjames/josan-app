// ============================================================
//  LAUF 4 · K7 · L'EXTRACTION DES ANCRES D'APP À POSER (14.10.2026).
//
//  La table des 159 noms de lecteur (ANKER-LECTEUR-K7.json, vérifiée par
//  `leser-anker.mjs --pruefen`) range chaque nom sous l'une de deux
//  propositions : « resolu » quand l'app porte déjà l'ancre, « ancre-a-poser »
//  quand l'écran rend la valeur lue sans qu'aucune ancre ne la couvre.
//
//  CE MODULE NE DÉCIDE RIEN. Il prend la seconde moitié et la range PAR
//  FICHIER SOURCE, parce que c'est la forme qu'une fenêtre d'ancres d'app peut
//  prendre telle quelle : un fichier, les composants à toucher, et pour chacun
//  ce qu'un lecteur doit pouvoir lire. Il met en tête les lignes dont l'APP A
//  DÉJÀ FIXÉ LE NOM — celles que `ENTSCHEIDUNG_ANKER` ou `REF_TABELLEN`
//  nomment et qu'aucun composant ne rend — parce que pour celles-là il n'y a
//  rien à choisir, et parce que c'est en plus un défaut d'app : l'escalade
//  ouvre la vue et ne trouve pas son ancre.
//
//  Le fichier rendu est un ARTEFACT : il naît à la pose, il se régénère, il ne
//  se corrige pas à la main. La source est la table.
// ============================================================
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { RACINE } from "./geste-schema.mjs";

const DOSSIER = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4");
export const TABELLE = join(DOSSIER, "ANKER-LECTEUR-K7-TABLE.json");
export const ZIEL = join(DOSSIER, "ANKER-APP-A-POSER-K7.md");

/** Le markdown de l'extraction, à partir de la table vérifiée. */
export function extraktion(tabelle) {
  const T = tabelle;
  const poser = T.zeilen.filter((z) => z.proposition === "ancre-a-poser");
  const par = new Map();
  for (const z of poser) { if (!par.has(z.poser.datei)) par.set(z.poser.datei, []); par.get(z.poser.datei).push(z); }
  const somme = (zs) => zs.reduce((s, z) => s + z.n, 0);
  const ordre = [...par.entries()].sort((a, b) => somme(b[1]) - somme(a[1]) || a[0].localeCompare(b[0]));
  const fixes = poser.filter((z) => z.nomDejaFixeParLApp).sort((a, b) => b.n - a.n || a.nom.localeCompare(b.nom));
  const L = [];
  L.push("# LAUF 4 · K7 · LES ANCRES D’APP À POSER, GROUPÉES PAR FICHIER SOURCE", "");
  L.push("**Ce fichier est une EXTRACTION, pas une source.** Il est engendré depuis");
  L.push("`ANKER-LECTEUR-K7-TABLE.json` par `node scripts/v10/lauf4/leser-anker-poser.mjs`.");
  L.push("La table complète, avec les noms qui se résolvent et le motif de chaque ligne, est dans");
  L.push("`ANKER-LECTEUR-K7.json` (les décisions, écrites à la main) et `ANKER-LECTEUR-K7-TABLE.json`");
  L.push("(décisions + preuves rejouées sur l’arbre).", "");
  // La tête et son périmètre viennent de la TABLE, jamais d'ici : un numéro de
  // train écrit en dur dans un générateur ment au premier train suivant.
  L.push(`**Tête : \`${String(T.tete).slice(0, 9)}\`** — ${T.tetePortee}`, "", "Verdict :");
  L.push("`node scripts/v10/lauf4/leser-anker.mjs --pruefen`, au code de sortie nu.", "");
  L.push("**C’est une LISTE DE PROPOSITIONS À SIGNER.** Rien n’est posé : ni dans `src/`, ni dans le");
  L.push("Drehbuch, ni dans `kontrollen.mjs`.", "");
  L.push("## Le compte", "");
  L.push("| | noms | citations |", "|---|---|---|");
  L.push(`| résolus vers une ancre réelle | ${T.parProposition.resolu || 0} | ${T.citationsParProposition.resolu || 0} |`);
  L.push(`| **ancres d’app à poser** | **${T.parProposition["ancre-a-poser"] || 0}** | **${T.citationsParProposition["ancre-a-poser"] || 0}** |`);
  L.push(`| total du tas | ${T.noms} | ${T.citations} |`, "");
  L.push(`Les ${poser.length} poses se répartissent sur **${par.size} fichiers**.`, "");
  // LA SECTION DES « NOMS FIXÉS » SE REFERME QUAND ELLE SE VIDE. Elle disait
  // « aucun composant ne le rend » : une fois les noms posés, ce texte est FAUX,
  // et un titre « les 0 dont… » au-dessus d'un tableau vide est pire que rien —
  // il laisse croire à une liste qu'on n'aurait pas su remplir.
  if (fixes.length) {
    L.push(`## D’abord : les ${fixes.length} dont **l’app a déjà fixé le nom**`, "");
    L.push("Pour celles-ci il n’y a rien à choisir. Deux registres de navigation de l’app portent le nom");
    L.push("en clair — `ENTSCHEIDUNG_ANKER` (`src/lib/entscheidungen.js:876-888`), la cible où une escalade");
    L.push("envoie, et `REF_TABELLEN` (`src/modules/todo/aufgabe.js:102-120`), la pièce que cite une tâche —");
    L.push("et **aucun composant ne le rend**. L’escalade ouvre donc la vue et ne trouve pas son ancre.");
    L.push("C’est un défaut d’app à part entière, qui dépasse ce lot.", "");
    L.push("| nom (fixé par l’app) | cit. | où l’app le nomme | écran cible | fichier de pose |", "|---|---|---|---|---|");
    for (const z of fixes) L.push(`| \`${z.nom}\` | ${z.n} | ${z.nomDejaFixeParLApp.registres.map((r) => `\`${r}\``).join("<br>")} | \`${z.nomDejaFixeParLApp.ziel}\` | \`${z.poser.datei}\` |`);
    L.push("");
  } else {
    L.push("## Les noms que l’app fixait et ne rendait pas : POSÉS", "");
    L.push("Il n’en reste aucun dans cette liste. Les dix que `ENTSCHEIDUNG_ANKER`");
    L.push("(`src/lib/entscheidungen.js:876-888`) et `REF_TABELLEN` (`src/modules/todo/aufgabe.js:102-120`)");
    L.push("nommaient sans qu’aucun composant les rende sont posés dans `src/` par la fenêtre");
    L.push("« Ancres d’app ». Chaque décision qui les portait est passée à « resolu » dans");
    L.push("`ANKER-LECTEUR-K7.json`, avec le commit de la pose sous `poseePar`.", "");
  }
  L.push("## Ensuite : toutes les poses, par fichier source", "");
  for (const [f, zs] of ordre) {
    L.push(`### \`${f}\` — ${zs.length} ancre(s), ${somme(zs)} citation(s)`, "");
    L.push("| nom cité | cit. | composant / endroit | ce qu’il faut pouvoir lire |", "|---|---|---|---|");
    for (const z of [...zs].sort((a, b) => b.n - a.n || a.nom.localeCompare(b.nom))) {
      const k = z.poser.komponente + (z.poser.von ? ` (${z.poser.von}${z.poser.bis ? `-${z.poser.bis}` : "+"})` : "");
      L.push(`| \`${z.nom}\`${z.nomDejaFixeParLApp ? " **(nom fixé)**" : ""} | ${z.n} | ${k} | ${z.poser.quoi} |`);
    }
    L.push("");
  }
  return { markdown: `${L.join("\n")}\n`, poser: poser.length, dateien: par.size, fixes: fixes.length };
}

if (process.argv[1] && process.argv[1].endsWith("leser-anker-poser.mjs")) {
  if (!existsSync(TABELLE)) {
    console.error(`table absente : ${TABELLE} — jouer d'abord « node scripts/v10/lauf4/leser-anker.mjs --pruefen --tabelle »`);
    process.exit(1);
  }
  const r = extraktion(JSON.parse(readFileSync(TABELLE, "utf8")));
  writeFileSync(ZIEL, r.markdown);
  console.log(`LAUF 4 · ancres d'app à poser : ${r.poser} poses sur ${r.dateien} fichiers, dont ${r.fixes} au nom déjà fixé par l'app → ${ZIEL}`);
  process.exit(0);
}
