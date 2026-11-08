#!/usr/bin/env node
// 08.11.2026 · LAUF 4 · B2 — LES COULEURS ÉCRITES EN LIGNE dans les JSX bruts des
// sous-écrans Team (html-zu-jsx) deviennent des jetons DÉJÀ EXISTANTS : ceux de la
// table de B1-r (src/modules/maTeamB1/team-tokens.json : jetons MA « palette: true »
// ou couleurs dédiées --mx-team-*), choisis par la même valeur claire. Aucune classe
// neuve. Une couleur absente de cette table (teintes d'avatar que seules ces vues
// montrent) devient un jeton DÉDIÉ --mx-team-b2-fest-<n> (règle « fest » de
// farben-zu-jetons : même valeur en clair et en sombre), écrit dans team-b2-tokens.css.
// Usage : node src/modules/maTeamB2/werkzeug/farben-auf-b1.cjs <a.jsx> [b.jsx …]
const fs = require("fs");
const path = require("path");
const TABLE = path.resolve(__dirname, "../../maTeamB1/team-tokens.json");
const tab = JSON.parse(fs.readFileSync(TABLE, "utf8"));
const norm = (h) => { h = h.toLowerCase(); return h.length === 4 ? "#" + [...h.slice(1)].map((c) => c + c).join("") : h; };
const parJeton = new Map();
for (const t of tab) if (t.hell && !parJeton.has(norm(t.hell))) parJeton.set(norm(t.hell), t.name);
let n = 0; const eigen = new Map();
for (const f of process.argv.slice(2)) {
  const src = fs.readFileSync(f, "utf8");
  const aus = src.replace(/"(#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3})"/g, (m, hex) => {
    let j = parJeton.get(norm(hex));
    if (!j) { const k = norm(hex); if (!eigen.has(k)) eigen.set(k, `--mx-team-b2-fest-${eigen.size + 1}`); j = eigen.get(k); }
    n++; return JSON.stringify(`var(${j})`);
  });
  fs.writeFileSync(f, aus);
}
const decl = [...eigen].map(([hex, name]) => `${name}:${hex}`).join(";");
fs.writeFileSync(path.resolve(__dirname, "../team-b2-tokens.css"),
  "/* AUTO (werkzeug/farben-auf-b1.cjs) — teintes d'avatar que seules les vues B2 montrent, absentes de la table de B1-r.\n" +
  "   « fest » : même valeur en clair et en sombre. */\n.maapp .mx-team{" + decl + "}\n");
console.log(`OK ${n} couleurs → jetons (${n - [...eigen].length ? "existants de B1-r" : ""}) ; ${eigen.size} jetons dédiés B2`);
