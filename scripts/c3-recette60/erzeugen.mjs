#!/usr/bin/env node
// ============================================================
//  C3 · K-RECETTE60 (19.12.2026) — génère docs/c3/RECETTE-60.md : les 60 cas R01–R60 du concept V2 (§18.1–18.4),
//  pour chacun le banc existant (chemin:ligne du premier test qui porte l'identifiant), l'état sur l'essai courant
//  (vert / rouge / NON PROUVÉ / absent), la clé et une remarque.
//  Entrée : le dossier des résultats JSON de vitest (UTC/ et Berlin/), produits UN FICHIER À LA FOIS, --maxWorkers=1,
//  --includeTaskLocation, SOUS LE SURVEILLANT DE PAIE (paie-garde.wache.mjs). Aucun banc de paie n'est lu ni lancé.
//  Usage (racine du dépôt) :
//    node --import <paie-garde.wache.mjs> scripts/c3-recette60/erzeugen.mjs <dossier> --rev <sha> --datum <texte> [--aus fichier]
//  Règle de preuve : celle de src/modules/v2/recette/beweise.js (identifiant comme mot dans « describe > it », EXTRA),
//  plus FAUX_AMIS ci-dessous (titres qui portent un « R10 » d'une autre numérotation).
// ============================================================
import { readFileSync, readdirSync, existsSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { FAELLE } from "../../src/modules/v2/recette/katalog.js";
import { EXTRA, VORBEHALT } from "../../src/modules/v2/recette/beweise.js";

const PAIE = /(^|\/)lohn|AbwesenheitenView|vertretungQuelle|lohnPruefung|maLohnSicht|(^|\/)woche\.js$|LohnAusgleich|Lohnkosten/i;
const WURZEL = resolve(new URL("../..", import.meta.url).pathname);
const args = process.argv.slice(2);
const opt = (k, d = null) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const DIR = args[0];
if (!DIR || !existsSync(DIR)) { console.error("usage: erzeugen.mjs <dossier> --rev <sha> --datum <texte>"); process.exit(2); }
const REV = opt("--rev", "?"), DATUM = opt("--datum", "?"), AUS = opt("--aus", join(WURZEL, "docs/c3/RECETTE-60.md"));
const ZONEN = ["UTC", "Berlin"];

// Titres qui citent « R10 »/« R13 »… d'une AUTRE numérotation (liste du terrain, réformes du concept DB) : pas une preuve.
export const FAUX_AMIS = Object.freeze([]);
// Lots en cours dans d'autres fenêtres du compte 3 (ordre COORD3).
// (COORD3, 11:11Z et 11:20Z) : livrés sur leurs branches c3/…, pas encore dans l'essai.
const R40 = "livré K-R40 (c3/r40-team-unterkunft-1219, banc src/modules/v2/teamUnterkunft1219/__tests__/team-unterkunft-1219.test.js 23/23 UTC+Berlin selon COORD3), pas encore dans l'essai";
const EN_COURS = { R40, R41: R40, R42: R40, R43: R40,
  R46: "livré K-Q6 (c3/q6-1219), pas encore dans l'essai", R47: "livré K-Q6 (c3/q6-1219), pas encore dans l'essai",
  R48: "livré K-R48 (c3/r48-bestand-1219), pas encore dans l'essai", R49: "livré K-R48 (c3/r48-bestand-1219), pas encore dans l'essai" };
// --rouges-essai <tsv> : docs/plan-1217/controle/ROUGES-ESSAI-1219.tsv (38 bancs rouges préexistants de l'essai, en correction
// chez K-ROUGES-ESSAI, c3/rouges-essai-a/b-1219) : un rouge de ces fichiers est marqué « rouge, en correction », pas corrigé ici.
const ROUGES_ESSAI = (() => { const f = opt("--rouges-essai"); if (!f) return new Set();
  return new Set(readFileSync(f, "utf8").split("\n").filter((z) => z.startsWith("src/")).map((z) => z.split("\t")[0])); })();
const korrektur = (d) => (ROUGES_ESSAI.has(d) ? " — rouge, en correction (K-ROUGES-ESSAI)" : "");
// Clé qui porte le moteur (module du catalogue) — la clé AUS dans l'app ; « — » : moteur pur sans clé.
const SCHLUESSEL = {
  "src/modules/v2/l0": "concept:v2_l0_1216", "src/modules/v2/personal": "concept:v2_personal_1216",
  "src/modules/v2/ressourcen": "concept:v2_ressourcen_1216", "src/modules/v2/kern": "— (moteur pur)",
  "src/modules/v2/dossier": "concept:v2_dossier_1216", "src/modules/v2/ziel": "concept:v2_ziel_1216",
  "src/modules/v2/gedaechtnis": "concept:v2_gedaechtnis_1216", "src/modules/v2/propagation": "concept:v2_propagation_1216",
  "src/modules/v2/autonomie": "concept:v2_autonomie_1216", "src/modules/v2/ansicht": "concept:v2_ecran_*_1217 + concept:v2_echte_daten_1217",
  "src/modules/v2/zeit": "concept:v2_zeit_1216", "src/modules/v2": "toutes les concept:v2_* (R33 : module coupé)",
  "src/modules/zwillingZustand/echtzeit.js": "zwilling:ein_zustand_1213",
};

// ---------- résultats : zone → fichier → [{ kette, status, line }] ; fichiers tombés au chargement ----------
// --attrape <dossier> : les mêmes bancs relancés avec l'attrape de paie commune (reprise/paie-attrappe-1219, bouchons PAR NOM,
// surveillant toujours en place). Un fichier VERT sous l'attrape remplace son résultat ; sinon le premier résultat reste.
const erg = {}, ladefehler = { UTC: new Set(), Berlin: new Set() }, unterAttrape = new Set();
function einlesen(dir, z) {
  const out = new Map(), lf = new Set(), d = join(dir, z);
  for (const f of existsSync(d) ? readdirSync(d).filter((x) => x.endsWith(".json")) : []) {
    let j; try { j = JSON.parse(readFileSync(join(d, f), "utf8")); } catch { continue; }
    for (const tr of j.testResults || []) {
      const datei = tr.name.startsWith(WURZEL) ? tr.name.slice(WURZEL.length + 1) : tr.name;
      if (PAIE.test(datei)) throw new Error(`chemin de paie dans les résultats : refus (${datei.length} car.)`);
      const l = (tr.assertionResults || []).map((a) => ({ kette: [...(a.ancestorTitles || []), a.title], status: a.status, line: a.location?.line ?? null }));
      if (tr.status === "failed" && !l.some((x) => x.status === "failed")) lf.add(datei);
      out.set(datei, { l, gruen: tr.status === "passed" && l.length > 0 && l.every((x) => x.status === "passed") });
    }
  }
  return { out, lf };
}
const ATTRAPE = opt("--attrape");
for (const z of ZONEN) {
  const h = einlesen(DIR, z), a = ATTRAPE ? einlesen(ATTRAPE, z) : { out: new Map(), lf: new Set() };
  erg[z] = new Map([...h.out].map(([d, v]) => [d, v.l])); ladefehler[z] = h.lf;
  for (const [d, v] of a.out) if (v.gruen) { erg[z].set(d, v.l); ladefehler[z].delete(d); unterAttrape.add(d); }
}
// ---------- un banc touche-t-il la paie ? graphe des imports RELATIFS, le chemin testé AVANT toute lecture ----------
// Un banc qui charge la paie en passant ne se lance pas sous le surveillant : ses rouges sont « NON PROUVÉ », pas « rouge ».
const paieCache = new Map();
function touchePaie(start) {
  if (paieCache.has(start)) return paieCache.get(start);
  const vu = new Set(), pile = [join(WURZEL, start)]; let treffer = null;
  while (pile.length && !treffer) {
    const p = pile.pop();
    if (vu.has(p)) continue; vu.add(p);
    let src; try { src = readFileSync(p, "utf8"); } catch { continue; }
    for (const m of src.matchAll(/(?:import|export)[^"'`;]*?from\s*["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)|import\s+["']([^"']+)["']/g)) {
      const spec = m[1] || m[2] || m[3];
      if (!spec || !spec.startsWith(".")) continue;
      const basis = resolve(p, "..", spec);
      const kand = [basis, `${basis}.js`, `${basis}.jsx`, `${basis}.mjs`, join(basis, "index.js"), join(basis, "index.jsx")];
      const rel = (x) => x.slice(WURZEL.length + 1);
      const hit = kand.find((k) => PAIE.test(rel(k)) && existsSync(k));
      if (hit) { treffer = rel(hit).split("/").pop(); break; }
      const k = kand.find((x) => /\.(js|jsx|mjs)$/.test(x) && existsSync(x));
      if (k && k.startsWith(join(WURZEL, "src"))) pile.push(k);
    }
  }
  paieCache.set(start, treffer);
  return treffer;
}
// vitest ne donne pas toujours la ligne (tests créés par une boucle) : première ligne d'appel de test qui porte l'id, sinon la première
const TESTRUF = /\b(it|test|describe)(\.[A-Za-z]+)*\s*\(/;
function statischTraegt(datei, id) {
  if (PAIE.test(datei)) return false;
  return readFileSync(join(WURZEL, datei), "utf8").split("\n").some((z) => TESTRUF.test(z) && wort(id).test(z));
}
function statischeZeile(datei, id) {
  if (PAIE.test(datei)) return 1;
  const l = readFileSync(join(WURZEL, datei), "utf8").split("\n");
  const i = l.findIndex((z) => TESTRUF.test(z) && wort(id).test(z));
  return (i >= 0 ? i : Math.max(0, l.findIndex((z) => TESTRUF.test(z)))) + 1;
}
const wort = (id) => new RegExp(`(^|[^A-Za-z0-9])${id}(?![0-9]|-[0-9])`);
function belege(id, z) {
  const out = [];
  for (const [datei, l] of erg[z]) for (const a of l) {
    const voll = a.kette.join(" > ");
    if (FAUX_AMIS.some(([d, r]) => d === datei && r.test(voll))) continue;
    const extra = (EXTRA[id] || []).some((e) => e.datei === datei && a.kette.some((t) => t.startsWith(e.muster)));
    if (extra || wort(id).test(voll)) out.push({ datei, voll, status: a.status, line: a.line });
  }
  return out;
}

const kurz = (s, n = 160) => (s.length > n ? s.slice(0, n - 1) + "…" : s).replace(/\|/g, "/");
const zeilen = [], absent = [], rot = [];
const zaehler = { vert: 0, rouge: 0, "NON PROUVÉ": 0, absent: 0 };
for (const fall of FAELLE) {
  const b = Object.fromEntries(ZONEN.map((z) => [z, belege(fall.id, z)]));
  const roh = ZONEN.flatMap((z) => b[z]), rohUtc = b.UTC;   // avant tout filtre : numéros de ligne et nombre de tests
  // fichiers tombés au chargement (aucun test lu) : l'identifiant est cherché dans le TEXTE de leurs titres
  const geladenNichts = [...new Set(ZONEN.flatMap((z) => [...ladefehler[z]]))].filter((d) => !(erg.UTC.get(d) || []).length && statischTraegt(d, fall.id));
  const dateien = [...new Set([...ZONEN.flatMap((z) => b[z].map((x) => x.datei)), ...geladenNichts])].sort();
  const geladenFehlt = dateien.filter((d) => ZONEN.some((z) => ladefehler[z].has(d))).map((d) => d + (touchePaie(d) ? ` (charge un module de paie)` : ""));
  const n = (z) => `${b[z].filter((x) => x.status === "passed").length}/${b[z].length}`;
  // un fichier rouge qui charge la paie : ses tests ne comptent ni pour ni contre (NON PROUVÉ, on ne contourne pas)
  const paieDateien = dateien.filter((d) => ZONEN.some((z) => b[z].some((x) => x.datei === d && x.status === "failed")) && touchePaie(d));
  for (const z of ZONEN) b[z] = b[z].filter((x) => !paieDateien.includes(x.datei));
  let etat;
  if (!dateien.length) etat = "absent";
  else if (ZONEN.some((z) => b[z].some((x) => x.status === "failed"))) etat = "rouge";
  else if (paieDateien.length) etat = "NON PROUVÉ";   // un test du cas n'a pas pu tourner : le cas n'est pas prouvé, même si les autres sont verts
  else if (geladenFehlt.length || ZONEN.some((z) => !b[z].length || b[z].some((x) => x.status !== "passed"))) etat = "NON PROUVÉ";
  else etat = "vert";
  zaehler[etat]++;
  const bank = dateien.map((d) => {
    const ls = roh.filter((x) => x.datei === d).map((x) => x.line).filter(Number.isFinite);
    const anz = rohUtc.filter((x) => x.datei === d).length;
    return `\`${d}:${ls.length ? Math.min(...ls) : statischeZeile(d, fall.id)}\` (${anz})`;
  }).join("<br>") || "—";
  const bem = [];
  if (EN_COURS[fall.id]) bem.push(EN_COURS[fall.id]);
  const att = dateien.filter((d) => unterAttrape.has(d));
  if (att.length) bem.push("vert sous l'attrape de paie (bouchons par nom) : " + att.map((d) => d.split("/").pop()).join(", "));
  if (etat === "rouge") {
    const r = [...new Set(ZONEN.flatMap((z) => b[z].filter((x) => x.status === "failed").map((x) => `${x.datei.split("/").pop()}:${x.line} « ${kurz(x.voll, 110)} »`)))];
    const inKorr = [...new Set(ZONEN.flatMap((z) => b[z].filter((x) => x.status === "failed" && ROUGES_ESSAI.has(x.datei)).map((x) => x.datei.split("/").pop())))];
    if (inKorr.length) r.push("rouge, en correction (K-ROUGES-ESSAI) : " + inKorr.join(", "));
    bem.push("rouge : " + r.join(" ; ")); rot.push({ id: fall.id, r });
  }
  if (paieDateien.length) bem.push("NON PROUVÉ (charge la paie en passant, bloqué par le surveillant) : " + paieDateien.map((d) => d.split("/").pop()).join(", "));
  if (geladenFehlt.length) bem.push("fichier tombé au chargement : " + geladenFehlt.join(", "));
  if (VORBEHALT[fall.id]) bem.push("réserve (beweise.js) : " + kurz(VORBEHALT[fall.id], 220));
  if (etat === "absent") absent.push(fall);
  zeilen.push(`| ${fall.id} | ${kurz(fall.titel, 90)} → ${kurz(fall.erwartet, 100)} | ${bank} | **${etat}** (UTC ${n("UTC")} · Berlin ${n("Berlin")}) | ${SCHLUESSEL[fall.motor.modul] || "?"} | ${bem.join(" · ") || ""} |`);
}

// rouges qui ne portent aucun identifiant R01–R60 (hors grille) : signalés, ils ne changent aucun cas
const hors = [];
for (const z of ZONEN) for (const [d, l] of erg[z]) for (const a of l) {
  const voll = a.kette.join(" > ");
  if (a.status === "failed" && !FAELLE.some((f) => wort(f.id).test(voll))) hors.push(`${d}:${a.line ?? "?"} « ${kurz(voll, 120)} »${touchePaie(d) ? " — charge la paie : NON PROUVÉ" : ""}${korrektur(d)}`);
}
const horsListe = [...new Set(hors)];

// Propositions de lots (rédigées par K-RECETTE60 après lecture des échecs ; à revoir si le registre change)
const LOTS = `### Lots proposés pour les rouges et les NON PROUVÉ (aucun cas absent)

| lot | cas | ce qu'il faut coder | taille | à qui |
|---|---|---|---|---|
| K-R33-GARDE | R33 (rouge) | \`src/modules/v2/autonomie/__tests__/zulaessigkeit.test.js:184\` compte comme « écran qui importe le lot » un BANC (\`src/__tests__/c2-vsk-reste-1219/r59-stufen-echt-1219.test.jsx\`, arrivé par la pose n). Restreindre la recherche aux fichiers hors \`__tests__/\` (tous les fichiers d'app restent vérifiés) + contre-épreuve : un fichier d'app factice qui importe v2/autonomie est vu. Aucun code d'app. | ≤ 30 min | propriétaire V2/L7 (compte 2) |
| K-R44-GARDE | R44 (rouge) | \`src/__tests__/c2-r25-r44-echt-1219/echt-r44-exposition-1219.test.js:57\` : \`git grep expositionEcht\` trouve le registre \`LAUF_LESER\` (\`src/modules/v2/anschluss/sicht.js:199\`, une chaîne, inscrite par la pose n fe49d78e0d) : ce n'est pas un import. Chercher les imports (\`from "…expositionEcht"\`, \`import("…")\`) + contre-épreuve. Aucun importeur réel trouvé : l'App reste identique à l'octet. | ≤ 30 min | compte 2 (I158g) |
| K-R55-ANCRES | R55 (rouge) | \`src/modules/v2/auditreste/__tests__/preuves-lignes-1219.test.js:75\` : 6 ancres \`fichier:ligne\` des audits (dont AUDIT-18-20.md → zeit.test.js:202 « 13.5 / R55 », AUDIT-13.md → zeit.test.js:167) ont glissé avec la fusion. Recaler les ancres dans les documents d'audit (docs seulement). | ≤ 30 min | propriétaire auditreste (compte 2) |
| K-WELT-OHNE-PAIE | R01 R06 R26 R37 R39 R42 R43 R48 R51 R52 R53 R54 R56 (NON PROUVÉ) | Six mondes factices (\`sechs-versuche.test.js\`, \`k713.welt.js\`, \`zahlen-1215.test.jsx\`, \`verifier-1215.test.jsx\`, \`rest-1215.test.jsx\` et leurs aides) fabriquent leurs Kästen avec une fonction d'un module de PAIE : sous le surveillant ils tombent, et l'attrape par nom ne suffit pas (un bouchon ne rend pas un Kasten). Écrire une fabrique de Kasten de banc HORS paie (\`src/__tests__/_kasten-banc.js\`, forme tirée des seuls lecteurs hors paie : wochePruefen, machbarkeit, _welt.js de c2-echt-r-serie), remplacer l'import dans les six mondes, rejouer sous surveillant UTC+Berlin, mêmes nombres attendus. Aucun code d'app. Les cas R42 R43 (K-R40) et R48 (K-R48) ont un lot livré sur sa branche c3/… : rejouer leurs bancs après son entrée dans l essai. | 1–2 h | compte 3 (proposé : suite de K-RECETTE60) |
`;

const md = `# C3 · K-RECETTE60 — registre des 60 cas R01–R60 (concept V2 §18.1–18.4)

> **Fichier généré** par \`scripts/c3-recette60/erzeugen.mjs\` à partir des résultats RÉELS de vitest (JSON, \`--includeTaskLocation\`),
> chaque banc lancé SEUL, \`--maxWorkers=1\`, TZ=UTC puis TZ=Europe/Berlin, **sous le surveillant de paie**
> (\`paie-garde.wache.mjs\`, branche reprise/c-paie-scripts-1219 @ 6389f71fe3 ; chaque fichier : « [wache] n lectures, 0 paie »).
> Contrôle des chemins : \`node scripts/c3-recette60/pruefen.mjs\` (contre-épreuve : \`--gegenprobe\`).

- Essai testé : \`${REV}\` (tête de origin/reprise/pose-1218-n-essai) · ${DATUM}
- Source des cas : concept V2 l.1354-1436 (\`docs/plan-1217/coord-compte1/controle/concept-v2.md\`) ; énoncés courts de \`src/modules/v2/recette/katalog.js\`.
- Bancs trouvés par \`git grep\` des identifiants R01…R60 (titres de tests), hors paie ; faux amis (R10/R13… d'autres numérotations : agenten-axe-*, t38-1112, s5-audit, be-2409, relecture-m, concept-reste-1213) écartés.
- Règle : **vert** = tous les tests qui portent l'identifiant passent en UTC ET à Berlin ; **rouge** = au moins un test échoue ;
  **NON PROUVÉ** = fichier tombé au chargement ou résultat manquant dans une zone ; **absent** = aucun test ne porte l'identifiant.
- Décompte : vert ${zaehler.vert} · rouge ${zaehler.rouge} · NON PROUVÉ ${zaehler["NON PROUVÉ"]} · absent ${zaehler.absent}.
- Un « vert » ici = moteur ou écran prouvé sur données fictives ou simulées ; il ne dit rien de la prod (clés AUS).

| cas | énoncé court → attendu | banc existant (chemin:ligne, nb tests) | état sur l'essai courant | clé | remarque |
|---|---|---|---|---|---|
${zeilen.join("\n")}

## Rouges

${rot.length ? rot.map((x) => `- **${x.id}** : ${x.r.join(" ; ")}`).join("\n") : "Aucun."}

## Rouges hors grille (aucun identifiant R01–R60 dans le titre ; ne changent aucun cas, signalés)

${horsListe.length ? horsListe.map((x) => "- " + x).join("\n") : "Aucun."}

## Cas absents → propositions de lots

${absent.length ? absent.map((f) => `- **${f.id}** — ${f.titel} : à coder.`).join("\n") : "Aucun cas sans banc : les 60 cas portent au moins un test."}

${LOTS}`;
writeFileSync(AUS, md);
console.log(`écrit ${AUS} : ${JSON.stringify(zaehler)}`);
