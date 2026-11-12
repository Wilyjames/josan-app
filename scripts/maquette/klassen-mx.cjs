#!/usr/bin/env node
// B3 · classes md- (prototype retiré) → classes mx- de la palette de le propriétaire (coord/uebergabe : maquettes/palette/files/ma-app-komponenten.css).
// Règle de la palette (INTEGRATION.md) : l'ÉLÉMENT porte le préfixe mx-, ses MODIFICATEURS gardent leur nom court
// (.mx-btn.gold, .mx-due.u). Aucune autre retouche : seules les chaînes className changent ; `mad` (cadre du prototype) tombe ;
// une classe sans règle dans la palette est RETIRÉE et signalée.
// Usage : node scripts/maquette/klassen-mx.cjs <fichier.jsx> […]   (palette lue dans origin/coord/uebergabe)
const { execFileSync } = require("child_process");
const fs = require("fs");
const css = execFileSync("git", ["show", "origin/coord/uebergabe:maquettes/palette/files/ma-app-komponenten.css"], { maxBuffer: 64 << 20 }).toString();
const alle = new Set([...css.matchAll(/\.([A-Za-z_][\w-]*)/g)].map((m) => m[1]));
const paare = new Set([...css.matchAll(/\.(mx-[\w-]+)\.([\w-]+)/g)].map((m) => m[1] + "." + m[2]));
// Toujours modificateur (couleur, état) quand ils NE sont pas premiers d'un élément : g r b o p neg warn bes gold line ok abh u s c3 c4 no
const KURZ = new Set(["g", "r", "b", "o", "p", "neg", "warn", "bes", "gold", "line", "ok", "abh", "u", "s", "c3", "c4", "no", "pos", "sel", "dim", "full"]);
// Variables de couleur du prototype (--gold-d …) → jetons de la maison, d'après ma-app-tokens.json de la palette.
const tok = JSON.parse(execFileSync("git", ["show", "origin/coord/uebergabe:maquettes/palette/files/ma-app-tokens.json"], { maxBuffer: 64 << 20 }).toString());
const farbe = new Map([...(tok.farben || []), ...(tok.zusatz || [])].filter((e) => e.prototyp && e.jeton).map((e) => [e.prototyp, e.jeton]));
const gestrichen = new Set(), unbekannt = new Set();
function abbilden(s) {
  let erster = null;
  return s.replace(/(\s?)\bmd-([\w-]+)/g, (all, sp, n) => {
    if (erster === null && !KURZ.has(n)) {
      if (!alle.has("mx-" + n)) { gestrichen.add("md-" + n); return ""; }
      erster = n; return sp + "mx-" + n;
    }
    if (erster === null) { erster = ""; }
    if (alle.has(n) && (erster === "" || paare.has("mx-" + erster + "." + n) || KURZ.has(n))) return sp + n;
    if (alle.has("mx-" + n)) return sp + "mx-" + n;
    gestrichen.add("md-" + n); return "";
  });
}
for (const f of process.argv.slice(2)) {
  let t = fs.readFileSync(f, "utf8");
  t = t.replace(/className=("[^"]*"|\{[^}]*\})/g, (m, v) => {
    return "className=" + abbilden(v);
  });
  t = t.replace(/<div>/g, "<div>");
  t = t.replace(/var\((--[\w-]+)\)/g, (m, v) => (farbe.has(v) ? "var(" + farbe.get(v) + ")" : (unbekannt.add(v), m)));
  fs.writeFileSync(f, t);
}
if (unbekannt.size) console.log("klassen-mx : variables CSS sans jeton dans la palette :", [...unbekannt].join(" "));
console.log("klassen-mx : retirées (sans règle dans la palette) :", [...gestrichen].join(" ") || "aucune");
