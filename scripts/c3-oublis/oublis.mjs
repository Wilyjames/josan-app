#!/usr/bin/env node
// ============================================================
//  GARDE-FOU « ZÉRO OUBLI » du COMPTE 3 (fenêtre A5, 19.12.2026) — PROMPT-COMPTE-3 §4.4.
//  Successeur de docs/plan-1217/outils/oublis.sh : Node sans dépendance, n'utilise que git.
//
//  Pour chaque branche origin/* dont le dernier commit est ≥ --depuis (défaut 2026-12-12) :
//    · ancêtre de la prod ? de l'essai ?  (si oui : dedans, rien à faire)
//    · commits hors essai (git rev-list --count essai..branche : aucun contenu lu ; git cherry écarté, ordre COORD2 n°14 :
//      son patch-id porte sur le diff ENTIER, paie comprise)
//    · fichiers ≠ essai : parmi les fichiers que la branche change (hors paie), combien diffèrent encore de l'essai
//    · croisement avec les registres du bus (lus par `git show <bus>:<fichier>`) :
//        compte3/VERDICTS-OUBLIES.md + compte3/verdicts/*.md (colonne verdict non vide)
//        LIVRAISON-COMPLETE.md §A (toute section sauf « ## B. »)
//        PRETS.md + compte2/PRETS.md + compte3/MESSAGES-C3.md (lignes PRÊT / REFUS / REMPLAC / ARCHIV)
//        controle/FILE-PROD.tsv (sortie de lot_fini) + REGISTRE-ZERO-OUBLI.tsv (toute ligne)
//        coord-compte1/LOTS-OUBLIES.md (sections INTÉGRÉ / REMPLACÉ / ARCHIVE / REFUSÉ seulement)
//  Sortie : SANS VERDICT (ni dedans, ni verdict) ; PÉRIMÉ (verdict posé sur un autre sha que la pointe = branche bougée
//  après son verdict) ; total.  --md : tableaux Markdown.  --cles : clés lues par src/ (hors paie, hors bancs) absentes
//  de LIVRAISON-COMPLETE.md §B et de docs/schalter/.
//
//  PAIE : aucun fichier de paie n'est jamais lu. Toute commande git qui compare des fichiers porte les exclusions
//  complètes ; tout nom de fichier est testé par estPaie() (PAIE_NAME /i || /(^|\/)lohn/i) AVANT toute lecture, et un
//  nom de paie qui passerait quand même est écarté (jamais compté, jamais affiché).
//
//  Usage : node scripts/c3-oublis/oublis.mjs [--prod <sha>] [--essai <ref>] [--bus <ref>] [--depuis AAAA-MM-JJ]
//                                            [--md] [--cles] [--tous] [--fetch] [--repo <dossier>]
// ============================================================
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export const PAIE_NAME = /(^|\/)lohn[^/]*$|(^|\/)lohnsaetze[^/]*$|(^|\/)src\/lib\/lohn[^/]*$|(^|\/)src\/modules\/lohn(\/|$)|(^|\/)AbwesenheitenView\.jsx$|(^|\/)woche\.js$|(^|\/)vertretungQuelle\.js$|(^|\/)lohnPruefung\.js$|(^|\/)maLohnSicht\.js$|(^|\/)LohnAusgleichHinweis\.jsx$|(^|\/)LohnkostenAblage\.jsx$|(^|\/)docs\/schalter\/lohn-|(^|\/)src\/styles\/refonte\/lohn\.js$|(^|\/)dist\/.*lohn/i;
// 12:06Z (COORD2) : /lohn/i sur le CHEMIN ENTIER (lohn au milieu du nom compris : austrittLohnGlocke.js, *-lohn-*.md, …_lohn_rollen.sql)
export const estPaie = (p) => PAIE_NAME.test(String(p)) || /lohn/i.test(String(p));

export const EXCLUSIONS = [
  ":(exclude,icase,glob)**/*lohn*", ":(exclude,icase,glob)**/*lohn*/**", ":(exclude,icase,glob)**/lohn*", ":(exclude,icase,glob)**/lohn*/**", ":(exclude,icase,glob)**/lohn/**", ":(exclude)src/modules/lohn", ":!src/lib/woche.js",
  ":(exclude,icase,glob)**/AbwesenheitenView.jsx", ":(exclude,icase,glob)**/woche.js", ":(exclude,icase,glob)**/vertretungQuelle.js",
  ":(exclude,icase,glob)**/lohnPruefung.js", ":(exclude,icase,glob)**/maLohnSicht.js", ":(exclude,icase,glob)**/LohnAusgleichHinweis.jsx",
  ":(exclude,icase,glob)**/LohnkostenAblage.jsx", ":(exclude,icase,glob)docs/schalter/lohn-*", ":(exclude,icase,glob)dist/*lohn*",
];

export const BUS_DIR = "docs/plan-1217";
export const PREFIXES_CLES = ["concept", "fix", "perf", "planspiel", "hotfix", "innen", "autopilot", "v2"];

// ---------- git ----------
export function gitFn(repo) {
  return (args, { ok = false, input } = {}) => {
    try {
      return execFileSync("git", args, { cwd: repo, encoding: "utf8", maxBuffer: 1 << 30, input, stdio: ["pipe", "pipe", "pipe"] });
    } catch (e) {
      if (ok) return null;
      throw e;
    }
  };
}
const estAncetre = (git, a, b) => git(["merge-base", "--is-ancestor", a, b], { ok: true }) !== null;
const lignes = (s) => (s || "").split("\n").filter(Boolean);
const sansPaie = (noms) => noms.filter((f) => !estPaie(f));

// ---------- registres ----------
const HEX = /\b(?=[0-9a-f]*[a-f])[0-9a-f]{7,40}\b/g;   // un sha (au moins une lettre : « 20261219630000 » n'en est pas un)
const VERDICT_MOT = /DEDANS|REMPLAC|LIVR|ARCHIV|[ÉE]CART|ABANDON|DOCS|REFUS|INT[ÉE]GR|ABSORB|POS[ÉE]|PR[ÊE]T|DOUBLON|CADUQU|NE PAS POSER|FAIT/i;
const normNom = (t) => String(t).replace(/[`*]/g, "").trim().replace(/^origin\//, "").replace(/^reprise\//, "");
const cellules = (l) => l.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());

/** Une entrée de verdict : { nom (normalisé), sha | null, texte, source } — `nom` null = repérée par le sha seul. */
export function lireRegistres(git, bus) {
  const lire = (f) => git(["show", `${bus}:${BUS_DIR}/${f}`], { ok: true }) || "";
  const entrees = [];
  const table = (texte, source, { colVerdict = null, garder = () => true } = {}) => {
    let section = "";
    for (const l of texte.split("\n")) {
      if (/^#{1,6} /.test(l)) { section = l; continue; }
      if (!l.trim().startsWith("|") || /^\|\s*-/.test(l.trim())) continue;
      const c = cellules(l);
      const nom = normNom((c[0] || "").split(/\s+/)[0] || "");
      if (!nom || /^(branche|Branche)$/.test(nom)) continue;
      if (!garder(section, l)) continue;
      if (colVerdict !== null && !(c[colVerdict] || "").replace(/[`*\s]/g, "")) continue;
      const sha = (l.match(HEX) || [])[0] || null;
      entrees.push({ nom, sha, texte: c.slice(colVerdict ?? 1).join(" | ").slice(0, 160), source });
    }
  };
  // 1) VERDICTS-OUBLIES + verdicts/*.md : | branche | sha | verdict | … — verdict non vide
  table(lire("compte3/VERDICTS-OUBLIES.md"), "VERDICTS-OUBLIES", { colVerdict: 2 });
  for (const f of lignes(git(["ls-tree", "--name-only", `${bus}:${BUS_DIR}/compte3/verdicts`], { ok: true }))) {
    if (!f.endsWith(".md") || estPaie(f)) continue;
    table(lire(`compte3/verdicts/${f}`), `verdicts/${f}`, { colVerdict: 2 });
  }
  // 2) LIVRAISON-COMPLETE §A : toute section sauf « ## B. » ; la ligne doit porter un mot de verdict
  {
    let dansB = false; const garde = [];
    for (const l of lire("LIVRAISON-COMPLETE.md").split("\n")) {
      if (/^## /.test(l)) dansB = /^## B[.\s]/.test(l);
      if (!dansB) garde.push(l);
    }
    table(garde.join("\n"), "LIVRAISON §A", { garder: (_s, l) => VERDICT_MOT.test(cellules(l).slice(1).join(" ")) });
  }
  // 3) LOTS-OUBLIES : seulement les catégories qui valent verdict
  table(lire("coord-compte1/LOTS-OUBLIES.md"), "LOTS-OUBLIES", { garder: (s) => /INT[ÉE]GR|REMPLAC|ARCHIVE|REFUS/i.test(s) && !/V[ÉE]RIFIER|EN COURS/i.test(s) });
  // 4) PRETS / MESSAGES-C3 (lignes PRÊT…) et registres TSV de COORD2 (FILE-PROD = sortie de lot_fini, REGISTRE-ZERO-OUBLI :
  //    toute ligne vaut verdict) — mêmes registres que controle_strict.py ; chaque nom de branche cité reçoit le 1er sha qui le suit
  for (const f of ["PRETS.md", "compte2/PRETS.md", "compte3/MESSAGES-C3.md", "controle/FILE-PROD.tsv", "REGISTRE-ZERO-OUBLI.tsv"]) {
    const tsv = f.endsWith(".tsv");
    for (const l of lire(f).split("\n")) {
      if (!tsv && !/PR[ÊE]T|REFUS|REMPLAC|ARCHIV/i.test(l)) continue;
      const re = tsv ? /(?:^|\t)((?:origin\/)?[a-z0-9][a-z0-9._+-]*(?:\/[a-z0-9._+-]+)*)(?=\t)/gi
        : /[`*]?((?:origin\/)?(?:reprise\/)?[a-z0-9][a-z0-9._+-]*(?:\/[a-z0-9._+-]+)*-1[0-9]{3}[a-z]?)\b/gi;
      let m; const vus = new Set();
      while ((m = re.exec(l))) {
        const nom = normNom(m[1]); if (vus.has(nom)) continue; vus.add(nom);
        HEX.lastIndex = 0; const reste = l.slice(m.index + m[0].length); const sha = (reste.match(HEX) || [])[0] || null;
        entrees.push({ nom, sha, texte: l.trim().slice(0, 160), source: f });
      }
      for (const sha of l.match(HEX) || []) entrees.push({ nom: null, sha, texte: l.trim().slice(0, 160), source: f });
    }
  }
  return entrees;
}

// ---------- branches ----------
export function listerBranches(git, depuis, exclues) {
  return lignes(git(["for-each-ref", "--sort=-committerdate", "--format=%(refname:short)|%(objectname)|%(committerdate:iso-strict)", "refs/remotes/origin/"]))
    .map((l) => { const [ref, sha, date] = l.split("|"); return { ref, nom: ref.replace(/^origin\//, ""), sha, date }; })
    .filter((b) => b.nom !== "HEAD" && b.ref !== "origin" && b.date.slice(0, 10) >= depuis && !exclues.has(b.nom));
}

export function analyserBranche(git, b, { prod, essai }) {
  const r = { ...b, prod: !!prod && estAncetre(git, b.sha, prod), essai: estAncetre(git, b.sha, essai) };
  if (r.prod || r.essai) return r;
  r.horsEssai = Number((git(["rev-list", "--count", "--no-merges", `${essai}..${b.sha}`], { ok: true }) || "0").trim());
  const mb = (git(["merge-base", essai, b.sha], { ok: true }) || "").trim();
  const touches = mb ? sansPaie(lignes(git(["diff", "--name-only", mb, b.sha, "--", ".", ...EXCLUSIONS]))) : [];
  const diff = new Set(sansPaie(lignes(git(["diff", "--name-only", essai, b.sha, "--", ".", ...EXCLUSIONS]))));
  r.fichiers = touches.length;
  r.fichiersDiff = touches.filter((f) => diff.has(f)).length;
  return r;
}

export function classer(r, entrees) {
  if (r.prod || r.essai) return { ...r, etat: r.essai ? "DEDANS-ESSAI" : "DEDANS-PROD" };
  const court = (s) => s.toLowerCase();
  const nom = normNom(r.nom);
  const miennes = entrees.filter((e) => (e.nom && e.nom === nom) || (!e.nom && r.sha.startsWith(court(e.sha))));
  if (!miennes.length) return { ...r, etat: "SANS-VERDICT", verdicts: [] };
  const avecSha = miennes.filter((e) => e.sha);
  const fraiche = avecSha.some((e) => r.sha.startsWith(court(e.sha)));
  if (avecSha.length && !fraiche) return { ...r, etat: "PERIME", verdicts: miennes, shaVerdict: avecSha[avecSha.length - 1].sha };
  return { ...r, etat: "VERDICT", verdicts: miennes };
}

// ---------- clés ----------
export function cles(git, { rev, bus, prefixes = PREFIXES_CLES }) {
  const motif = `["'\`](${prefixes.join("|")}):[a-z0-9][a-z0-9_.]*["'\`]`;
  const extraire = (sortie) => new Set(lignes(sortie).map((l) => l.replace(/^.*?["'`]((?:[a-z0-9]+):[a-z0-9_.]+)["'`].*$/i, "$1")));
  // parcours de src/ : chaque nom testé par estPaie AVANT toute lecture ; bancs écartés (clés de banc)
  const fichiers = lignes(git(["ls-tree", "-r", "--name-only", rev, "--", "src"]))
    .filter((f) => !estPaie(f) && !/(^|\/)__tests__\//.test(f) && !/\.test\.[a-z]+$/.test(f) && /\.(m?jsx?|tsx?|json)$/.test(f));
  const lues = new Set();
  for (let i = 0; i < fichiers.length; i += 400) {
    const out = git(["grep", "-h", "-I", "-o", "-E", motif, rev, "--", ...fichiers.slice(i, i + 400), ...EXCLUSIONS], { ok: true });
    for (const k of extraire(out)) lues.add(k);
  }
  // registre §B
  let texteB = "", dansB = false;
  for (const l of (git(["show", `${bus}:${BUS_DIR}/LIVRAISON-COMPLETE.md`], { ok: true }) || "").split("\n")) {
    if (/^## /.test(l)) dansB = /^## B[.\s]/.test(l);
    if (dansB) texteB += l + "\n";
  }
  // docs/schalter (hors fiches de paie) : noms de fiches + clés citées dedans
  const fiches = lignes(git(["ls-tree", "--name-only", rev, "--", "docs/schalter/"])).filter((f) => !estPaie(f));
  const nomsFiches = new Set(fiches.map((f) => f.split("/").pop().replace(/\.md$/, "").toLowerCase()));
  const citees = new Set();
  for (let i = 0; i < fiches.length; i += 400) {
    for (const k of lignes(git(["grep", "-h", "-I", "-o", "-E", `(${prefixes.join("|")}):[a-z0-9][a-z0-9_.]*`, rev, "--", ...fiches.slice(i, i + 400), ...EXCLUSIONS], { ok: true }))) citees.add(k);
  }
  const absentes = [...lues].filter((k) => {
    if (new RegExp(`(^|[^a-z0-9_.])${k.replace(/[.]/g, "\\.")}([^a-z0-9_.]|$)`, "i").test(texteB)) return false;
    if (citees.has(k)) return false;
    return !nomsFiches.has(k.replace(/[:_.]/g, "-").toLowerCase());
  }).sort();
  return { lues: lues.size, absentes };
}

// ---------- sortie ----------
const court10 = (s) => (s || "").slice(0, 10);
export function rendre(res, { md = false, tous = false } = {}) {
  const sans = res.lignes.filter((l) => l.etat === "SANS-VERDICT");
  const perimes = res.lignes.filter((l) => l.etat === "PERIME");
  const out = [];
  const det = (l) => `commits hors essai ${l.horsEssai ?? "?"} · fichiers ≠ essai ${l.fichiersDiff ?? "?"}/${l.fichiers ?? "?"}`;
  out.push(`# oublis.mjs — ${res.heure} · prod ${court10(res.prod)} · essai ${court10(res.essai)} · bus ${court10(res.bus)} · depuis ${res.depuis}`);
  if (md) {
    out.push("", `## SANS VERDICT — ${sans.length}`, "", "| branche | sha | date | commits hors essai | fichiers ≠ essai |", "|---|---|---|---|---|");
    for (const l of sans) out.push(`| ${l.nom} | ${court10(l.sha)} | ${l.date.slice(0, 16)} | ${l.horsEssai} | ${l.fichiersDiff}/${l.fichiers} |`);
    out.push("", `## PÉRIMÉS (branche bougée après son verdict) — ${perimes.length}`, "", "| branche | sha actuel | sha du verdict | source | commits hors essai | fichiers ≠ essai |", "|---|---|---|---|---|---|");
    for (const l of perimes) out.push(`| ${l.nom} | ${court10(l.sha)} | ${l.shaVerdict} | ${[...new Set(l.verdicts.map((v) => v.source))].join(", ")} | ${l.horsEssai} | ${l.fichiersDiff}/${l.fichiers} |`);
    if (tous) {
      out.push("", "## TOUTES", "", "| branche | sha | état | détail |", "|---|---|---|---|");
      for (const l of res.lignes) out.push(`| ${l.nom} | ${court10(l.sha)} | ${l.etat} | ${l.etat.startsWith("DEDANS") ? "" : det(l)} |`);
    }
  } else {
    for (const l of sans) out.push(`SANS-VERDICT ${l.nom} ${court10(l.sha)} ${l.date.slice(0, 10)} ${det(l)}`);
    for (const l of perimes) out.push(`PERIME ${l.nom} ${court10(l.sha)} (verdict sur ${l.shaVerdict}) ${det(l)}`);
    if (tous) for (const l of res.lignes) if (!["SANS-VERDICT", "PERIME"].includes(l.etat)) out.push(`${l.etat} ${l.nom} ${court10(l.sha)}`);
  }
  const n = (e) => res.lignes.filter((l) => l.etat === e).length;
  out.push("", `TOTAL ${res.lignes.length} branches ≥ ${res.depuis} · dedans essai ${n("DEDANS-ESSAI")} · dedans prod ${n("DEDANS-PROD")} · verdict ${n("VERDICT")} · PÉRIMÉ ${perimes.length} · SANS VERDICT ${sans.length}`);
  if (res.cles) {
    out.push("", `CLÉS lues par src/ (hors paie, hors bancs) : ${res.cles.lues} · absentes de §B et de docs/schalter : ${res.cles.absentes.length}`);
    for (const k of res.cles.absentes) out.push(md ? `- \`${k}\`` : `CLE-SANS-REGISTRE ${k}`);
  }
  return out.join("\n");
}

export function lancer(opts) {
  const git = gitFn(opts.repo || process.cwd());
  if (opts.fetch) git(["fetch", "-q", "origin"]);
  const bus = opts.bus || "origin/reprise/plan-1217";
  const essaiRef = opts.essai || "origin/reprise/pose-1218-n-essai";
  const prod = opts.prod || (lignes(git(["show", `${bus}:${BUS_DIR}/PROD-SHA`], { ok: true }))[0] || "").trim().split(/\s+/)[0] || null;
  const essai = git(["rev-parse", essaiRef]).trim();
  const depuis = opts.depuis || "2026-12-12";
  const exclues = new Set([bus, essaiRef].map((r) => r.replace(/^origin\//, "")));
  const entrees = lireRegistres(git, bus);
  const res = {
    heure: new Date().toISOString().slice(0, 16) + "Z", prod, essai, bus: (git(["rev-parse", bus], { ok: true }) || "").trim(), depuis,
    lignes: listerBranches(git, depuis, exclues).map((b) => classer(analyserBranche(git, b, { prod, essai }), entrees)),
  };
  if (opts.cles) res.cles = cles(git, { rev: essai, bus });
  return res;
}

export function parseArgs(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (["--md", "--cles", "--tous", "--fetch"].includes(a)) o[a.slice(2)] = true;
    else if (["--prod", "--essai", "--bus", "--depuis", "--repo"].includes(a)) o[a.slice(2)] = argv[++i];
    else throw new Error(`option inconnue : ${a}`);
  }
  return o;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const o = parseArgs(process.argv.slice(2));
  process.stdout.write(rendre(lancer(o), o) + "\n");
}
