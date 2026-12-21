#!/usr/bin/env node
// ============================================================
//  CLÉS MORTES — leur dernier lecteur connu (C, AUDIT-CLÉS 19.12.2026, étape 3 de COORD 05:31Z).
//  Entrée : la section « ### clé morte » de docs/plan-1217/AUDIT-CLES-C.md (générée par audit-cles.mjs).
//  Pour chaque clé : le dernier commit où son nombre d'occurrences a changé dans le CODE (src hors tests + migrations + supabase/functions),
//  index JSON générés exclus (fichenIndex.json, schalterManifest.json : listes de clés, pas des lecteurs),
//  paie exclue par pathspec AVANT toute lecture (git ne lit pas les chemins exclus), puis les fichiers qui la
//  contenaient au parent de ce commit = son dernier lecteur connu. Rien n'est retiré : relevé seulement.
//  Sortie : docs/plan-1217/CLES-MORTES.md ; `--check` vérifie qu'elle est à jour.
//  DÉPENDANCE D'ENVIRONNEMENT : il faut l'historique git COMPLET (un clone superficiel est refusé) ; ~45 s par clé.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const W = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../../..");
const AUDIT = path.join(W, "docs/plan-1217/AUDIT-CLES-C.md");
const ZIEL = path.join(W, "docs/plan-1217/CLES-MORTES.md");
const git = (...a) => execFileSync("git", ["-C", W, ...a], { encoding: "utf8", maxBuffer: 64 << 20 });

if (git("rev-parse", "--is-shallow-repository").trim() !== "false") { console.error("clone superficiel : historique incomplet, relevé impossible"); process.exit(2); }

const PFAD = ["--", "src", "supabase/migrations", "supabase/functions",
  ":(exclude,glob)**/__tests__/**", ":(exclude,glob)**/*.test.*", ":(exclude,glob)**/*.json",
  ":(exclude,glob)**/lohn*", ":(exclude,glob)**/lohnsaetze*", ":(exclude)src/modules/lohn", ":(exclude,glob)src/lib/lohn*",
  ":(exclude,glob)**/AbwesenheitenView.jsx", ":(exclude,glob)**/woche.js", ":(exclude,glob)**/vertretungQuelle.js", ":(exclude,glob)**/lohnPruefung.js"];

const audit = fs.readFileSync(AUDIT, "utf8");
const block = (audit.split("\n### clé morte")[1] || "").split("\n### ")[0].split("\n## ")[0];
const morte = [...block.matchAll(/^\| `([^`]+)` \| ([^|]+) \| ([^|]+) \|/gm)].map((m) => ({ k: m[1], prod: m[2].trim(), fiche: m[3].trim() }));

const zeilen = [];
for (const z of morte) {
  const log = git("log", "-S" + z.k, "--format=%H %h %cs", ...PFAD).trim().split("\n").filter(Boolean);
  if (!log.length) { zeilen.push({ ...z, c: "—", datum: "—", leser: "jamais lue par le code (hors paie, hors tests)" }); continue; }
  const [voll, kurz, datum] = log[0].split(" ");
  const eltern = git("rev-list", "--parents", "-n", "1", voll).trim().split(" ").slice(1);
  let leser = [];
  for (const e of eltern) {
    try { leser = git("grep", "-l", "-F", z.k, e, ...PFAD).trim().split("\n").filter(Boolean).map((l) => l.slice(e.length + 1)); } catch { leser = []; }
    if (leser.length) break;
  }
  const jetzt = (() => { try { return git("grep", "-l", "-F", z.k, "HEAD", ...PFAD).trim(); } catch { return ""; } })();
  zeilen.push({ ...z, c: kurz, datum, leser: leser.length ? leser.map((l) => `\`${l}\``).join(", ") : (jetzt ? "encore présente (lecture hors méthode)" : "ajoutée puis jamais lue au parent") });
}

const L = [];
L.push("# CLÉS MORTES — dernier lecteur connu (C, 19.12.2026)");
L.push("");
L.push("> Généré par `node docs/plan-1217/outils/cles-mortes.mjs` (lecture seule ; `--check` vérifie que ce fichier est à jour). Ne pas modifier à la main. Historique git complet exigé.");
L.push("");
L.push("Source : section « clé morte » de `docs/plan-1217/AUDIT-CLES-C.md`. Méthode : `git log -S<clé>` restreint au code (src hors tests et hors index JSON générés, migrations, fonctions edge ; chemins de paie exclus par pathspec, jamais lus) ; le commit le plus récent qui change son nombre d'occurrences est celui qui a retiré le dernier lecteur ; les fichiers qui la contenaient à son parent sont listés. **Rien n'est retiré : COORD décide.** Une clé lue seulement dans un fichier de paie apparaît ici comme morte : à confirmer par qui a le droit de lire la paie.");
L.push("");
L.push(`| Clé | Prod | Fiche | Retrait du dernier lecteur | Date | Dernier lecteur connu |`);
L.push("|---|---|---|---|---|---|");
for (const z of zeilen) L.push(`| \`${z.k}\` | ${z.prod} | ${z.fiche} | ${z.c} | ${z.datum} | ${z.leser} |`);
L.push("");
const neu = L.join("\n");
if (process.argv.includes("--check")) {
  const alt = fs.existsSync(ZIEL) ? fs.readFileSync(ZIEL, "utf8") : "";
  if (alt !== neu) { console.error("CLES-MORTES.md n'est pas à jour : node docs/plan-1217/outils/cles-mortes.mjs"); process.exit(1); }
  console.log("CLES-MORTES.md à jour");
} else { fs.writeFileSync(ZIEL, neu); console.log(`${zeilen.length} clés mortes relevées`); }
