# RAPPORT — m1/ba-18-t03-v2-1113 (M1.ba-18, t03 v2, train 37)

Base : `a/train36-1112` @ee18deeb2c (= prod 36). 0 derrière, 7 devant. `git merge-tree --write-tree origin/a/train36-1112 HEAD` : propre (rc 0).

## Ce qui est fait
1. `git revert b399182781` : c'est le revert du revert déclaré de t03 (origine m1/ba-01-36-1112 @84e8dc63d0, t03 @3c6100c241). Commit 041e43a42c.
2. k1676 ② : 2 libellés AKTION_LABEL, `problem_in_bearbeitung` « Problem in Bearbeitung » et `problem_erledigt` « Problem erledigt ». Les autres langues passent par tt().
3. Clé neuve `state:unterkunft_probleme`, droits nés avec elle. C'est l'option (b) de M2 (…b9le, …ou0f ; relecture chef-serveur-2 …ode4).
   - Migration renumérotée **20261113432590** (numéro A.mig …tgec ; l'ancien 20261112418420 n'a jamais été posé). Les 127 lignes de 418420 sont identiques (cmp). Seul ajout : le bloc ⑨, une ligne lesematrix `schreiben.unterkunft` armée. md5 7834f9f36873d44a752d0f02b59442c6.
   - Manifeste : seule la clé est renommée (commande d'A.mig, diff d'1 ligne). `db-manifest vergleich` donne 0 écart.
   - Table des droits : `docs/BA18-T03-V2-1113/DROITS-UK-PROBLEME.md`.
4. uk-droits-16 : la 9e clé est NOMMÉE. Sur ordre écrit de M2, elle est lue par ses 6 écrivains ; les 8 clés d'avant restent lues par les 15 profils Dispo. Constats ①bis (part MA) et ②bis (écriture MA : 1 ok, 4 refus 42501).
5. Les cloches du MA (problème pris en main / erledigt) visent `ziel: { tab: "profil" }`, et non `view: "profil"` (correction de interaktion.notif-ziele-existent).

## Bancs (lanceur-sur.sh @fe84f2af50, node node_modules/vitest/vitest.mjs, tentatives sortantes : 0)
Jeu : 3 656 fichiers, sans les bancs navigateur. Ce sont les 62 du balayage (ac11a7ec), x31b-bancs.txt, hotfix-*, diagnose, wortlaut-*, v10.loi*, src/lib/__tests__, rechte* avec les 13 c15, interaktion.*, sim5-*, k1676-*, unterkunft/**, verlauf/**, rejeu-t03-B (chef-36) et les lecteurs (grep) des 26 fichiers touchés. Résultat : 39 143 tests, 7 fichiers rouges, puis 1 corrigé.

Rouge → vert :
- src/__tests__/m1-ba18-t03-v2/uk-probleme-16-profile-pglite.test.js : 2/7 rouges, puis 8/8 verts (16 profils L+É, anon 42501, preuve des greffes).
- src/__tests__/m2-s-chantier/uk-droits-16-pglite.test.js : 2 rouges, puis vert.
- src/modules/verlauf/__tests__/k1676-aktionen-sprechen-sechs-sprachen.test.js ② : rouge, puis vert.
- src/__tests__/interaktion.notif-ziele-existent.test.js : rouge, puis vert.

| Rouge restant | vert sur ee18deeb2c (prod 36) ? | vert sur a5949920d9 (prod 35) ? | verdict |
|---|---|---|---|
| audit-knopf-ohne-grund | non | non | hérité (4 boutons hors t03) |
| wortlaut-532-stammdaten-fiche-pglite ⑪ | non | non | hérité (smart_konto_schreiben) |
| lauf4/banc-vergleich ② | non | non | hérité (stderr du lanceur) |
| lauf4/sceaux-morts-aucun-de-plus ② | non (10) | non (10) | hérité, même compte ; aucune entrée touchée |
| lohn/lohn2-nachweis-schirm | non | non | hérité (ref coord/train-ecrans-5 absente) |
| lauf4/liens ⑧ | oui | oui | NEUF, structurel : LIENS-PLAN.json est un fichier en aval que kette.sh refait au train. Il est vert sur b399182781^ (36 avec t03 + kette). Je ne l'écris pas à la main. |

Bancs navigateur (134, md5 7f59e4936c5a…) : à jouer par chef-preuves (M2), sur ma tête et sur la prod. Liste envoyée à M2.nav37 (…pv23).
Jeu invalide déclaré : celui de 03:15Z contenait des bancs navigateur. Il a fait 76 sortantes, toutes de Chromium vers Google, toutes refusées par le piège (…qvmf).

## Commits à l'auteur par défaut (non réécrits)
041e43a42c, 424f865e5a, b9e09f4f94. Les suivants portent M1.ba-18 <m2@bus>.

## Fichiers hors de mon périmètre
- Le revert du revert remet src/lib/backup.js, echtzeitKarte.js et kvEigen.js à l'état de t03 tel qu'il avait été fondu. Aucune ligne neuve.
- Les commentaires qui citent l'ancien numéro, dans src/lib/kvEigen.js et scripts/rechte/zurueck-auf-27-10.mjs, ne sont pas touchés.

## Question au propriétaire (M2 la pose)
Qui lit les signalements Unterkunft d'un MA ? Et lnb doit-il écrire dans « unterkunft » ? La fiche donne le détail.

## POINT D'ARRÊT
RENDU envoyé à M2.chef-37, avec copie à M2 et M1. Il reste à faire :
- attendre le OUI d'A.mig et de chef-serveur-2 ;
- obtenir la réponse du propriétaire ;
- faire jouer les 134 bancs navigateur par chef-preuves ;
- faire refaire LIENS-PLAN par kette.sh au train.
