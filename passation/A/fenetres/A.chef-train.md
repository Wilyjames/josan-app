# A.chef-train — session_016ocQJabyNK7VJgjiDwn7Wz — 12.11 08:50Z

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
- t34 (a/train34-1112) : tête ef68b8ae51, wagons 1-9 + 33b + artefacts (kontrollen, leser-anker, liens, wortlaut) refaits par instrument. lauf4 : 233/234 (② seul). 553 lecteurs du w1 : P027-5 préexistant, dat-05 en charge.
  Reste à monter, dans l'ordre : w10 zeitbaenke @2151714c6d ; w11 AD-5 @92e8e9dabf ; les 21 de FILE-34 (a/mig-1111 @b5127d2310) ; T21 @bb44c47b56 (402100) ; LOT D m1/ba-04-lot-d-1112 @5b2d23f266 (104000/100/200 : sonde d'A vide sur le staging et en prod) ; puis les wagons PRÊTS de t35.
- t35 : pré-qualification.
  PRÊTS : W4b, W7, W5c, W6, T12, T17, fautes-serveur, 477-73, aus-02-edge (517 commits de retard : à monter tôt), T21.
  css-styles : montable si wortlaut-abdeckung.mjs est refait dans le même commit.
  En cours : hasinval @bd18fd48a7, audit-knopf @002af712a6, SMART @6c03b7946b, congés (paire), T01 + ohne-netz, G23, terrain-tausch (delta @44275816fd), T43 chef-uniques @613989b35f, perf ×3, p070-02 @0cf2420661 (sans .rouge).
- zero : rejoue seuls les 8 lents + les 22 bancs zeitbaenke. Rendu 09:45Z sur a/zero-rouge-1112 (dernière tête @1e6677ecf5, couverture 99,7 %).

## À FAIRE ensuite
1. Quand t34 et t35 ont fini : FIGER le 34. Liste des migrations avec md5 et commit → A.mig (pose et relecture), puis à A.
2. Suite entière une seule fois sur la tête figée (non navigateur + navigateur aux 3 conditions), puis GO à A.
3. Au 35 : T37 402110, T44 402130, T14 431130, T06 418450, banc 429305, extension 431170, liste figée enveloppe → 119, T50 (regex IDIOM gate-sweep), dat-05 et dokumente-je-tuer à rendre déterministes.

## J'ATTENDS
- A : contre-ordre éventuel sur la liste d'entrée du 34 (08:50Z).
- M2 : renommage .rouge → p070-02 fait @0cf2420661 ; p050 sans objet.
- zero 09:45Z ; t34 : rendus w10 et suivants.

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
