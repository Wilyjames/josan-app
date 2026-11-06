# LOT LENTEUR — plan chiffré (avant code)

Branche `coord/lenteur`, partie de `0da52d588` (= `k3/deploy-t21`, la prod, vérifié).
Mesures locales : `vite build` de 0da52d588 (sans `VITE_MA_SCHLANK`, comme la prod), fermeture des imports statiques par chunk, Brotli q9.
Les octets de données viennent de l'audit 3-lenteur-serveur.md (prod, 06.11).

| # | Point | Coût mesuré | Gain attendu | Risque | Fichiers | Jeton App.jsx |
|---|---|---|---|---|---|---|
| 2 | MA schlank éteint | MA : premier écran après **1,664 Mo br / 6,93 Mo bruts** (7 chunks : App 374k, geteilt 851k, stil 195k…). Coque : **0,224 Mo br / 0,83 Mo bruts** (MaSchlank, index, vendor-start) | onglets du MA visibles après 0,22 Mo au lieu de 1,66 Mo (≈ −87 % avant la première peinture, local 30.10 : 2,0–2,2 s au lieu de 5,6–6,4 s). Le contenu reste la pleine App : temps « utilisable » inchangé tant que (1) n'est pas fait | faible : code en staging depuis le 28.10, bancs r355 ; changement d'une règle (`maSchlankEntscheid` : prod → AN, `VITE_MA_SCHLANK=aus` reste l'interrupteur de secours) | `src/lib/maSchlank.js` (+ banc) | aucun |
| 7 | écran bloqué 30 s | `setLoaded(true)` attend 6 lectures (`App.jsx:1517-1636`) ; une seule à 30 s (`mitLeseFrist`, `PLAN_LESE_FRIST_MS`) bloque tout | écran métier après ≤ 8 s même si une lecture traîne (repli miroir + bandeau « Lesefehler » déjà existants) | **moyen-haut** : touche la sémantique « lecture tombée » (lot serene-h3) et storage.js (h2-bis : +498 lignes) ; une valeur de repli ne doit jamais être réécrite au serveur | `src/lib/ladeplan.js` (`bootVorab` avec délai de démarrage, valeur « tombée » = null comme aujourd'hui) | probablement 0 ; sinon 1517, 1636 |
| 5 | `state:msgs` 417 Ko | 66 % de la vague d'état ; +1 message complet par MA à chaque Plan senden (`planSenden.js:230`) ; relu par chaque onglet Dispo à chaque écho | a) Plan senden **remplace** le message « plan » non lu du même MA pour la même semaine au lieu d'empiler ; b) ARCHIVAGE (pas de suppression) des messages lus > N jours vers une clé d'archive : décision requise (N) | conflit **certain** avec ma-erreichbarkeit (planSenden.js +345) ; b) = déplacement de données → décision coordinateur | `planSenden.js` (après merge ma-erreichbarkeit), nouveau `lib/msgsArchiv.js` | à voir, 0 visé |
| 3 | passe complète T+2 min puis /30 min | ≈ 1,0–1,2 Mo décodés et 22 requêtes de semaines + 3–5 lectures groupées par onglet et par passe ; ≈ 2–2,4 Mo/h/onglet | 1er tic : comparer les versions du relevé aux versions lues au démarrage → relecture ciblée (0 Mo si rien n'a bougé). Passe /30 min : relevé avec marge élargie au lieu de tout relire | faible-moyen : `versionsTout.js` seul ; l'horloge en retard (S060-2) reste couverte par la marge | `src/lib/versionsTout.js` (+ getter de versions dans storage.js, 1 ligne) | aucun |
| 4 | relecture de la semaine avant chaque sauvegarde | ≈ 150–200 Ko et 3 requêtes par pause de frappe | sauter `readWeek` quand la version serveur = version de la base (en-tête seul) : ≈ 41 Ko et 1–2 requêtes | **haut** : cœur de la fusion H2 ; h2-bis réécrit `planung.js` (+76). À faire APRÈS la pose de h2-bis, ou à leur confier | `src/data/repositories/planung.js` | aucun |
| 1 | bundle | chemin critique Dispo 1,66 Mo br / 6,93 Mo bruts local (prod 1,98 Mo) ; `geteilt` 851k br à lui seul | leviers STAND-30-10 1–3 / DISPO-FROID C1–C5 ; objectif : `stil` et les bureaux non visités hors chemin critique | haut, long ; App.jsx imports statiques → jetons sur les lignes d'import | `vite.config.*`, modules | liste après analyse (lignes d'import) |
| 6 | `state:dokumente` 3,25 Mo | 873 ms, relu en entier à chaque écriture de document | bascule D2 (`read_from["kvs:dokumente"]=tables`) : le code existe (`lib/dokument/einDokument.js`) ; geste de configuration, pas de code. Je fournis le contrôle de parité | moyen (parité) | aucun ou banc | aucun |
| 8 | Realtime 45 % | cumul depuis le 22.10, avant les allègements des 03.11/05.11 | remesure seulement ; pas d'action avant `pg_stat_statements_reset` (geste du propriétaire, lot hygiène prio 11) | — | — | — |
| 9 | PATCH app_state, 13 Go temp, 52 déclencheurs | requête SQL ci-dessous | inventaire des déclencheurs → proposition (migration, numéro à demander) | moyen | migration | — |
| 10 | 10 lignes BLOQUANT de PERF.csv | jamais remesurées | remesure par les bancs locaux existants (`scripts/k4/boot-messung.mjs`, perf-0311/0511) après chaque point | — | — | — |

Mineurs : semaines lues deux fois et invalidations /2 min rangées avec 3 ; seuil de 60 semaines latent (rien) ; rejeu 10 s sans recul : recul exponentiel dans `OfflineLeiste.jsx` (petit, sûr) ; `a20833299` à cherry-pick (Diagnose).

## Conflits relevés (diff 0da52d588...)
- h2-bis : `planung.js`, `storage.js`, `AuthGate.jsx`, App.jsx → points 4 et 7.
- ma-erreichbarkeit : `planSenden.js`, App.jsx → point 5.
- dispoteam-modern : App.jsx seulement. hotfix-schicht : branche absente.

## Ordre proposé
2 → 3 → 7 (si accord sur la sémantique de repli) → 5a (après ma-erreichbarkeit) → mineur rejeu → 1 → 6 → 4 (après h2-bis) → 8/9/10.

## Point 7 — reporté à serene-H3 (ordre du coordinateur) : mesure et piste
- Mesure (code 0da52d588) : `setLoaded(true)` (`App.jsx:1636`) attend, dans l'ordre, l'index (`flaggeUndIndex`), la fenêtre des semaines (`wochenLesen`, délai `PLAN_LESE_FRIST_MS` 30 s, `planung.js:1241`), `vorab.sd`, `vorab.zust` (25 clés groupées, `mitLeseFrist` 30 s, `storage.js:2519`), `vorab.mig`, `vorab.lohn`, `vorab.ui`. Toutes partent ensemble (`bootVorab`, `ladeplan.js:223`) ; la plus lente fixe l'écran : une seule à 30 s = 30 s d'écran « wird geladen ».
- Piste : un délai de DÉMARRAGE (≈ 8 s) dans `bootVorab`, qui rend pour la lecture en retard ce qu'une lecture tombée rend aujourd'hui (repli miroir + bandeau « Lesefehler »), la lecture continuant en fond et posant sa valeur à l'arrivée. Condition : la valeur de repli ne doit jamais repartir au serveur comme une écriture (c'est exactement la sémantique « lecture tombée » de H3). 0 jeton App.jsx si fait dans `ladeplan.js`.

## État
- 06.11 : plan envoyé ; ordre reçu : 2 → 3 → recul du rejeu → 1 → 6 ; 7 à H3 ; 5a après ma-erreichbarkeit T8 ; 5b archivage des lus > 90 j derrière interrupteur éteint ; 4 après h2-bis.
- 06.11 : point 2 `22fa17d13` (MA schlank prod AN), point 3 `dd59e031d` (premier tic ciblé). Premier RENDU.
- 06.11 : mineur rejeu `2afd68410` (recul 20 s → 5 min, lib/rejeuRecul.js). RECTIFICATIF merge-tree : le premier RENDU disait 0 partout (mauvais code de sortie lu). Réel : h2-bis 18 conflits et ma-erreichbarkeit 1 conflit, tous DÉJÀ présents entre la base 0da52d588 et ces branches ; mes commits n'ajoutent aucun fichier ni aucune zone de conflit (OfflineLeiste : la même zone unique, l. 71, imports). dispoteam-modern 0.

## Point 6 — D2 (`state:dokumente`) : ce que la bascule changera, et ce qu'elle ne changera pas
- Le code par fiche (`lib/dokument/einDokument.js`, portes `dokument_lesen` / `dokument_kette_lesen`) n'est branché que dans `DokumentAnsicht.jsx` et `MaDokument.jsx` (+ `useVersionenArchiv`, `befaehigungen`, `listenLeser`).
- 12 fichiers lisent encore le CATALOGUE ENTIER (`dokumentAblage.liste()`) : PhaseCSchirme, GfCockpit (veille), maKatalog (repli), koepfe, nachweisPaketVorbereiten, ln/postfach, ln/menueQuellen… Ceux-là relisent toujours 3,25 Mo, quel que soit `read_from["kvs:dokumente"]`.
- Donc : la bascule allège l'ouverture d'UNE fiche ; la relecture de 3,25 Mo à chaque écriture de document (requête `["dokumente"]` invalidée par `ablage.js:118`) reste tant qu'une vue liste est montée. Le vrai levier = faire lire aux listes les TÊTES (`dokumente_koepfe_stand_lesen` existe, rang 13 du top SQL) au lieu du catalogue : chantier à part, à cadrer.
- Parité avant bascule : requêtes `d2_parite_comptes`, `d2_mode_serveur`, `d2_kv_spiegel_dokumente` (LENTEUR-requetes.json), comptes seulement. Critère proposé : `kv_sans_miroir = 0` et `contenu_different = 0` (sinon `dual` d'abord, qui compte les écarts sans rien gêner).


## Mesures prod rendues par le coordinateur (06.11 ~18:14 UTC, lecture seule)
- `state:msgs` : 504 messages, 475 662 o. Messages Dispo « allgemein » lus : 177 pour 380 594 o (80 % du poids). Doublons même MA + même jour (Dispo) : 55 groupes, 298 en trop, 254 483 o dans ces groupes → 5a (remplacer au lieu d'empiler) vaut environ la moitié du poids. 5b (> 90 j) ne touche rien aujourd'hui (le plus ancien message date d'octobre 2026).
- `state:dokumente` : 1 445 859 o (pas 3,25 Mo), v6648 ; `kvs:dokumente` = null (D2 non basculé) ; `dateien` = dual.
- `app_state` : 52 déclencheurs, 49 par ligne ; 9 sans clause WHEN (ma_eigene, teilrecht, feldprojektion, eventlog_stand_neu/upd/weg, signal, kv_zeilen_form_weg, schreib_quittung) → piste du point 9.
- `pg_stat_statements` ABSENT en prod : le « 45 % Realtime » et les blocs temporaires (points 8 et 9) ne sont pas remesurables par cette voie. Rien n'est bâti dessus.

## Point 6 — plan de bascule D2 avec les chiffres prod (06.11 ~18:27 UTC)
- Parité : kv_n 527 = miroir_n 527 ; kv_sans_miroir 0 ; miroir_sans_kv 0 ; contenu_different 0. `read_from["kvs:dokumente"]` = null (kv), `kv_spiegel.dokumente` = an (le miroir est alimenté à chaque écriture).
- Critère de parité rempli. Le geste et ses contrôles sont dans LENTEUR-KIT-D2.md : ni `konfig` ni `scripts/w4/lese-schalter.mjs` n'acceptent ce domaine (liste blanche, verrou), donc le geste est une écriture SQL ; les contrôles du miroir (§1 b et c du kit) restent à jouer. Retour arrière : remettre `kv` (le serveur lit le même interrupteur ; un client en retard sur la carte, 5 min, reçoit au pire la fiche du KV).
- Effet attendu : l'ouverture d'UNE fiche (DokumentAnsicht, MaDokument) ne lit plus `state:dokumente` (1,45 Mo en prod, pas 3,25). Les 12 lecteurs du catalogue entier ne changent pas (voir plus haut) : c'est le chantier des TÊTES, à cadrer.
- Geste : coordinateur (konfig), staging d'abord.

## Point 1 — livré
- `e547b14f8` : 14 écrans en `faul()` sur 13 lignes d'import (jetons 160 203 214 225 252 294 367 438 519 520 527 531 597). 348 et 570 sont restées statiques : les bancs b4-…-phase-b et s79 figent leur `import … from` (fichiers d'autres lots). La Lage (accueil de tous les profils Dispo, `startAnsicht`) reste statique.
- Chemin critique Dispo/MA : 6 927 224 → 6 555 139 o bruts ; 1 664 450 → 1 572 524 o br (−5,5 %) ; 7 → 6 chunks.
- Option offerte au coordinateur : adapter les deux bancs b4/s79 pour qu'ils acceptent la forme `faul`, ce qui ajouterait SchichtDetail (72k) et MonatsAbschluss (22k).

## Relecture PREUVE-LENTEUR-1 (d27525c96 rejeté) — corrections
- M-1 : `51f14f332`. Au premier tic : lecture tombée signalée (Lesefehler, session morte) → `alles()` ; relevé sans colonne `version` → `alles()` ; clé du démarrage (`BOOT_SCHLUESSEL`) sans version connue → relue. La sonde du relecteur est reprise telle quelle dans `l3b-lecture-tombee.test.js`.
- m-1 : `tabellen(sichtbar)` du premier tic couvert par l3b (mutant M5 tué).
- m-2 (préchargement d'App pour un rôle non-MA sans merker) : non modifié, coût chiffré. En prod, `vorladenZiel` rend `null` sans merker : App ne part qu'avec le profil (`AuthGate.jsx:610`) au lieu de partir dès le masque. Le surcoût est le temps de frappe du formulaire pendant lequel App (1,57 Mo br) aurait pu descendre : environ 0,8 s à 2 Mo/s, plus l'analyse. Il ne se paie qu'UNE fois par appareil (le merker est posé au premier profil). Précharger App sans merker ralentirait en échange le premier démarrage de chaque MA (85 comptes sur environ 100) : c'est donc gardé ainsi.
- m-3 : un écrivain dont l'horloge retarde de plus de ~8 min échappe au premier relevé ; la passe complète des 30 min le rattrape, comme pour les tics suivants (commenté dans `versionsTout.js`).
- m-4 : le SECOURS du point 2 est un interrupteur de BUILD (`VITE_MA_SCHLANK=aus`, rebâtir et redéployer), pas un geste à chaud ; il éteint aussi staging (un seul build). Staging est AN par défaut depuis le 28.10 (merker `v2:ma_schlank` lisible là seulement). La seule ligne neuve (prod → `istProdHost`) ne s'évalue que sur l'hôte réel : couverte par l2, pas par un déploiement staging.
- Décisions du coordinateur (06.11) : 348 et 570 restent statiques, jetons rendus ; bascule D2 validée sur le principe, jouée par lui après le train 22 → kit `LENTEUR-KIT-D2.md`.

## Point 5a — préparé, non branché (dépend de ma-erreichbarkeit)
- Livré : `src/lib/planMitteilung.js` (pur, sans import) et son banc l5a. Un nouvel envoi de plan retire l'envoi PRÉCÉDENT du même MA pour la même semaine (`planTag`), seulement s'il vient de la Dispo et n'est pas encore lu par le MA (`rm !== true`). Les messages retirés sont RENDUS (`ersetzt`) pour l'archive, jamais effacés.
- Branchement, 2 lignes dans `planSenden.js` (fichier de ma-erreichbarkeit, l. 503 de leur tête 2198378ad) : `planTag: week.tag` dans l'objet poussé ; `setMsgs((p) => planMitteilungenEinfuegen(p, add).liste)`, et l'écriture de `ersetzt` dans la clé d'archive.
- Dépendances : 1) `planSenden.js` (ma-erreichbarkeit) : le branchement se pose au-dessus de leur tête, après leur pose ; 2) la clé d'archive des messages retirés = celle du 5b (à créer derrière son interrupteur éteint). Sans archive, les retirés seraient perdus : on ne branche donc pas avant le 5b. `state:wa_ohne` (leur option a) n'est pas touché.
- Limite : les 298 doublons déjà en prod n'ont pas de `planTag` et ne sont pas touchés. Leur sortie relève du 5b (archivage).
