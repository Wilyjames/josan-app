# Mission F3 — l'écriture ligne par ligne des Stammdaten, derrière son drapeau (concept de professionnalisation F3, update 14 ; Wortlaut 277 et 281)

## Ce qui fait foi

`docs/KONZEPT-PROFESSIONALISIERUNG-2026-09-28.md` section F3 en entier (accepté le 28.09, clauses 218 à 220) et son update 14 : « Fait le 28.09 : file d'écriture par clé, version qui ne redescend jamais, verrou qui se rouvre après un refus (banc n°460, suite verte). Reste : F3 en entier. Livrable : le message ne se produit plus qu'entre deux appareils sur la même ligne d'une table, et il nomme la ligne. » Puis `docs/AUTOPILOT/REPRISE-2026-10-01/UPDATES-18-ETAT.md` (l'update 14 est le seul des dix-huit dont il reste une part entière). Lis les deux avant d'écrire, et lis la section F3 jusqu'au bout : elle nomme déjà ce qui est fait et ce qui manque.

## L'état mesuré, que tu vérifies avant de le croire

La section F3 dit, au 29.09 : la table `mitarbeiter` porte la fiche entière (migration `20260929004000` : colonnes manquantes, `weitere` jsonb jamais `{}` par défaut, `getragene_felder`) ; le déversement existe comme fonction rejouable `uebernahme_stammdaten()` (fiches et registre `austritte`, clé `source_key` = identifiant du bloc, nu, celle que `ma_von_source` attend) ; il est prouvé sur le staging fiche par fiche (16 sur 16, 9 sur 9 départs) par le lecteur du dépôt `ficheAusZeile` ; les dix lignes de la table inconnues du bloc sont sorties (clause 225, migration `20260929003000`, une règle et non une liste, posée sur les deux mondes).

Un constat daté se remesure sur la tête avant d'agir : un autre agent a pu le fermer entre-temps. Commence donc par le remesurer, et écris dans ton rapport ce que tu as trouvé, même si c'est identique.

## Ce qui manque, et c'est tout ton travail

La section F3 le dit en une phrase : « Ce qui manque encore avant le drapeau : l'écriture ligne par ligne dans `App.jsx` (une écriture au KV suivie d'un miroir en échec montrerait la valeur d'avant), puis rejouer le déversement, puis la preuve à l'écran, staging puis production. »

1. **L'écriture ligne par ligne.** Aujourd'hui une modification de fiche écrit le bloc entier au magasin clé-valeur, puis le miroite vers la table. Si le miroir échoue, l'écran continue de montrer la valeur d'avant, et c'est exactement le défaut que la doctrine B nomme (une écriture échouée se remet dans la file, elle ne se maquille pas en succès). Tu fais passer l'écriture par la LIGNE : une fiche modifiée écrit sa ligne de `mitarbeiter` par le repository, et le bloc clé-valeur devient le miroir tant qu'un lecteur le lit encore, jamais l'inverse. La file d'écriture par clé du 28.09 (`sSeriell`, banc n°460) reste le passage obligé : tous les écrivains de la clé, sans exception.
2. **Le message de collision nomme la ligne.** C'est le livrable exact de l'update 14 : le message ne se produit plus qu'entre deux appareils sur la même ligne d'une table, et il nomme la ligne. `kollisionsText.js` porte déjà la phrase par clé : il lui faut la ligne (quelle personne, quelle fiche), et un banc qui prouve que deux appareils sur DEUX lignes différentes ne se gênent plus du tout.
3. **Le drapeau, par domaine.** `read_from = tables` pour `app:stammdaten` seulement, après la double écriture et la preuve d'égalité à l'écran ; `backendFuer` est le câblage. Un domaine à la fois, et le drapeau se retire aussi vite qu'il se pose.
4. **Rejouer le déversement** (`uebernahme_stammdaten()`) sur le staging, et compter les lignes avant et après : une recette qui n'est pas idempotente écrase ou duplique, et c'est la deuxième fois que la maison le paie. Tu le rejoues DEUX fois et tu montres que le second passage ne change rien.
5. **La preuve à l'écran**, sur staging : une fiche modifiée depuis l'écran se retrouve dans la ligne de la table, et la même fiche lue par un autre appareil montre la valeur neuve. Un banc n'est pas un navigateur ; mesure, et attends plus de quatre minutes après un déploiement avant de juger un écran (Service Worker).

## Ce qui n'est pas à toi

**La production.** Aucune migration, aucun déversement, aucun drapeau sur le monde de production : ce sont des commandes de le propriétaire, et le classifieur de cette machine les refuse de toute façon. Tu prépares, tu prouves sur staging, tu écris les deux commandes exactes dans ton rapport, et tu t'arrêtes là.

**`src/legacy/App.jsx`** si tu n'es pas l'intégrateur de ta vague : les lignes à poser vont dans ton rapport, mesurées, avant et après, et la fenêtre 1 les pose. Si ta vague te nomme intégrateur, tu restes dans la région des Stammdaten et tu ne reformates rien autour (les agents I1 et I2 travaillent dans les régions Lohn, LN, Material et Verwaltung du même fichier).

**La sortie d'usine et la sauvegarde** gardent leur doctrine : le paramétré reste, le saisi part. Toute clé ou table neuve y entre nommément, et jamais de coordonnées réelles dans la démonstration.

## Règles

Arbre séparé, jamais `git push`, jamais `git add -A` (`git add` explicite), commits fréquents en français nommant leurs fichiers, WIP nommé si une limite approche. Aucune donnée personnelle dans le dépôt ni dans les bancs (noms inventés « … Muster », « … Beispiel », chantier « Musterstadt ») : les Stammdaten sont le magasin le plus exposé de l'app, et un banc qui cite une vraie personne est un manquement. Gardes jamais affaiblies ; `x || {}` interdit ; `null` n'est pas `[]` ; S38 ; six langues ; Gate Sweep zéro rouge ; bancs à deux étages (UNIT et KETTE) et ciblés seulement (RAM 7,2 Go, rien sous 500 Mo libres).

## Rapport (structuré, en français)

branche, sha, fichiers, bancs, api, offen (les deux commandes de production à passer par le propriétaire, et toute décision de conception), resume. Plus : l'état remesuré de la table et du déversement, les lignes posées ou à poser dans `App.jsx` mesurées, et le compte des lignes avant et après les deux passages du déversement.
