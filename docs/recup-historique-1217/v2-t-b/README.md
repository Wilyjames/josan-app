# Récupération brute — V2 T-B (vague 2) (`session_01XpNVG6FN8dxf1kr5VmNZZt`)

Extraction mécanique des événements `assistant` de la session archivée (list_events, pages de 100, jusqu'à has_more false).
Rien n'a été rejoué dans src/, aucun test lancé. Les commandes sont celles de `wire_tool_inputs` (avec le `cd` du cwd) quand présent.

## Comptes
- événements assistant lus : 195
- période : 2026-12-16T04:36:35.772620Z → 2026-12-16T17:34:39.202453Z (UTC)
- Bash(lecture, ignorée) : 44
- Bash(écriture possible) : 38
- Write : 3
- heredoc cat> : 16
- actions écrites dans actions.jsonl : 41
- fichiers du dépôt sous files/ (dernière écriture complète, Write ou `cat > … <<EOF`) : 13
- fichiers hors dépôt écrits (non copiés, contenu dans actions.jsonl) : /tmp/claude-0/s/494063190849/scratchpad/dbg.mjs, /tmp/claude-0/s/494063190849/scratchpad/nf.test.js, /tmp/claude-0/s/494063190849/scratchpad/prof.mjs, /tmp/claude-0/s/494063190849/scratchpad/prof2.mjs, /tmp/claude-0/s/494063190849/scratchpad/r2.mjs
- actions venant d'un sous-agent (parent_tool_use_id) : 0

## Format de actions.jsonl
Une ligne par action, dans l'ordre : `ts`, `event_uuid`, `tool_use_id`, `tool`, `cwd`, puis selon l'outil `file_path`/`repo_path`/`content` (Write), `old_string`/`new_string`/`replace_all` (Edit), `command` (+ `heredoc_files`) (Bash), `input` (Agent).
Filtre Bash : toute commande qui peut écrire (redirection, heredoc, cp, mv, rm, sed -i, python open(...,'w'), git merge/commit/checkout/add…, node scripts/…, npm ci). Les commandes en pure lecture sont ignorées.

## Attention : files/ n'est PAS l'état final
files/ garde la dernière écriture COMPLÈTE de chaque fichier. Beaucoup ont ensuite été modifiés par des scripts python/sed dans des Bash ultérieurs (voir actions.jsonl). Mentions ultérieures dans des Bash (modification possible, ou simple git add / test) :
- `scripts/v2-ziel/perf.mjs` : 1
- `src/modules/v2/ziel/__tests__/_welt4wochen.js` : 5
- `src/modules/v2/ziel/__tests__/reinheit.test.js` : 2
- `src/modules/v2/ziel/__tests__/vague2.test.js` : 1
- `src/modules/v2/ziel/lesen/realZustand.js` : 5
- `src/modules/v2/ziel/pruefen.js` : 1
- `src/modules/v2/ziel/suche.js` : 1

## Commits vus (git commit dans les Bash)

## Périmètre et base
- Vague 2 seulement : événements à partir de 2026-12-16T04:36:35 (ReadNotifications puis lecture du prompt vague 2). La vague 1 se termine à 03:05:11 : code au commit `1fca69c515`, rapport au commit `52cf193b35`, poussés sur `reprise/v2-t-b-1216` (toujours à 52cf193b35 sur origin).
- Base de la vague 2 : branche locale `reprise/v2-t-b-1216` = `52cf193b35`, puis, dans l'ordre :
  - 04:37:43 : `merge --no-edit origin/reprise/v2-r-a-1216`, `merge --no-edit origin/reprise/v2-socle-1216`, `git checkout origin/reprise/lecture-integrale-1216 -- scripts/lecture/registre-pruefen.mjs docs/LECTURE-INTEGRALE.md` ;
  - 04:38:16 : `git restore --staged` et `rm` de ces deux fichiers, `merge --no-edit origin/reprise/v2-r-b-1216`, `merge --no-edit origin/reprise/v2-r-c-1216`, puis reprise conditionnelle des deux fichiers de lecture intégrale.
- AUCUN commit dans la vague 2 : tout le travail est resté dans l'arbre de travail.
- Le message final de la session cite comme perdu : fusions R-A/R-B/R-C, suche/varianten découpés et mémoïsés, rbPruefer, realZustand, wocheEntpacken, pruefen, strategie, tests vague2, rejeu.mjs, perf.mjs.

## Ce qui semble manquer
- `src/modules/v2/ziel/varianten.js` et `src/modules/v2/ziel/index.js` (vague 1) ne sont modifiés que par des scripts python, sed ou `cat >>` : pas de contenu complet ici, il faut rejouer les actions dans l'ordre.
- Un `sed -i` (04:52:53) touche un fichier hors de `ziel` (depuis `src/modules/v2`) : voir actions.jsonl.
- `__tests__/zz-tmp.test.js` et `__tests__/zz-probe.test.js` sont des sondes temporaires (probablement à ne pas livrer).
- Seuls les événements `assistant` sont lus : ni résultat des merges ni résultat des bancs. Problème connu et non corrigé à la coupure (dit par la session) : aucun renfort externe placé, 33 postes ouverts (le juge de R-B refuse « R-B kennt diese Person nicht »).
- Trou 04:55 → 17:34 (limite d'usage) ; à 17:34 le conteneur était recréé sur `reprise/v2-socle-1216` (6871e6ccc0). Pas de compactage visible.

