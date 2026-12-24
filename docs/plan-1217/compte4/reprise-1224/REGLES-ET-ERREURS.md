# Les règles, les règles interdites, les erreurs · 24.12.2026

Tout ce qui a fâché le Chef, tout ce qui a cassé l'app, et ce qu'on en a appris. À lire en entier avant le premier geste, par COORD et par chaque fenêtre.

## 1. Les règles du Chef : elles restent

| Règle | Ses mots (orthographe corrigée ; mot pour mot dans P/`01-ORDRES-CHEF.md`) |
|---|---|
| Lui seul pose les règles | « C'est moi qui te donne les règles de travail. Tu n'as pas le droit de te donner une règle de travail. Pas de règles de protection. C'est interdit. » |
| Trancher seul, puis lui dire | « S'il y a quelque chose à trancher, tu réponds et tu tranches selon ton Vorschlag. » · « Ne me pose plus rien. » |
| Un lot prêt part tout de suite, seul | « Dès qu'un lot est prêt, ça doit aller en production, ça ne doit pas attendre. » · « Pourquoi tu veux une grande version ? […] que ce soit la dernière fois. » |
| Rien d'oublié | « Aucune clé ne doit être oubliée. Aucun lot ne doit être oublié. Tout ce qui a été programmé doit aller en production. » |
| L'entête, les onglets, le menu, la barre du bas ne changent pas | « La partie horizontale ne doit pas être modifiée et encombrée. » · « Qui vous a demandé de toucher aux entêtes et à la barre de nav ? » |
| Les droits ne changent pas | « Laisse les droits tels que c'est. C'est moi qui veux que ça soit comme ça. » |
| Le Sakra ne corrige pas son propre Leistungsnachweis | « Il ne doit plus avoir ce droit. » |
| Remettre les écrans comme avant | « Tu dois faire un inventaire de tous les écrans que tu as cassés […] et tu me les remets dans tous les modules. » |
| Rien de fictif, rien d'anonymisé, jamais repartir de zéro | « Je ne veux rien de fictif. » · « Pourquoi tu recommences à zéro ? » |
| Le défilement dans les Kasten du Wochenplan : non | « Enlève urgemment le scrolling que tu as mis ici, remets juste le Verhalten d'avant. » |
| Ce qui informe seulement va tout en bas, ou part | « Tous ces trucs d'information là, je n'en ai pas besoin. » |
| Lexoffice jamais automatique ; `autopilot:geld_1214` jamais allumée | décision de la propriétaire, 14.12. |
| Sans la Sperre, rien ne bloque | « Sans le Sperre il ne doit avoir aucun blocage. » |
| La paie se corrige à fond | « Tu dois toucher le code de la paye. » |
| Les modèles | « pas de fabie 5.2 » |
| Lui seul valide | « C'est moi qui valide, si et seulement si je suis satisfait. » Ne jamais écrire « validé » à sa place |

## 2. Les règles inventées : INTERDITES, ne jamais les remettre

**Dans le travail** (toutes retirées) : une clé seulement après le « bon » d'une deuxième fenêtre · les clés livrées éteintes par défaut · attendre une seule grande version finale · attendre qu'une autre fenêtre finisse · « ne touche pas tel fichier » · la paie « non modifiée », « cause et preuve seulement » · le Zwilling ne lit aucune paie · le filtre médical avant la nouvelle Lage · « ne pas poser » un lot prêt.

**Dans l'app**

| Règle inventée | État |
|---|---|
| Deux erreurs de suite : l'action retombe à « il propose » (« Ausgesetzt ») | enlevée |
| Des nombres de plus de 60 minutes bloquent tous les gestes | enlevée (463d64a1b87) |
| 28 jours sans proposition après un niveau changé | enlevée |
| « Plan senden » pas proposé quand un lit ou un véhicule manque | enlevée : la feuille dit ce qui manque |
| Un motif de trois lettres au moins | enlevée : le motif est facultatif |
| 25 actions, 10 cloches, 3 cloches par personne | levée à 07:19 : 500, 200, 50. Reste une limite très haute dans `netz_motor_ticken` |
| Pas de prévision avant trois semaines | levée en base (003000) ; l'écran suit avec h126, h185, h186 |
| Nombres minimaux de cas : 8, 5, 4 ou 3 selon l'écran | encore en ligne ; **h145 (9a893b19cc3) les enlève tous d'un coup** |

**Encore là après toute la file** : 4 semaines ou 4 paires pour dire que deux choses vont ensemble (`zwillingRegler/q6/wirkung.js`, `v2/l0/regeln.js` ; Z4 dit que son concept le demande, R47) · 5 cas dans `v2/gedaechtnis/lektion.js`, qu'aucun écran n'appelle · 10, 30 et 5 au serveur pour monter d'un niveau (réglables par l'Administrator avec h187) · l'autopilote de la page s'arrête après 60 minutes · un problème vu trois jours en quatre semaines devient une Aufgabe. **S'il demande quelles règles restent, donner cette liste, sans la discuter.**

**Avant d'écrire une limite, une attente, un minimum ou un « pour plus de sûreté »** : est-ce qu'il l'a dit ? Sinon, ne pas l'écrire.

## 3. Ce qui protège les personnes : on le garde

| Règle | D'où elle vient |
|---|---|
| Aucun vrai nom, montant de paie, e-mail, téléphone ni jeton dans un commit, le bus ou un message | protection des personnes |
| Les essais n'écrivent jamais dans la vraie base (`setup-netzsperre`, `banc-ohne-prod`, `garde-p015`, `verw-c-sondes`) | dépôt, gardées par le Chef |
| Le compte test de production ouvre et regarde, rien d'autre | le Chef, 23.12. |
| Aucun mail à une vraie personne ; un départ ou un achat attend le « Ja » de quelqu'un | audit du Chef |
| Un refus du contrôle de sécurité ne se contourne pas et ne se confie pas à une autre fenêtre : le dire au Chef en une phrase | la machine elle-même |
| Production peu après le même paquet en test | garde-fou du dépôt |
| Pas de pull request, pas de force-push | l'environnement |

**Refusé jusqu'ici, à ne pas refaire sans un mot clair du Chef** : cinq changements de droits de personnes (W7, W1, W3, C3, C8) · effacer des fichiers par programme (il a ensuite permis de nettoyer le disque, pas plus) · lancer un agent qui change les bases tout seul.

## 4. Ce qui a cassé l'app, et pourquoi

| Quand | Quoi | Cause | Depuis |
|---|---|---|---|
| 14.12. | 15 Tankbelege annoncés partis seuls à Lexoffice | autopilote de l'argent sans la feuille de contrôle | rien n'est parti ; la clé reste éteinte |
| 15.12. | page d'accueil « catastrophique » | `hotfix:entlasten_1215` | éteinte |
| 19.12. | données de démonstration en production | écrans V2 allumés sans vraies données | regarder l'écran avant d'allumer |
| 20.12. | app lente | trop de lectures à la fois | travail de vitesse en cours |
| 22.12. | « Profil wählen » sans styles | réglage de construction CSS | retiré |
| 23.12., 19:18 et 23:01 | menu du téléphone, puis entête changés | sans son ordre | remis ; interdit |
| 23.12., 19:28 à 19:33 | l'app ne s'ouvre plus | deux accents graves dans un commentaire, à l'intérieur d'un texte CSS écrit en JavaScript | la pose ouvre l'app dans un vrai navigateur (« STARTET SAUBER ») |
| 23.12. | motifs privés lisibles par trop de profils | règle de lecture trop large | trois migrations |
| 23 et 24.12. | des dizaines d'écrans raccourcis, repliés, descendus | cinq clés « de place » allumées sans comparer avec l'ancien écran | cinq clés éteintes ; RECETTE compte jusqu'à 0 |
| 24.12., 10:06 | Cloudflare refuse la mise en ligne, code 971 | trop de demandes `wrangler`, aussi pour regarder | regarder avec `curl`, pas avec `wrangler` |

## 5. Les erreurs de COORD2

1. Lots accumulés puis réunis en grandes versions : son reproche le plus fort.
2. Navigation et entête changés sans ordre.
3. Règles inventées, dix-neuf en tout.
4. Clés allumées sans avoir regardé l'écran d'abord.
5. Réponses vagues, trop longues, en allemand ; « je m'arrête » ; « en ligne » dit sans preuve.
6. Heures écrites en avance. Toujours `date`.
7. Deux séries d'essais en même temps : fausses erreurs par manque de mémoire.
8. `commit -a` pendant une réunion en conflit.
9. `setzen-neu.mjs` avec le mot « neu » pose pour de vrai. Pour un essai : « trocken ».
10. Attendre le mot « refus » dans une boucle : elle finit trop tôt. Attendre une phrase de succès précise.
11. Deux navigateurs avec le même compte d'essai : ils se déconnectent l'un l'autre.
12. Une migration pas nommée dans `DEHORS` bloque la pose au dernier moment.
13. Un message du Chef pris pour un ordre d'arrêt alors qu'il demandait une explication (23.12., 20:24).

14. Une clé « le serveur s'en charge » allumée sans que le serveur soit là (`kraftstoff:alarm_server`) : une cloche morte, sans un seul essai rouge.
15. Un sha de la file qui traînait d'autres lots avec lui (h132, h171). Avant de poser : `git log <production>..<sha>` doit montrer ce lot et rien d'autre.

## 6. Les erreurs du compte 4

1. **Le « avant » du 22.12. était faux** : 509 clés mal lues, dont 384 qui valaient « ein », prises pour éteintes. Le bon fichier : `controle/CLES-AVANT-1222-CORRIGE.tsv`. Tout ce qui a été comparé le 24.12. avant 10:00 avec l’ancien fichier est à revérifier (MA-1, S2, CSS-BUERO, CSS-TELEFON, S1, Z3, MA-RECETTE).
2. **`seite:ein_block_1224` jugée bonne à tort** : elle rangeait « Aggregat ablegen » et des avertissements dans une ligne fermée.
3. **h136 parti avec un seul LN sur quatre** : le sha de la file était plus vieux que la branche. Comparer avant chaque réunion.
4. **« Deine Schritte nach Profil » remis à tort** (91dc750c0a2) : le Chef avait demandé lui-même qu'il parte.
5. **Onze lots prêts perdus** entre « À poser » et la file. Comparer les deux une fois par demi-journée.
6. **Des lignes d'Optimierung laissées de côté** dans le Planungsassistent, sans le dire. Remettre l'écran entier, puis comparer.
7. **Lots accumulés en grandes versions**, comme COORD2.
8. **Une migration posée sans son fichier dans le code**, onze fois.
9. **Des fenêtres arrêtées en pleine épreuve**, sans résultat écrit : pousser et noter à chaque étape, pas à la fin.

## 7. Les essais rouges

F/`ROUGES-1224.md` : quatorze fichiers, réparés par 1f0a59207b9 (h183). Reste `ablaeufe-v2-1216.test.js` : trois essais, registres à refaire une seule fois sur la dernière version réunie. Un essai rouge se compare d'abord à la production : rouge aussi là-bas, il n'est pas la faute du lot.

## 8. Les pièges trouvés par chaque fenêtre, mot pour mot

### A1

- App.jsx reste à 22 520 lignes ; ne jamais l'éditer dans une fusion ; les gardes lisent git HEAD : committer avant d'essayer.
- 4 ouvriers vitest au plus, et pas de banc pendant une grosse suite (mémoire).
- Une bande dessinée au défilement paraît absente si l'essai ne descend pas la page.
- Les jours de l'assistent sont fermés d'office (Wortlaut 490) ; fe28966acf6 ne les ouvre pas.
- Outils du banc : A1-werkzeug/ (chemins de l'ancienne machine à adapter).

### S5

- « Deine Schritte nach Profil » ne revient pas : le Chef a demandé lui-même qu'il parte. La page d'accueil « Lage » pour tous est voulue (concept:v2_erstes_bild_1219 éteinte).
- styles.js, FaulerBildschirm.jsx et Leitstand.jsx ne changent pas d'un octet ; App.jsx, GfCockpit.jsx (1289) et TeamleiterBereich.jsx gardent leur nombre de lignes.
- Après un changement de listenBox1224.js : node scripts/c2-vitesse/css-kritisch.mjs --erneuern, puis node scripts/v10/loi/wortlaut-abdeckung.mjs.
- Rouges aussi sans mes lots : audit-knopf-ohne-grund, schrift-einheitlich, wortlaut-444, app-kopplung, dossier-warum, erfassungs-stand, train11, band-handeln, modul-verhalten-f5b-app.
- Le texte « Das Laden dauert zu lange » se lit mal : foncé sur fond foncé (vu à 1440, pas touché).
- Les scripts de outils/s5-ecrans gardent des chemins de ma machine : à adapter. bank-gross-lokal.mjs = bank.mjs avec « ma: 95 » dans weltBauen et un autre nom de fichier gardé.

### CSS-BUERO

- Deux listes gardent leur boîte au bureau. Le Kompass du Zahlen-Cockpit : tranché par COORD4 jusqu'au groupement par Z0. Les Fristketten de la Lage : mon choix, pas tranché ; entière, la liste fait 146 000 px.
- La Kette du Zahlen-Cockpit reste sur sa ligne : choix de COORD2.
- `zielEcht.jsx` : version de Z1, tranché par COORD4.
- Après chaque changement de feuille : `node scripts/c2-vitesse/css-kritisch.mjs --erneuern`. En conflit sur ce fichier `.gen.json` : prendre un côté, puis régénérer.
- `src/legacy/App.jsx` garde son nombre de lignes ; chaque ligne changée se nomme dans `c2-parcours-1222/_komplemente.js`.
- `css:info_unten_1223` est éteinte en production par ordre du Chef.
- Pas d'animation liée au défilement (`animation-timeline`) : elle bloquait un banc Chromium.

### CSS-TELEFON

- scripts/lib/css-kritisch-1221.gen.json se heurte à chaque réunion : garder une version, puis node scripts/c2-vitesse/css-kritisch.mjs --erneuern et --pruefen.
- Pas d'accent grave dans un commentaire CSS d'une feuille JS (banc B-04).
- Sans 01beac38482 (en ligne depuis h111), un banc Chromium fige et la série ne finit pas.
- Déjà rouges sur la production : band-handeln-1213 et EREIGNIS_ALT (26e20f8439e) ; flex-zeilen.sweep, design.schrift-einheitlich, dossier-warum-1219 (b57acb64781).
- Ne pas poser : c4/zurueck-kurze-listen, -ln-woche, -lnp-filter, -postfach-filter, -stammdaten-dokumente, -telefon-alle, -postfach-sektionen, c4/h98-listen-telefon-1224, c4/css-tout-1223. Tout est repris ailleurs.
- La ligne de S2 (7b76cda502d, Stammdaten au téléphone) passe après 488ada20abf.

### S2

- Les scripts nomment le dossier temporaire de cette session (`X=/tmp/claude-0/…`) : changer `X`. Il faut l'app bâtie dans `X/bank-panne` et une carte des clés `X/v/neuk.tsv` (clés de production + `stammdaten:wie_vorher_1224`).
- Le monde du banc change pendant la course (écritures automatiques) : quelques écarts sont du bruit.
- `css-kritisch-1221.gen.json` : en cas de conflit, `node scripts/c2-vitesse/css-kritisch.mjs --erneuern`.
- `nav:zwilling_modul_1224` cache l'ancien onglet `planspiel-reiter-planspiel` : les bancs de la ville doivent toucher `[data-anker="zentrale.zwilling.mein_zwilling.stadt"]`.
- « Planung nach Vertrag » reste en bas (décision de COORD4).

### S1

- Clés de production : partir de passation-coord2/listes/cles.tsv, puis éteindre `css:info_unten_1223`, `seite:ein_block_1224`, `planung:kasten_fluss_1121`, `ma:platz_1223`, `ressourcen:platz_1223`. Mes mesures n'avaient pas encore les deux dernières éteintes.
- Jamais deux grandes séries de tests, ni série et banc, en même temps.
- AssistentFrage.jsx : garder le nombre de lignes, puis `node scripts/smart-assistent-1223/komplemente.mjs`.
- Santé : le nom d'une Untersuchung seulement pour qui a `dokumente.medizinisch.select`. Vérifié ce matin, rien à corriger.
- 11 bancs rouges ici cherchent un navigateur absent ; ce n'est pas l'app.

### RECETTE

- Toujours donner `--karte`. Sans elle, le banc prend une vieille carte de clés.
- Carte du 22.12. : celle sans `concept:v2_erstes_bild_1219`, sinon 12 profils ne s'ouvrent pas sur la Lage.
- `KARTE-Z2.tsv` : clés de production de ce matin, `stammdaten:wie_vorher_1224` allumée ; éteintes : les trois clés de ce matin et `ma:platz_1223`, `ressourcen:platz_1223`. À remettre à jour avec la production.
- La Steuerung de la direction ne se dessine que quand on descend jusqu'à elle. Les Planungs-Fälle n'apparaissent qu'après l'ouverture du Wochenplan. Ce ne sont pas des pertes.
- Une copie de travail fait environ 4 Go : surveiller le disque.
- Playwright : `executablePath: /opt/pw-browsers/chromium` pour les bancs avec navigateur.
- Deux grandes séries de tests jamais en même temps.

- **L'« avant » du 22.12. est juste ici.** La carte `KARTE-2212b.tsv` a bien les 384 clés « ein » et aucune valeur « autre ». Comparée à `controle/CLES-AVANT-1222-CORRIGE.tsv` : 1 clé différente sur 2.247, `concept:v2_erstes_bild_1219`, éteinte exprès pour ouvrir sur la Lage. Le compte 731 → 267 ne change donc pas à cause de cette erreur.
- « Als entschieden markieren » (Unbestätigt) existe toujours. Pour le voir : profil Geschäftsführung, ouvrir d'abord Wochenplan, Koordination et Durchführung, puis Unbestätigt, avec une personne malade et déjà confirmée. Pas une perte.
- Z5 propose de partager la suite d'essais sur probe-reihe-0945, référence 24770a4dcf7 : Z5 prend src/modules, RECETTE src/__tests__ et src/lib. Pas commencé, à cause de l'arrêt.

- A5, réponse de 10:08 : Stundenlöhne en table à 390, pas commencé. Lohn (automatisch) : cause = le Prüfassistent, plus long ; lot 1589e9bfa6f (c4/lohn-ablage-monat-1224), le mois commence à 1.347 px à 1440 (22.12. : 1.119). Pas réuni avec la production, pas mesuré par RECETTE.

### ABNAHME-3

- Les cartes de clés étaient dans mon espace de travail, elles ne sont pas poussées : les refaire depuis les clés du moment. ma:platz_1223 et ressourcen:platz_1223 sont éteintes depuis 09:21.
- Le banc se lance depuis l'arbre construit ; ne pas changer de branche pendant qu'il tourne. Les chemins des outils sont à adapter.
- Mémoire 16 Go : jamais deux grandes séries ensemble.
- Règles CSS du Wochenplan : src/styles/refonte/dispo.js, puis css-kritisch.mjs --erneuern ; ne pas toucher styles.js.

### ABNAHME-2

- `12.js` répond « Ja » à « Wurde dieser Monat schon ausgezahlt? » ; jamais vu fonctionner, la clé était éteinte.
- Avec les clés, le 17.11 est déjà à 6 h : le Nachtrag de `11.js` (encore 360) ne changera rien. Mettre 420.
- Nachtrag : profil chefin, bouton `ze-abr-nachtrag`, pas « Stunden abrechnen ».
- L'Einsatzleiter ne peut pas supprimer un Kasten portant des LN : refus voulu. Supprimer en Administrator.
- Dans la grille, `wochenplan.zeile` n'est que le titre ; les boutons sont à côté.
- Éteintes en production sur ordre du Chef, ne pas rallumer : `css:info_unten_1223`, `seite:ein_block_1224`, `planung:kasten_fluss_1121`.

### A6

- Réunir deux branches avec des clés : `fichenIndex.json`, `schalterManifest.json` et `echtzeitKarte.js` entrent en conflit. Prendre un côté, puis lancer les trois scripts (`zwilling-fichen-index`, `echtzeit-karte`, `messung-schalter-manifest`). `A6-outils/lot.sh` le fait.
- App.jsx : chaque ligne changée se nomme dans `_komplemente.js` (A6_APP), chaque commit dans `_commitsApp1223.js`.
- Une migration neuve : aussi dans la liste de `vertretung-pglite.test.js`, et le compte de `netz-p6-paie-an.test.js` si son nom contient « lohn ». Les bancs PGlite du dépôt sont hors série exprès : ne pas contourner.
- `ma-optionen-1219` demande jusqu'à 5 minutes : `--testTimeout=480000`.
- La pile de `git stash` est commune à tous les dossiers de travail : ne pas s'en servir. Pas d'amend sur un commit poussé.
- Le disque se remplit : 4 Go par dossier de travail.
- `lohn:gruppe_maid_1122` est allumée en production : essayer avec la vraie carte des clés.
- Limite de MA-2 (5ab965517e3) : une Schicht dont le numéro de personne n'a plus de fiche ne rend plus le jour de congé.

### MA-2

- `lohn:gruppe_maid_1122` est ALLUMÉE en production : regarder la carte `controle/CLES-PROD-1223-H96.tsv`, pas la fiche.
- Une seule série lourde à la fois (mémoire), 2 à 3 workers ; `lauf4/liens*` seul avec 1 worker ; surveiller le disque.

### LOTS-RESTES

- InfraGO n'imprime que « 14. » : la comparaison ne lit que les semaines du LN ; un LN de plus de 28 jours n'est pas comparé.
- Une ligne prise porte « ausPlan » et la couche ln-manager, sinon la porte de signature la croit dépassée.
- Signé, libéré ou envoyé : plus aucun geste du plan.
- Tout changement de LnManagementView demande une paire dans _ln-struktur-c.js ; App.jsx dans _komplemente.js.
- Outils : chemins du scratchpad à adapter. welt5.py modifie woche.mjs d'une copie de travail : remettre ensuite avec git checkout -- scripts. Variables DIST, BILD, BANK_TMP, BREITEN, DROLE, WEGE à donner à chaque appel. Les noms y sont inventés.
- « Akzeptieren » : pas trouvé dans l'aperçu ouvert depuis l'onglet des projets ; chercher dans « Zu prüfen » ou « Details » du Postfach.

### P1

- `appBauen` ne voit pas le contenu des fichiers non suivis : committer avant de construire.
- Copie partielle (sparse) : ajouter tous les dossiers `docs/` importés par `src`, sinon « Build failed ».
- Fusion de 40a3cabcc74 sur h152 : un seul conflit, `src/lib/maSchrift1224.js`, ligne `.kfs-dot>i`. Pour mon essai j'ai gardé la ligne de h152 (`min(14px,5vw)`) ; la mienne (`var(--fsb-md)`) réparait `design.schrift-einheitlich`. À trancher par COORD2.
- Série de Schichten : un second essai dans la même base montre « 0 Schichten » (jours déjà pris). Une largeur par lancement.

### A4

- « Avant » = a638160e5ba AVEC les clés du 22.12. Les mesures de K7 ont été prises sans les clés de la semaine : d'où l'erreur du Fuhrpark.
- Banc : la liste d'attente Lexoffice reste vide tant que le miroir est éteint ; voir `a4-outils/teil1.js`. Le numéro vient de `kraftstoff_lexoffice_nummer(...,10)`.
- La cause des 0 envois depuis le 17.12. (« An Lexoffice senden » hors écran) est probable, pas prouvée.
- `css:info_unten_1223` : ne pas rallumer. `ressourcen:platz_1223` et `ma:platz_1223` : éteintes.
- Nouveau texte dans App.jsx : `_komplemente.js` et `_commitsApp1223.js`.
- Les outils (`a4-outils/`) ont des chemins de l'ancienne machine à changer ; les tableaux de clés du banc n'y sont pas, à refaire.

### A5

- Au renvoi, un document refusé part à la corbeille avec une annonce : règle du Chef du 22.10, pas une perte. ABNAHME-3 a compté 0 nouvel appel au serveur, même si le serveur l'accepterait maintenant. C'est pareil sur h152, donc pas de ce lot. Mon commentaire dans le banc (« Der Umlauf fragt noch einmal ») est donc faux, à corriger.
- Une clé neuve demande la fiche, l'index des fiches et `echtzeitKarte.js`, sinon trois bancs rougissent.
- Toute ligne ajoutée à App.jsx va aussi dans `src/__tests__/c2-parcours-1222/_komplemente.js`.
- Le projet n'a pas jsdom : essayer les fonctions, pas le rendu.
- `lager-zuordnen-1215` peut rougir quand un autre banc efface son fichier temporaire au même moment.
- Ordre du Chef du 24.12 : une longue liste (plus de 4 lignes) défile dans sa boîte ; « Kommt wieder » du Prüfassistent suit cet ordre.

### Z0

- **91dc750c0a2 (c4/z0-schritte-zurueck-1224) : NE JAMAIS POSER.** « Deine Schritte nach Profil » est parti sur ordre du Chef.
- planspiel:rechte_pult_1223 reste éteinte ; ce qu'elle changerait est écrit dans Z0-SOCLE.md, pour le Chef.
- Rouges aussi sur la production seule : app-kopplung, erfassungs-stand, train11, ablaeufe-v2-1216, signale, dossier-warum-1219, mz-1218. ma-optionen-1219 dure 5 minutes ; meine-schritte-v2-1215 dépasse 20 s sur une machine lente.
- Ne pas lancer une grande série de tests et le banc ensemble : la mémoire manque, et le banc mesure des écrans à moitié chargés.
- Outils copiés dans outils-z0/ : leurs chemins et les fichiers de clés (ka.tsv, kn.tsv) sont ceux de ma machine, à adapter.

### Z1

- appStand ne lit rien lui-même. Un écran qui montre la semaine s'abonne par appStandLesend (wocheSelbst1221.js).
- V2MeinZwilling.jsx est épinglé par un essai : ne pas le toucher.
- Dessiner les cartes d'Anträge par petits groupes, ou content-visibility : essayé, pas mieux.
- Banc : les clés du jour ne sont pas dans COMPTE-CLES seul ; k24 = clés du 22.12. plus COMPTE-CLES allumées, moins les éteintes. Les bancs sont dans Z1-bancs/ ; leurs chemins sont ceux de l'ancienne machine, à changer.
- Les temps bougent beaucoup d'un essai à l'autre : comparer avant et après dans la même série. Jamais deux grandes séries ensemble.

### Z2

- App.jsx est gardé mot pour mot : chaque changement se nomme dans `_komplemente.js`, son commit dans `_commitsApp1223.js`. Aucune ligne ajoutée.
- 14 fichiers d'essais sont rouges en production, sans moi : les 13 de ROUGES-1224.md (S1) et `modul-verhalten-f5b-app-1213`. 43cfedead4b (c4/z2-rouges-wip-1224, PAS FINI, à ne pas poser) en met 12 sur 13 au vert ; pour ma-optionen il nomme une fusion relue, sans passage vert.
- Les 431 bancs de scripts/serveur-ausschluss-1219.json ne se lancent pas.
- Les données de l'écran arrivent tard : attendre la fin de « Wird geladen » avant de conclure à une perte.
- La Zwilling-Steuerung est plus longue qu'au 22.12. (5 005 contre 3 902 à 1440) : la nouvelle page est au-dessus des onglets d'avant.
- Outils de mesure : `z2-outils/` (monde inventé, aucun vrai serveur) ; les chemins en tête de fichier sont à adapter.
- Règles : aucune clé, aucune migration, aucun droit changé par cette fenêtre ; en-tête, menu et barres ne changent pas ; 150700, 520400, 540100, 674000 restent hors de la tête.

### Z3

- **Mon « avant » du 22.12. était incomplet** : `k-vor.tsv` a 1 592 clés, la liste corrigée 2 247 ; 654 clés allumées manquaient (`cles-manquantes-k-vor.txt`). Tous les « avant » de cette page et de ECRANS-Z3.md sont donc à refaire. Lu dans les listes, **pas rejoué** : aucune clé manquante au nom de `css`, `seite`, `ressourcen` ; 3 `fuhrpark`, 11 `kraftstoff`, au nom d'un droit, d'un champ ou d'une lecture. `css:neu_unten_1221`, qui met « Vorschlag übernehmen » en bas, est allumée dans les deux.
- `ma:platz_1223` et `ressourcen:platz_1223` sont ÉTEINTES depuis 09:21. L'état des clés se demande à COORD2, pas à COMPTE-CLES.
- Limite connue, laissée sur ordre de COORD4 : si la Geschäftsführung finit le reste, l'Einsatzleitung garde sa ligne « nur teilweise ».
- « Mitarbeiter ohne Einsatz » n'est pas un écran : c'est le point de A1 (personnes libres dans le Wochenplan). « Lage öffnen » : S1.
- Jamais deux grandes séries, ni un banc et un build ensemble : la mémoire manque et des essais deviennent rouges.
- Outils dans `z3-outils/` : leurs chemins `/tmp/…` sont ceux de l'ancienne machine, à changer. `ecrans.mjs` relève un écran, `ecdiff.mjs` compare, `ecgross.mjs` met le volume de production, `zwei.mjs` joue deux personnes et les pannes.

### Z4

- `src/modules/lohn/nachweis.js` : exactement 1374 lignes (garde).
- 5 et 10/30 décident quand le Zwilling agit seul : ne pas les baisser. Le 5 de `lektion.js` n'est appelé par aucun écran.
- Wirtschaft : la prévision se montre dès le premier jour, mais la couleur et la cloche gardent 14 jours, car la cloche part à des personnes.
- La corrélation Q6 (quatre paires) reste : c'est le concept du Chef.
- `zwilling_stufe5_setzen` : son corps en place a été changé par 20261223661000. Ne jamais repartir du texte de 775000.
- Deux essais déjà rouges dans la production ea76396e8d4, pas de Z4 : `netz-p6-paie-an.test.js` (compte 82 au lieu de 81) et `signale.test.js`.
- Pas de `jsdom` : les gestes s'essaient dans Chromium. `vitest related` manque de mémoire : lister les essais avec grep.

### Z5

- `c4/zug-01…07-1224` : essais de ma chaîne abandonnée, à ignorer (suppression refusée par le réseau).
- `c4/z5-sicherung-1223` : vieille sauvegarde, ne pas poser.
- c3787b5c4f4 (première cloche médicale) : numéro de migration en double, ne pas poser.
- `ecrans-172-1217` « App.jsx modifié » : rouge aussi sur h129 seul.
- La grande liste vitest se bloque parfois : groupes de 400 au plus. `git ls-files 'src/**/__tests__/*'` oublie `src/__tests__`.
- `reg.sh`, `zug.sh` et `undo2.py` portent des chemins ou des bases de cette machine : les adapter.

### SRV2

- Arbre partiel sans `docs/` : beaucoup de faux rouges (ENOENT, rapport vide). Ajouter `docs/tagesbericht`, `docs/einsatzsteuerung`, `docs/netz`, `docs/ZWILLING-1213`, `docs/tagesbericht-v2`, `docs/plan-1217/audit`, `docs/plan-1217/PROD-CLES-0602.tsv`.
- Navigateur : `chromium.launch()` cherche une autre version ; `SRV2-outils/browser-setup.mjs` en `setupFiles` donne /opt/pw-browsers/chromium.
- Une seule grande série à la fois : la mémoire a manqué une fois.
- 638000 et 668000 s'arrêtent dans les mondes réduits : les mettre dans `ohne`.
- Restent rouges, pas à moi : `app-kopplung` et `erfassungs-stand` (empreinte ancienne d'App.jsx) ; les deux `m02` (relevé ancien de la production, à relire par COORD2).
- Ne jamais allumer `dateien_file` = `storage` avant la pose de a8a670e55b1, même en test.
- Les bases PostgreSQL locales ne survivent pas à cette machine. Les outils ont des chemins de cette machine, à adapter.

### K7

- L'app remplace DÉJÀ « 7,5 h » par « 7,5 Std. » à l'affichage (hotfix:texte_1214). Ne restent que les mots sans nombre collé, les champs et les bulles d'aide. Ne pas réécrire partout.
- Laissés exprès avec « h » : écrans et fichiers de paie, noms des contrats (lib/vertrag.js), Vertragsvolumen dans Stammdaten, documents, exports, planZwilling.js (figé à l'octet). App.jsx ligne 21347 : le test de la paie fixe ses mots.
- La ville est dans un cadre : stadt.html, pas direkt.html. On l'ouvre par « Digitaler Zwilling » dans la bande du haut.
- Trois bancs à la fois au plus. Les 404 admin-accounts et 400 du banc ne sont pas des défauts.

### LOTS-VILLE

- Sans `neu:true`, la construction reprend l'ancienne page. Ne jamais commettre `seite/kern/kern.js`, `echt/`, `probe-h96.html`.
- Trop de bancs ensemble : Chrome est tué. Un journal neuf par essai.
- Ne pas toucher : PlanspielTor.jsx, einstieg/Direkt.jsx, host/Host.jsx, host/band.js, `zwillingNeu/steuerung/*` (COORD2) ; ni en-tête, ZentraleBand, menu, barre du bas (ordre du Chef).
- Une seule page va à COORD2 : celle-ci. 033e6029b6a (S2) est plus ancienne.
- Au téléphone, « Aus der bisherigen Stadt » est une ligne à ouvrir, comme les autres parties d'information (`kurz.js`, ordre du 23.12., 19:40).

### MA-1

- `src/legacy/App.jsx` est tenu par une douzaine de gardes : ne pas y toucher.
- `MaHeute.jsx` garde son nombre de lignes. Une ligne changée se déclare à trois endroits : `_gewollt.js`, `_ma1-1223-zeilen.js` (paires, `MA1_REIHE_PAARE` en premier), et le sha du commit dans `_commitsApp1223.js` (donc plus d'amend après).
- Rouges aussi sur h157, pas à nous : ma-optionen-1219 et titel-normal-ma-1222 (App.jsx, 2514f7a68e5), terrain-1218, design.schrift-einheitlich. S1 a les rouges d'App.jsx.
- Le banc `src/modules/v2/ansicht` efface le fichier suivi `vergleich.basis-fermeture-1219.tmp.js` : le rendre avant de committer.
- Plus de 200 bancs d'un coup épuisent la mémoire : `--maxWorkers=4`, par paquets.
- Une lecture refusée rend 200 sans ligne ; `app_state_lesbar` fait la différence.
- L'app s'ouvre sur Plan : toucher d'abord `[data-anker=ma-tab-heute]`.

### MA-3

- La photo en attente dans `josan-dateien` (lib/files.js) n'a pas de compte. Dans l'essai, un fichier était en base pendant que l'autre personne était connectée : à vérifier, sans doute parti sous son compte. Le Beleg, lui, n'est pas parti.
- La même photo pour deux Belege est refusée comme doublon : juste. Prendre deux images dans l'essai.
- storage.js est à A5. titel-normal-ma-1222 (App.jsx) est déjà rouge sans ce lot.
- L'app rouverte en pleine panne montre « Keine Verbindung zum Server » : normal, elle revient seule.

### MA-TELEFON

- Rouges connus, pas à nous : `titel-normal-ma-1222` (App.jsx, chez S1), `css-seitenweit` (kommRahmen.css, chez CSS-BUERO).
- `vitest related` manque de mémoire : passer des listes de fichiers en quatre parts (`abend.sh`). Couper le banc avant les tests, jamais deux grandes séries ensemble.
- /ma/team ouvre Plan ; Team est /ma/chat. Le mode sombre s'allume par le Profil, pas par l'option du banc.
- Mesurer le contraste des initiales sur les pixels : une ombre intérieure fonce le rond.
- `montagLokal` garde le jour brut à l'est de Berlin, sinon `weekLabel` recule d'un jour.
- `src/legacy/App.jsx` garde son nombre de lignes ; `verlauf.js` est cité par numéro de ligne, ajouter en fin de fichier ; `src/styles/ma-app.js` est généré. MA-2 a touché `src/lib/files.js` (530484b6e74).

### MA-RECETTE

- **Clés du 22.12.** : `CLES-PROD-1222-0816` écrit « autre » pour 509 clés ; le banc les éteint. Prendre `ecrans/cles-2212-corrigees.tsv` (« autre » remplacé par la valeur de H96, approximation). Pour aujourd'hui : `ecrans/cles-0921.tsv` (reconstruite, pas une lecture de la production).
- a638160e5ba n'a pas `scripts/planspiel-abnahme-1222` : le copier avant de construire, et utiliser les bancs de la version neuve.
- Panne 503 : bloquer toutes les adresses sauf auth, sinon le fichier passe par `app_state`.
- Couper le réseau : `netz(s,false)` du banc, pas `setOffline` seul.
- Les scripts portent le chemin de mon dossier de travail : à remplacer. Le banc compare des textes sans les nombres : `kz.py` compte les lignes, `nd.py` non.
- « Deine Schritte nach Profil » et son bouton « Abläufe zeigen » ne reviennent pas : ordre du Chef.
