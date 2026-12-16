# Récupération brute — FIX-COHÉRENCE (`session_01XpNVG358PoPR15HGgErv5k`)

Extraction mécanique des événements `assistant` de la session archivée (list_events, pages de 100, jusqu'à has_more false).
Rien n'a été rejoué dans src/, aucun test lancé. Les commandes sont celles de `wire_tool_inputs` (avec le `cd` du cwd) quand présent.

## Comptes
- événements assistant lus : 88
- période : 2026-12-16T04:48:56.225565Z → 2026-12-16T17:35:07.632166Z (UTC)
- Bash(lecture, ignorée) : 29
- Bash(écriture possible) : 12
- Write : 1
- heredoc cat> : 1
- actions écrites dans actions.jsonl : 13
- fichiers du dépôt sous files/ (dernière écriture complète, Write ou `cat > … <<EOF`) : 2
- fichiers hors dépôt écrits (non copiés, contenu dans actions.jsonl) : aucun
- actions venant d'un sous-agent (parent_tool_use_id) : 0

## Format de actions.jsonl
Une ligne par action, dans l'ordre : `ts`, `event_uuid`, `tool_use_id`, `tool`, `cwd`, puis selon l'outil `file_path`/`repo_path`/`content` (Write), `old_string`/`new_string`/`replace_all` (Edit), `command` (+ `heredoc_files`) (Bash), `input` (Agent).
Filtre Bash : toute commande qui peut écrire (redirection, heredoc, cp, mv, rm, sed -i, python open(...,'w'), git merge/commit/checkout/add…, node scripts/…, npm ci). Les commandes en pure lecture sont ignorées.

## Attention : files/ n'est PAS l'état final
files/ garde la dernière écriture COMPLÈTE de chaque fichier. Beaucoup ont ensuite été modifiés par des scripts python/sed dans des Bash ultérieurs (voir actions.jsonl). Mentions ultérieures dans des Bash (modification possible, ou simple git add / test) :
- `src/__tests__/kohaerenz-1216/wahre-worte-1216.test.js` : 2
- `src/lib/kohaerenz1216.js` : 1

## Commits vus (git commit dans les Bash)
- 2026-12-16T04:52:04.262822Z : (message non lisible par regex, voir actions.jsonl)

## Base et contexte
- 04:49 : `git checkout -b reprise/fix-coherence-1216` depuis le HEAD du conteneur = `reprise/planspiel-prod-1215` (d'après le message final de la session : « dépôt revenu à l'état de départ (reprise/planspiel-prod-1215 propre) »), puis `git checkout origin/reprise/lecture-integrale-1216 -- scripts/lecture/registre-pruefen.mjs docs/LECTURE-INTEGRALE.md`.
- Le lot 1 (« mots vrais » 5.1–5.4, clé `hotfix:wahre_worte_1216`) tient en 04:50–04:52 : Write de `src/lib/kohaerenz1216.js`, deux scripts python (`rep(...)`, `ins_after(...)`) lancés depuis `src/modules` qui modifient des fichiers existants, puis le banc `src/__tests__/kohaerenz-1216/wahre-worte-1216.test.js` (heredoc) retouché deux fois par python.
- 04:55 : limite d'usage (5 h). Reprise à 17:34 : conteneur recréé, rien n'avait été commité ni poussé. Aucun commit dans cette session.

## Ce qui semble manquer
- Seuls les événements `assistant` sont lus : les sorties (dont le résultat des bancs lancés vers 04:52–04:54, et le succès des `assert` des scripts python) ne sont pas là. Le message final dit « banc vert en UTC et Berlin ».
- Les scripts python de 04:51 travaillent dans `src/modules` avec des chemins relatifs : le cwd est indiqué dans chaque action.
- Aucun test ancien relu (dit par la session). Pas de rapport ni de fiche `docs/schalter/…` écrits avant la coupure, pas de régénération de manifeste (`node scripts/messung-schalter-manifest.mjs`) vue.
- Trou 04:55 → 17:34 (limite d'usage puis attente) : rien n'a été fait pendant ce temps. Pas de compactage visible.

