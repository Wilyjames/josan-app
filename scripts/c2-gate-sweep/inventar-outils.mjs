// ============================================================
//  INVENTAIRE STATIQUE des 43 outils de docs/** et tests/** (+ vite.config.js) — I154l (C), compte 2, 19.12.2026.
//  Liste : PAIE-SCRIPTS.md d'I154j, §F. AUCUN outil n'est lancé ni importé : chaque fichier est lu comme du TEXTE,
//  ligne à ligne. Un fichier de paie (scripts/lib/paie-pfad.mjs) ne serait pas lu (aucun ne l'est : la liste est vérifiée).
//  Relève, avec leurs numéros de ligne : les parcours (readdir, glob, git ls-files/grep), les lectures, les écritures,
//  le réseau, les sous-processus, et un filtre de paie s'il existe. Sortie déterministe (markdown) sur stdout,
//  ou --check contre docs/plan-1217/compte2/besoins/I154l/inventaire/RELEVE.md.
// ============================================================
import { readFileSync, existsSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { istPaie } from "../lib/paie-pfad.mjs";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const ZIEL = join(RACINE, "docs", "plan-1217", "compte2", "besoins", "I154l", "inventaire", "RELEVE.md");
export const LISTE = [
  "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/TRAIN-3/pose/pose-migrations.mjs",
  "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/scripts/consolider-ist.mjs",
  "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/scripts/s3/table-lecture.mjs",
  "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/scripts/sim5/garde-reseau.mjs",
  "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/scripts/sim5/s5-dico.mjs",
  "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/scripts/t15/t15-masquer.mjs",
  "docs/AUTOPILOT/VT2609/LAUF-4/ANCRES-APP/_outils/recompte-reste-a-poser.mjs",
  "docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/ancres-app.mjs",
  "docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/ancres-du-catalogue.mjs",
  "docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/ancres.mjs",
  "docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/essai-pose.mjs",
  "docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/groupe-au-catalogue.mjs",
  "docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/listes-par-fenetre.mjs",
  "docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/nav-qui-ecrit.mjs",
  "docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/paquets/levee.mjs",
  "docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/partielles.mjs",
  "docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/prise-de-groupe-enfant.mjs",
  "docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/prise-de-groupe.mjs",
  "docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/prise-par-nom.mjs",
  "docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/prises-neuves-du-socle.mjs",
  "docs/AUTOPILOT/VT2609/LAUF-4/outils/K5/check-vorlage.mjs",
  "docs/AUTOPILOT/VT2609/LAUF-4/outils/K5/gen.mjs",
  "docs/AUTOPILOT/VT2609/LAUF-4/outils/K5/q.mjs",
  "docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/avis-fahrgemeinschaft.mjs",
  "docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/file-des-defauts.mjs",
  "docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/kraftstoff-sans-source.mjs",
  "docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/mois-clos-geschrieben.mjs",
  "docs/AUTOPILOT/VT2609/LAUF-4/outils/didem-volume-avis.mjs",
  "docs/ablaeufe-1216/dissection/D3.banc.mjs",
  "docs/ablaeufe-1216/dissection/d1-inventar.mjs",
  "docs/ablaeufe-1216/dissection/d1-nachlesen.mjs",
  "docs/ablaeufe-1216/dissection/d1-registre.mjs",
  "docs/ablaeufe-1216/dissection/d1-zusammenfuehren.mjs",
  "docs/ablaeufe-1216/dissection/d2-zusammenfuehren.mjs",
  "docs/ablaeufe-1216/dissection/d3/brouillon.mjs",
  "docs/ablaeufe-1216/dissection/d3/extraire.mjs",
  "docs/ablaeufe-1216/dissection/d4-inventar.mjs",
  "docs/ablaeufe-1216/dissection/d5-pruefen.mjs",
  "docs/ablaeufe-1216/dissection/d5bis/zusammenfuehren.mjs",
  "docs/ablaeufe-1216/dissection/lohn/zusammenfuehren.mjs",
  "docs/audit-1216/lecture-2/fusion.mjs",
  "docs/plan-1217/outils/audit-cles.mjs",
  "tests/ablaeufe-1216/d2-appels.mjs",
  "vite.config.js",
];

const MOTIFS = {
  parcours: /\breaddirSync\b|\breaddir\s*\(|\bopendirSync\b|\bglobSync\b|\bglob\s*\(|ls-files|git\s+grep|["'`]grep\b|\bwalk\w*\s*\(|recursive\s*:\s*true/,
  src: /["'`/]src["'`/]|\bSRC\b|join\([^)]*["'`]src["'`]/,
  lit: /\breadFileSync\b|\breadFile\s*\(|createReadStream|\bimport\s*\(/,
  ecrit: /\bwriteFileSync\b|\bappendFileSync\b|\bwriteFile\s*\(|\bmkdirSync\b|\brmSync\b|\bunlinkSync\b|\brenameSync\b|\bcopyFileSync\b|\bcpSync\b|createWriteStream|\brmdirSync\b/,
  reseau: /\bfetch\s*\(|https?:\/\/(?!(?:www\.)?w3\.org)|["']node:https?["']|["']https?["']\)|supabase|createClient|WebSocket|net\.connect|chromium|\.goto\s*\(|PGHOST|DATABASE_URL|psql\b/i,
  proc: /child_process|\bexecSync\b|\bexecFileSync\b|\bspawnSync\b|\bspawn\s*\(|(^|[^.\w])exec\s*\(/,   // `.exec(` d'une RegExp n'en est pas un
  paieFiltre: /istPaie|PAIE_PFAD|\/\^?\(?\??lohn|lohn\|/i,
};

export function relevé() {
  const out = [];
  for (const rel of LISTE) {
    if (istPaie(rel)) { out.push({ rel, paieDatei: true }); continue; }
    const p = join(RACINE, rel);
    if (!existsSync(p)) { out.push({ rel, absent: true }); continue; }
    const zeilen = readFileSync(p, "utf8").split("\n");
    const r = { rel, n: zeilen.length };
    for (const k of Object.keys(MOTIFS)) r[k] = [];
    zeilen.forEach((l, i) => { const t = l.trim(); if (t.startsWith("//") || t.startsWith("*")) return; for (const [k, re] of Object.entries(MOTIFS)) if (re.test(l)) r[k].push(i + 1); });
    out.push(r);
  }
  return out;
}

const zl = (a) => (a.length ? (a.length > 8 ? a.slice(0, 8).join(",") + `,… (${a.length})` : a.join(",")) : "—");
export function alsText() {
  const z = ["# I154l (C) — relevé statique des 43 outils de docs/ et tests/ (+ vite.config.js)", "",
    "Engendré par `scripts/c2-gate-sweep/inventar-outils.mjs` (lecture de TEXTE seulement, aucun outil lancé). Numéros de ligne, hors commentaires.", "",
    "| outil | lignes | parcours | « src » | lit | écrit | réseau | sous-proc. | filtre paie |", "|---|---|---|---|---|---|---|---|---|"];
  for (const r of relevé()) {
    if (r.absent || r.paieDatei) { z.push(`| ${r.rel} | ${r.absent ? "ABSENT" : "PAIE (non lu)"} |||||||| `); continue; }
    z.push(`| ${r.rel} | ${r.n} | ${zl(r.parcours)} | ${zl(r.src)} | ${zl(r.lit)} | ${zl(r.ecrit)} | ${zl(r.reseau)} | ${zl(r.proc)} | ${zl(r.paieFiltre)} |`);
  }
  return z.join("\n") + "\n";
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const t = alsText();
  if (process.argv.includes("--check")) { if (!existsSync(ZIEL) || readFileSync(ZIEL, "utf8") !== t) { console.error("RELEVE.md : VERALTET"); process.exit(1); } console.log("RELEVE.md : aktuell"); }
  else if (process.argv.includes("--schreiben")) { writeFileSync(ZIEL, t); console.log(`écrit : ${ZIEL}`); }
  else process.stdout.write(t);
}
