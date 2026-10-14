// CE QUI MANQUE EXACTEMENT CÔTÉ FAKTEN, PORTE PAR PORTE —
//   node _outils/fakten-manque.mjs <liste de portes.json> [--contre <autre arbre>] [--md <sortie>]
//
// Les groupes II, III et I n'attendent pas « une clef » en général : chaque porte attend UNE chose
// nommable, et elle se LIT dans le geste, pas dans une note. L'outil ouvre le Drehbuch et dit, pour
// chaque porte :
//   · VALEUR DE REMPLACEMENT — une chaîne « <id du …> » ou « {belegId} » que l'écran ne rend jamais :
//     la clef et sa valeur sont nommées, et c'est ce que K4 doit remplacer par la valeur réelle ;
//   · CLEF ABSENTE D'UNE VARIANTE « ok » — une clef que les autres variantes ok portent et pas elle :
//     le gabarit la refuserait en « exige des valeurs » ;
//   · FAMILLE PAR VARIANTE (groupe III) — les variantes ok se partagent-elles déjà un `rezept.familie`
//     distinct, ou toutes la même (donc rien ne distingue leurs chemins d'écran) ?
// Avec --contre, il relit le MÊME relevé dans un autre arbre (la branche de K4) et ne garde que la
// DIFFÉRENCE : ce que le rendu de K4 a réglé, et ce qu'il laisse. Un paquet se décide sur cet écart,
// jamais sur la date d'un rapport.
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const args = process.argv.slice(2);
const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
const R = process.cwd();

const REMPLACEMENT = /^\s*[<{].*[>}]\s*$/;                     // « <id du dossier …> », « {belegId} »
const estRemplacement = (v) => typeof v === "string" && REMPLACEMENT.test(v);

/** Le relevé d'un arbre : porte -> { remplacements, trousOk, familles, gestes } */
const plat2 = (o, p = "") => { const r = {}; for (const [k, v] of Object.entries(o || {})) {
  const c = p ? `${p}.${k}` : k;
  if (v && typeof v === "object" && !Array.isArray(v)) Object.assign(r, plat2(v, c)); else r[c] = v; } return r; };

async function releve(racine) {
  const { liesDrehbuch, DREHBUCH_DIR } = await import(pathToFileURL(`${racine}/scripts/v10/lauf4/geste-schema.mjs`).href);
  const { schritteVon } = await import(pathToFileURL(`${racine}/scripts/v10/lauf4/ecran/schritte.mjs`).href);
  const { gesten } = liesDrehbuch(DREHBUCH_DIR.replace(R, racine));
  const parPorte = new Map();
  // La famille se relève sur TOUS les gestes de la porte, pas seulement sur ceux qui n'ont pas de pas :
  // une porte dont K4 vient de nommer la famille de CHAQUE geste disparaîtrait sinon du relevé, et on
  // lirait « aucune famille » là où le rendu est justement arrivé (défaut trouvé à l'usage, 14.10).
  const famillesToutes = new Map();
  for (const g of gesten) {
    if (!g.tor) continue;
    const ff = famillesToutes.get(g.tor) || new Set();
    if (g.rezept && g.rezept.familie) ff.add(g.rezept.familie);
    famillesToutes.set(g.tor, ff);
    if ((g.rezept && g.rezept.familie) || schritteVon(g)) continue;   // il a déjà ses pas
    const e = parPorte.get(g.tor) || { remplacements: new Map(), ok: [], familles: new Set(), gestes: 0 };
    e.gestes++;
    const ein = g.eingabe || {};
    const plat = (o, p = "") => { for (const [k, v] of Object.entries(o || {})) {
      const c = p ? `${p}.${k}` : k;
      if (estRemplacement(v)) e.remplacements.set(c, String(v).slice(0, 90));
      else if (v && typeof v === "object" && !Array.isArray(v)) plat(v, c); } };
    plat(ein);
    if (g.erwartet && g.erwartet.ergebnis === "ok") e.ok.push({ id: g.id, keys: Object.keys(ein) });
    // TOUTES les clefs de CHAQUE geste, à plat : c'est le seul relevé qui voit une clef AJOUTÉE par
    // un rendu. Ma première version ne cherchait que les valeurs de remplacement et les trous entre
    // variantes « ok » — elle a donc manqué lnPostfachRepository.erwartungZuruecknehmen, dont K4 a
    // ajouté `datum` et `baustelleKey` qui n'étaient sur AUCUNE variante. Un obstacle qui n'est sur
    // aucune variante ne se voit pas en comparant les variantes entre elles.
    e.clefs = e.clefs || new Map();
    e.clefs.set(g.id, new Set(Object.keys(plat2(ein))));
    e.familles.add((g.rezept && g.rezept.familie) || null);
    parPorte.set(g.tor, e);
  }
  // les clefs qu'une variante ok n'a pas alors que ses sœurs l'ont
  for (const e of parPorte.values()) {
    const compte = new Map();
    for (const v of e.ok) for (const k of v.keys) compte.set(k, (compte.get(k) || 0) + 1);
    e.trousOk = [];
    for (const v of e.ok) {
      // `basis` et `_zweitesOnglet` sont des clefs de MESURE (la base REST d'un essai interdit, le second
      // onglet d'un essai « veraltet ») : elles ne sont pas sur toutes les variantes PAR DESSEIN et les
      // compter comme un trou de FAKTEN noierait la demande sous du bruit.
      const TECHNIQUE = new Set(["basis", "_zweitesOnglet"]);
      const manque = [...compte].filter(([k, n]) => !TECHNIQUE.has(k) && n > 1 && n < e.ok.length && !v.keys.includes(k)).map(([k]) => k);
      if (manque.length) e.trousOk.push({ id: v.id, manque });
    }
  }
  for (const [t, ff] of famillesToutes) {
    const e = parPorte.get(t) || { remplacements: new Map(), ok: [], familles: new Set(), gestes: 0, trousOk: [] };
    e.famillesToutes = ff; parPorte.set(t, e);
  }
  return parPorte;
}

const portes = JSON.parse(readFileSync(arg("--portes") || args[0], "utf8"));
const A = await releve(R);
const B = arg("--contre") ? await releve(arg("--contre")) : null;

const lignes = [];
let regle = 0, reste = 0, sansObstacleLisible = 0, pretes = 0, avecClefNeuve = 0;
for (const p of portes) {
  const a = A.get(p.tor); if (!a) continue;
  const b = B ? B.get(p.tor) : null;
  const rA = [...a.remplacements], rB = b ? new Set(b.remplacements.keys()) : null;
  const tombes = rB ? rA.filter(([k]) => !rB.has(k)) : [];
  // (voir plus bas : une clef AJOUTÉE compte aussi comme un obstacle qui saute)
  const restants = rB ? rA.filter(([k]) => rB.has(k)) : rA;
  const quoi = [];
  // LES CLEFS QUE L'AUTRE ARBRE A AJOUTÉES — le relevé qui manquait.
  const ajoutees = new Set();
  if (b && a.clefs && b.clefs) for (const [id, kb] of b.clefs) { const ka = a.clefs.get(id); if (!ka) continue;
    for (const k of kb) if (!ka.has(k)) ajoutees.add(k); }
  if (restants.length) quoi.push(`**valeur(s) de remplacement** : ${restants.map(([k, v]) => `\`${k}\` = « ${v} »`).join(" ; ")}`);
  if (a.trousOk.length) quoi.push(`**clef absente d'une variante ok** : ${a.trousOk.map((t) => `\`${t.manque.join(", ")}\` manque à ${t.id.slice(0, 58)}`).join(" ; ")}`);
  if (p.groupe === "III") {
    // La famille par variante est la demande du groupe III : on la cherche au socle ET chez K4,
    // parce que c'est exactement ce que son rendu est censé apporter.
    const fA = [...(a.famillesToutes || a.familles)].filter(Boolean);
    const fB = b ? [...(b.famillesToutes || b.familles)].filter(Boolean) : [];
    // Ce qui compte n'est pas qu'une famille existe — beaucoup de gestes #v3 en portent une de longue
    // date — mais que le rendu de K4 en AJOUTE : c'est cela, et cela seul, la famille PAR VARIANTE.
    const neuves = fB.filter((f) => !fA.includes(f));
    if (neuves.length) quoi.push(`**FAMILLES NEUVES RENDUES PAR K4** : ${neuves.join(", ")} — la porte est PRÊTE le jour où son rendu est au socle`);
    else if (fA.length) quoi.push(`**familles déjà posées, aucune neuve chez K4** : ${fA.slice(0, 4).join(", ")}${fA.length > 4 ? ` (+${fA.length - 4})` : ""}`);
    else quoi.push("**aucune `rezept.familie` sur les gestes, ni au socle ni chez K4** : rien ne distingue les chemins d'écran des variantes — c'est la demande du groupe III, non servie");
  }
  if (!quoi.length) { sansObstacleLisible++; quoi.push("*rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre"); }
  if (quoi.some((q) => q.includes("FAMILLES NEUVES RENDUES PAR K4"))) pretes++;
  if (ajoutees.size) { quoi.unshift(`**CLEF(S) AJOUTÉE(S) PAR LE RENDU COMPARÉ** : ${[...ajoutees].map((k) => `\`${k}\``).join(", ")} — à re-mesurer : l'obstacle a peut-être sauté`); avecClefNeuve++; }
  if (tombes.length || ajoutees.size) regle++; else reste++;
  lignes.push(`| \`${p.tor}\` | ${p.groupe} | ${p.fautes} | ${quoi.join("<br>")} | ${tombes.length ? `✅ réglé par K4 : ${tombes.map(([k]) => `\`${k}\``).join(", ")}` : (B ? "— rien" : "")} |`);
}
const tete = [`| Porte | Groupe | Fautes | Ce qui manque exactement côté FAKTEN | ${B ? "Le rendu de K4" : ""} |`,
  `|---|---|---|---|${B ? "---|" : "---|"}`];
const txt = [...tete, ...lignes].join("\n");
if (arg("--md")) writeFileSync(arg("--md"), txt + "\n");
console.log(`${portes.length} porte(s) relevées · ${regle} dont au moins une valeur de remplacement tombe chez K4 · ${reste} intactes · ${sansObstacleLisible} sans obstacle lisible dans l'eingabe · ${pretes} porte(s) du groupe III dont K4 a rendu la famille par variante · ${avecClefNeuve} porte(s) dont le rendu comparé AJOUTE une clef`);
if (!arg("--md")) console.log(txt);
