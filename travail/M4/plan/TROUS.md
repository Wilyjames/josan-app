# TROUS trouvés par le contrôle de couverture (M4, 14.11) — à placer dans le programme

Contrôle : chaque branche / interrupteur des listes de l'audit cherché par son nom dans PLAN-1..4. Absents ci-dessous.
Beaucoup sont des copies ou d'anciennes versions d'une branche déjà planifiée : il faut le PROUVER (même contenu : `git diff a b --stat`, ancêtre : `git merge-base --is-ancestor`), sinon l'ajouter.

## A. M5 — branches finies absentes des plans (19)
a/chef-uniques-magold-1111, a/g13-demo-1112, a/l-audit-lohn-2-1111, a/l-audit-lohn-3-1111, a/l-refus-7-1111, a/l-refus-9-1111, a/u-app1-lotc-fusion-1111, a/u-app3-fzteam-1112, m1/ba-01-eslint-profil-1112, m2/a2-partiels-mineures-1113, m2/audit-parcours-1111, m2/design-stamm5-refus-1112, m2/fautes-app-nw-1112, m2/filtre-nav-1112, m2/fix-plansperre-client-1111, m2/koepfe-schluessel-1112, m2/preuve-34-ensemble-1112, m2/zero-lohn-lib-1111, m4/r-paie-a7-39-1114

## B. M5 — branches citées par des ordres, hors de tout découpage, jamais jugées (54)
a/chef-uniques-t38-klassen-1112, a/chef-uniques-t38r16-36-1112, a/l-revue-a-1111, a/u-app1-material46-1111, a/zero-rouge-1112, m1/a2-gestes-drehbuch-38-1113, m1/a3-lib-38-1113, m1/audit-ba14-1112, m1/ba-01-edge-version-1112, m1/ba-01-ma-1111, m1/ba-01-ma-browser-1112, m1/ba-01-ma-propre-1112, m1/ba-02-t06-train35-1112, m1/ba-04-arbeitsunfall-36-1112, m1/ba-08-admin-1111, m1/ba-09-komm-1111, m1/ba-11-fz-1112, m1/ba-12-nach32-train35-1112, m1/ba-14-p099-garde-1112, m1/ba-14-p099b-garde-1112, m1/ba-15-g20-1112, m1/ba-15-t48-train35-1112, m2/a2-droits-a8-1114, m2/audit-flotte-1111, m2/audit-komm-1111, m2/audit-lohn-1111, m2/audit-material-1111, m2/audit-plan-1111, m2/audit-transverse-1111, m2/audit-unterkunft-projekte-1111, m2/audit-verwaltung-1111, m2/chef-preuves-1111, m2/chef-profils-2-1111, m2/css-wm-tage-leiste-1112, m2/fix-ein-tage-date-1111, m2/fix-harnais-p011-p081-1111, m2/fix-link-kopieren-garde-1111, m2/fix-p021-build-env-1111, m2/fix-p085-push-premisse-1111, m2/fuehrerschein-maske-1112, m2/koepfe-direkt-1112, m2/outil-nz0r-1112, m2/p-dispo-f-1111, m2/p-off-l-1111, m2/p-off-l-1112, m2/q6-je-konto-1112, m2/reste-partiel-1112, m2/s-wagons37b-1113, m2/schalter-fiches-1112, m2/verw-c-konflikt-1112, m2/wagon-p050-konto-1111, m2/zero-p081-1-banc-1111, m2/zero-preuve-gf-c-12-profils-1111
(+ le patch a/R24-01-baustelleCascade-attend-a-l-f12.patch s'il existe comme fichier)

## C. M4 — 2
fix/cockpit-k10-kompass-name-lnf, sim5/essai-cloud-sonnet5

## D. M3 — lots et branches de la découpe absents (22)
m3/t36-w1-37-1113 (T36 W1 Speicher : LOT FINI, absent des 4 plans), m3/t36-w2-37-1113-wip, m3/t36-w2-38-1113-wip, m3/css-cibles-1111, m3/css-cibles-modules-1111, m3/t46-1112, m3/t50-38-voie-i-1113, m3/d13-sim5-39-1114, m3/d15-rendu-39-1113, m3/paie-39-d13-1113-wip, m3/paie-rouges-38-1113, m3/t28-37-1113, m3/t28-38-1113, m3/t31-37-1113, coord/essai-train-ma-5, coord/h3-gate-gf1, coord/hotfix-schicht-mi5-t23, coord/l4-k2-rejeu, coord/preuves-mae, coord/refonte-fix-a3, coord/refonte-fix-b3, coord/train21-wip
Détail des fonctions : /tmp/claude-0/-home-user-josan-app/650e19a6-a0cb-5dcc-b172-ea896d88bdda/scratchpad/bus/travail/M3/tri/TRI-lnp3.md, TRI-lohnein.md, TRI-t40e5.md (lignes « À REPRENDRE »).

## E. Interrupteurs de la section F absents des plans
anschlaege:nur_besetzte_rollen (clé de fiche sans code en prod) ; à confirmer « déjà allumés / à défaut an » : e42_40, ln:unterschrift_server, push:abo_erinnerung, bestaetigung:erinnerung_ep_server, app_state_ma_schalter, app_state_matrix_schalter.

## F. Décisions de la passation du 10.11 jamais posées au propriétaire
Mietmaterial (vue Buchhaltung pour la Lohnbuchhaltung ? montants au Personalbuch ?) ; fuites F1–F4 lot J (bascule profil par profil) ; statistiques D1, D3–D6 ; historique de groupe d'un membre ré-ajouté ; « sans fonction = Helfer » à confirmer.
- M-1 (a2-droits, 14.11) : sous josan.intern = on, le Wochenplan écrit schicht_zeilen alors qu'arbzg_tor_faellig rend faux → l'ArbZG ne verrait jamais le plan réel. ArbZG ÉTEINT, donc aucun blocage. À trancher par le propriétaire AVANT tout allumage d8:arbzg_zeilen.
- APRÈS LE 43 (14.11, M4) : instantanés docs/AUTOPILOT avec des noms de personnes (~452 000 occurrences) → purge éventuelle à programmer comme item, avec accord du propriétaire ; aucun nouveau nom ne doit entrer d'ici là.
- APRÈS LE 43 (14.11, M4) : en prod, 13 des 16 clés chat:konv:* contiennent probablement des noms (lecture par comptage, rien d'affiché) → changement de forme des clés = migration à programmer, avec accord du propriétaire ; P70 garde la forme actuelle.
- APRÈS LE 43 (14.11, M4) : monde de démonstration VT2609 (27 noms, 959 occurrences dans 188 fichiers, 3 bancs dont le sujet est un nom). Si ces noms sont de vraies personnes : item neuf (DIAG + une fenêtre de bancs, noms d'essai inventés), avec accord du propriétaire. B12 au 41 reste le texte du plan.
- APRÈS LE 43 (14.11, M4) : un prénom en clair dans src/modules/chat/components/DispoChatFaeden.jsx l.30 et l.56 (en prod depuis le 04.09). Exception : si RAPPELS modifie déjà ce fichier dans un item du programme, il remplace le prénom dans le même commit (pas d'item neuf, pas de changement de train).

## Ajouts 12:03Z (M4, DÉCIDÉ : après 43, hors train)
- K-CHAT-1 : chat_ungelesen_tabellen (migration 20261111423230) compte `autor_id <> auth.uid()`. Un auteur supprimé (NULL) n'est donc pas compté, alors que le client le compte (K4, S-KOMM-22). La pastille groupée sous-compte. Trouvé par RAPPELS. N'est dans aucun item : à traiter après 43 (correctif SQL `autor_id is distinct from auth.uid()` par A.mig, avec banc).
- L3-TICK : le navigateur ne lit pas l'âge du dernier tick si le cron s'arrête. Relevé par A.mig. Risque côté client : à traiter après 43.
- B12-LIBELLÉS (après 43) : 5 libellés de rôle pris pour des personnes (Inhaber, Teamleitung, Statistik, Projektmanagement, LN-Management) et « Mitarbeiter 1 » sont dans des colonnes de personne des données de B12 1/2 et 2/2. À remplacer par des pseudonymes de forme humaine, avec les 27 noms VT2609. Règle n°159.
- A11Y-TABBAR (après 43) : .tabbar (styles.js l.805, C.slate2) mesure un contraste de 2,4 à 2,6:1, sous le minimum. Hors plan. Une ligne de styles.js. Mesure faite par A11Y-TUTO.
- B4-CLÉ (après 43) : DATENCENTER B4 @6d68923b57 calcule une empreinte FNV sans clé (« fakt » sans ids). Une empreinte à clé demande un calcul côté serveur, donc une migration (A.mig). À traiter après 43.
- P106-KARTEN (après 43) : la part 2 de P106 (cartes Rückgabe / Nachweise) reste inerte au 42 (option c). Il faut une porte pure côté material. Vu par CTRL et RAPPELS.
- P068-AZK (après 43, PRIORITÉ HAUTE) : en AZK-Korrektur, « 7:30 » n’est pas grisé et 7 est réservé (banc preuves-1111/p068-azk-ungueltig, rouge aussi en prod 86cba9abef). Dans aucun item 40–43. Règle des trains : il n’entre pas hors programme. Premier item après 43, couloir paie (M3), clé AUS, quatre yeux paiea39. Avant cela, M4 vérifie en lecture seule (les fenêtres ne lisent jamais la prod) si des corrections AZK invalides existent déjà dans les données, sans rien corriger par SQL.
- QUESTION PROPRIÉTAIRE · teamleiter → sonder.verdienst_je_person (lecture prod M4, 12:42Z, sans nom) : aucune migration ne le donne. En prod, le droit a été allumé par l'écran des droits par un compte administrator, le 30.10 à 11:29:46Z, éteint à 11:30:06Z, puis rallumé à 11:30:57Z. Il est toujours là. Cela contredit la décision du 27.10 (« Lohn ist Lohn-Rolle »), mais c'est un geste d'administrateur postérieur, peut-être voulu. On ne retire RIEN sans la réponse du propriétaire. Si c'est un retrait : par l'écran des droits, avec le geste G n°54 (Teamleiter).
