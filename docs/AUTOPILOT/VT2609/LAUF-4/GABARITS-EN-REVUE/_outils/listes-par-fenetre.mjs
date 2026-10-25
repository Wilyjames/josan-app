// LES PORTES À MOTIF, NOMMÉES, PAR FENÊTRE — node _outils/listes-par-fenetre.mjs > ../LISTES-PAR-FENETRE.md
//
// POURQUOI UN INSTRUMENT ET PAS UN TABLEAU ÉCRIT À LA MAIN. J'ai annoncé « S1 104 · S2 116 · S3 120 »
// sur un compte fait une fois. Refait ici, le chiffre n'est pas le même, et l'écart n'est pas une
// erreur de calcul : IL VIENT DE LA QUESTION. « Sans gabarit » et « qu'un gabarit changerait » ne
// sont pas la même porte, et c'est le second qui intéresse une productrice.
//
//   · 369 portes dans `toutes-a-combler.json` ;
//   · 29 sont désormais SERVIES par un gabarit du catalogue → 340 sans gabarit ;
//   · 19 des 340 n'ont AUCUN GESTE EN FAUTE : un gabarit n'y changerait rien aujourd'hui (presque
//     toutes en cause (v), aucun appelant d'écran) → elles reçoivent un motif, pas une fenêtre ;
//   · 321 restent, et ce sont les seules à distribuer ;
//   · et 12 portes SERVIES sont encore fautives (couverture partielle) : celles-là sont AU CATALOGUE,
//     donc à moi, parce qu'un second gabarit sur une porte annule le premier.
//
// 99 + 106 + 116 = 321, sans un orphelin. La propriété des modules est celle des paquets du 15.10
// (TABLEAU/CET.md:262 / :325 / :396) : un module entier, à une fenêtre et à une seule.
import { readFileSync, readdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
const R = process.cwd();
const md = readFileSync(`${R}/docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/CET.md`, "utf8").split("\n");
const mods = (i) => [...md[i - 1].matchAll(/`([A-Za-z]+)`/g)].map((m) => m[1]);
const prop = new Map();
for (const [nom, l] of [["S1", 262], ["S2", 325], ["S3", 396]]) for (const m of mods(l)) prop.set(m, nom);
const toutes = JSON.parse(readFileSync(`${R}/docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/toutes-a-combler.json`, "utf8"));
const D = `${R}/scripts/v10/lauf4/ecran/rezepte`;
const servies = new Set();
for (const f of readdirSync(D).filter((x) => x.endsWith(".json")))
  for (const t of (JSON.parse(readFileSync(`${D}/${f}`, "utf8")).toren || [])) servies.add(t);
const { liesDrehbuch, DREHBUCH_DIR } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/geste-schema.mjs`).href);
const { pruefeFenster } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/ecran/pruefen.mjs`).href);
const { katalogLesen } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/ecran/rezepte.mjs`).href);
const { gesten } = liesDrehbuch(DREHBUCH_DIR);
const parId = new Map(gesten.map((g) => [g.id, g]));
const juge = pruefeFenster(DREHBUCH_DIR, { katalog: katalogLesen(D).rezepte });
const fautes = new Map();
for (const t of juge.tage) for (const e of t.fehler) { const g = parId.get(e.id); if (g?.tor) fautes.set(g.tor, (fautes.get(g.tor) || 0) + 1); }
const par = new Map([["S1", []], ["S2", []], ["S3", []]]);
const inertes = [], partielles = [], orphelins = [];
for (const p of toutes) {
  const f = fautes.get(p.tor) || 0;
  if (servies.has(p.tor)) { if (f) partielles.push({ ...p, fautes: f }); continue; }
  if (!f) { inertes.push(p); continue; }
  const q = prop.get(p.tor.split(".")[0]);
  if (!q) { orphelins.push(p.tor); continue; }
  par.get(q).push({ ...p, fautes: f });
}
const L = [];
L.push(`# Les portes à motif, nommées, par fenêtre — ${new Date().toISOString().slice(0, 10)}`);
L.push(``, `Rendu par \`_outils/listes-par-fenetre.mjs\`, juge exécuté. **${[...par.values()].reduce((s, l) => s + l.length, 0)} portes à distribuer**,`);
L.push(`et la tête de l'instrument explique pourquoi ce n'est pas 340. Chaque porte est dans une fenêtre et une seule.`);
L.push(``, `**CE QUI N'EST PAS DANS CES LISTES, ET POURQUOI** — ${inertes.length} portes sans gabarit n'ont AUCUN geste en faute :`);
L.push(`un gabarit n'y changerait rien aujourd'hui, elles reçoivent un motif. ${partielles.length} portes SERVIES sont encore`);
L.push(`fautives (couverture partielle) : elles sont au catalogue, donc à moi — un second gabarit sur une porte annule le premier.`);
for (const [q, l] of par) {
  l.sort((a, b) => b.fautes - a.fautes || a.tor.localeCompare(b.tor));
  const gr = new Map(); for (const p of l) gr.set(p.groupe, (gr.get(p.groupe) || 0) + 1);
  L.push(``, `## CET-${q} — ${l.length} portes · ${l.reduce((s, p) => s + p.fautes, 0)} fautes · ${[...gr].sort((a, b) => b[1] - a[1]).map(([g, n]) => g + " " + n).join(" · ")}`);
  L.push(``, `| Porte | Gr. | Fautes | Cause relevée |`, `|---|---|---|---|`);
  for (const p of l) L.push(`| \`${p.tor}\` | ${p.groupe} | ${p.fautes} | ${p.cause} |`);
}
L.push(``, `## Les ${inertes.length} inertes — motif, pas fenêtre`, ``, `| Porte | Gr. | Cause | Module de |`, `|---|---|---|---|`);
for (const p of inertes.sort((a, b) => a.tor.localeCompare(b.tor))) L.push(`| \`${p.tor}\` | ${p.groupe} | ${p.cause} | ${prop.get(p.tor.split(".")[0]) || "—"} |`);
L.push(``, `## Les ${partielles.length} servies mais encore fautives — au catalogue, à moi`, ``, `| Porte | Fautes restantes | Cause relevée |`, `|---|---|---|`);
for (const p of partielles.sort((a, b) => b.fautes - a.fautes)) L.push(`| \`${p.tor}\` | ${p.fautes} | ${p.cause} |`);
L.push(``, `Orphelins (module d'aucun paquet) : **${orphelins.length}**${orphelins.length ? " — " + orphelins.join(", ") : ""}.`);
console.log(L.join("\n"));
