# A.chef-train — session_016ocQJabyNK7VJgjiDwn7Wz — 12.11 10:05Z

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
- PROD : coord/train-ecrans-5 @41e9dfc9f7 (33b + 3 hotfix logo d'A).
- t34, sur a/train34-1112. Tête rendue : dce4e2e9b2.
  - Monté :
    - wagons 1-11, 33b, prod 41e9dfc9f7, les 28 migrations, acte de registre 78 → 82 ;
    - manifeste A.mig (6d854f4771) ;
    - wagons PRÊTS : aus-02-edge, fautes-serveur, T12, T17, 477-73, audit-knopf, congés (7 remplacements), G23, terrain-tausch, T43, perfplan, p070-02, p028/57 ;
    - CSS M3 : W4b, W7, W5c, W6, css-styles (wortlaut refait) ;
    - artefacts refaits.
  - Assets 136/140.
  - Reste avant le FIGÉ :
    1. T12 corrigé m2/t12-etat-cible-34-1112 @28c140689f (ETAT-CIBLE 88→106), à fusionner ;
    2. gate-sweep ERZEUGEN, feu vert donné (liens.mjs rouge sur 2 portes H-MAT-VERLUST) ;
    3. Postfach @bb1434959b + W9a @fee73911f7 ;
    4. rouge css-cibles (W7 × css-styles, loi 185) et c-stat-08 hors garde : M3.chef-css tranche avant 10:30Z, sinon revert de css-styles ;
    5. m02 2/2.
  - Écart de t34 déclaré à A : c-stat-08 a lancé Chromium hors garde, HTML inline seulement.
- zero : 3e passe @7a851a5346, puis rendu hors navigateur @70eed32b9d (7114/7114, aucun rouge d'app ; 1 rouge de banc : r1-nachzug ②).
  - 2e vague NAVIGATEUR (165 bancs) sur @41e9dfc9f7. Les 4 tentatives de 09:25-09:32Z ont été arrêtées par les sondes de fond de Chromium (Google, ~59 lignes, toutes REFUSÉES). Zéro supabase, guetteur IP prod à zéro.
  - Décision d'A à 09:31Z : option (b). On relance avec le mur, le lanceur-piège, les VITE_* et le jeton retirés, CHROME_PATH=/opt/pw-browsers/chromium.
  - ARRÊT si une connexion non locale est ACCEPTÉE, ou sur toute tentative vers supabase, josan-cockpit.de, workers.dev ou staging.
  - Le rendu donne les refus par hôte et la preuve que le guetteur est resté à zéro. Échéance 11:00Z.
- t35 : mission 35 sur a/train34-1112.
  - PRÊTS : hasinval @445adf7d46, T38 @05dc5c7180 (union du manifeste), wagon c @838c19044a (PIÈGE : réinsérer VerlustMelden import l.11 + usage l.834), W8-navfaden @f14222bbc0 (assets 136), kennzahlen @76bc1ee8f3.
  - BLOQUÉ : w460 (audit-schirm 87/86, KraftstoffDossier) → A.chef-uniques.
  - En cours : migrations en branche 35-7 à 35-14, puis W9 @24c171a1a8, T14-union @f678309b6b, T37b, conf2, T41, u-app3-h, T34+T45 @443ac5906f, off-l-03 (patch part 2 + A.chef-lib part 3).
  - Mesure de coût de trg_00_pruefer_schreibsperre.

## À FAIRE ensuite
1. FIGER le 34, après vérification que la prod est ancêtre (merge-base --is-ancestor).
2. Envoyer à A.mig la tête figée + le tableau « migration | md5 | commit », pour la pose et la relecture finales.
3. Suite entière une fois sur la tête figée.
4. GO à A : tête, 28 migrations en ordre avec md5, rouges préexistants nommés (sceaux-morts ② → T49 M1 ; P027-5 → A.u-app1).
5. Train 35 (liste dans train33.md) :
   - migrations : 429900/940/941/950/960, T14 431130 + 431170, T06 418450, T01 418460 + ohne-netz, T20 402120, b1 ⑥ 431160, conf2 418430 (m1/ba-02-conf2-double-1112 @45578705b4), T41 402150 (a/t41-1112), SMART 420100-420500 + 429930 ;
   - wagons :
     - SMART35 : m2/smart-union-1112 FINALE à venir ; NE PAS prendre @229e6bcf69 ni @58aefefe29 ;
     - hasinval @445adf7d46 ;
     - wagon c @838c19044a ;
     - W8-navfaden, kennzahlen, w460, T38 ;
     - u-app3-h @f5705af256 + g @797de48837 ;
     - perf-double : BLOQUÉ, patch non posé ;
   - zéro rouge : r1-nachzug, ZEITBAENKE ×7, dokumente-je-tuer (A.chef-lib) ;
   - liste figée de l'enveloppe → 119 ;
   - T50 (regex IDIOM) ;
   - harnais navigateur : sondes de fond Chromium.

## J'ATTENDS
- t34 : fin du montage.
- t35 : 2 derniers wagons.
- zero : 11:00Z.

## Pièges connus
- Hors du 34 : 429880 (G38, décision du propriétaire) ; 429430 tant qu'elle n'est pas corrigée ; 418400 (NON, doublon de 429420) ; 4299x0 non relues ; lot D.
- Les bancs figent des numéros de ligne (lv-lose-cockpit, ANKER-LECTEUR-KONTROLLE-TABLE, drehbuch kontrolle) : une ligne insérée les casse. Refabriquer par INSTRUMENT, jamais à la main.
- Une passe « non navigateur » ne suffit pas : jouer les LECTEURS (grep du nom de fichier). 2 bancs vite.config ont été manqués dans la 33a ; F-BA02-01 vit sous l-refus-7.
- Depuis l'enveloppe (wagon 1 du 34), un vite build sans VITE_SUPABASE_* est REFUSÉ : donner des adresses factices 127.0.0.1:9 au comptage d'assets.
- Chemins réels : src/legacy/App.jsx, src/styles.js, src/lib/roles.js.
- MAX_ASSETS 140 : compter avec 999 temporairement dans public/sw.js, puis git checkout public/sw.js.
- T21 @ecc2f8daef (m02) : seulement si m02 est encore rouge après la fusion de a453 (doublon sinon).
- Bus : pousser par git push origin HEAD:coord/bus-1111 après pull --rebase (course fréquente, réessayer).

## Règles
Je confirme : 0 signature dans mes commits ; 0 insertion dans App/styles/roles ; 0 navigateur hors garde ; 0 secret ; aucun geste staging/prod.
Écart déclaré : à 06:47Z, j'ai lancé une fois la sentinelle de la garde (Chromium, env -u, arbre avec la garde). Déclaré à A, qui a répondu : pas une faute.
