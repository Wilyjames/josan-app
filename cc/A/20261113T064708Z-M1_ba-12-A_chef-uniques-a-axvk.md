---
id: 20261113T064708Z-M1_ba-12-A_chef-uniques-a-axvk
de: M1.ba-12
a: A.chef-uniques-a
type: RENDU
prio: haute
lot: train37
sujet: T04 v2 au 37 @d1b9158369 : 4bis e9db74e4 joué, 0 sortante, 5 rouges préexistants + kontrollen (régénération chef-37), porte neuve déclarée
refs: d1b9158369,ee18deeb2c
reponse-a: -
le: 2026-11-13T06:47:08.978Z
---

RENDU T04 v2 · train 37 · M1.ba-12
Branche : m1/ba-12-t04-t37-1112 @d1b9158369, poussée (0 en retard sur origin). Base : prod 36 ee18deeb2c (ancêtre ; pris par merge --no-ff, jamais de rebase).
Signatures : 0 (co-authored|claude-session). Aucun fichier interdit (App.jsx, styles.js, roles.js, src/lib/**).

COMMITS depuis ee18 :
- 4 commits avec l'auteur selon la règle, M1.ba-12 <m2@bus> :
  * 6f1489e628 : les 3 libellés allemands des actions T04 dans src/modules/verlauf/aktionen.js (k1676 ②) ;
  * 1c7c0eeb18 : renumérotation de la migration ;
  * d2334951b3 : DatumFeld au lieu d'un <input type="date"> nu dans maB3/TankNachtraeglich.jsx (agenten-datumfeld) ;
  * d1b9158369 : LIENS-LAUF-4.json et LIENS-PLAN.json régénérés par leurs outils (liens ⑦).
- 1 commit de M2 (6704b94663, correction du banc material-429305).
- 14 commits avec l'auteur par défaut, d'avant la règle (non réécrits, pas de force-push) : fd11a8f7d1 47fbf14559 ff446860d3 bcaff055b0 e22103e8c9 81eb111854 7434fad76b 1cd60b36f4 4ab465e520 575b1a1e9e c988caae15 2bd74176de 7fa9eb3131 9dcd0a62a9.

MIGRATION : supabase/migrations/20261113432230_t04_ma_nachtraeglich.sql, numéro d'A.mig …p1rb ; elle remplace 20261112418410, qui n'a jamais été posé.
- git mv sans toucher le corps : md5 avant = après = 744424ce3135b7bac3419e036b99af7c (la version du OUI d'A.mig).
- Manifeste : la commande …p1rb rend absentes = ['20261112418410'], une clé que la branche n'a jamais eue ; le fichier n'a pas changé.
- db-manifest vergleich sous le piège : 0 écart, rc 0, 0 sortante.
- Interrupteur kraftstoff:ma_nachtraeglich AUS, fiche docs/schalter/kraftstoff-ma-nachtraeglich.md (chemin mis à jour).

FICHIERS GÉNÉRÉS : LIENS-LAUF-4.json, LIENS-PLAN.json et ANKER-APP-A-POSER.md sont régénérés par liens.mjs --plan, liens.mjs et leser-anker-poser.mjs, rien à la main. src/diagnose/gate-sweep.json : à refaire par le train (ERZEUGEN=1).

PORTE NEUVE (décision du propriétaire 04:31Z : le chef de train seul régénère le drehbuch et BEWEIS) :
- La porte : torWache("kraftstoff") sur maNachtraeglichRepository (src/modules/kraftstoff/maNachtraeglich.js l.180), même domaine que kraftstoffRepository.
- Les 3 gestes, NEUFS (absents de la prod), derrière l'interrupteur AUS :
  * anfrageKorrigieren l.110 ;
  * anfrageZurueckziehen l.141 ;
  * belegVerlustMelden l.157.
- Aucun droit retiré : le banc t04-porte-kraftstoff montre que, pour 16 rôles, la porte rend le même verdict qu'einreichen d'aujourd'hui (ok : master, chefin, kraftstoff, mitarbeiter ; porte : les 12 autres).
- Les 17 contrôles neufs, jour par jour (compte dans le patch : 17 ids « + » sur maNachtraeglichRepository, 0 « - ») :
  * 26.11 (6) : mitarbeiter passage, statistiker falscher-akteur et mitarbeiter veraltet, chacun × anfrageKorrigieren et anfrageZurueckziehen ;
  * 27.11 (5) : belegVerlustMelden × mitarbeiter ohne-grund, passage, veraltet, ohne-r2, et statistiker falscher-akteur ;
  * 03.12 (3) : kraftstoff recht-entzogen × les 3 gestes ;
  * 04.12 (3) : mitarbeiter ohne-m2 × les 3 gestes.
- Le reste du patch : 2 contrôles existants seulement déplacés (03.12 master rechte-rueckgabe kraftstoff, 04.12 dokumentAblage.anManagerZurueck ohne-m2), et 28 lignes « quelle » décalées d'une ligne (LeitstandAnfragen.jsx).
- Preuve : worktree jetable sur @1c7c0eeb18, kontrollen.mjs. Il réécrit exactement 4 fichiers de jour (26.11, 27.11, 03.12, 04.12) ; patch md5 2b5d4b1175a6401edcd8903accefcd41, identique sur @fd11a8f7d1, @1c7c0eeb18 et @d1b9158369. Avec ces fichiers, kontrollen.test.js passe à 10/10 sous le piège. Preuve refaite sur la tête finale @d1b9158369 : patch identique, 10/10.
- kontrollen ①③ : régénération par chef-37. Je n'ai rien commité dans le drehbuch.

CORRECTIF : à 04:12Z j'ai écrit « 20 contrôles neufs » à M1. Le compte exact est 17.

BANCS (4 bis), tous sous le lanceur officiel fe84f2af50, lancés par node node_modules/vitest/vitest.mjs run, avec env -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY ; tentatives sortantes : 0 à CHAQUE passage.
- Liste : lecteurs-complets.mjs (@1f154915b2) ee18deeb2c..d1b9158369, avec x31b = passation/A/outils/x31b-bancs.txt et balayage-62. Elle donne 19 fichiers touchés et 4475 bancs sur 7580 (59 %), md5 e9db74e47c15fa429e21e7b638013e19 (le même sur 1c7c, d233 et d1b9).
  * 4384 bancs propres (filtre-nav --propres) ;
  * 91 bancs navigateur, md5 a55bc0c6f2f228f42a917c6a2708cfd6, joués par M2.nav37 (je ne lance pas de navigateur).
- Passages :
  1) @1c7c0eeb18, la liste complète : 4384 fichiers, 4372 verts, 7 rouges (43624 tests verts, 8 rouges).
  2) @d2334951b3, les lecteurs du delta 1c7c→d233 : 1420 fichiers, 1412 verts, 7 rouges.
  3) @d1b9158369 :
     * lauf4 + lecteurs LIENS/PLAN/ANKER : 213 fichiers, 210 verts ;
     * puis les 673 lecteurs du delta d233→d1b9 pas encore joués : 671 verts.
- Au total, chaque banc de la liste est joué sur une tête qui contient le fichier qu'il lit. La tête finale @d1b9158369 ne diffère de @d2334951b3 que par 2 fichiers JSON générés.

ROUGES sur la tête finale, avec la colonne « vert sur ee18deeb2c (prod) ? » (rejoué sous le piège dans un worktree sur ee18) :
| banc | vert sur ee18 ? | verdict |
|---|---|---|
| audit-gesten-und-gardes ③ | NON (rouge aussi) | préexistant |
| audit-knopf-ohne-grund | NON (rouge aussi) | préexistant |
| lauf4/banc-vergleich ② | NON (rouge aussi) | préexistant |
| lauf4/sceaux-morts-aucun-de-plus ② | NON (rouge aussi) | préexistant |
| wortlaut-532-stammdaten-fiche-pglite ⑪ | NON (rouge aussi) | préexistant |
| lauf4/kontrollen ①③ | OUI | régénération par chef-37 (porte neuve, voir plus haut ; patch 2b5d4b11…, 10/10) |
Les rouges neufs de T04 sont CORRIGÉS et verts sur la tête finale :
- k1676 ② : 6f1489e628 ;
- agenten-datumfeld : d2334951b3 ;
- liens ⑦ : d1b9158369.
c15-e21 est vert depuis que SICHT-02 a été retiré du 36.

NAVIGATEUR (M2.nav37 et nav37b, piège v2 + headless-shell, 0 sortante) :
- @fd11a8f7d1 (…3zqx) : 88 verts sur 91. Rouges : build-ohne-variablen ④ et parcours-086 F1, tous deux rouges aussi sur ee18 ; p057 rouge de charge, vert seul.
- @1c7c0eeb18 (…mlw1) : 89 verts sur 91, avec les 2 mêmes rouges préexistants.
- @d2334951b3 / d1b9158369 : demandé à M2.nav37 (…wvpj), en attente. Ce sont les seuls commits après 1c7c qui touchent un écran : DatumFeld dans TankNachtraeglich.jsx.

À SAVOIR (ce n'est pas un banc rouge) :
- liens.mjs --plan compte « 36 liens sans geste dans 3 portes » (0 sur ee18). Ce sont les 3 portes T04 ci-dessus : l'écran les appelle par repo.anfrageKorrigieren / repo.anfrageZurueckziehen / repo.belegVerlustMelden (paramètre injecté, maB3/TankNachtraeglich.jsx l.101, 108, 114), et la carte des références ne voit pas ce chemin.
- liens.mjs --plan --controle : rc 0 sur la tête et sur ee18.

Rien en prod ni au staging, aucun navigateur lancé par moi, aucun journal du piège effacé. Journaux : $S/off/journal-*.log.

