// LES PORTES QUI PORTENT DÉJÀ UN GABARIT ET RESTENT FAUTIVES — node _outils/partielles.mjs
//
// LA COLONNE QUE J'AVAIS OUVERTE LE 13.10 ET JAMAIS REPRISE. « RESTE À COUVRIR malgré le gabarit » :
// une porte servie par le catalogue dont des gestes sont encore en faute. Elles ne partent dans
// aucun paquet — un second gabarit sur une porte annule le premier — donc elles sont à l'écrivain du
// catalogue, et elles ne se voyaient dans aucun de mes comptes : ni dans les 155 posées, ni dans les
// 321 à distribuer. Cet outil les nomme, les range par FAMILLE D'OBSTACLE, et pour chaque clef
// manquante dit si sa valeur est LISIBLE DANS L'EINGABE DU GESTE LUI-MÊME — c'est ce qui fait la
// différence entre une demande qu'on peut honorer en une ligne et une qu'il faut instruire.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
const R = process.cwd();
const D = join(R, "scripts/v10/lauf4/ecran/rezepte");
const servies = new Set();
for (const f of readdirSync(D).filter((x) => x.endsWith(".json")))
  for (const t of (JSON.parse(readFileSync(join(D, f), "utf8")).toren || [])) servies.add(t);
const { liesDrehbuch, DREHBUCH_DIR } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/geste-schema.mjs`).href);
const { pruefeFenster } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/ecran/pruefen.mjs`).href);
const { katalogLesen } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/ecran/rezepte.mjs`).href);
const { gesten } = liesDrehbuch(DREHBUCH_DIR);
const parId = new Map(gesten.map((g) => [g.id, g]));
const juge = pruefeFenster(DREHBUCH_DIR, { katalog: katalogLesen(D).rezepte });
const CLEF = /ne porte pas\s*:\s*(.+)$|cite \$?eingabe\.([A-Za-z0-9_.]+), que le geste ne porte pas/;
const fam = { clef: [], basis: [], ancre: [], autre: [] };
for (const t of juge.tage) for (const e of t.fehler) {
  const g = parId.get(e.id);
  if (!g || !g.tor || !servies.has(g.tor)) continue;
  const v = g.id.split("|").slice(1, 3).join("|");
  const manque = new Set();
  let art = "autre";
  for (const f of e.fehler) {
    const s = String(f);
    if (/exige des valeurs que le geste ne porte pas/.test(s)) { art = "clef"; for (const k of s.split("ne porte pas :")[1].split(",")) manque.add(k.trim()); }
    else if (/que le geste ne porte pas/.test(s)) { art = "clef"; const m = s.match(/cite \$?\{?eingabe\.([A-Za-z0-9_.]+)/); if (m) manque.add(m[1]); }
    else if (/eingabe\.basis absent|la base doit être essayée/.test(s)) art = art === "clef" ? art : "basis";
    else if (/essai interdit sans ancre d'action/.test(s)) art = art === "clef" ? art : "ancre";
  }
  // la valeur manquante est-elle lisible dans l'eingabe du geste (souvent dans la prose de son id) ?
  const brut = JSON.stringify(g.eingabe || {});
  const soeur = gesten.find((s) => s.tor === g.tor && s !== g && [...manque].every((k) => k.split(".").reduce((o, p) => (o || {})[p], s.eingabe) !== undefined));
  const lisible = [...manque].filter((k) => {
    const val = soeur ? k.split(".").reduce((o, p) => (o || {})[p], soeur.eingabe) : undefined;
    return typeof val === "string" && val.length > 3 ? brut.includes(val.slice(0, Math.min(12, val.length))) : false;
  });
  fam[art].push({ tor: g.tor, v: v.replace("|", " \\| "), att: g.erwartet?.ergebnis, manque: [...manque], soeur: soeur ? soeur.id.split("|")[2] : null,
    valSoeur: soeur ? [...manque].map((k) => `${k}=${JSON.stringify(k.split(".").reduce((o, p) => (o || {})[p], soeur.eingabe))}`).join(" · ") : null,
    lisible, id: (g.eingabe || {}).id });
}
const n = Object.values(fam).reduce((s, l) => s + l.length, 0);
const portes = new Set(Object.values(fam).flat().map((x) => x.tor));
if (process.argv.includes("--md")) {
  const L = [];
  L.push(`# Les portes servies qui restent fautives — ${new Date().toISOString().slice(0, 10)}`, ``);
  L.push(`Rendu par \`_outils/partielles.mjs\`, juge exécuté. **${portes.size} portes portent déjà un gabarit du catalogue`);
  L.push(`et gardent ${n} gestes en faute.** Elles ne sont dans aucun paquet de productrice — un second gabarit sur une`);
  L.push(`porte annule le premier — donc elles sont à l'écrivain du catalogue, et elles ne se voyaient dans aucun de mes`);
  L.push(`comptes : ni dans les 155 posées, ni dans les 321 à distribuer.`, ``);
  L.push(`**ET MON PREMIER CHIFFRE ÉTAIT 12.** Il venait d'une intersection avec \`toutes-a-combler.json\` (369 portes), qui ne`);
  L.push(`contient pas les portes servies AVANT qu'il soit écrit. Le bon dénominateur est le catalogue, pas ce fichier :`);
  L.push(`**37, pas 12.** Troisième fois cette nuit que mon erreur vient du dénominateur et non du calcul.`, ``);
  L.push(`## A · une clef manque à la variante — ${fam.clef.length} gestes`, ``);
  L.push(`Le gabarit est écrit et juste ; la variante ne porte pas une valeur qu'il cite, donc le juge la refuse AVANT le clic`);
  L.push(`et le geste est **perdu**. Chacune vaut **+1 jouable** le jour où la clef entre dans l'eingabe — **aucun gabarit à`);
  L.push(`écrire**. C'est le gain le moins cher de la campagne.`, ``);
  L.push(`| Porte | Variante | Attend | Clef(s) manquante(s) | Ce que porte une sœur | Valeur lisible dans son propre \`id\` |`);
  L.push(`|---|---|---|---|---|---|`);
  for (const x of fam.clef) L.push(`| \`${x.tor}\` | ${x.v} | ${x.att} | \`${x.manque.join("`, `")}\` | ${x.valSoeur ? x.valSoeur.replace(/\|/g, "\\|") : "**aucune sœur ne la porte**"} | ${x.lisible.length ? `**oui** — \`${String(x.id).replace(/\|/g, "\\|")}\`` : "non"} |`);
  L.push(``, `## B · \`eingabe.basis\` absent — ${fam.basis.length} gestes`, ``);
  L.push(`Un refus de MAUVAIS ACTEUR se prouve des deux côtés (§5 : « deux pour le mauvais acteur ») : l'interface ET la base.`);
  L.push(`Ces gestes ne nomment ni table ni rpc, donc la moitié « base » ne peut pas être essayée. Rien à écrire au catalogue.`, ``);
  L.push(`| Porte | Variante | Attend |`, `|---|---|---|`);
  for (const x of fam.basis) L.push(`| \`${x.tor}\` | ${x.v} | ${x.att} |`);
  L.push(``, `## C · aucune ancre d'action — ${fam.ancre.length} gestes`, ``);
  L.push(`Le gabarit de ces portes ne CLIQUE rien qui écrive : il ouvre un écran et la porte écrit à l'arrivée`);
  L.push(`(\`geh\`/\`warte\`), ou son seul clic est une navigation. \`aktionsAnker\` ne retient que les pas qui écrivent`);
  L.push(`(\`schritte.mjs:228-233\`), donc l'essai interdit n'a aucune cible et les refus de la porte restent fautifs.`);
  L.push(`**Ce n'est pas réparable au catalogue** : il n'y a pas de bouton à viser. Voir aussi \`_outils/nav-qui-ecrit.mjs\`.`, ``);
  L.push(`| Porte | Variante | Attend |`, `|---|---|---|`);
  for (const x of fam.ancre) L.push(`| \`${x.tor}\` | ${x.v} | ${x.att} |`);
  if (fam.autre.length) { L.push(``, `## D · autre, à instruire — ${fam.autre.length}`, ``, `| Porte | Variante | Attend |`, `|---|---|---|`);
    for (const x of fam.autre) L.push(`| \`${x.tor}\` | ${x.v} | ${x.att} |`); }
  console.log(L.join("\n"));
  process.exit(0);
}
console.log(`${portes.size} portes SERVIES par un gabarit portent encore ${n} geste(s) en faute — elles ne sont dans aucun paquet, elles sont au catalogue.\n`);
console.log(`=== A · UNE CLEF MANQUE À LA VARIANTE (${fam.clef.length} gestes) — chacune vaut +1 jouable le jour où K4 l'ajoute`);
for (const x of fam.clef) console.log(`  ${x.tor} · ${x.v} attend ${x.att}\n        manque ${x.manque.join(", ")}${x.soeur ? ` · la sœur ${x.soeur} porte ${x.valSoeur}` : " · AUCUNE sœur ne la porte"}` + (x.lisible.length ? `\n        ⇒ LISIBLE DANS SON PROPRE eingabe.id : ${JSON.stringify(x.id)}` : ""));
console.log(`\n=== B · eingabe.basis ABSENT sur une variante WRONG ACTOR (${fam.basis.length} gestes) — la table ou la rpc de la porte n'est pas nommée`);
for (const x of fam.basis) console.log(`  ${x.tor} · ${x.v} attend ${x.att}`);
console.log(`\n=== C · AUCUNE ANCRE D'ACTION (${fam.ancre.length} gestes)`);
for (const x of fam.ancre) console.log(`  ${x.tor} · ${x.v} attend ${x.att}`);
if (fam.autre.length) { console.log(`\n=== D · AUTRE, à instruire (${fam.autre.length})`); for (const x of fam.autre) console.log(`  ${x.tor} · ${x.v} attend ${x.att}`); }
