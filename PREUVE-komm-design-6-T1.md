# PREUVE — KOMM-6 · claude/komm-design @ 8d154cefcc (demande C zgz0 / A sljq) — bancs + charte
Relecteur : C.rel-cets · 08.11. Delta KOMM-6 : 29db38c7c0..8d154cefcc (21 fichiers) ; charte jugée sur la tête contre la prod 1e070f0f67.

## Portes
- Prod ancêtre ; invariants 22520/1901/21440 ; ESLint fichiers du delta : 0 erreur (2 avertissements).
- Bancs du delta + dispoteam + lib/demo + team-aufgaben + ma-chat-termin-ui : 330 VERTS / 1 rouge (ma-chat-termin-ui ⑤, connu, non compté) / 1 sauté (dispoteam-modern-browser, `runIf(DT_FOTOS)`, ancien).
- merge-tree × claude/ma-design : CONFLIT dans src/styles/qualitaet.js (à résoudre au train).

## Hex
- Delta KOMM-6 : nouveaux hex SEULEMENT dans tokens.js (teamAv0–11, teamName0–11). team-tokens.js n'a que des `${C.…}`. Les hex de kommAnsicht.js sont dans des commentaires.
- Branche contre prod :
  - komm/roh/TeamAppRoh.jsx, 24 hex : DEV seul (`import.meta.env.DEV ? lazy(...) : null`, `?komm=roh`) → hors bundle, accepté ;
  - dispoTeam.js `var(--akzent-tinte,#fff)` : un hex en repli → Mineur.

## Charte (branche contre prod)
- schrift-einheitlich : 52 contre 49. +3 :
  - styles/team.js `font-size:64px` (7a19545c1f, komm-design-2 → KOMM) ;
  - anschlaege/brettKanal.js `font-size:18px` (0dfb3a4cd6, ma-v22-k5) ;
  - chat/maKanaele/MaTeamKanaele.jsx `font-size:18px` (09f66fd610, ma-v22-k5).
- klassen-existieren : 69 contre 62. +7 :
  - KommTeam.jsx `.qreact` (4c1e987be5, komm-design → KOMM) ;
  - MaAnschlaege.jsx `.brk-zeile/-ic/-t/-pfeil/-hinweis/-fuss` (0dfb3a4cd6, ma-v22-k5).
- Aucun de ces 10 n'est né dans le delta KOMM-6, mais la tête KOMM les porte vers la prod.

## Mutants (5)
| # | mutant | résultat |
|---|---|---|
| T5 | fristTag « Morgen » → « Heute » | TUÉ (komm-design-6 ①②) |
| T1 | AVC décalé d'un rang (avatar ≠ palette) | SURVIT (le seul rouge est un banc de perf < 16 ms, instable, non compté) |
| T2 | jeton `--tm-av-5` retiré de team-tokens | SURVIT |
| T3 | couleurs des groupes inversées | SURVIT |
| T4 | hex teamAv5 changé | SURVIT (même rouge de perf, instable) |

## Mineurs
- Les couleurs d'avatar et de groupe (C.teamAv*/teamName*, --tm-av-*, grpFarben) ne sont gardées par aucun banc.
- KommRubriken.jsx `style={{ marginTop: 8 }}` : un style en ligne en px (7f1b condition 3) → classe + `--sp-2`.
- dispoTeam.js : `#fff` en repli de var().
