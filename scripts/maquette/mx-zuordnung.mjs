#!/usr/bin/env node
// =============================================================================
// CORRESPONDANCE MÉCANIQUE DES CLASSES : préfixe d'une conversion brute → palette « mx- ».
//
// Ordre de le propriétaire (via A, cklk) : la conversion brute reste ; ses classes passent à
// leurs équivalents de la palette (coord/uebergabe maquettes/palette/files/
// ma-app-komponenten.css) PAR SCRIPT. Règles de la palette (INTEGRATION.md) :
//   · chaque composant porte « mx- » : .mx-btn, .mx-row … ;
//   · les modificateurs gardent leur nom court sur l'élément préfixé : .mx-btn.gold ;
//   · quelques classes nues sous .maapp (i.nw, i.lab).
// Pour chaque className="…" (chaîne littérale ou "…" + expression) :
//   1. le PREMIER jeton préfixé devient mx-<nom> ;
//   2. un jeton suivant devient <nom> nu si la palette écrit « .mx-<premier>.<nom> »
//      ou « <balise>.<nom> », sinon mx-<nom> ;
//   3. un mx-<nom> absent de la palette est listé « sans règle » (sortie, code 0).
// Usage : node scripts/maquette/mx-zuordnung.mjs <fichier.jsx> <ancien-préfixe> [palette.css]
//   (palette par défaut : git show origin/coord/uebergabe:maquettes/palette/files/ma-app-komponenten.css)
// Le fichier est réécrit sur place. Relancer sur un fichier déjà converti ne change rien.
// =============================================================================
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const [datei, alt, palPfad] = process.argv.slice(2);
if (!datei || !alt) { console.error("usage : mx-zuordnung.mjs <fichier.jsx> <ancien-préfixe> [palette.css]"); process.exit(2); }
const pal = palPfad ? readFileSync(palPfad, "utf8")
  : execFileSync("git", ["show", "origin/coord/uebergabe:maquettes/palette/files/ma-app-komponenten.css"], { encoding: "utf8" });
const hat = (sel) => pal.includes(sel);
const sansRegle = new Set();

function abbilden(liste) {
  const tok = liste.split(/(\s+)/);
  let erster = null;
  return tok.map((t) => {
    if (!t.startsWith(alt)) return t;
    const n = t.slice(alt.length);
    if (n === "") return t;
    if (erster === null) { erster = n; if (!hat(".mx-" + n)) sansRegle.add("mx-" + n); return "mx-" + n; }
    if (hat(".mx-" + erster + "." + n) || new RegExp("[a-z]\\." + n.replace(/[-]/g, "\\-") + "\\b").test(pal)) return n;
    if (!hat(".mx-" + n)) sansRegle.add("mx-" + n);
    return "mx-" + n;
  }).join("");
}

let src = readFileSync(datei, "utf8");
// className="a b c"  et  className={"a b" + …}  et  className={"… " + (x ? " mc1-ok" : "")}
src = src.replace(/className=("([^"]*)"|\{([^}]*)\})/g, (m, _all, lit, expr) => {
  if (lit != null) return 'className="' + abbilden(lit) + '"';
  // expressions : chaque littéral, le premier jeton préfixé de l'expression fait office de « premier »
  let premier = null;
  const out = expr.replace(/"([^"]*)"/g, (q, s) => {
    const parts = s.split(/(\s+)/).map((t) => {
      if (!t.startsWith(alt)) return t;
      const n = t.slice(alt.length);
      if (n === "") return premier !== null ? "" : t;            // "mc1-vd mc1-" + c : le modificateur dynamique reste nu
      if (premier === null) { premier = n; if (!hat(".mx-" + n)) sansRegle.add("mx-" + n); return "mx-" + n; }
      if (hat(".mx-" + premier + "." + n) || new RegExp("[a-z]\\." + n + "\\b").test(pal)) return n;
      if (!hat(".mx-" + n)) sansRegle.add("mx-" + n);
      return "mx-" + n;
    });
    return '"' + parts.join("") + '"';
  });
  return "className={" + out + "}";
});
// La portée de la conversion brute (« mc1 », sans tiret) disparaît : la palette s'accroche à .maapp.
const portee = alt.replace(/-$/, "");
src = src.replace(new RegExp(' className="' + portee + '"', "g"), "");
writeFileSync(datei, src);
console.log(`${datei} : classes « ${alt}* » → palette mx-.` + (sansRegle.size ? ` Sans règle dans la palette : ${[...sansRegle].sort().join(", ")}` : " Toutes ont leur règle."));
