#!/usr/bin/env node
// ============================================================
//  V2-RECETTE — génère docs/v2-1216/RECETTE.md à partir des résultats RÉELS des tests (JSON de vitest, UTC et Berlin,
//  produits par recette-lauf.sh). Ne jamais éditer RECETTE.md à la main : relancer ce script.
//  Usage (racine du dépôt) :
//    node src/modules/v2/recette/werkzeug/recette-bericht.mjs <dossier de recette-lauf> [--rev <sha>] [--datum <texte>] [--aus <fichier>] [--geprueft <fichier .js>]
//  Définitions : tirées du concept (docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md) — tableaux §3.3 et §18.1–18.4.
//  Preuve d'un cas : voir ../beweise.js (identifiant dans le titre du test, EXTRA, VERWEIS).
// ============================================================
import { readFileSync, readdirSync, existsSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { ALLE, LIEFERUNG } from "../katalog.js";
import { EXTRA, VERWEIS, VORBEHALT, AUSGESCHLOSSEN } from "../beweise.js";

const WURZEL = resolve(new URL("../../../../..", import.meta.url).pathname);
const args = process.argv.slice(2);
const opt = (k, d = null) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const DIR = args[0];
if (!DIR || !existsSync(DIR)) { console.error("usage: recette-bericht.mjs <dossier> [--rev sha] [--datum texte] [--aus fichier]"); process.exit(2); }
const BRANCHE = opt("--branche", (() => { try { return execFileSync("git", ["rev-parse", "--abbrev-ref", "HEAD"], { cwd: WURZEL, encoding: "utf8" }).trim(); } catch { return "?"; } })());
const REV = opt("--rev", "?"), DATUM = opt("--datum", new Date().toISOString().slice(0, 16).replace("T", " ") + " UTC");
const AUS = opt("--aus", join(WURZEL, "docs/v2-1216/RECETTE.md"));
// sha testé PAR CAS (E1-128) : écrit à côté du catalogue, lu par katalog.js et par le registre
const GEPRUEFT = opt("--geprueft", join(WURZEL, "src/modules/v2/recette/geprueft.gen.js"));
const ZONEN = [["UTC", "UTC"], ["Berlin", "Europe/Berlin"]];

// ---------- résultats : zone → fichier → [{ titel, kette, status }] ----------
const ergebnisse = {};
const gelaufen = {};
const ladefehler = new Set();     // fichier qui ne se charge pas : tout cas qui s'y prouve est rouge
for (const [z] of ZONEN) {
  ergebnisse[z] = new Map(); gelaufen[z] = new Set();
  const d = join(DIR, z);
  for (const f of existsSync(d) ? readdirSync(d).filter((x) => x.endsWith(".json")) : []) {
    let j; try { j = JSON.parse(readFileSync(join(d, f), "utf8")); } catch { continue; }
    for (const tr of j.testResults || []) {
      const datei = tr.name.startsWith(WURZEL) ? tr.name.slice(WURZEL.length + 1) : tr.name;
      gelaufen[z].add(datei);
      const l = ergebnisse[z].get(datei) || [];
      for (const a of tr.assertionResults || []) l.push({ kette: [...(a.ancestorTitles || []), a.title], status: a.status });
      if (tr.status === "failed" && !(tr.assertionResults || []).some((x) => x.status === "failed")) ladefehler.add(datei);   // LOT 3c : suite tombée (beforeAll), tests « skipped » → échec au chargement
      ergebnisse[z].set(datei, l);
    }
  }
}

// ---------- preuves d'un cas ----------
// « E1-156 », « E1-391 » (identifiants de l'étude ETUDE-1) ne sont PAS le cas E1 : un id suivi de « -chiffre » est exclu
const wort = (id) => new RegExp(`(^|[^A-Za-z0-9])${id}(?![0-9]|-[0-9])`);
function belege(id, z) {
  const out = [];
  for (const [datei, l] of ergebnisse[z]) {
    for (const a of l) {
      const voll = a.kette.join(" > ");
      if (AUSGESCHLOSSEN.some((r) => r.test(voll))) continue;
      const extra = (EXTRA[id] || []).some((e) => e.datei === datei && a.kette.some((t) => t.startsWith(e.muster)));
      if (extra || wort(id).test(voll)) out.push({ datei, voll, status: a.status });
    }
  }
  return out;
}
const zaehl = (l) => ({ ok: l.filter((x) => x.status === "passed").length, n: l.length, rot: l.filter((x) => x.status === "failed").length });

// ---------- définitions du concept ----------
const KONZEPT = readFileSync(join(WURZEL, "docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md"), "utf8");
const zelle = (s) => s.replace(/\[([^\]]+)\]\[[^\]]*\]/g, (_, t) => (/^[A-Z]\d\d$/.test(t) ? "" : t)).replace(/\s+/g, " ").replace(/\|/g, "/").trim();
const definition = {};
for (const m of KONZEPT.matchAll(/^\| (R\d\d) \| (.+?) \| (.+?) \|$/gm)) definition[m[1]] = { geste: zelle(m[2]), erwartet: zelle(m[3]) };
const s33 = KONZEPT.slice(KONZEPT.indexOf("### 3.3"), KONZEPT.indexOf("### 3.4"));
for (const m of s33.matchAll(/^\| ([1-6]) \| (.+?) \| (.+?) \| (.+?) \|$/gm)) definition[`E${m[1]}`] = { geste: zelle(m[2]), erwartet: zelle(m[4]) };
const s34 = KONZEPT.slice(KONZEPT.indexOf("### 3.4"), KONZEPT.indexOf("## 04"));
const H_TEXT = zelle(s34.split("\n").filter((x) => x.startsWith("Le banc"))[0] || "");
definition.H1 = { geste: "§3.4 · " + H_TEXT.split(". ")[0] + ".", erwartet: "Revalider R04 (repos à la frontière dimanche–lundi) sur la version candidate." };
definition.H2 = { geste: "§3.4 · " + H_TEXT.split(". ")[0] + ".", erwartet: "Revalider R07 (90 nuits demandées, estimation limitée à 62) sur la version candidate." };

// ---------- verdict ----------
const urteil = {};
const zeilen = ALLE.map((fall) => {
  const z = {};
  for (const [k] of ZONEN) z[k] = belege(fall.id, k);
  const u = zaehl(z.UTC), b = zaehl(z.Berlin);
  const dateien = [...new Set([...z.UTC, ...z.Berlin].map((x) => x.datei))].sort();
  const fehlendeLaeufe = dateien.filter((d) => ZONEN.some(([k]) => !gelaufen[k].has(d)));
  let e;
  const kaputt = [fall.test, ...(EXTRA[fall.id] || []).map((x) => x.datei)].filter((d) => d && ladefehler.has(d));
  if (kaputt.length) e = `ROUGE (échec au chargement : ${kaputt.join(", ")})`;
  else if (!u.n && !b.n) e = "sans test";
  else if (u.rot || b.rot) e = "ROUGE";
  else if (fehlendeLaeufe.length || !u.n || !b.n) e = "non joué";
  else e = "vert";
  urteil[fall.id] = e;
  return { fall, u, b, dateien, e, z };
});
for (const r of zeilen) {          // un essai n'est vert que si les cas qu'il ouvre le sont
  const v = VERWEIS[r.fall.id];
  if (v && r.e === "vert") { const nicht = v.filter((id) => urteil[id] !== "vert"); if (nicht.length) { r.e = `ROUGE (via ${nicht.join(", ")})`; urteil[r.fall.id] = r.e; } }
}

// ---------- rendu ----------
const kurz = (d) => d.replace(/^src\/modules\/v2\//, "").replace(/\/__tests__\//, "/…/");
const zahl = (x) => (x.n ? `${x.ok}/${x.n}` : "—");
const zelleDef = (id) => (definition[id] ? `${definition[id].geste} → **${definition[id].erwartet}**` : "(définition introuvable dans le concept)");
const zeile = (r) => `| ${r.fall.id} | ${r.fall.abschnitt} | ${zelleDef(r.fall.id)} | ${r.fall.motor.agent} · \`${r.fall.motor.modul.replace(/^src\/modules\//, "")}\` | ${r.dateien.map((d) => `\`${kurz(d)}\` (${r.z.UTC.filter((x) => x.datei === d).length})`).join("<br>") || "—"} | ${zahl(r.u)} | ${zahl(r.b)} | ${r.e === "vert" ? "vert" : `**${r.e}**`}${VERWEIS[r.fall.id] ? ` · via ${VERWEIS[r.fall.id].join(", ")}` : ""} | ${VORBEHALT[r.fall.id] || ""} |`;
const KOPF = "| ID | § | Définition du concept (préparation → **attendu**) | Moteur | Preuves (fichier, nb de tests) | UTC | Berlin | Résultat | Réserves |\n|---|---|---|---|---|---|---|---|---|";
const decompte = {};
for (const r of zeilen) { const k = r.e.startsWith("ROUGE") ? "rouge" : r.e; decompte[k] = (decompte[k] || 0) + 1; }
const dateienGesamt = [...new Set(zeilen.flatMap((r) => r.dateien))].sort();
const dateiZeilen = ZONEN.map(([k]) => { let ok = 0, n = 0; for (const [, l] of ergebnisse[k]) { n += l.length; ok += l.filter((x) => x.status === "passed").length; } return `${k} : ${ergebnisse[k].size} fichiers, ${ok}/${n} tests verts`; });
const rote = zeilen.filter((r) => r.e !== "vert");
// tests rouges qui ne prouvent aucun cas de la grille : dits à part, jamais cachés
const imFall = new Set(zeilen.flatMap((r) => [...r.z.UTC, ...r.z.Berlin].map((x) => `${x.datei}::${x.voll}`)));
const ausserhalb = [];
for (const [k] of ZONEN) for (const [datei, l] of ergebnisse[k]) for (const a of l) {
  const voll = a.kette.join(" > ");
  if (a.status === "failed" && !imFall.has(`${datei}::${voll}`)) ausserhalb.push(`${k} · \`${datei}\` · ${voll}`);
}
for (const d of ladefehler) ausserhalb.push(`échec au chargement · \`${d}\``);
const TRANCHE_DATEIEN = ["src/modules/v2/personal/__tests__/fragen.test.js", "src/modules/v2/recette/__tests__/r34-ecrans-chromium.test.js"];
const tranche = [];
for (const [k] of ZONEN) for (const datei of TRANCHE_DATEIEN) for (const a of ergebnisse[k].get(datei) || []) {
  if (!a.kette.some((t) => t.includes("17.2"))) continue;
  const titel = `${kurz(datei)} — ${a.kette.join(" › ")}`;
  let t = tranche.find((x) => x.titel === titel);
  if (!t) tranche.push(t = { titel, UTC: "non joué", Berlin: "non joué" });
  t[k] = a.status === "passed" ? "vert" : `**${a.status}**`;
}

const md = `# V2 · Recette R01–R60 (concept ch. 18, §3.3, §3.4)

> **Fichier généré** par \`node src/modules/v2/recette/werkzeug/recette-bericht.mjs\` à partir des résultats réels de
> \`bash src/modules/v2/recette/werkzeug/recette-lauf.sh\` (vitest, un fichier à la fois, \`--maxWorkers=1\`, TZ=UTC puis
> TZ=Europe/Berlin). Ne pas éditer à la main.

- Révision testée : \`${REV}\` (branche ${BRANCHE}) · généré le ${DATUM}
- Profil : bancs en mémoire, données inventées (sites A/B/C, personnes P-…), aucun nom réel ; moteurs V2 appelés directement (clés AUS dans l'app) ; bancs d'écrans (R34, §17.2) avec les clés concept:v2_ecran_*_1217 AN ; R33 en PGlite (base entière, read_from simulé)
- Exécutions : ${dateiZeilen.join(" · ")}
- **Décompte (${zeilen.length} cas) : ${Object.entries(decompte).map(([k, n]) => `${k} ${n}`).join(" · ")}**
${ausserhalb.length ? `- **Tests rouges hors grille (ne prouvent aucun cas, signalés à la coordination)** :\n${ausserhalb.map((x) => `  - ${x}`).join("\n")}\n` : "- Aucun test rouge hors grille.\n"}${rote.length ? `- Cas non verts : ${rote.map((r) => `${r.fall.id} (${r.e})`).join(", ")}` : "- Aucun cas rouge, aucun cas sans test."}

Règle de lecture : un cas est **vert** si tous les tests qui le prouvent (identifiant dans le titre du test, ou preuve
déclarée dans \`src/modules/v2/recette/beweise.js\`) passent en UTC **et** à Berlin ; un essai du §3.3/§3.4 n'est vert que
si les cas R qu'il ouvre le sont aussi (concept §0, « Limite reproduite »). « Réserves » : ce qu'un banc en mémoire ne prouve pas.

## Les six essais (§3.3) et les deux essais historiques (§3.4)

${KOPF}
${zeilen.filter((r) => /^[EH]/.test(r.fall.id)).map(zeile).join("\n")}

## Les 60 cas (§18.1–18.4)

${KOPF}
${zeilen.filter((r) => /^R/.test(r.fall.id)).map(zeile).join("\n")}

## Première tranche (§17.2) — moteur de la question « deux chantiers, un agent »

| Test | UTC | Berlin |
|---|---|---|
${tranche.map((t) => `| ${t.titel} | ${t.UTC} | ${t.Berlin} |`).join("\n") || "| (aucun test trouvé) | — | — |"}

Moteur : personal/…/fragen.test.js. Écrans réels : recette/…/r34-ecrans-chromium.test.js — étape 5 (même identifiant sur Lage, Wochenplan et Dossier ; le comparateur de la tranche est le tableau « einzeln / zusammen » du Dossier) et étape 7 (espions sur toutes les portes d'écriture du navigateur et sur le réseau : aucune). Les écrans Vergleich et Krise montrent le monde du ch. 09 (autres engagements) : leurs pastilles ne portent pas d'identifiant de la tranche.

## Preuves par livraison (§18.5)

| Périmètre | Cas | Verts | Pièces à joindre |
|---|---|---|---|
${Object.entries(LIEFERUNG).map(([lot, l]) => `| ${lot} | ${l.ids.join(", ")} | ${l.ids.filter((id) => urteil[id] === "vert").length}/${l.ids.length} | ${l.belege.join(" · ")} |`).join("\n")}

## Fichiers de test lus (${dateienGesamt.length})

${dateienGesamt.map((d) => `- \`${d}\``).join("\n")}
`;
writeFileSync(AUS, md);
const gp = Object.fromEntries(zeilen.map((r) => [r.fall.id, { rev: REV, datum: DATUM, utc: zahl(r.u), berlin: zahl(r.b), ergebnis: r.e }]));
writeFileSync(GEPRUEFT, `// GÉNÉRÉ par src/modules/v2/recette/werkzeug/recette-bericht.mjs — ne pas modifier à la main.
// Par cas de recette : révision testée, date, résultats UTC/Berlin (tests verts / tests), verdict. PUR, données seulement.
export const GEPRUEFT = Object.freeze(${JSON.stringify(gp, null, 1)});
`);
console.log(`RECETTE.md : ${zeilen.length} cas — ${Object.entries(decompte).map(([k, n]) => `${k} ${n}`).join(" · ")}`);
if (ausserhalb.length) console.log(`rouges hors grille : ${ausserhalb.length}`);
if (rote.length) console.log(`non verts : ${rote.map((r) => `${r.fall.id}=${r.e}`).join(" ")}`);
