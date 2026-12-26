# LOTS-RESTES — reprise (24.12.2026)

## Mission
Inventaire de tout ce qui est prêt (aucun lot, aucune clé oubliés) ; remettre les écrans cassés du module Leistungsnachweise.
Méthode : une réparation = une petite branche sur la version en ligne, essais du module verts, sha à COORD4 et COORD2, ligne dans FILE-LOTS-1224.md. COORD2 seule met en ligne.

## Branche en cours
`c4/h110-ln-uhrzeit-plan-1224` @ 6bb58787d4ce77e194344d81cf0f34e285413188 — sans clé, sans migration. Contient 90d9dd37c00 et 69aebacb263.
- « Uhrzeit aus dem Wochenplan: 00:00–08:00 · Übernehmen » sur la carte et dans le LN, avec « Rückgängig ».
- « Plan seither geändert » : lignes différentes, « Zeile aufnehmen » au choix. « Im Wochenplan fehlt diese Uhrzeit noch » avec le lien.
- Fichiers : src/lib/dokument/planAbgleich1224.js, src/modules/ln/usePlanAbgleich.js, components/PlanAbgleich.jsx, PflichtListe.jsx, DokumentAnsicht.jsx, PhaseCSchirme.jsx.

## Vérifié
- Règle : 8 essais verts ; carte et gardes de structure : 21 verts.
- Avant les dernières retouches : 2451 verts, 1 rouge (ln-struktur-a-extraktion, garde de texte), corrigé depuis et vert.
- Joué dans l'app, données inventées : heure prise, rendue, reprise, une ligne choisie, signature du bureau, libération.

## À moitié fait : PAS encore prête à poser
- L'essai large sur le sha final a été ARRÊTÉ par l'ordre de pousser : pas de résultat.
- L'app n'a pas été rejouée après le déplacement du calcul dans usePlanAbgleich.js ; captures à refaire (1440 et 390).
- FILE-LOTS-1224.md, ECRANS-LOTS-RESTES.md, COMPTE-LOTS-1224.md et COMPTE-CLES-1224.md ne portent pas encore cette branche.

## Prochain pas exact
1. npm ci si besoin, puis : npx vitest run --project baenke --maxWorkers=2 src/modules/ln src/modules/phasec src/modules/dateien src/lib/dokument src/__tests__/c2-parcours-1222 src/__tests__/c4-gardes-1223 src/__tests__/hf19, plus les essais qui nomment DokumentAnsicht, PhaseCSchirme, planFolger.
2. Construire et rejouer outils-LOTS-RESTES/plan2.mjs aux deux largeurs.
3. Vert : sha à COORD2 et COORD4, ligne dans FILE-LOTS-1224.md, tableaux à jour.
4. Ensuite : « Akzeptieren », Archiv, signature du client au doigt ; LN-Archiv au téléphone ; autres profils du module LN.
5. À vérifier par COORD2 (lecture seule en production) : d'autres LN préparés gardent-ils un vieux manque d'heure ? La liste « Pflichtangaben nachtragen » propose aussi l'heure pour eux.

## Autres branches (toutes poussées)
- 66ae8682fd8 c4/h110-ln-uhrzeit-1224 : en ligne depuis 09:26.
- 90d9dd37c00 c4/h110-ln-zum-plan-1224 : en essai chez COORD2 au dernier message reçu.
- 69aebacb263 c4/h110-ln-kommen-offen-1224 : livrée, contient la précédente.
- e769ea9a080 c4/h98-ln-liste-ganz-1224 ; fe7af477256 karte-abgelehnt : dans la file de COORD2.
- Ne pas poser : c4/zurueck-lnp-filter-1224 et c4/zurueck-postfach-filter-1224 (déjà fait par 488ada20abf).

## Pièges
- InfraGO n'imprime que « 14. » : la comparaison ne lit que les semaines du LN ; un LN de plus de 28 jours n'est pas comparé.
- Une ligne prise porte « ausPlan » et la couche ln-manager, sinon la porte de signature la croit dépassée.
- Signé, libéré ou envoyé : plus aucun geste du plan.
- Tout changement de LnManagementView demande une paire dans _ln-struktur-c.js ; App.jsx dans _komplemente.js.
- Outils : chemins du scratchpad à adapter. welt5.py modifie woche.mjs d'une copie de travail : remettre ensuite avec git checkout -- scripts. Variables DIST, BILD, BANK_TMP, BREITEN, DROLE, WEGE à donner à chaque appel. Les noms y sont inventés.
- « Akzeptieren » : pas trouvé dans l'aperçu ouvert depuis l'onglet des projets ; chercher dans « Zu prüfen » ou « Details » du Postfach.

## Attendu
- COORD2 : résultat de 90d9dd37c00 et 69aebacb263 ; réponse au point 5.
- COORD4 : rien de bloquant.

## Suite, compte neuf, 24.12., 11:50
- 369099f699fc31fe4d96a537b5e76346541ae8a5 : essais verts, app rejouée, à poser devant tout. Le lot est fini.
- Banc : l'onglet s'appelle `Woche/lnw` dans WEGE. Une largeur par lancement, chacune avec son BANK_TMP : moins d'une minute les deux ensemble.
- En cours : « Akzeptieren », Archiv, signature du client au doigt.
- 12:10 : livrés 369099f699f, 1771faa644f, b553a9053b0, dans cet ordre (chacun contient le précédent). Outils : outils-LOTS-RESTES/kopf.mjs + les morceaux `.part` mis bout à bout.
- Reste : LN-Archiv au téléphone, autres profils du module LN, point 5 (lecture en production par COORD).
- 12:20 : module LN comparé en entier (ECRANS-LOTS-RESTES.md). Attend COORD : poser les trois lots, éteindre `ln:box_datei_zuerst_1223`, lire le point 5 en production.

## 24.12., suite : Kaiserlei, puis RECETTE
- a292993343e (c4/ln-zeit-schicht-1224) dans « À poser ». Gestes pour le Chef : `prets/ECRANS-LOTS-RESTES.md`, dernière partie.
- Ensuite : RECETTE, reprise ici (COORD, 12:19). Compte des écrans, de 267 à 0.

## 24.12., 14:05
- `ln:box_datei_zuerst_1223` retirée : vérifié sur 602b5523e59, 1440 et 390. Rien à corriger.
- **aa0de009060** (c4/ln-ohne-datei-pflicht-1224), dans « À poser » : plus d'obligation d'ouvrir le fichier, plus de « Entscheidung fehlt » après une carte acceptée, compteur « Zu prüfen » juste.
- RECETTE : zug10 contre le 22.12., petit monde, relu un par un, aucun élément perdu ; restent cinq hauteurs chez S5 (`ECRANS-RECETTE.md`, en haut).
- En cours : monde rempli, puis monde vide et liens à 390.
- Piège : App.jsx doit garder ses 22 521 lignes et LnDossier.jsx ses lignes, des bancs visent des numéros. Une paire de plus dans `_ln-frei-1224.js` pour tout changement de la vue LN.

## 24.12., 16:10
- **479c21d984f** (c4/start-differenz-1224), dans « À poser » : après une mise en ligne, seule la différence est rechargée. Mesure : `scripts/start-differenz-1224/messen.mjs`.
- RECETTE, monde rempli : écrit en haut de `ECRANS-RECETTE.md`. LN : zéro écart. Une chose à S5 : Startseite au téléphone, une vingtaine de titres repliés.
- En cours : monde vide. Puis lot 2 du démarrage : sortir de `geteilt` ce que le premier écran n'utilise pas (compte pour un appareil vide).

## 24.12., 18:30
- **4062e77fdcf** (c4/start-erstes-laden-1224, contient 479c21d984f), dans « À poser » : démarrage sur un appareil vide.
- RECETTE : monde rempli et monde vide triés, aucun élément perdu. Reste : liens à 390 (`links.mjs`).
- Reste possible au démarrage : `geteilt` fait toujours 2,0 Mo ; descendre demande de découper App.jsx (chiffres dans docs/schalter/start-differenz-1224.md).

## 24.12., 22:00
- **5ca507283e4** (c4/start-app-teile-1224), dans « À poser » : App.jsx découpé. La source reste entière ; le build range (`scripts/lib/app-teile.mjs`, `ma-leicht.mjs`, `chunk-plan.mjs`).
- Liens à 390 : relus, écrits dans `ECRANS-RECETTE.md`. RECETTE est finie de mon côté.
- En cours : relectures en double au démarrage (branche locale c4/start-relecture-1224, `zwilling_fakten_lesen` et `zwilling_schirm_mein_lesen`), convenu avec Z1. Puis `geteilt` sous 1 Mo.
- Pièges : jamais d'essais ni de build pendant un inventaire (la mémoire manque, Chromium tombe). `git checkout --theirs` prend le fichier entier, pas seulement l'endroit en conflit.
- Rouge du train 36, pas de moi : `t36/e2-stammdaten-gleiches-dom` (5).

## 24.12., 23:10
- **0de3d856fa1** (c4/start-relecture-1224), dans « À poser » : page blanche du démarrage, relectures en double.
- Mémoire du build : 6,59 Go au sommet avec le découpage, 6,56 sans (zug36), 134 et 132 s, machine de 16 Go. Le découpage n'y change rien.
- En cours : `geteilt` sous 1 Mo, puis les 186 vues sur le dernier train.
- Piège : un build de mesure sans l'étape du Service Worker (`vite build` seul) recharge la page une fois : mesurer avec `npm run build`.

## 25.12., 02:15
- **c9f52a0930b** (c4/start-kern-1224) et **30c789b9500** (c4/delta-ohne-worker-1225), dans « À poser ».
- START-DIFFERENZ ne passe plus par le Worker : `/delta/liste.json` et `/delta/*.gz` sont de simples fichiers. Mesures : docs/schalter/start-differenz-1224.md.
- En cours : c4/zp-daten-1224 (dates brutes, carte « Zwilling », rouges du train 41, planFrei « abgerechnet als » d'abord).
- Piège, payé deux fois cette nuit : `c2-garde-hotes` construit l'app pendant ses essais. Jamais pendant un inventaire : Chromium meurt, et une vue manque sans qu'elle soit perdue.

## 25.12., 02:55
- **166c3cb5102** (c4/zp-daten-1224), dans « À poser ». **9fd5010e841** (c4/bisher-gelesen-1225) : pris pour le train 44.
- Compte des écrans sur la tête du 43, avec et sans START-KERN : 46 vues, aucun élément perdu.
- En cours : les rouges de la grande série sur c4/zug44-stand-0225 (styles.js, hf-lage 390, l4-sauvegarde-une-seule-lecture, k436).

## 25.12., 03:40
- **ed87cf034c1** (c4/zug44-rouges-1225), dans « À poser ».
- Défaut du 43 : `alltag1224.js` prend `printEinsatzplan` d'App.jsx au clic ; le découpage ne l'exportait plus. 5245 noms relus dans tout le build, un seul manquait. Lister sans arrêter : `IMPORT_NAMEN_LISTE=1 npm run build`.
- Piège de vitest : deux `import()` du même module factice en même temps, le second reçoit le vrai. Vu dans l4-sauvegarde ; factice posé aussi sur `@supabase/supabase-js`.
- `start-ma-leicht.test.js` construit l'app (7,6 Go) : toujours seul.
- En cours : la grande série entière sur la tête réunie, en 24 tranches.

## 25.12., 06:00
- **6cf38834862** (listes, pris pour le 44) ; **c18101600fe** puis **e144a234e8b** (c4/zug45-listen-1225 : listes, migration 20261224017500, pour le 45).
- Une seule commande refait toutes les listes qui citent le code, environ 2 min : `node scripts/register-vor-zug.mjs` (relevés en commit d'abord).
- zeilen-nachziehen : 18 s au lieu de 2 min ; un `git diff` par commit cité, les textes par `git cat-file --batch`.
- Piège : une ligne citée fausse le jour où elle est commitée se décale à chaque passage (cas de korrekturen.json, réparé).
- En cours, second lot du 45 (c4/zug44-rouges-2-1225) : portes de l'app du Mitarbeiter, euro(), clé de la cloche « Rückgabe wieder offen », ma-optionen court, rouges des lots neufs.
- Reste après lui : sept rouges anciens de tests/ablaeufe-1216 (relevés D1, D2, D5 et preuve de lecture à compléter à la main).

## 25.12., 08:30
- **552c49615af** (c4/zug44-rouges-2-1225, sur zug46 4a4602f2c71b) : les six rouges du 46, le second lot du 45, la migration 20261224017900. Construction bonne, voisins verts.
- **Les bancs Chromium** assemblaient presque toute l'app en un script de 89 Mo : « Target crashed », « Worker exited », setContent 30 s ne disaient rien de l'écran. Depuis : des morceaux séparés, livrés à la demande (src/__tests__/mod-gemeinsam-1111/_teile.js). Un banc n'a rien à changer ; `buendeln(q, { umgebung })` pour une adresse inventée ; `{ einStueck: true }` seulement pour lire l'ordre des inits.
- Une porte d'écriture neuve et gardée arrête register-vor-zug tant qu'elle n'a pas sa fiche dans scripts/v10/lauf4/kontrollen.mjs.
- Un pas de plus au catalogue demande : son delta (scripts/adapt-jumeau-1216/deltas-1218.mjs + migration) et son nom dans GESTEN_SEIT (univers-nur-bild-aus-1220).
- En cours : les sept rouges de tests/ablaeufe-1216.

## 25.12., train 47
- **8c436519071** (c4/zug44-rouges-2-1225) : rouges du 47 réparés, onglets des Leistungsnachweise revenus (ECRANS-REVENIR-1225.md).
- Outil neuf : `node scripts/lecture/nachtragen.mjs` montre ce qui n'est pas encore lu ; avec un fichier de constats, il l'inscrit. `scripts/register-vor-zug.mjs` avant chaque train, fichiers commis d'abord.
- Semaine jouée dans les 17 onglets, 1440 et 390. Postfach, Tankbelege, Sakra-Kanal, Sakra-Qualität et Verlauf montrent toutes les semaines, comme le 17.12.
- En cours : envoi et autres profils contre le 17.12.

## 25.12., 13:50, train 52
- **5f5d6574207** (c4/zug44-rouges-2-1225), sur la tête du 51 (cadb8aff701) et FONCTIONS-1 d37b1fb5945.
- Leistungsnachweise contre le 17.12., cinq profils, tous les onglets, 1440 et 390 : rien ne manque. Les filtres « Alle · Sakra · Funktionscode · Sonstige » ne sont pas perdus : ils se montrent dès que « Pflichtangaben » a une ligne ; les LN des projets sont dans leur propre liste depuis le 24.12.
- Réparé chez moi : chaque onglet commence par son contenu, les hinweise dessous ; LNW-Vorbereitung, Nach Tag, Ohne LN et Dateien sont entiers au bureau (ECRANS-REVENIR-1225.md).
- `zeilen-nachziehen.mjs` suit aussi docs/c3/RECETTE-60.md. En réunissant, ne pas garder « la liste du train » pour les relevés D2/D5 : les lignes corrigées à la main s'y perdent (deux fois aujourd'hui). Prendre les deux côtés, puis register-vor-zug.
- 1 096 fichiers d'essais de listes joués sur la tête intermédiaire : six rouges, réparés et rejoués.
- 14:50 : **1dbf248c2d6** remplace 5f5d6574207 pour le 52 : huit rouges de plus, `zeilen-nachziehen` pose un repère (zeilen-stand.txt) et ne décale plus deux fois, CSS critique dans la chaîne. Résultat de register-vor-zug : toujours un commit à part.
- Correction de la ligne au-dessus : trois profils ouvrent le module (chefin, lnb, teamleiter) ; Verwaltung et Einsatzleitung non, ni le 17.12. ni aujourd'hui.
- Liste vide. Attend une main humaine : Funktionscode 275 de Mühlberg.

## 25.12., soir, train 53
- **fe7f964ba5c** (c4/zug44-rouges-2-1225), sur la tête du 53 (8c4fdad57cf). Construction bonne, 816 portes, registre et lecture à jour.
- Série de listes, 877 fichiers, sur fa9c0cac819 : 13 536 verts, 8 rouges, réparés et rejoués fichier par fichier. Un ouvrier de vitest s'est arrêté : un fichier est sans résultat, non identifié. La série entière n'a pas été rejouée sur fe7f964ba5c.
- Une porte d'écriture neuve demande quatre choses : le relevé (`ERZEUGEN=1` sur gate-sweep.test.js), sa fiche (scripts/v10/lauf4/kontrollen.mjs), sa ligne dans D1 ou D5, son nom dans verlauf/aktionen.js.
- D1.json porte des ajouts faits à la main que d1-teile n'a pas : ne pas lancer d1-zusammenfuehren.mjs, inscrire dans les deux.
- Un montant dit par la personne passe par `euroGesagt` (lib/format.js), jamais `${x} Euro`.
- Non joué : profils-1111/verw-c-sondes.rouge (demande SONDES_DIST).
- Attend une main humaine : Funktionscode 275 de Mühlberg.

## 26.12., nuit, sur le train 59
- **aadbef041fc** (c4/restes-zug56-1225). Construction bonne (566 fichiers), registres et lecture à jour.
- Essais du 56, partie 3 : 5 152 fichiers joués, tous verts après réparation. La liste en comptait 5 545 ; 393 sont hors série par le réglage de vitest (PGlite, navigateur). `src/modules/material` joué aussi, vert. Joués sur la tête du 56, pas rejoués en entier sur le 59.
- « LV fast verbraucht » partait deux fois : ce gardien n'avait pas de porte (waechterTor), et la mémoire d'envoi ne se remplit qu'à la réponse. Il a sa porte ; dans `notifications/repository.js`, un avis identique déjà en route n'est plus renvoyé. Vaut pour tous les avis de fond.
- Une adresse inconnue se demande une fois (`src/lib/adresseEinmal1225.js`) et reste sept jours sur l'appareil, sous son empreinte. Un refus du service n'est jamais « inconnue » : il attend 30 s, puis le double, au plus 15 min.
- Un montant dit par la personne passe par `euroGesagt` : 28 phrases neuves accordées.
- `katalog-bauen.mjs` exclut maintenant les mêmes fichiers « lohn* » que son essai.
- Non joué : profils-1111/verw-c-sondes.rouge (demande SONDES_DIST).
- Attend une main humaine : Funktionscode 275 de Mühlberg.
- **98b46a72eb6**, au-dessus d'aadbef041fc : le 403 sur `arbeitsunfaelle_eigene` (prod, 26.12., 01:05). Un compte du bureau qui ouvre l'app du Mitarbeiter y est « mitarbeiter », son compte non ; le serveur juge le compte. L'app le sait maintenant (`kontoRolle`, `kontoOhneAkte`) et ne demande plus ; pareil pour l'état, les sondages et les rendez-vous du chat.
- **a77995d471e**, réuni avec le 60, remplace 98b46a72eb6 (son essai unfall-buero-konto-1226 demandait jsdom et ne démarrait pas). COORD a tranché : une personne du bureau, compte actif lié à sa fiche, déclare et relit SES accidents. Migration 20261226010000 (pas posée), inverse, banc PGlite. La page demande `arbeitsunfall_darf` d'abord et tient avant comme après la migration.
- vitest met à part un fichier qui n'a pas démarré (« Errors 1 ») : comparer les fichiers demandés et rendus, pas seulement chercher « FAIL ».
- Le train 60 seul est rouge à trois endroits, réparés ici : montants écrits à la main (Wily), lien de Vorausblick.jsx (l'outil ne lisait pas `ladenNachDerLage`), action `kaution_zurueckgenommen` sans nom.
