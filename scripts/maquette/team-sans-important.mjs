// 08.11.2026 · KOMM-DESIGN-3 — voie 1b (ordre de A) : la palette Team de le propriétaire sans aucun « important ».
// Usage : node scripts/maquette/team-sans-important.mjs <palette-team>/files/team-komponenten.css [src/styles/team.js]
// Chaque déclaration marquée sort de sa règle et est réémise, SANS marque, dans une règle jumelle placée juste APRÈS,
// dans le même @media. Le premier `.teamapp` de chaque sélecteur est répété (1+K) fois : K est le même pour toutes les
// jumelles (leur ordre relatif est conservé) et assez grand pour que la plus faible jumelle dépasse la plus forte règle
// ordinaire de la palette (spécificité comptée large : :is() compte tous ses arguments, :where() rien).
// Le fichier produit (TEAM_CSS) ne s'édite pas à la main : on relance ce script.
import postcss from "postcss";
import fs from "node:fs";

const [src, out = "src/styles/team.js"] = process.argv.slice(2);
if (!src) { console.error("usage : team-sans-important.mjs <team-komponenten.css> [sortie.js]"); process.exit(2); }
const css = fs.readFileSync(src, "utf8");
const MARQUE = "!" + "important";

export function spec(sel) {
  const s = sel.replace(/:where\((?:[^()]|\([^()]*\))*\)/g, "");
  const ids = (s.match(/#[\w-]+/g) || []).length;
  const cls = (s.match(/\.[\w-]+|\[[^\]]*\]|:(?!:)(?!is\(|not\(|where\()[\w-]+/g) || []).length;
  const el = (s.replace(/\[[^\]]*\]/g, "").match(/(^|[\s>+~(,])[a-z][\w-]*/gi) || []).length + (s.match(/::[\w-]+/g) || []).length;
  return ids * 10000 + cls * 100 + el;
}
const enKeyframes = (r) => { for (let p = r.parent; p; p = p.parent) if (p.type === "atrule" && /keyframes$/.test(p.name)) return true; return false; };

const root = postcss.parse(css);
let maxOrd = 0, minImp = Infinity, avant = 0;
root.walkRules((r) => {
  if (enKeyframes(r)) return;
  const decls = r.nodes.filter((d) => d.type === "decl");
  const imp = decls.some((d) => d.important), ord = decls.some((d) => !d.important);
  for (const s of r.selectors) {
    if (!/\.teamapp(?![\w-])/.test(s)) throw new Error("sélecteur hors .teamapp : " + s);
    const v = spec(s);
    if (ord) maxOrd = Math.max(maxOrd, v);
    if (imp) minImp = Math.min(minImp, v);
  }
});
const K = Math.max(1, Math.ceil((maxOrd + 100 - minImp) / 100));
const renforce = (s) => s.replace(/\.teamapp(?![\w-])/, ".teamapp".repeat(1 + K));

// Relais --muted → --tx-muted : la charte (charte4b) veut que --tx-* ne serve qu'à `color`. Le relais n'alimente que
// `color` (vérifié ici) : on le résout en place, rendu identique.
{
  const defs = [], usages = [];
  root.walkDecls((d) => { if (d.prop === "--muted") defs.push(d); else if (/var\(--muted\)/.test(d.value)) usages.push(d); });
  const ok = defs.length && defs.every((d) => d.value.replace(/\s/g, "") === "var(--tx-muted)") && usages.every((d) => d.prop === "color");
  if (ok) { for (const d of usages) d.value = d.value.replace(/var\(--muted\)/g, "var(--tx-muted)"); for (const d of defs) d.remove(); }
  else if (defs.length) throw new Error("relais --muted : usage hors color, à revoir");
}
const marques = [];
root.walkRules((r) => {
  if (enKeyframes(r)) return;
  const imp = r.nodes.filter((d) => d.type === "decl" && d.important);
  if (!imp.length) return;
  avant += imp.length;
  const jumelle = postcss.rule({ selectors: r.selectors.map(renforce), raws: { between: "", semicolon: false, after: "" } });
  for (const d of imp) { d.remove(); jumelle.append(postcss.decl({ prop: d.prop, value: d.value, raws: { before: "", between: ":" } })); }
  marques.push([r, jumelle]);
});
for (const [r, j] of marques) {
  j.raws.before = "\n" + (r.raws.before || "").replace(/^\n+/, "");
  r.after(j);
  if (!r.nodes.length) r.remove();
}
let texte = root.toString();
texte = texte.replace(/\/\*[\s\S]*?\*\//g, (c) => c.split(MARQUE).join("(marque retirée)"));
const reste = (texte.match(new RegExp(MARQUE, "g")) || []).length;
if (reste) throw new Error("il reste " + reste + " marques");
if (texte.includes("`") || texte.includes("${")) throw new Error("caractère de gabarit JS dans la feuille");
const entete = `// 08.11.2026 · KOMM-DESIGN-2/3 — la feuille Team de le propriétaire (coord/uebergabe, maquettes/palette-team/files/team-komponenten.css,
// fichier principal, sans dégradés). Tout sous .teamapp. FABRIQUÉ par scripts/maquette/team-sans-important.mjs (voie 1b de A) :
// ${avant} déclarations à priorité forcée réémises en règles jumelles renforcées (.teamapp ×${1 + K}). Ne pas éditer à la main.
export const TEAM_CSS = \``;
fs.writeFileSync(out, entete + texte + "`;\n");
console.log(JSON.stringify({ avant, reste, K, maxOrd, minImp, jumelles: marques.length }));
