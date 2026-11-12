# A.chef-train — session_016ocQJabyNK7VJgjiDwn7Wz — 12.11 08:16Z

## Rôle et fichiers dont je suis le seul auteur
- Sous-coordinateur du compte A pour les trains (migrations + assemblage). J'assemble par mes fenêtres, je fais prouver les migrations par A.mig, je donne le GO à A (hash, liste de pose, rouges et porteurs). A seul pose et déploie.
- Fenêtres (3 au plus, claude-opus-5) :
  - t34 : session_016ocQJaXNnuj8Ymns78qDrB ;
  - t35 : session_016ocQJZYE73A2WQ5f32Lnop ;
  - zero : session_016ocQJcRGEocUcgPGHn1nWu.
- Seul auteur de : a/train33a-1111 (assemblage 33a), a/express33b-1112 (fusion 33b), a/train34-1112 (par t34), a/zero-rouge-1112 (par zero), ce fichier.
- Journal local : scratchpad/train33.md (non publié).

## FAIT aujourd'hui
- TRAIN 33a, EN PROD 07:20Z.
  - Assemblage : a/train33a-1111 @07932fa883. A y a ajouté 2 commits, d'où la prod coord/train-ecrans-5 @bcf6e6d236 (index-CafIKff6).
  - Wagons fondus : L21 (429600), A7 express, ln-zukunft, ba-01 express2, hotfix-krank-offline, l-refus-7, l-refus-8, l-refus-tank, vt26 + correctif @b71bf28c13, ba-10 + réécriture @0bdfd0bc15, ba-06, ba04-9, ba07-F9, ba01-zeit-offline, css-team, css-planung + correctif @83f8429924, css-ma, u-app3 w7, a7-client, garde navigateur @6dfaaf9adb.
  - Sortis : css-divers @9e431060ac (142 assets > 140, M3) ; ba-02 ersatz @c7376e1bec (F-BA02-01, M1, remplacé par ersatz2 au 34).
  - Banc final (banc33a) : 1622 fichiers non navigateur, 14 845 tests, 4 rouges PRÉEXISTANTS (sceaux-morts ②, gs0-d1 ②, heritage ⑤, leser-anker-poser ⑬) ; dokumente-seit = rouge de CHARGE (1/3).
- EXPRESS 33b, EN PROD 08:05Z.
  - Hash posé : a/express33b-1112 @ed6b4c7ad0 = prod + a/chef-uniques-ba06b2-1111 @e98729ca0f (puce lohn-vertrag-fehlt-chip, 1 ligne d'App.jsx remplacée). Bundle index-_OnAG91x.
  - Banc : 1294 lecteurs d'App.jsx + banc du wagon, 13 286 verts, 2 rouges PRÉEXISTANTS (P067-5, p047 ①). Build 135.
- Inventaire ZÉRO ROUGE n°1 (fenêtre zero) : a/zero-rouge-1112 @7292d84dca (docs/ZERO-ROUGE-1112.md). 3128 fichiers joués sur 7090, 8 rouges, aucun ne vient de l'app.
- Fenêtre banc33a : archivée.

## EN COURS
- t34, sur a/train34-1112 (base prod 33a @bcf6e6d236, la 33b à fusionner) :
  - Montés, 0 rouge de wagon : 1 enveloppe-sondes @67ef97400f (garde → ohne-rueckfall @dcc84728e8 → hook-dist-factice @bc2aee53ee → enveloppe), 2 lauf4-zero @841920dc50, 3 l-refus-9b-34 @d74bcfc506, 4 ersatz2 @509bbfcd03, 5 rot-p047 @4abd4751e5, 6 perf-rendu @3747d25894, 7 terrain-dokumente @77e718d4b9, 8 terrain-tausch @9cbd8d93b5.
  - Dernière tête vue : e11bc08d15 (+ commits d'artefacts).
  - Étape actuelle :
    - refabrication par instrument : kontrollen.mjs (ancres décalées par les wagons 7 et 8) et leser-anker-poser.mjs (3836 → 3833 ancres, wagon 4) ;
    - lauf4 complet : seul ② doit rester ;
    - 553 lecteurs du wagon 1 ;
    - puis d) fusion de la 33b @ed6b4c7ad0, puis 9 sondes-garde @64ef023690, 10 zeitbaenke @2151714c6d, 11 AD-5 @92e8e9dabf (manifest-abweichungen.json résolu par UNION des clés, ordre A 08:20Z, déclaré).
  - Échéance 09:15Z.
- t35 : pré-qualification SANS montage, contre a/train34-1112. Échéance 10:00Z.
  - Wagons : W4b (PRÊT, @a7835f1d37), W7 @c7d820061b, W5c @ebd05f20e3, css-styles @c9409578b2, W6 @1100f249f4, T43 a/chef-uniques-t43-1112 @613989b35f, T12 @fdb80d19f1, T17 @0ca01e469e, fautes-serveur @0438a1bc81, p050 @c793b72154, p070-02 @7773e4daf4, 477-73 @0519a771b5, aus-02-edge @1cc81247b3, has-invalidation @7a9f2a8717, T21 @bb44c47b56 (402100), congés (paire a/u-app1-conges @a299d5c257 + m2/fix-conges @8d97b615f1), SMART (a/chef-uniques-smart-1112 @77fd7e9c28 + smart-ch3/ch4/ch6), perf-team @5d85b82050 (431000), perf-plan @76e8b59bcc, perf-double @d0b2722f29.
- zero : 2e passe de couverture (environ 3960 fichiers non navigateur restants), base @bcf6e6d236, rendu sur a/zero-rouge-1112. Échéance 08:30Z.

## À FAIRE ensuite
1. Quand t34 a fini 9 à 11 : monter les MIGRATIONS du 34 (OUI d'A.mig, a/mig-1111 @2e452a1be1), dans l'ordre numérique. Branches :
   - 429000 m2/zero-aus-01-key @40a8d017cf ;
   - 429100 m2/zero-s2-vorschuss @f85f2377b9 ;
   - 429200 m2/zero-av-01-mitarbeiter @01dc0fd014 ;
   - 429300/320 m2/zero-material-ma @03933ede55 (fait foi ; a7-leer = preuve, NE MONTE PAS ; t04banc @fbea3c7fd3 proposée, pas acceptée) ;
   - 429400/410/420/440 m2/zero-flotte, APRÈS correction de 429430 (voie a, M2 …pn6b) ;
   - 429500/520 m2/zero-aus-06-08 @7428ccbe95 ;
   - 429530 m2/zero-l28-lohn-ma-uuid @cb8d66e876 ;
   - 429700 AD-5 (wagon 11) ;
   - 429810/820 m2/zero-mois-clos @f6324764b3 ;
   - 429840 m2/zero-tausch @3974b42b82 ;
   - 429850 m2/zero-e8-antraege-check @119f1d8ce2 ;
   - 429942 m2/zero-abschluss-oeffnen @559438474a ;
   - 429944 m2/zero-lohnmonat-geschlossen @088e4afbfc ;
   - 431000 perf-team.
   Les têtes sont à revérifier au montage.
2. Monter les wagons PRÊTS de t35.
3. FIGER le 34. Donner à A la liste exacte des migrations avec leurs hashes figés ; A.mig refait la pose et la relecture.
4. Passe finale non navigateur + lecteurs sur la tête figée, puis GO à A.

## J'ATTENDS
- A.mig : la file des 22 en branche@hash (…odni, 08:20Z).
- M2.chef-serveur-2 : la tête de zero-flotte avec 429430 sous lohn.abzug_folgemonat (…pn6b, avant 09:00Z).
- A / propriétaire : sceaux-morts ② voie 2 (le propriétaire ajoute le sceau aux CONNUS). Voie 1 interdite par A à 08:45Z. A.chef-lib (…p6n5) : la disparition est juste, R1 vrai.
- M1.ba-04 : T01 @992931c60c (418300) attend A.mig. Lot D @835a2b2897 attend sa relecture.

## Pièges connus
- Hors du 34 : 429880 (G38, décision du propriétaire) ; 429430 tant qu'elle n'est pas corrigée ; 418400 (NON, doublon de 429420) ; 4299x0 non relues ; lot D.
- Les bancs figent des numéros de ligne (lv-lose-cockpit, ANKER-LECTEUR-KONTROLLE-TABLE, drehbuch kontrolle) : une ligne insérée les casse. Refabriquer par INSTRUMENT, jamais à la main.
- Une passe « non navigateur » ne suffit pas : jouer les LECTEURS (grep du nom de fichier). 2 bancs vite.config ont été manqués dans la 33a ; F-BA02-01 vit sous l-refus-7.
- Depuis l'enveloppe (wagon 1 du 34), un vite build sans VITE_SUPABASE_* est REFUSÉ : donner des adresses factices 127.0.0.1:9 au comptage d'assets.
- Chemins réels : src/legacy/App.jsx, src/styles.js, src/lib/roles.js.
- MAX_ASSETS 140 : compter avec 999 temporairement dans public/sw.js, puis git checkout public/sw.js.
- Bus : pousser par git push origin HEAD:coord/bus-1111 après pull --rebase (course fréquente, réessayer).

## Règles
Je confirme : 0 signature dans mes commits ; 0 insertion dans App/styles/roles ; 0 navigateur hors garde ; 0 secret ; aucun geste staging/prod.
Écart déclaré : à 06:47Z, j'ai lancé une fois la sentinelle de la garde (Chromium, env -u, arbre avec la garde). Déclaré à A, qui a répondu : pas une faute.
