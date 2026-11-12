// KOMM-DESIGN 08.11.2026 — la feuille de la maquette Team de le propriétaire (coord/uebergabe,
// maquettes/kommunikation/p/team-app.html), recopiée TELLE QUELLE et limitée à `.komm-maquette`.
// Rien n'est redessiné : chaque règle garde ses valeurs ; seuls changent
//   · la portée (`:root`, `html`, `body` → `.komm-maquette`, tout autre sélecteur préfixé) ;
//   · les @media de largeur/hauteur → @container komm (la maquette vivait dans une iframe :
//     ses requêtes mesuraient l'iframe, ici elles mesurent le conteneur) ;
//   · la pile de polices → var(--jf) (Inter, la police unique de l'app ; la maquette = Inter).
// Usage : node scripts/maquette/team-app-css.mjs <team-app.html> > src/modules/dispoteam/komm/kommMaquette.css
import fs from "node:fs";
import postcss from "postcss";

const html = fs.readFileSync(process.argv[2], "utf8");
const blocs = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]);
// La portée : l'id du conteneur (#komm-maquette, posé sur .komm-maquette). Un id, parce que les
// classes de la maquette (.shell, .app, .row, .chip, .list …) existent aussi dans la feuille de
// l'app : la maquette vivait seule dans son iframe. On rejoue donc l'iframe : d'abord tout
// revient au navigateur (`all: revert`), puis les règles de la maquette s'appliquent seules.
const P = "#komm-maquette";
const portee = (sel) => sel.split(",").map((s) => {
  s = s.trim();
  if (/^(:root|html|body)(\s*$)/.test(s)) return P;
  const m = s.match(/^(:root|html|body)\s+(.*)$/);
  if (m) return P + " " + m[2];
  return P + " " + s;
}).join(",");
const GROESSE = /(min|max)-(width|height)/;
let out = "#komm-maquette :where(:not(svg *)),#komm-maquette :where(:not(svg *))::before,#komm-maquette :where(:not(svg *))::after{all:revert}\n";   // les tracés SVG (attributs de présentation) restent
out = "/* Généré par scripts/maquette/team-app-css.mjs depuis la maquette team-app.html — ne pas éditer à la main. */\n" + out;
// Une « } » orpheline au niveau 0 : le navigateur en fait le début d'une règle et jette donc la
// règle qui suit ; on reproduit ce comportement (sinon le rendu diffère de la maquette).
const commeLeNavigateur = (css) => {
  let o = "", d = 0, i = 0;
  const sansCom = css.replace(/\/\*[\s\S]*?\*\//g, (c) => " ".repeat(c.length));
  while (i < css.length) {
    const c = sansCom[i];
    if (c === "{") d++;
    if (c === "}") {
      if (d === 0) { const a = sansCom.indexOf("{", i); let j = a + 1, t = 1; while (j < css.length && t) { if (sansCom[j] === "{") t++; if (sansCom[j] === "}") t--; j++; } i = j; continue; }
      d--;
    }
    o += css[i]; i++;
  }
  return o;
};
for (const src of blocs.map(commeLeNavigateur)) {
  const root = postcss.parse(src);
  root.walkRules((r) => {
    if (r.parent && r.parent.type === "atrule" && /keyframes/.test(r.parent.name)) return;
    r.selector = portee(r.selector);
  });
  root.walkDecls((d) => {
    if (d.prop === "font-family") d.value = "var(--jf)";
    if (d.prop === "--f") d.value = "var(--jf)";
  });
  root.walkAtRules("media", (a) => {
    if (!GROESSE.test(a.params)) return;
    const teile = a.params.split(",").map((t) => t.trim());
    for (const t of teile) {
      const c = a.clone({ name: "container", params: "komm " + t });
      a.parent.insertBefore(a, c);
    }
    a.remove();
  });
  root.walkAtRules("import", (a) => a.remove());
  out += root.toString() + "\n";
}
process.stdout.write(out);
