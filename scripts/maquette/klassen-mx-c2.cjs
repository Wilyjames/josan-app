#!/usr/bin/env node
// =============================================================================
//  CLASSES DE LA CONVERSION BRUTE → CLASSES mx- DE LA PALETTE (ordre cklk, §3).
//
//  node scripts/maquette/klassen-mx-c2.cjs <fichier.jsx> <table.json>
//
//  Correspondance MÉCANIQUE, écrite dans une table (JSON), appliquée par ce
//  script sur le JSX en place ; rien d'autre ne bouge (balises, attributs,
//  textes, ordre). Table :
//    { "klassen": { "c2-sh": "mx-sheet on", "c2-sh-grab": null, … },   // null = classe retirée
//      "farben":  { "#ea0038": ["--st-gefahr", "--st-gefahr-fl"], … } }  // --c hex → jetons (--c, --c-s)
//  Une classe absente de la table fait échouer le script (rien n'est deviné).
//  Une className devenue vide disparaît. Une couleur hex sans jeton fait échouer.
// =============================================================================
const fs = require("fs");
const [, , jsxPath, tablePath] = process.argv;
if (!jsxPath || !tablePath) { console.error("usage : klassen-mx-c2.cjs <fichier.jsx> <table.json>"); process.exit(2); }
const T = JSON.parse(fs.readFileSync(tablePath, "utf8"));
let src = fs.readFileSync(jsxPath, "utf8");
const inconnues = new Set(), sansJeton = new Set();
src = src.replace(/ className="([^"]*)"/g, (_, liste) => {
  const out = [];
  for (const c of liste.split(/\s+/).filter(Boolean)) {
    if (c.startsWith("mx-") || ["on", "gold", "sm", "ok", "full", "line", "pri"].includes(c)) { out.push(c); continue; }
    if (!(c in T.klassen)) { inconnues.add(c); continue; }
    const v = T.klassen[c]; if (v) out.push(...v.split(/\s+/));
  }
  const u = [...new Set(out)];
  return u.length ? ` className="${u.join(" ")}"` : "";
});
src = src.replace(/"--c": "(#[0-9a-fA-F]{3,8})"/g, (m, hex) => {
  const j = (T.farben || {})[hex.toLowerCase()];
  if (!j) { sansJeton.add(hex); return m; }
  return `"--c": "var(${j[0]})", "--c-s": "var(${j[1]})"`;
});
if (inconnues.size || sansJeton.size) {
  if (inconnues.size) console.error("classes absentes de la table :", [...inconnues].join(" "));
  if (sansJeton.size) console.error("couleurs sans jeton :", [...sansJeton].join(" "));
  process.exit(1);
}
fs.writeFileSync(jsxPath, src);
console.log(`OK ${jsxPath} : classes passées à la palette par ${tablePath}`);
