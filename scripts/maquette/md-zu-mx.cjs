#!/usr/bin/env node
// Les classes md- (prototype MA retiré) passent à leurs équivalents de la palette (mx-, sous .maapp).
// Règle : md-X devient mx-X si la palette définit .mx-X ; sinon X est un modificateur et perd
// son préfixe (.mx-btn.gold, .mx-due.u…). La portée « mad » disparaît (la racine est .maapp).
// Usage : node scripts/maquette/md-zu-mx.cjs <fichier.jsx> [sortie=fichier]
const fs = require("fs"), path = require("path");
const [, , ein, aus = ein] = process.argv;
const pal = fs.readFileSync(path.join(__dirname, "../../src/styles/ma-app.js"), "utf8");
const basis = new Set([...pal.matchAll(/\.mx-([A-Za-z0-9_-]+)/g)].map((m) => m[1]));
let src = fs.readFileSync(ein, "utf8"), unbekannt = new Set();
src = src.replace(/className="([^"]*)"/g, (_, k) => {
  const neu = k.split(/\s+/).filter((c) => c && c !== "mad").map((c) => {
    if (!c.startsWith("md-")) return c;
    const x = c.slice(3);
    if (basis.has(x)) return "mx-" + x;
    unbekannt.add(x); return x;
  }).join(" ");
  return neu ? `className="${neu}"` : "";
}).replace(/<div >/g, "<div>").replace(/ +>/g, ">");
src = src.replace(/scripts\/maquette\/html-zu-jsx\.cjs\./, "scripts/maquette/html-zu-jsx.cjs,\n// classes passées à la palette (mx-) par scripts/maquette/md-zu-mx.cjs.");
fs.writeFileSync(aus, src);
console.log("modificateurs sans préfixe :", [...unbekannt].sort().join(" ") || "aucun");
