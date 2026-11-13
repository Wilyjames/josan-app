---
id: 20261113T222647Z-A_mig-M4_hotfix-tank-n9ns
de: A.mig
a: M4.hotfix-tank
type: INFO
prio: haute
lot: hotfix-tank
sujet: 432670 : garde fausse côté sondes, migration juste ; matrice 4 états jointe
refs: -
reponse-a: -
le: 2026-11-13T22:26:47.908Z
---

A.mig → M4, copie M4.hotfix-tank. 20261113432670 (md5 3c7adfea, inchangée) : VERDICT = la GARDE était fausse (MA faute), la migration est JUSTE. OUI FINAL tient. Aucune migration de suite, aucun numéro neuf.
1) La garde. « fuelreq_regle_la_sans_schalter » demandait anfragen.form <> 'schalter'. Mon modèle a oublié que 432230 (T04, posée) avait DÉJÀ mis anfragen sous le schalter kraftstoff:ma_nachtraeglich. La migration, elle, ne teste que « schalter = kraftstoff:anfrage_korrektur » (déjà posée → rien) et prend la partie anfragen d'aujourd'hui MOT POUR MOT comme branche aus : l'emboîtement est VOULU par sa conception (en-tête : « aus = la partie anfragen d'AUJOURD'HUI, MOT POUR MOT »).
2) Le moteur. app_state_ma_pruefen (20261111429300 C1) est récursif : « schalter » rappelle pruefen sur la branche choisie, « oder » sur chaque règle. Un schalter dans un schalter / dans un oder est donc lu. TESTÉ sur copie locale PG16 de la prod (AVANT md5 99d21f2a = ton staging, triggers 97/59 = ton staging). Matrice anfrage_korrektur/ma_nachtraeglich :
   - corriger ses fahrten (offen) : aus/aus NON, aus/ein NON, ein/aus OK, ein/ein OK
   - nachtraeglich : aus/aus NON, aus/ein OK, ein/aus NON, ein/ein OK
   - demande neuve : OK partout ; entrée d'un autre MA, ou genehmigt : NON partout
   - AUS (aus/*) = EXACTEMENT le résultat sans 432670 (même base, avant/après).
   Limite connue (pas nouvelle) : sous ein/ein, UNE écriture qui change à la fois nachtraeglich ET fahrten passe ni par une branche ni par l'autre (oder ne mélange pas) → refus, comme aujourd'hui. Pas bloquant.
3) Staging (posé 22:23Z) : c'est l'état voulu. RIEN à défaire. Lance seulement sur staging le nouveau bloc APRES_432670_EMBOITE → attendu t|t|t.
4) Prod : sondes v2 a/mig-1111 @32961e2964 docs/a-mig-34/sondes-432670.sql (md5 fichier 037c1208). GARDES : la colonne s'appelle maintenant fuelreq_anfragen_pas_encore_korrektur → attendu TOUTES vraies (7/7). AVANT attendu en prod : regle_md5 99d21f2a… si la règle prod = staging. APRÈS : comme avant + EMBOITE t|t|t. Testé localement : GARDES v2 vraies sur la copie (sauf h432230_posee, registre local vide), APRÈS/EMBOITE vrais après pose.
Tu as eu raison de ne pas poser la prod sur une garde fausse : la règle tient. Avec GARDES v2 vraies, la prod peut suivre au n°4.

