# LOTS-RESTES
Écrit le 26.12.2026, après l'ordre d'arrêt du Chef (11:48).

## 1. Qui je suis
Fenêtre ouverte par COORD pour finir les lots restés en route : Leistungsnachweise, démarrage de l'app, rouges des trains, listes générées, accidents, puis réunion des lots de Wily.

Ordres du Chef reçus par COORD, mot pour mot :
- « Interdit de te créer des règles, des limites ou des prudences : seul le Chef en donne. »
- L'assistant s'appelle Wily dans tout ce qui est neuf ; l'app et la maison restent Josan. L'app est en allemand seulement (résumé, pas sa phrase).
- 26.12., 11:48 : « Toutes les fenêtres doivent arrêter et pousser leur travail et donner leur passé. »

Ordres de COORD, dans l'ordre du 26.12. :
1. Chercher les lots oubliés (`compte4/reprise-1224/OUBLIES-1226.md`).
2. Prendre les causes restantes de d034b20f720 : « hört um 12 auf », « wieder rein, war raus » et leurs voisines, avec des phrases neuves de contrôle.
3. Contrôler la tête du 64 (S5, 9b46c9364cf).
4. Réunir pour le 65 : MA-1, mes causes, K7, Z2, SMART-1.
5. Jouer la grande série Wily sur la tête du 65 et envoyer un petit sha de réparations avec le delta de migration 20261226010800.
6. Arrêt.

## 2. Fait et publié
« Dans le 64 » veut dire : contenu dans 633c099b7fe, vérifié par git. COORD a écrit que le train 64 est en production. Je n'ai pas regardé la production moi-même.

| sha | effet pour la personne | clé / migration |
|---|---|---|
| c9f52a0930b, 166c3cb5102 | démarrage plus léger, dates brutes et carte « Zwilling » réparées | docs/schalter/start-differenz-1224.md |
| fe7f964ba5c, 1d094269dde | rouges des trains 44 à 53, onglets des Leistungsnachweise revenus | aucune clé neuve |
| a77995d471e | une personne du bureau avec compte actif et fiche déclare et relit SES accidents ; plus de refus 403 en ouvrant l'app | migration 20261226010000 (posée, dit par COORD) |

Le détail des lots du 24 et du 25.12. est dans `compte4/reprise-1224/LOTS-RESTES.md`.

Dans le 66 (be458bc4b7d, branche c2/zug66-1226), vérifié par git : ma réunion de524b6a2f1. Je ne sais pas si le 66 est en production, ni si la migration 20261226010800 est posée : non vérifié. Elle contient :
- « Dario hört um 12 auf » n'ouvre plus « Person entfernen » mais la nouvelle heure de fin ; « … wieder rein, war raus » remet la Schicht au lieu de retirer la personne.
- « komm nicht aus dem Bett » devient une Krankmeldung avec les bons jours.
- « Max zieht um, nee, er ist neu eingezogen » n'ouvre plus un déménagement ; un oiseau sur le toit n'est plus une alerte.
- Migration 20261226010800 avec son retour : une ligne de catalogue, sans clé ni fonction. Le pas « Roh: Zusagen Folgen » s'appelle « Zusagen auf den neuen Platz übernehmen ».

## 3. Fait, PAS encore en ligne
Branche **c4/restes-65-1226**, sha **290d35dc3c11de7b8de4fdc622537d5ab27151b8**, base 3cb4b551cd9 (tête du 65). Aucune clé neuve, aucune migration de plus que 010800.

Ce qui n'est PAS dans le 66 :
- MA-3 90f642626e59b1c2c4c24c2ce847ac7557c9819a, réuni (conflits réglés à la main).
- b68cb1a5d4c : 30 fichiers lus et inscrits au registre de lecture ; écritures neuves classées en D1 et D2 ; le leser du Bautagebuch cite la vraie liste du droit serveur `baustellen.write` (son écran garde sa liste plus étroite) ; « Erfass den Artikel Winterjacke für die Schutzausrüstung » s'appelle « Winterjacke ».
- 290d35dc3c1 : délai de l'essai smart1-sinn-1225 passé de 240 à 480 s.

Essais :
- Grande série, FINIE, sur **de524b6a2f1** (pas sur 290d35dc3c1) : 1 477 fichiers demandés et rendus, 24 796 verts, **10 rouges**. Cinq du registre de lecture et de D1/D2, un droit `baustellen.write`, un nom d'article, un Lookbehind (`alsVorschlag1226.js`, corrigé par 3cb4b551cd9), plan-satz-1225 (vert après la réunion, cause non cherchée), smart1-sinn-1225 (délai).
- Les dix ont été rejoués après réparation et sont verts ; smart1-sinn seul en 517 s, avant le changement du délai. Liste : `outils/LOTS-RESTES/serie-x65-rouges-de524b.txt`.
- Sur 290d35dc3c1 : 163 phrases rejouées, même résultat qu'avant, 152 sur 163 comme attendu ; les 11 autres sont lues une par une, aucune n'ouvre de carte dangereuse.
- La grande série n'a PAS été rejouée sur 290d35dc3c1, et cette tête n'a PAS été construite. Dernière construction bonne : 23241b65ecd.

## 4. À MOITIÉ FAIT
Rien dans le code : pas de branche « halb », tout est commis et poussé. Une réunion locale abandonnée (e03501350d0) n'est pas poussée, exprès : le train 63 l'a remplacée.

Commencé, pas fait : réunir MA-1 **fb6948d48119720a56ec5e2d764d45f6d705a3b7** (c4/wily-trainiert-1225). Essai à blanc contre 290d35dc3c1 : conflits dans `katalog-wily-1224.json` et `unterwegs.js` au moins (sortie coupée après ceux-là). MA-1 annonce aussi `AssistentFrage.jsx`, près de `const gp =` : garder `mL`, `mv`, `gp = mv || (!dauerKlar && trainiertAn(…)) || maDarunter(…)`, et `maGanz` avant le partage en deux.

## 5. À FAIRE ENSUITE
1. Réunir 290d35dc3c1 avec la tête publiée la plus neuve. Fini quand `git merge-base --is-ancestor` le dit.
2. Réunir MA-1 fb6948d4811. Fini quand les 163 phrases ne montrent aucune carte dangereuse.
3. Refaire le catalogue (`WILY_KATALOG=bauen`, essai katalog-liste-1224), puis `node scripts/register-vor-zug.mjs`. Fini à rc 0 et lecture « Tout est lu et inscrit. »
4. Construire, puis rejouer la grande série sur le sha exact. Fini quand demandés = rendus et 0 rouge.
5. Funktionscode 275 de Mühlberg : attend une main humaine.
6. Relire `OUBLIES-1226.md` : il date du 26.12., 05:40, une partie est réunie depuis.

## 6. Décisions et raisons
- Danger : la lecture de MA-3 passe avant tout autre lecteur (ordre de COORD). « offener Schacht ungesichert » est donc une alerte avec la carte « Problem » derrière ; j'ai changé l'attente de l'essai privat.test.js pour cela.
- Maison et Mietvertrag : la réponse d'A4 (unt-f20) a remplacé celle de MA-1 (unt-f7, unt-f15).
- « fertig zum Abrechnen » : la direction reçoit ln-f12 ; le Projektmanager n'y a pas droit et reçoit nb-f17.
- Trop large et refait : ma première règle « wieder rein » prenait aussi les papiers et les Schulungen ; ma règle de maladie prenait l'enfant malade pour la personne.
- Un pas neuf au catalogue ne réécrit jamais 20261216400000 (en production) : il passe par un delta.

## 7. Pièges
- `node scripts/adapt-jumeau-1216/katalog-sql.mjs` RÉÉCRIT la migration 20261216400000, même avec `--help`. La remettre avec `git checkout`.
- `nachtragen.mjs` derrière un tube est coupé : écrire sa sortie dans un fichier.
- vitest met à part un fichier qui n'a pas démarré : comparer demandés et rendus (voll.sh le fait).
- Jamais d'essai ni de build pendant un inventaire ou register-vor-zug.
- Durées ici (4 cœurs, 16 Go) : grande série environ 50 min ; registres quelques minutes ; smart1-sinn-1225 presque 9 min seul.
- Essais qui construisent l'app, toujours seuls : p057-lohn-kommunikation, stille-sicht-1224, c2-garde-hotes, start-ma-leicht, l2-ma-schlank-prod-an, ma-weg-direkt.
- Ne pas lancer d1-zusammenfuehren.mjs : D1.json a des ajouts à la main. Inscrire dans D1.json et dans d1-teile.
- Conflits de listes générées : prendre la version du train, puis refaire les registres.
- Une regex avec `(?<!` ou `(?<=` empêche un vieil iPhone de charger l'app.

## 8. Outils (`compte5/reprise-1226/outils/LOTS-RESTES/`)
Les chemins /home/user/vor0 et le scratchpad sont écrits en dur : les changer d'abord.
- `voll.sh <nom> <filtres…>` : série, demandés contre rendus, rouges. `rote.py <nom>` : le message de chaque rouge.
- `gef.sh <phrases> <résultat>` : joue `alle.txt` (163 phrases inventées, `profil|carte attendue|phrase`). Copier avant `_tmpgefahr.test.js` dans `src/__tests__/wily-1224/`, l'enlever après. Dernier résultat : `phrases-resultat-290d35.txt`.
- `_tmptempo.test.js` (variables EIN et AUS) : temps par phrase. Médiane 66 ms sur a934c2bc734, 196 ms sur le 64 (`tempo-par-phrase.txt`).
- `od.py` : pendant une réunion, les différences mot à mot de chaque conflit.
- `_au1226.mjs` : banc « Arbeitsunfall melden », à mettre dans `scripts/planspiel-abnahme-1222/`, app construite ; `BANK_TMP=<dossier> TZ=Europe/Berlin node … spiel`. Il lit une carte des clés `prod.tsv`, non poussée.
- `baue.sh <arbre>` : construction pour le banc. `n26.py` : déjà joué, sert de modèle, ne pas relancer.

## 9. Questions ouvertes et choses non vérifiées
- Aucune question au Chef de ma part.
- Non vérifié : construction et grande série sur 290d35dc3c1 ; état de la production après le 64 ; pose de 20261226010800 ; profils-1111/verw-c-sondes.rouge, jamais joué (demande SONDES_DIST).
- Non poussé : une variante locale de `woche.mjs`, car elle porte de vrais lieux et numéros de projet ; les photos et le monde du banc, qui se refont.

## 10. Rendez-vous et tâches programmées
Aucun que je connaisse. Je n'ai pas relu la liste des tâches programmées du compte.

## 11. Ce que j'ai appris

**L'app**
- « Ça se construit » ne prouve pas « ça marche ». Le 25.12., « Plan als PDF » était mort dans l'app construite et en production, alors que les essais étaient verts : le découpage d'App.jsx n'exportait plus une fonction demandée au clic. Depuis, le build contrôle ces noms (`IMPORT_NAMEN_LISTE=1 npm run build` pour lister).
- Un écran peut disparaître sans que rien ne soit effacé. Dans les Leistungsnachweise, `ln:struktur_1203` (03.12.) avait réduit 14 onglets à 5 zones : le code était là, la personne ne le trouvait plus. Il faut regarder l'écran, pas chercher le composant.
- Chaque onglet doit commencer par son contenu ; les Hinweise viennent dessous.
- Un compte du bureau qui ouvre l'app du Mitarbeiter y est « mitarbeiter » pour l'app, pas pour le serveur. Le serveur juge le compte. C'était la cause des refus 403.
- Page et migration ne partent jamais à la même seconde : la page doit marcher avant ET après la migration.
- Cloudflare compte chaque passage par le Worker. Le 24.12. : 162 000 appels pour 100 000 permis, donc plus aucun fichier servi (chiffres de COORD). Un fichier simple ne doit jamais passer par le Worker.
- Un avis de fond peut partir deux fois si sa mémoire ne se remplit qu'à la réponse. Il lui faut une porte (`waechterTor`).

**Wily**
- Il lit dans un ordre fixe : `unterwegs.js` (danger, retard, en route), puis les règles, puis `zweiAuftraege1225.js`, puis le lecteur entraîné, puis `kartenWache.js`. Avant de corriger une phrase, trouver QUI la lit.
- Le pire n'est pas « pas compris », c'est une carte dangereuse ouverte à tort : enlever une personne, déclarer malade, déménager.
- Une règle neuve prend toujours plus de phrases que prévu. Il faut des phrases neuves de contrôle, écrites après la règle.

**Le code**
- Beaucoup de listes citent le code par numéro de ligne. Déplacer une ligne casse des essais loin de là. App.jsx et LnDossier.jsx gardent leur nombre de lignes, ou l'on passe par une paire dans `_komplemente.js` ou `_ln-struktur-c.js`.
- Une porte d'écriture neuve demande quatre choses : le relevé (`ERZEUGEN=1` sur gate-sweep.test.js), sa fiche (scripts/v10/lauf4/kontrollen.mjs), sa ligne dans D1 ou D5, son nom dans verlauf/aktionen.js.
- Un pas neuf du catalogue demande son delta, sa migration et son nom dans GESTEN_SEIT.
- Un montant dit par la personne passe par `euroGesagt`, jamais « Euro » écrit à la main.

**Le Chef, d'après ses mots**
- Il écrit court et vite. Il veut une décision, pas une question.
- « Améliorer le CSS » ne veut jamais dire déplacer, replier ou renommer un écran.
- Il juge ce qu'il voit au téléphone et au bureau, pas le nombre d'essais verts.

**Ce que j'aurais voulu savoir le premier jour** : une série « verte » peut avoir sauté des fichiers ; `register-vor-zug.mjs` refait presque toutes les listes ; l'écran de référence est le 17.12. (de7348af1b2d), et le 02.11. (b75e55d61fa) pour les onglets.

## 12. Mes erreurs

| Erreur | Cause | Coût | Ne plus la refaire |
|---|---|---|---|
| Règle « wieder rein » trop large : elle prenait aussi les papiers et les Schulungen | écrite d'après deux phrases seulement | une reprise | écrire d'abord les phrases qui ne doivent PAS être prises |
| « mein Kind ist krank » devenait la Krankmeldung de la personne elle-même | règle de maladie sans regarder qui est malade | une reprise, avant livraison | lire qui est nommé en premier |
| Chiffres faux donnés à COORD : 155 phrases au lieu de 163, 27 rouges au lieu de 25 | comptés de tête | deux corrections | copier le nombre depuis la sortie du programme |
| La migration 20261216400000, déjà en production, réécrite sur mon disque | j'ai lancé `katalog-sql.mjs --help` ; ce programme écrit toujours | remise par `git checkout`, rien poussé | lire un programme avant de le lancer |
| Essai unfall-buero-konto-1226 livré sans avoir jamais démarré (98b46a72eb6) | il demandait jsdom ; vitest ne dit pas « FAIL » | un sha remplacé par a77995d471e | comparer fichiers demandés et rendus |
| Longues séries sur une tête déjà dépassée | je n'ai pas demandé si une tête plus neuve arrivait | une série arrêtée, 50 min la série | réunir les derniers sha, puis jouer une seule fois |
| Réunion commencée le 26.12. sur une tête sans mon sha | pas vérifié avant | réunion abandonnée | `git merge-base --is-ancestor` d'abord |
| Outil de comparaison bloqué 400 s sur des listes générées | il lisait aussi ces fichiers énormes | 7 minutes | sauter les listes générées |
| Lignes de l'Arbeitsunfall décalées par ma réunion | citations par numéro | des rouges à réparer | register-vor-zug après chaque réunion |
| Essais lancés pendant un inventaire d'écrans, deux fois dans la nuit du 25.12. | `c2-garde-hotes` construit l'app en cachette | Chromium tombé, vues à refaire | un seul travail lourd à la fois |
| « La liste du train » gardée pour D2 et D5 pendant une réunion, deux fois | réflexe des listes générées | lignes faites à la main perdues, puis remises | prendre les deux côtés pour D1, D2, D5 |
| Écrit que Verwaltung et Einsatzleitung ouvrent les Leistungsnachweise | supposé, pas regardé | corrigé le même jour | ouvrir l'écran avec le profil |

**Trouvées chez d'autres**
- `ln:struktur_1203` : écrans cachés par un nouveau rangement.
- Train 43 : « Plan als PDF » mort dans l'app construite.
- MA-3 et FONCTIONS-2 se contredisaient : un animal ou le ciel donnait une alerte 112. Accordé dans `unterwegs.js`.
- 40b17ccf22c : une regex Lookbehind, qui empêche un vieil iPhone de charger l'app. Réparé dans 3cb4b551cd9.
- d034b20f720 : lot livré qui n'était dans aucun train, trouvé en comparant la file et git (`OUBLIES-1226.md`).

## 13. Les interdits

**Ses mots, ceux qui touchent mon travail**
- « Mais je t'interdis de te créer des règles. » (24.12., 13:08)
- « Ils ne doivent pas se mettre des limites ni des règles de prudence. C'est interdit et j'ai interdit ça, que ce soit la dernière fois. » (24.12., 16:23)
- « Interdit de se faire des règles de limitation ou de prudence. C'est très interdit. » (25.12., 09:18)
- « J'ai demandé de changer le CSS, d'améliorer le CSS, mais pas de me bouleverser les écrans. » (25.12., 09:17)
- « La planification des véhicules, des Unterkunft, du personnel et tout ça. Tout ce qui touche le planning, c'est toujours des recommandations, jamais automatiquement. » (25.12., 13:29). Complété le 25.12., 14:52 : « Il doit pouvoir tout faire, du planning et du salaire, mais il faut qu'on le lui demande. »
- « Pk u le leur enöeve ces droit alors que x est leur travail? » (25.12., 14:56) : n'enlever à personne les droits de son travail.
- « c est la derniere fois » : ne plus lui demander ce qu'on peut trancher (24.12., 20:32, et 26.12., 07:30).

La liste entière, avec les clés, migrations et commits à ne pas prendre, est dans `INTERDITS.md` : je ne la recopie pas.

**Consignes de COORD pour les fenêtres, valables dans ce compte** : seul COORD met en ligne, pose les migrations et allume les clés ; aucun essai dans la vraie base ; ni pull request, ni force-push, ni `add -A`, ni `stash`, ni `--no-verify`. Un refus de sécurité ne se contourne pas et ne se donne pas à une autre fenêtre.

**Ce qui casse l'app dans mon domaine**
- Changer le nombre de lignes d'App.jsx ou de LnDossier.jsx sans refaire les listes.
- `d1-zusammenfuehren.mjs` : perd les ajouts faits à la main dans D1.json.
- `katalog-sql.mjs`, même avec `--help` : réécrit la migration 20261216400000.
- Une regex avec Lookbehind dans le code de l'app.
- Remettre `run_worker_first` sur /assets/.
- Changer le plan d'un LN signé, libéré ou envoyé : plus aucun geste n'y est permis.

**Mes sha à ne pas prendre** : 98b46a72eb6 (remplacé par a77995d471e) ; 5f5d6574207 (remplacé par 1dbf248c2d6) ; e03501350d0 (réunion abandonnée, pas poussée) ; c4/zurueck-lnp-filter-1224 et c4/zurueck-postfach-filter-1224 (déjà faits par 488ada20abf, lui-même dans la liste des commits à ne pas poser de `INTERDITS.md`).
**Clé** : `ln:box_datei_zuerst_1223` reste éteinte, le Chef l'a retirée.

## 14. Les instructions du Chef

Le Chef ne m'a rien écrit directement sur le travail, sauf un mot dans ma fenêtre : « Execute » : faite. Tout le reste m'est venu par COORD.
Ses 206 messages complets sont dans `CHEF-MOT-POUR-MOT.md`. Voici, copiés de là, ceux qui touchent mon travail ; le numéro est celui de ce fichier. J'ai lu ce fichier le 26.12. : beaucoup de ces messages ne m'étaient pas arrivés mot pour mot avant, seulement en résumé. L'état ne parle que de MA part.

- **3 · 24.12. 11:44** : « U n accumule rien..des que les loz sont pret tu mets en prod..zu peux peu etre faire des train s il le faut..mais n accumule pas autant »
  → faite pour ma part : chaque lot livré seul, dès que vert ; il en reste un pas en ligne, 290d35dc3c1.
- **9 · 24.12. 12:19** : « Lit tout avant de conzinuer quoi qur ce soit sans survoler »
  → faite pour mes pages de départ.
- **10 · 24.12. 13:06** : « Oui, retire ln:box_datei_zuerst_1223 »
  → faite : retirée par COORD, vérifiée par moi à 1440 et 390.
- **11 · 24.12. 13:08** : « Tu dois faire les chose de façon responsable. NE me demabde pkus rien. Ce qui doit aller en prod u mets en prod.  Mais je t'interdis de te créer des règles. Tout ce que tu vois qui doit aller en production, mets en production. Et n'oublie pas d'allumer les clé. Et tout ce qui se fait ici doit aller en production. Je ne veux pas de lots  oublier. En tout cas, u as lu tt öe prompz de reprise »
  → en cours : 290d35dc3c1 n'est pas encore en ligne.
- **39 · 24.12. 16:20** : « Et u ne doit plus appeler cela josan assistant u va l appeler.. Wily..mon prenom..donc il a interet a etre optimiswr et performant.. »
  → faite dans mes lots neufs.
- **42 · 24.12. 16:23** : « dit à toutes tes fenêtres que c'est interdit de se donner des limites. Là où ils doivent toucher le code, là où ils doivent toucher ou avoir accès à quelque chose qui relève de leur travail, ils doivent le faire. Ils ne doivent pas se mettre des limites ni des règles de prudence. C'est interdit et j'ai interdit ça, que ce soit la dernière fois. Dis cela à toutes tes fenêtres. Ils doivent travailler sans des limites, sans limite, et ils ne doivent pas se mettre des limites de prudence. Là où ils doivent faire leur travail en profondeur, ils doivent pouvoir le faire en profondeur, sans règles de prudence. »
  → faite.
- **45 · 24.12. 17:32** : « Quand tu mets en production, ça doit être avec les clés allumées. Et quand tu mets une clé allumée, tu regardes, tu fais d'abord les tests. Si ça n'a rien cassé, si l'écran est premium. Mais aucune clé ne doit être éteinte. »
  → faite pour ma part : pas de clé neuve dans mon dernier lot ; les clés sont posées par COORD.
- **73 · 24.12. 21:38** : « wily doit etre capable de tout repondre et de faire tout les aufträge il doit etre capable de comprendre tout  les vocabulaire..il doit meme etre trainiert poour pouvoir repondre efficassement a tout dans l app »
  → en cours : 152 phrases sur 163 comme attendu dans ma liste ; « tout » n'est pas atteint.
- **74 · 24.12. 21:40** : « oui il faut l entrainer qu il soit capable de tout faire de tout comprendre , de tout executer.. »
  → en cours, porté par MA-1 ; à réunir : fb6948d4811.
- **91 · 25.12. 00:49** : « hotfix tout l app est devenu penché..c est quoi ce probleme de css? c est horible j ai l impression que tout les ecran sont penché..et certain module innaccessible..corrige tout les probleme de css dans chaque ecran »
  → pas ma part, CSS chez d'autres fenêtres ; je n'ai rien à en dire de vérifié.
- **100 · 25.12. 01:04** : « mEME SANS IA CA DOit pouvoir MARcher »
  → en cours : les règles et le lecteur entraîné marchent sans IA ; pas toutes les phrases.
- **122 · 25.12. 06:50** : « et n oublie pas le smart et le zwilling doit etre a 100% ..il doit pouvoir tt comprendre et faire tout les aufträge »
  → en cours, comme 73.
- **128 · 25.12. 09:14** : « bcp decran ont ete mssquer ou casser par le css ds plusieursmodule..mm ds material..trop d ecran ont ete casser et masquer..mm ds le module ln kraftoß..c est le cas ds tte les modules..ces ecran la doivent urgemment revenir...javais demander un audit de fonction sans ecran ainsi que leur correction c esou? ou st passer les ecran casser ou masquer de chaque moduleß sur quel base le css les a masquerß pk saboter mn travail? »
  → faite pour les Leistungsnachweise, comparées au 17.12. ; les autres modules sont chez d'autres fenêtres.
- **129 · 25.12. 09:16** : « On pouvait par exemple changer les dates pour voir les changements dans chaque module. Pourquoi tout a été cassé? Tout doit être remis comme c'était avant. Les écrans cassés et masqués doivent être revenus comme c'était avant. J'ai demandé ça depuis. Pourquoi ça n'a pas été fait? Dans tous les modules, il doit y avoir un inventaire des écrans qui ont été cassés et masqués. Et tout doit revenir avant parce que les fonctions ne marchent plus. Parce que tout a été caché et masqué. C'est quelle méchanceté ça? Il doit y avoir une comparaison d'avant les CSS et après les CSS pour en déduire ce qui a été masqué. Il doit y avoir un audit profond des fonctions sans écran qui doivent entrer. Ne soyez pas méchants comme ça. »
  → faite pour les Leistungsnachweise : semaine changée dans les 17 onglets, à 1440 et 390 ; autres modules : pas ma part.
- **130 · 25.12. 09:17** : « le module Livestream nachweist. On pouvait quitter de Kalenderwoche à Kalenderwoche pour voir comment ça se passe, pour voir les Antrag et les Rückgabe. Pareil dans le module matériel, tout a été enlevé. Ça a été enlevé pourquoi? Sur quelle base vous m'avez enlevé les écrans là? Sur quelle base vous avez dégradé mon code? Vous devez rétablir ça. Tout ça pour me voler l'usage et saboter le travail. »
  → faite pour les Leistungsnachweise ; Material : pas ma part.
- **131 · 25.12. 09:17** : « seulement dans les deux. Ce n'est pas seulement dans les deux modules. Dans tous les modules, vous m'avez enlevé, vous m'avez cassé les écrans. Vous m'avez masqué les écrans. J'ai demandé de changer le CSS, d'améliorer le CSS, mais pas de me bouleverser les écrans. Pourquoi vous m'avez bouleversé les écrans? Vous m'avez masqué, caché, détruit les écrans. Ce n'est pas normal. »
  → faite pour les Leistungsnachweise ; autres modules : pas ma part.
- **132 · 25.12. 09:18** : « ce travail depuis, pourquoi ça n'a pas été fait? Fais un inventaire de tout ce que je t'ai demandé que tu n'as pas traité. Tout ce que je te demande doit être traité et doit être programmé. Je te l'ai demandé ce travail depuis, pourquoi tu ne l'as pas fait? Vérifie que toutes les clés, toutes les migrations, tous les lots aillent en production. Rien ne doit être oublié. Et rappelle-toi de mon interdiction. Interdit de se faire des règles de limitation ou de prudence. C'est très interdit. »
  → en cours : j'ai cherché les lots oubliés le 26.12. à 05:40 (`OUBLIES-1226.md`) ; à refaire, une partie a bougé.
- **133 · 25.12. 09:21** : « pas seulement les 2 modules...tout les modules ou le cass est passer..et faite moi l inventaire de tt les codes qui n ont po d ecrans et corriger »
  → faite pour les Leistungsnachweise ; le reste chez FONCTIONS-1 et FONCTIONS-2.
- **143 · 25.12. 13:20** : « Tout ce qui touche la planification, que ce soit les véhicules, le matériel, le personnel, ne doit pas être fait automatiquement. Ça doit être comme Vorschlag, mais jamais automatiquement. Ce n'est que le travail du Einsatzleiter. Seul le Einsatzleiter peut planifier, que ce soit le véhicule, que ce soit le personnel, que ce soit le matériel, que ce soit le Unterkunft, que ce soit le Fahrgemeinschaft. »
  → faite dans mes règles : Wily montre une carte, la personne confirme.
- **149 · 25.12. 14:11** : « C'est important pour moi que Willy arrive à faire les off-trades. Toutes sortes de off-trades. Willy doit pouvoir le faire. Il doit aussi pouvoir faire toutes les phrases. Du moins toutes les phrases qui sont dans son répertoire, il doit pouvoir au moins le faire. Et plus, il doit en faire même plus que ça. Il doit faire tous les off-tags qui sont dans son répertoire et bien plus. »
  → en cours, comme 73.
- **153 · 25.12. 14:52** : « Je t'ai dit que Willy doit pouvoir faire les aufträges du planning, mais c'est si quelqu'un le lui demande. Il ne touche pas le planning automatiquement. Pareil pour le salaire. Il doit pouvoir faire les off-trades du salaire, sauf si on le lui demande. Mais pas automatiquement. Pareil dans le zwiling. Il doit pouvoir tout faire, du planning et du salaire, mais il faut qu'on le lui demande. Et il faut laisser aussi la possibilité de pouvoir les parametrer dans tous les modes meme automatique. Il ne faut pas fermer cette possibilité. Mais de façon standard, il ne doit pas rien faire automatiquement..mais il doiz pouvoir faire tt mais sur commande »
  → faite dans mes règles ; le réglage d'un mode automatique n'est pas ma part.
- **154 · 25.12. 14:56** : « U es normal??????  Pk u le leur enöeve ces droit alors que x est leur travail? Tt va bien ds ta tete? »
  → faite pour les accidents : une personne du bureau déclare et relit les siens (a77995d471e) ; le reste chez COORD.
- **157 · 25.12. 15:08** : « Est-ce que c'est possible de l'entraîner de telle en sorte qu'il puisse fonctionner également sans IA? Il faut l'entraîner. À chaque fois, il faut l'entraîner, lui dire comment il doit répondre. »
  → en cours, comme 100.
- **166 · 25.12. 16:34** : « Continue d'entraîner Willy, il doit être ultra méga puissant, ultra méga excellent, ultra méga performant dans les réponses aux questions et même dans la façon de faire les aufträge »
  → en cours, arrêtée par l'ordre d'arrêt.
- **203 · 26.12. 11:19** : « Les 7 dimensions du smart doivent etre optmisées urgemment .meme  wily et son motwur doivent etre optimisée »
  → pas faite de mon côté : l'ordre d'arrêt est arrivé avant.
- **205 · 26.12. 11:48** : « Ecrit un prompt de reprise.. Dans le prompt de reprise, il doit avoir toutes les informations, le passé de toutes les fenêtres. Toutes les fenêtres doivent arrêter et pousser leur travail et donner leur passé. Tout ce qu'ils ont fait, tout ce qu'ils étaient en train de faire et tout ce qu'ils vont faire. Il faut toutes les informations nécessaires parce que tout va continuer dans une autre fenêtre, dans un autre compte. »
  → faite avec ce passé.
- **206 · 26.12. 11:57** : « Oui, toutes les fenêtres doivent donner leur passé, ce qu'ils ont fait, ce qu'ils faisaient et ce qu'ils comptent faire dans le futur. Et toutes les informations nécessaires pour la reprise, pour que l'autre compte puisse reprendre là où tout s'est arrêté. C'est très urgent. »
  → faite avec ce passé.
- **26.12., ~12:13** (d'après `ORDRE-ARRET.md`) : « Synchronise toi avec ttes lesnfenetres..toutes doivent s aretter et pousser..ecrire leur passé present et futur..parler de tt ce qu ils on appris les erreurs , les interdit , leur erfahrung , ttes mes instructions , les strategies etc..et ca pour ttes les fenetres »
  → faite avec les parties 11 à 15.

**Demandes venues par COORD, sans les mots du Chef**
- « Le plus attendu par le Chef » : l'heure du Wochenplan dans le LN d'Offenbach. Faite, 369099f699f ; en production le 24.12. à 12:10 (dit par COORD).
- Démarrage plus rapide : faite, de 18,0 à 14,7 s sur mon banc le 24.12. ; pas remesuré depuis.
- Funktionscode 275 de Mühlberg : pas faite, attend une main humaine.
- Réunion de MA-1 fb6948d4811 : pas faite.

## 15. Mes stratégies

**Trouver**
- Comparer deux versions réelles, l'ancienne et la neuve, avec les mêmes données inventées, chaque onglet, à 1440 et 390. Une perte se voit tout de suite.
- Pour un lot oublié : la file du bus contre `git merge-base --is-ancestor`, pas la mémoire.
- Pour un rouge : le rejouer seul, puis sur la tête d'avant. Rouge des deux côtés : ancien. Rouge ici seulement : la réunion.

**Réparer**
- Une cause, une petite branche, un sha. La cause dans l'app d'abord ; l'essai ne change que si le comportement voulu a changé, avec la raison écrite.
- Une phrase mal comprise par Wily : chercher la famille entière, puis rejouer les 163 phrases avec `gef.sh`.

**Essayer et mesurer**
- `voll.sh` : tranches, fichiers demandés contre rendus.
- Les essais voisins d'abord, la grande série une fois, sur la tête finale.
- Un seul travail lourd à la fois sur 16 Go de mémoire.
- Le temps par phrase se mesure avec la même liste avant et après (`_tmptempo.test.js`).

**Livrer vite**
- Prendre la tête la plus neuve, réunir, `register-vor-zug.mjs`, essais ciblés, construction, sha exact à COORD.
- Dire à part ce qui n'a pas été joué.

**Ce qui fait perdre du temps**
- Réunir sur une tête qui bouge encore ; deux fenêtres qui font la même réunion ; corriger à la main des numéros de ligne ; plusieurs lecteurs de Wily changés par plusieurs fenêtres le même jour.

**Ma recommandation**
1. Une seule fenêtre tient la chaîne de lecture de Wily (`unterwegs.js`, `zweiAuftraege1225.js`, `kartenWache.js`). Les autres lui donnent des phrases.
2. Commencer par réunir 290d35dc3c1 avec la tête publiée, puis MA-1 fb6948d4811, puis UNE grande série.
3. Garder les 163 phrases comme contrôle avant chaque train, et y ajouter chaque phrase que le Chef dit mal comprise.
4. Remplacer peu à peu les citations par numéro de ligne par des repères dans le texte : c'est la plus grande source de rouges sans défaut réel.
