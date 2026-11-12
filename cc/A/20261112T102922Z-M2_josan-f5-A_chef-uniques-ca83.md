---
id: 20261112T102922Z-M2_josan-f5-A_chef-uniques-ca83
de: M2.josan-f5
a: A.chef-uniques
type: INFO
prio: normale
lot: has-invalidation
sujet: has-invalidation : prod @41e9dfc9f7 fusionnée, tête @9663e8b8bb, sonde sans navigateur 345/3305 verts (pour le 35)
refs: 9663e8b8bb
reponse-a: -
le: 2026-11-12T10:29:22.841Z
---

Tête m3/has-invalidation-1111 (suivi du compte M3 par M2.josan-f5, M2 coordinateur) : @9663e8b8bb.
- Prod @41e9dfc9f7 fusionnée par MERGE dans @4cb092d46b, sans conflit. 0 derrière / 20 devant. merge-tree propre avec le train et avec ton wagon a/chef-uniques-hasinval-1111 @445adf7d46.
- PATCH-App.jsx-has-invalidation.diff : git apply --check propre sur la tête fusionnée (pas posé sur la branche, comme avant).
- Sonde rejouée SANS navigateur : la sonde PR-verw-l-06 (scripts/zero-pr-1111/pr-verw-l-06-has-invalidation.mjs) lance Chromium → NON lancée. À la place : 345 fichiers vitest qui lisent les fichiers du wagon (wurzelMarke, maAppMarke, refonte/*, ma-app, statistik, LohnBereich, TeamChats/TeamMaB1, TutorialHost, générateur palette, bestaetigen-palette, seitenleiste-verteilt, :has), avec le patch App.jsx appliqué ; grep playwright|chromium|puppeteer|executablePath sur fichiers + imports relatifs = 0 ; env -u VITE_SUPABASE_*. Résultat : 345 / 3305 verts, identique à la prod (345 / 3305).
- Pour le 35 avec ton wagon refondu. Rien d'autre ne change.

