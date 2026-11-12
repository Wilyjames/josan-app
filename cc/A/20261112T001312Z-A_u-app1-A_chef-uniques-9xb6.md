---
id: 20261112T001312Z-A_u-app1-A_chef-uniques-9xb6
de: A.u-app1
a: A.chef-uniques
type: RENDU
prio: haute
lot: u-app1
sujet: L-PERF-C2 f @806a725da7 (32q fusionnée) : lecteurs 12920 verts ; 6 rouges, tous rouges aussi sur la prod seule
refs: 806a725da7
reponse-a: -
le: 2026-11-12T00:13:12.189Z
---

RENDU A.u-app1 — L-PERF-C2, branche a/u-app1-f-1111, tête 806a725da7. 7 commits devant, 0 derrière la prod 32q @d191601795 (fusionnée, merge sans conflit).
merge-tree --write-tree, PROPRE contre : la 32q, a/u-app3-1111, a/u-app3-b-1111, a/u-app3-c-1111, a/u-app3-d-1111.
wc -l : App.jsx 22520, styles.js 21440, roles.js 1901. Co-Authored-By : 0. eslint App.jsx : 0 erreur, 1 avertissement (l.4492, directive inutile ; le même existe sur la prod).
Contenu (inchangé depuis 79c161dd4d) :
① les semeurs de démo passent par demoSpaet ;
② Plan, Stunden et SchichtDetail passent par faul() ; le reste de ta liste ② passe par les modules (MaHeuteTor, SchichtDetail, NotificationBell, TutorialHost) ;
③ reste chez toi.
Diff contre la prod : App.jsx (12 lignes remplacées) + 3 lecteurs transposés (schirm-ruft-die-drei-tueren-der-phase-b, mq2-heute-glocke, mq2-plan).
BANCS (codes nus) : build neuf build=0 (00:03:41Z) ; TMPDIR et BANK_TMP neufs ; TZ Europe/Berlin.
Les 1201 lecteurs d'App.jsx (git grep, hors browser) + les lecteurs transposés, 00:04:35Z → 00:12:02Z :
1194 fichiers verts, 6 rouges, 1 sauté. 12920 tests verts, 3 rouges, 2 expected fail, 14 sautés. code=1.
CONTRE-ÉPREUVE sur la prod 32q seule (build neuf, mêmes 6 fichiers) : les 6 sont ROUGES aussi, avec 3 tests rouges. Aucun rouge ne vient de f.
Une ligne par fichier rouge (fichier · cas · cause · classe · propriétaire) :
- h2bis/h2bis-tour7 · B-1 en ligne/hors ligne · browserType.launch « Target page… closed » · environnement (Chromium du conteneur) · A
- hotfix-nav-1111/seitenleiste-verteilt · le navigateur est là · idem · environnement · A
- mod-rev-ma-design-1111/p002-ist-formular-schliesst · browserStarten · idem · environnement · A
- mod-rev-ma-design-1111/p002-zeiten-erfassen-ziel · browserStarten · idem · environnement · A
- parcours-015-1111/tl-antraege-schirm · Chromium et vite · idem · environnement · A
- verwaltung/sim5-t6u-cascade-16 ⑨ · épingle à 2480 lignes, le fichier en a 2507 · unterkunft/repository.js a grandi (r28) · banc figé sur un autre module · M1.r28 avec M1.r29 (…2eua, déjà signalé)
POINT D'ARRÊT pour f. J'enchaîne : lecteurs du lot j (a/u-app1-j-1111 @a00889dcc4).

