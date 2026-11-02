// LE PRÉREQUIS EST-IL LEVÉ ? — une porte ne s'attribue que si sa recette est JOUABLE aujourd'hui.
// Trois conditions, mesurées, jamais supposées :
//   ① une RECETTE est écrite à sa ligne du registre (sinon : rien à donner à une productrice) ;
//   ② aucune valeur que cette recette INTERPOLE n'est encore une valeur de remplacement
//      (« <id du …> », « {belegId} ») — la liste vient de fakten-manque.mjs, pas d'une note ;
//   ③ chaque ancre que la recette CITE existe dans l'arbre d'aujourd'hui.
// Une porte du groupe V (aucun appelant d'écran) n'est jamais levée : la coordination tranche.
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
const R = process.cwd();
const REG = `${R}/scripts/v10/lauf4/ecran/rezepte/PORTES-SANS-GABARIT.md`;
const S = process.argv[2];

// ① le registre : porte -> { fautes, cause, releve, recette }
const lignes = readFileSync(REG, "utf8").split("\n");
const reg = new Map();
let dans = false;
for (const l of lignes) {
  if (l.startsWith("## Les portes sans gabarit")) { dans = true; continue; }
  if (dans && l.startsWith("## ")) break;
  if (!dans || !l.startsWith("| `")) continue;
  // Le texte du registre contient des « | » échappés (gf\|veraltet) ET des « | » nus dans du code :
  // une ligne peut donc rendre PLUS de cinq cellules. La recette est TOUT ce qui suit la quatrième,
  // recollé — sinon on lit un bout de relevé et on le prend pour une recette (faute du 14.10 23:50).
  const c = l.split(/(?<!\\) \| /);
  const tor = (c[0] || "").replace(/^\|\s*`|`\s*$/g, "").trim();
  if (!tor) continue;
  reg.set(tor, {
    fautes: Number((c[1] || "").trim()) || 0,
    cause: (c[2] || "").trim(),
    releve: (c[3] || "").trim(),
    recette: c.slice(4).join(" | ").replace(/\s*\|\s*$/, "").trim(),
  });
}

// ② fakten-manque : porte -> clefs encore de remplacement
const fak = new Map();
for (const l of readFileSync(`${S}/fakten.md`, "utf8").split("\n")) {
  if (!l.startsWith("| `")) continue;
  const c = l.split(" | ");
  const tor = (c[0] || "").replace(/^\|\s*`|`\s*$/g, "").trim();
  const txt = c[3] || "";
  const rempl = new Set();
  const part = txt.split("**clef absente")[0];
  for (const m of part.matchAll(/`([a-zA-Z0-9_.]+)`\s*=\s*«/g)) rempl.add(m[1]);
  const absentes = new Set();
  if (txt.includes("clef absente")) for (const m of txt.split("**clef absente")[1].matchAll(/`([a-zA-Z0-9_.]+)`\s+manque/g)) absentes.add(m[1]);
  fak.set(tor, { rempl, absentes, txt });
}

// ③ l'arbre d'aujourd'hui : toutes les sources, en un seul texte
const src = [];
(function marche(d) {
  for (const n of readdirSync(d)) {
    if (n === "node_modules" || n === ".git" || n.startsWith(".")) continue;
    const p = `${d}/${n}`;
    if (statSync(p).isDirectory()) marche(p);
    else if (/\.(jsx?|mjs)$/.test(n)) src.push(readFileSync(p, "utf8"));
  }
})(`${R}/src`);
const ARBRE = src.join("\n");

const ancresDe = (rec) => {
  const out = new Set();
  for (const m of rec.matchAll(/data-anker=\\?"([^"$\\]+)/g)) out.add(`data-anker="${m[1]}`);
  for (const m of rec.matchAll(/data-testid=\\?"([^"$\\]+)/g)) out.add(`data-testid="${m[1]}`);
  for (const m of rec.matchAll(/\[(data-[a-z-]+)=/g)) out.add(m[1]);
  return [...out];
};
const refsDe = (rec) => [...new Set([...rec.matchAll(/\$\{?eingabe\.([a-zA-Z0-9_.]+?)(?=[^a-zA-Z0-9_.]|$)/g)].map((m) => m[1].replace(/\.$/, "")))];

const portes = JSON.parse(readFileSync(`${S}/a-combler-359.json`, "utf8"));
const out = [];
for (const p of portes) {
  const r = reg.get(p.tor) || { recette: "", releve: "", cause: p.cause };
  const f = fak.get(p.tor) || { rempl: new Set(), absentes: new Set() };
  const refs = refsDe(r.recette);
  const ancres = ancresDe(r.recette);
  const ancresAbsentes = ancres.filter((a) => !ARBRE.includes(a));
  const refsMortes = refs.filter((k) => f.rempl.has(k) || f.absentes.has(k));
  let levee = null, motif = "";
  if (p.groupe === "V") { levee = false; motif = "aucun appelant d'écran : la coordination tranche (donner un chemin à l'app, ou sortir la porte de la mesure)"; }
  else if (!r.recette) { levee = false; motif = `aucune recette au registre — ${r.releve.slice(0, 160)}`; }
  else if (refsMortes.length) { levee = false; motif = `la recette interpole ${refsMortes.map((k) => "eingabe." + k).join(", ")}, encore valeur de remplacement ou absente d'une variante ok (K4)`; }
  else if (ancresAbsentes.length) { levee = false; motif = `la recette cite ${ancresAbsentes.join(", ")}, absent de l'arbre (app)`; }
  else { levee = true; motif = `recette au registre, ${refs.length} valeur(s) interpolée(s) réelle(s), ${ancres.length} ancre(s) présente(s)`; }
  out.push({ ...p, releve: r.releve, module: p.tor.split(".")[0], levee, motif, recette: r.recette.slice(0, 400), refs, ancres });
}
writeFileSync(`${S}/levee.json`, JSON.stringify(out, null, 1));
const n = out.filter((o) => o.levee).length;
const parG = {};
for (const o of out) { parG[o.groupe] = parG[o.groupe] || [0, 0]; parG[o.groupe][o.levee ? 0 : 1]++; }
console.log(`${out.length} portes · LEVÉES ${n} · bloquées ${out.length - n}`);
for (const g of ["V", "IV", "II", "III", "I", "VI"]) console.log(`  ${g} : levées ${parG[g][0]} · bloquées ${parG[g][1]}`);
