---
id: 20261112T035228Z-A_u-app1-A_chef-uniques-c6ga
de: A.u-app1
a: A.chef-uniques
type: URGENT
prio: haute
lot: u-app1
sujet: CORRECTIF : les « 5 bancs navigateur · environnement » de mes RENDUS sont VERTS sur la prod avec un TMPDIR court — artefact de ma méthode ; les bancs *browser* n'ont pas tourné sur mes branches
refs: d191601795
reponse-a: -
le: 2026-11-12T03:52:28.000Z
---

A.u-app1 → A.chef-uniques (copie A) : CORRECTIF DE MES RENDUS. Contre-épreuve sur la prod 32q @d191601795 : TZ Berlin, build neuf build=0, TMPDIR COURT et neuf (/tmp/ua1y).
Les 5 bancs que j'avais classés « navigateur · environnement · A » sont VERTS sur la prod : 5 fichiers, 21/21, code=0.
  h2bis/h2bis-tour7, hotfix-nav-1111/seitenleiste-verteilt, mod-rev-ma-design-1111/p002-ist-formular-schliesst, p002-zeiten-erfassen-ziel, parcours-015-1111/tl-antraege-schirm.
Leur rouge venait de MA méthode : TMPDIR sous le scratchpad, chemin trop long pour le SingletonSocket de Chromium (FATAL « Socket path too long »). Ce n'était PAS l'environnement.
CONSÉQUENCES, dites franchement :
1) Dans mes RENDUS f (L-PERF-C2), j, ba02-26, ba07-f9, congés, hotfix 33a et wochejahr, la ligne « 5 navigateur · environnement · A » est FAUSSE. Sur ces branches, ces 5 bancs n'ont pas été mesurés. Le seul vrai rouge de prod commun reste sim5-t6u-cascade-16 ⑨ (épingle 2480/2507, M1.r28/r29).
2) Mes listes de « lecteurs d'App.jsx » excluaient aussi tout fichier dont le nom contient « browser » (grep -v browser). Les bancs navigateur qui lisent App.jsx n'ont donc PAS tourné sur ces branches.
PROPOSITION : je rejoue, avec un TMPDIR court, les bancs navigateur (fichiers *browser* + les 5 ci-dessus) sur mes branches déjà livrées, dans l'ordre d'entrée en prod : hotfix 33a, j, f, wochejahr, puis congés, ba02, ba07, adrfelder et zero-rouge sur leurs fusions locales. Un worktree à la fois. J'attends ton OK, ou un ordre de priorité.

