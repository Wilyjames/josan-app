#!/usr/bin/env node
// scripts/c2-besoins/chaine.mjs — C2-INDEX-BESOINS-3/4 (lots I130c, I130d, compte 2), 19.12.2026.
//
// Prouve la CHAÎNE des patchs ouverts sur la pose n, dans leur ordre, dans un ARBRE JETABLE (worktree détaché, jamais poussé).
//   node scripts/c2-besoins/chaine.mjs <worktree> <tête>
// Arbre 1 : la tête, puis chaque patch de CHAINE dans l'ordre : `git apply --check` → apply ; sinon `-R --check` (déjà posé) ;
// sinon `--3way` ; sinon conflit (arbre remis propre). Un commit local par patch (identité COMPTE2, jamais poussé).
// Arbre 2 (au-dessus) : les fusions de branches, puis les patchs qui en dépendent (BRANCHES).
// Fin : les générés régénérés par LEURS scripts (fichenIndex, schalterManifest), un commit si diff.
// Ne touche ni prod ni staging ; ne lit aucun fichier de paie (le chemin seul suffit à refuser).
import { execFileSync, spawnSync } from "node:child_process";
import { writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

process.env.C2_INDEX_IMPORT = "1";
const { PATCHS, recenser } = await import("./index.mjs");
const [WT, TETE] = process.argv.slice(2);
if (!WT || !TETE) { console.error("usage : chaine.mjs <worktree> <tête>"); process.exit(2); }
const PAIE = [/(^|\/)lohn[^/]*$/i, /(^|\/)lohnsaetze/i, /^src\/lib\/lohn/i, /^src\/modules\/lohn\//i, /AbwesenheitenView\.jsx$/,
  /^src\/lib\/woche\.js$/, /vertretungQuelle\.js$/, /lohnPruefung\.js$/, /maLohnSicht\.js$/, /^docs\/schalter\/lohn-/];

// L'ordre de la colonne « ordre de pose sur n », après les remplacements prouvés (I130, I130c) : un id par ligne.
// Hors chaîne sur 492ef8c0d9 (I130c) : SANS OBJET (banc vert sur la tête nue) rt-01, dc-01, ct-01, lbg-01, af-01, af-02,
// fc-01/02/03, kpj-01 (remplacé par c2-seul-keine-paie-jsx-492), pnl-01 (refusé, #174) ; ABANDONNÉS sqln-01…07, sql-06 (I151b) ;
// I130d, tête 39748265ab : rt2-01 et ff-rt2 SANS OBJET (C1 926377d969 garde appFaul dans kern, kern 20/20) ; rn-02c → rn-02d
// (506300 = doublon de 20261219640000 C1) ; fr-04 → fr-04d ; fp-02 avec --exclude pruefen.mjs puis fp-02p (fusion avec 92274a9a74) ;
// lg2-01 → lg2-01d (rebasé sur VITESSE 4 MZ) ; eg-01 (ergebnis-1218, liste exacte + namen-releve) ; rpn-01m, ae-01b, ff-01, aa-01 :
// déjà dans la tête (C1) ; rn-01 SANS OBJET (C1 A8 1d5ee818ea : liste EXACTE des bancs importeurs ; « hors __tests__ » la viderait).
// _montagesFremd.js (mf-01) : refait par SON script en fin de chaîne.
// I130e, tête 3d0981f0ad : fp-03, ap-05s, i151-01, fr-01c, ap-05oc, fr-05 SANS OBJET (pruefen 8/8 tête nue) ; eg-02 déjà dedans.
// i154f et i154h EN PREMIER : sans eux, la régénération de fichenIndex / schalterManifest en fin de chaîne LIT la paie.
export const CHAINE = ["ls-p1", "ls-p1g", "ls-p5nc", "ls-p4n", "ls-p7", "lg2-01d", "gc-01", "rpp-03",   /* a75a845981 : n2-02 SANS OBJET (T4 C1 dfb92faa45/c5af0e6114 : la Lage reçoit le résultat de lageWoche.js), n2-02bc déjà dedans */
  "fp-00e", "fp-01", "fp-02", "fp-02p", "ap-01b", "ap-03", "rn-02e", "sm-01", "sm-02",
  "af-03", "a104-01", "fr-04d",
  "i161-01"];   // I130f (7f29601cca) : ap-01 → ap-01b ; i162 DÉJÀ DEDANS (C1 42096e8a0b) ; i150e-02 → 02c (sans i161b) / 02d (après i161b), puis i163b-02 : en arbre 2 ;   // I164 00-05 : posables sur a75a845981, DÉJÀ DEDANS sur 643d9432fd (C1)   // a75a845981 : n2-02 / n2-02bc sortis (T4). bb612c980c : i154f/i154h/i150e-01, eg-03, sk-06/07 posés par C1 ; i154c sans objet ; fp-00 → fp-00e
// fp-02 : --exclude des 5 fiches que C1 a déjà complétées (I130 §2).
const FR01_1219 = ["concept-v2-buero-listen-1219.md", "fix-planspiel-namen-recht-1219.md", "fix-quellen-widerspruch-1219.md", "fix-schluss-veraltet-1219.md",
  "fix-v2-dossier-garde-1219.md", "fix-v2-eskalation-katalog-1219.md", "fix-v2-leitung-kennung-1219.md", "fix-v2-signal-domaenen-1219.md",
  "fix-v2-signal-was-text-1219.md", "perf-planspiel-vorladen-1219.md"].map((f) => `docs/schalter/${f}`);
// fr-01c après i151-01 (I151, 14 fiches -1219 complètes, a53 compris) : seulement ses fiches hors -1219.
const EXCLUDE = { "fr-01c": FR01_1219, "fp-02": [...["concept-v2-audit-10-4-1219.md", "concept-v2-audit-18-20-1219.md", "concept-v2-maxalter-1219.md",
  "concept-v2-population-1219.md", "concept-v2-ressource-rueckkehr-1219.md"].map((f) => `docs/schalter/${f}`), "scripts/c2-fichen/pruefen.mjs"],
  "i162": ["src/modules/zwillingRegler/leitstand/fichenIndex.json"] };   // I130e : le généré est refait par son script en fin de chaîne   // pruefen.mjs : fp-02p (I130d)
// Arbre 2 : [branche à fusionner (ou null), patchs qui en dépendent].
// I130d : montages, zyklus-traeger, appelants-a et fristen-fragil sont dans 39748265ab (rpn-01m, ae-01b, aa-01, ff-01, ff-rt2 : sans objet).
export const BRANCHES = [["reprise/c2-seul-a54-appelants-1219", ["a54-01", "a54-02"]],   // a54-03 : sans objet sur bb612c980c (audit54 18/18 tête nue)
  ["reprise/c2-seul-regles-ecran-1219b", []], ["reprise/c2-seul-i161b-1219d", ["i161b-01"]]];   // C1 07:45Z : I150e/02b (02c/02d) REFUSÉ (MaPlan.jsx importe la paie) → i163b-02 BLOQUÉ   // I130f : branches rebasées sur 7f29601cca ; n1s-02 et i163b-01 DÉJÀ DEDANS (SELBST ; C1 ea2ea6ad5d)

const GENERES = { "src/modules/zwillingRegler/leitstand/fichenIndex.json": "scripts/zwilling-fichen-index.mjs",
  "src/modules/zwillingRegler/messung/schalterManifest.json": "scripts/messung-schalter-manifest.mjs",
  "src/modules/v2/ansicht/__tests__/_montagesFremd.js": "scripts/c2-montages-fremd.mjs" };   // I148c ; mf-01 (I130d)
// Conflits de fusion tranchés par lecture : le côté de la chaîne (« ours ») porte DÉJÀ ce que la branche ajoute.
const OURS = { "reprise/c2-int-fristen-fragil-1219b": ["src/modules/tagesbericht/__tests__/vertretung-pglite.test.js"] };   // 610000 déjà dans la tête (3ecfe388fe, I143) ; la chaîne y ajoute 506300/506301 (rn-02c)
const g = (args, o = {}) => spawnSync("git", ["-C", WT, ...args], { encoding: "utf8", maxBuffer: 1 << 28, ...o });
const versions = recenser();
const tmp = mkdtempSync(join(tmpdir(), "c2-chaine-"));
const commit = (msg) => g(["-c", "user.name=COMPTE2", "-c", "user.email=compte2@bus", "commit", "-q", "-m", msg]);
const propre = () => { g(["reset", "-q", "--hard"]); g(["clean", "-qfd", "-e", "node_modules"]); };

function poser(id) {
  const p = PATCHS.find((x) => x.id === id);
  if (!p) return "inconnu";
  const v = versions.get(`docs/plan-1217/compte2/${p.chemin}`);
  if (!v) return "absent du recensement";
  const texte = execFileSync("git", ["cat-file", "blob", v.blob], { encoding: "utf8", maxBuffer: 1 << 28 });
  const chemins = [...texte.matchAll(/^diff --git a\/(\S+) b\/(\S+)$/gm)].map((m) => m[2]);
  if (chemins.some((c) => PAIE.some((re) => re.test(c)))) return "DÉFAUT (vise la paie)";
  const f = join(tmp, `${id}.patch`); writeFileSync(f, texte);
  const ex = (EXCLUDE[id] || []).flatMap((e) => ["--exclude", e]);
  let r;
  if (g(["apply", "--check", ...ex, f]).status === 0) { g(["apply", "--index", ...ex, f]); r = "posé"; }
  else if (g(["apply", "-R", "--check", ...ex, f]).status === 0) return "sans objet (déjà posé)";
  else if ((r = g(["apply", "--3way", "--index", ...ex, f])).status === 0) { r = "posé (3way)"; }
  else { const e = (r.stderr || "").split("\n").filter((l) => /^error: patch failed|conflict|CONFLICT/i.test(l)).slice(0, 3).join(" ; "); propre(); return `CONFLIT — ${e}`; }
  if (g(["diff", "--cached", "--quiet"]).status === 0) return `${r} (vide)`;
  commit(`chaîne I130e : ${id}`);
  return r;
}

g(["checkout", "-q", "--detach", TETE]); propre();
const lignes = [];
for (const id of CHAINE) lignes.push(["1", id, poser(id)]);
const arbre1 = g(["rev-parse", "--short=10", "HEAD"]).stdout.trim();
for (const [b, ids] of BRANCHES) {
  let etat = "déjà dans la tête";
  if (b && g(["merge-base", "--is-ancestor", `origin/${b}`, "HEAD"]).status !== 0) {
    const m = g(["-c", "user.name=COMPTE2", "-c", "user.email=compte2@bus", "merge", "--no-edit", "-q", `origin/${b}`]);
    const u = m.status !== 0 ? g(["diff", "--name-only", "--diff-filter=U"]).stdout.trim().split("\n").filter(Boolean) : [];
    if (u.length && u.every((f) => GENERES[f] || (OURS[b] || []).includes(f))) {   // conflit sur des générés seulement : leur script les refait (jamais à la main)
      for (const f of u) { g(["checkout", "--ours", "--", f]); if (GENERES[f]) spawnSync("node", [GENERES[f]], { cwd: WT, encoding: "utf8" }); g(["add", "--", f]); }
      commit(`chaîne I130d : fusion ${b} (générés refaits par leur script, sinon côté chaîne : ${u.join(", ")})`); etat = `fusionnée (générés refaits / côté chaîne : ${u.join(", ")})`;
    } else if (m.status !== 0) { g(["merge", "--abort"]); propre(); etat = `FUSION EN CONFLIT — ${u.join(", ")}`; }
    else etat = "fusionnée";
  }
  lignes.push(["2", `fusion ${b}`, etat]);
  for (const id of ids) lignes.push(["2", id, etat.startsWith("FUSION") ? "non essayé (fusion en conflit)" : poser(id)]);
}
for (const s of Object.values(GENERES)) spawnSync("node", [s], { cwd: WT, encoding: "utf8" });
const gen = g(["status", "--porcelain"]).stdout.trim();
if (gen) { g(["add", "-u"]); commit("chaîne I130d : générés régénérés par leurs scripts"); }
lignes.push(["fin", "générés (fichenIndex, schalterManifest, _montagesFremd)", gen ? `régénérés : ${gen.split("\n").length} fichier(s)` : "0 diff"]);
console.log(`| arbre | étape | résultat |\n|---|---|---|\n${lignes.map((l) => `| ${l.join(" | ")} |`).join("\n")}`);
console.log(`\narbre 1 @ ${arbre1} ; arbre 2 @ ${g(["rev-parse", "--short=10", "HEAD"]).stdout.trim()} ; tête ${TETE}`);
