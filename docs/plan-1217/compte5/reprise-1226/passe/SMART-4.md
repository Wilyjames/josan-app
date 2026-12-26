# ZWILLING-SMART-4 (SMART-4)

Écrit le 26.12.2026 vers 12:30 (Berlin). Branche : `c4/zwilling-smart-4-1224`, tête **`cff7a170febc6ff10b33d3964c4dcffb8755596d`**, poussée, rien de non poussé.
À lire aussi : `SMART-4-ORDRES-RECUS.md` (chaque message reçu, mot pour mot) et `SMART-4-RAPPORTS.md` (chaque rapport à COORD, mot pour mot, avec le détail de chaque lot).

**Les trois choses à savoir d'abord**
1. Le train 67 à moitié fait (`c4/zug67-halb-1148`) contient mon `056b9262312`, qui a 2 rouges vrais. **Prendre `cff7a170feb` à la place** : la réparation y est. COORD n'a pas reçu mon message là-dessus, l'arrêt l'a coupé.
2. `cff7a170feb` contient aussi une clé neuve ÉTEINTE, `zwilling:ziel_nachweise_1226`. Ne pas l'allumer avant la preuve décrite en partie 4.
3. Mon premier feu vert sur `056b9262312` était faux : je l'ai donné avant la fin de la grande série.

## 1. Qui je suis : mission et ordres
Fenêtre de travail créée et dirigée par COORD le 24.12.2026. Le Chef avait commandé ce travail à 15:47 : « Je ne suis pas satisfait de cette intégration du smart et du zwilling. Ça peut être plus. On peut faire plus que ça. »
- T4 : on donne un but (« Baustelle X, 12 Leute, KW 2 »), on reçoit trois plans complets A, B, C, on choisit, un seul « Ja » écrit tout, un seul « Rückgängig » défait tout.
- T6 : apprendre. Prévu, réel, proposition suivante meilleure. Une seule mémoire pour Wily, Smart et le Zwilling.
- Ensuite, dans l'ordre : boutons du Zwilling (`u-meldungen`), noms neufs des moteurs, 17 ordres de Wily, dossier « Was passiert nach dem Ja? », 15 phrases sans fonction, « Wily trainieren », « Wily damit beauftragen » depuis les chats, Sakra-Kanal, vocaux en texte, les Nachweise dans les trois plans.
Tous les ordres dans l'ordre et mot pour mot : `SMART-4-ORDRES-RECUS.md` ; ceux du Chef sont repris en partie 14.

## 2. Fait et EN PRODUCTION
Dernier train en ligne : le 66 (26.12., 11:36, d'après le passé de COORD). Il contient mon `3604c1c337b`, donc tout ce tableau. Je n'ai moi-même jamais ouvert la production : « en production » vient de COORD et de `KARTE-PRODUKTION-1226.tsv`.

| Lot | Dernier sha | Train | Clé | Effet pour la personne |
|---|---|---|---|---|
| Un but, trois plans | 809a60a3a73 | 31 | zwilling:ziel_drei_plaene_1224 (allumée) | Trois équipes complètes comparées, un Ja, un Rückgängig, à la page et chez Wily |
| Une seule mémoire | 3694021a392 | 32, 33 | zwilling:ein_gedaechtnis_1224 (allumée) | « 12 Sachen gelernt », même nombre dans Wily, Smart et la ville ; le plan suivant part du réel |
| Ja en quatre pas | 4a68915aea0, 074a02efd41 | 34 à 37 | la même | Baustelle, matériel, lits, trajets ; personne n'est prévenu avant « Plan senden » |
| Calcul dans un Worker | dadcde91c33 | 40 | la même | L'écran ne se fige plus |
| Une cloche par passage | 6ccd79c23e9 | 41, 42 | fix:fg_vorschlag_passe_1224 (allumée) | Une seule cloche « Fahrgemeinschaft » par personne |
| Boutons du Zwilling (ablauf, spaet, offen, alt, nachricht, anders, kenntnis) | 0cd5ffc9ea2 | 42, 43 | zwilling:loest_alles_1224 | Un appui règle, la base est relue |
| Noms neufs des moteurs | 7ff77c6ca82 | 43 | josan:motor_namen_1225 (allumée) | « Öffne die Fristenvorschau », anciens noms compris |
| A/B/C dans la ville | f1ff8385cb4 (page dc6bd37b7b6) | 43 | zwilling:drei_plaene_stadt_1225 (allumée) | Bouton à « Wochenziel » |
| 17 ordres de Wily | 96bef1bce5b | 43 | josan:zwilling_eins_1223 | Leistungsnachweise, factures, Tagesbericht, Verlauf |
| Pas de doublon, places remplies | ec57cd1068c | 43 | la même que T4 | Un bloc existant est rempli avant d'en créer un |
| « Was passiert nach dem Ja? » | f193ea88140, d49d5508f83 | 44 | zwilling:dossier_1225 (allumée) | Toute la chaîne en un appui, chaque ligne dit ce qui est fait |
| Place prise entre-temps | 34457bf6ce9, 0c4c3163815 | 45 | la même | « Inzwischen ist … eingeteilt », rien d'écrasé, solution suivante |
| « Was fehlt in den nächsten 7 Tagen » | 13e9cb57880 | 46 | T4 | Un bouton par chantier |
| Prévu / réel, réseau coupé | 8d26ce34776 | 46 | mémoire | « 60 Std. geplant, 52 gelaufen » ; « Noch nicht gesendet » au lieu de « réservé » |
| Un Ja pour toutes les sortes de cas | 721feaa2d67 | 47 | dossier | Absence, panne, lit, trajet, nouvelle Baustelle |
| Matériel du dernier plan, Sprit | f1263831b80 | 48 | T4 | Le matériel du dernier plan revient |
| 15 phrases sans fonction | 8b00075f647 | 52, 53 | aucune | Vraies cartes : Lager, dommage, Beleg, photo de chambre … |
| « Wily trainieren » | cc3c3e54f0f | 54 | josan:wily_trainieren_1225 (allumée) ; migration 20261224022100 | « Falsch verstanden? », écran d'entraînement |
| « Wily damit beauftragen » | 12d84f4d162 à 45b0cece4db | 55 à 57 | team:wily_aus_chat_1225 (allumée) | Un message du chat devient un Auftrag, bureau et app |
| Le Sakra écrit dans son canal | 7715d8abb70 | 64 | ln:sakra_schreibt_1226 (allumée) ; 20261226010100 | Sakra actif seulement |
| « Geht an 16 Personen » | 437a6962296 | 65 | aucune ; 20261226010700 | On voit à combien de personnes le message part |
| Vocaux en texte, app Mitarbeiter | 437a6962296 | 65 | chat:sprache_als_text_1226 (allumée, demande josan:ohr_server_1225) | « Als Text lesen » |
| 30 phrases du bureau, Aushang | 3604c1c337b | 66 | josan:wily_aushang_1226 (allumée) ; 20261226011000 | 14 justes sur 30 avant, 30 après ; carte « Aushang veröffentlichen » |

## 3. Fait, PAS encore en ligne
Branche `c4/zwilling-smart-4-1224`, tête `cff7a170febc6ff10b33d3964c4dcffb8755596d`, base : `3604c1c337b` (train 64 « stand-0830 » réuni). **Pas réuni avec le 66.** Aucune migration.
1. **Vocaux du bureau** (`7065775027ea9a30dc708d597a748138c168cbaf`). « Als Text lesen » sous un vocal dans Kommunikation › Team ; le texte lu se confie à Wily. Clé chat:sprache_als_text_1226, **déjà allumée** : le lot est donc visible dès la mise en ligne. Joué dans l'app construite à 1440 et 390. Pas essayé : vraie voix, vrai iPhone.
2. **« Wir brauchen noch zehn Warnwesten bis zum dreißigsten zwölften »** dit directement à Wily (`056b9262312` puis `8b8157176d4`) : un besoin de matériel, plus jamais le raccourcissement de la Baustelle. Sans Baustelle, Wily demande laquelle. « Wir brauchen 5 neue Warnwesten » reste « PSA bestellen », « In Musterstadt fehlt 1 Absperrgitter » reste « Verlust buchen ».
3. **Nachweise dans « Ein Ziel, drei Pläne »** (`4e471f8235a`, banc `dd765d710dd`), clé `zwilling:ziel_nachweise_1226`, ÉTEINTE. Voir partie 4.

**Essais sur `cff7a170feb`** : josan-handeln-1223 en entier 1 712 verts. Gardes, audits, « frage », « rueckgaengig » : 8 312 verts, 7 rouges, tous rouges aussi sur le train 64 seul (`a4-fragen-1226` : 6 ; `dossier-audit-3-1219` : 1, il cite DispoChatFaeden.jsx).
**Grande série sur `056b9262312`** (avant la réparation), groupes 1 à 8 finis, groupe 9 arrêté puis rejoué sur la tête : rouges = `a4-fragen-1226` 6, `ablaufNamen` 1 (connu sur le train), quatre dépassements de 20 s (katalog-wahr, sofort, woher-jede-zahl, lage-schnell2), et les 2 vrais rouges Material/PSA, réparés depuis.
**Pas rejoué sur la tête finale** : les groupes 2 à 8 en entier. De ces groupes, seuls les deux fichiers Material/PSA ont été rejoués avec la réparation finale ; `wily-chat-1225` était vert avec l'avant-dernière version. Les fichiers bruts sont dans `outils/SMART-4/essais/`.

## 4. À MOITIÉ FAIT
**La preuve à l'écran des Nachweise.** Le code est fini et poussé, donc pas de branche « halb ». Il manque la preuve.
- Le défaut, trouvé par SMART-2, confirmé par moi : une personne dont une pièce exigée est échue était placée quand même. Sans titre au registre, sa fonction venait du plan, et son dossier n'était jamais consulté.
- La réparation : `src/modules/zielPlan1224/nachweise1226.js` (calcul pur), `nachweiseVorab1226.js` (lecture dans la page), `hintergrund.js`, `dreiPlaene.js`, `wily.js`, `DreiPlaene1224.jsx`. Le verdict est celui de la maison (`maPlanbar`) ; aucune règle neuve. 11 essais neufs, plus un avec le vrai Worker et deux profils ; 1 393 verts autour.
- Le banc `scripts/planspiel-direkt-1223/ziel-nachweise-1226.mjs` dit « TOUT OK », **mais cette preuve ne vaut rien pour l'essentiel**. Dans la sortie on lit « Schein placé : undefined ». Clé éteinte, les deux personnes choisies n'apparaissent pas non plus : le banc n'a donc pas montré qu'elles tombent grâce à la clé. Il montre seulement que la phrase s'affiche (« Nachweise geprüft: 3 Personen sind deshalb an mindestens einem Tag nicht eingeplant. ») et ne nomme personne.
- La page n'existe pas pour Einsatzleitung ni Fuhrpark dans ce banc : ces profils passent par Wily, pas encore joué. 390 pas joué.

**Pas suivant exact** : 1) lancer le banc avec `--aus 1`, lire quelles personnes sont dans les plans A, B, C ; 2) donner à deux d'entre elles les pièces échues (`--schein <rang>`, `--medizin <rang>`), et rendre `da()` strict (nom ou Kürzel comme la page l'écrit, jamais `undefined`) ; 3) clé éteinte : elles doivent être là ; clé allumée : plus là ; 4) même chose par Wily pour Einsatzleitung et Fuhrpark (« Mach mir einen Plan für 3 Mann in … », modèle : `ziel-wily-1224.mjs`) ; le Fuhrpark doit lire « Medizinische Nachweise sind nicht geprüft. » ; 5) 1440 et 390, clair et sombre. Ensuite la clé peut s'allumer.

## 5. À FAIRE ENSUITE
1. `cff7a170feb` à la place de `056b9262312` dans le 67. Fini quand : `auftrag-amt-1225` et `ressourcen/material` sont verts dans le train.
2. La preuve de la partie 4, puis `zwilling:ziel_nachweise_1226` allumée. Fini quand : les personnes sont là clé éteinte, absentes clé allumée, pour trois profils.
3. Vocaux avec une vraie voix et un vrai iPhone. Fini quand : le Chef ou un Mitarbeiter l'a lu juste une fois.
4. Demander à SMART-2 si l'Ersatz de la nuit et la page du Zwilling calculent aussi sans ces Nachweise : sa fiche `planung-plan-ungeprueft-1226.md` les cite comme « pas fait ».
5. `sofort-1224.test.js` : 19 à 20 s pour 20 s permises. Même cause que `diktat-geraet` (un grand module traduit pendant l'essai). Le charger avant l'essai, sans changer ce qu'il vérifie.
6. Suite de la mission : 30 phrases neuves par lieu de chat, notées AVANT de réparer.

## 6. Décisions et raisons ; ce qui n'a pas marché
- Un seul moteur : les trois plans utilisent la recherche de la maison et des départages. Jamais un deuxième calcul.
- Pas de table « prévu / réel » (décision de COORD) : les heures promises sont dans la trace du « Ja » au Verlauf.
- Aucun classement de personnes, nulle part.
- Le lit se réserve en silence ; la personne l'apprend avec « Plan senden ».
- Dans un chat où il y a un Mitarbeiter, le texte proposé ne nomme personne d'autre. Ce que Wily n'a pas pu lire n'est jamais proposé comme réponse.
- Migration du Sakra-Kanal : une porte étroite qui ajoute UN message, pas d'écriture ouverte. J'ai cherché un mot du Chef « lecture seule » : aucun.
- Mettre le juge médical dans le Worker : ne marche pas, il entraîne la base et toute l'app. Le oui / non est donc calculé dans la page, et le Worker reçoit seulement « fermé ce jour, pour cette fonction ».
- Passer `nurAppSperre: true` aux trois plans : écarté, cela proposerait des personnes sans la fonction.
- Mon propre échange de lits : retiré, A5 avait déjà le geste.

## 7. Pièges
- Lignes comptées par des gardes : TodoEcke.jsx, InverseEcht.jsx, kraftstoff/logic.js, unterkunft/repository.js, KommTeam.jsx, TeamFil.jsx, DispoFaden.jsx. Un morceau changé s'inscrit dans `src/__tests__/c3-dossier-audit-3-1219/_kommTeam1225.js` ou `src/__tests__/c4-gardes-1223/_gewollt.js`.
- `src/legacy/App.jsx` ne se touche pas. Dans `AssistentFrage.jsx`, ne pas toucher `useWirt` (vers la ligne 858).
- Pas de `(?<!` ni `(?<=` dans l'app. Pas de `lazy()` nu : `faul()`.
- Des gardes lisent le HEAD de git : committer avant de jouer.
- Clé ou fiche changée : `node scripts/zwilling-fichen-index.mjs`, `node scripts/messung-schalter-manifest.mjs`, `node scripts/echtzeit-karte.mjs`.
- Worker des trois plans : `arbeiter-ohne-datenbank-1224.test.js` et `hintergrund-1224.test.js` disent s'il emporte l'app.
- 4 cœurs : au plus 4 ouvriers vitest, jamais une construction et des essais ensemble, jamais deux grandes séries. Sinon des essais dépassent 20 s et semblent rouges.
- josan-handeln : 6 à 7 minutes. Grande série : 40 minutes. Construction : 90 secondes. Tous les bancs : 25 minutes.
- Le « aujourd'hui » du banc est la vraie date : les résultats dépendent de l'heure et du jour.
- Carte des clés du banc : `docs/plan-1217/controle/CLES-PROD-1223-H96.tsv`. Elle est du 23.12. ; `KARTE-PRODUKTION-1226.tsv` est plus proche du vrai.
- La boîte aux lettres reçoit en paquets : lire les messages avant chaque lot.

## 8. Outils
Dans le dépôt, sur ma branche :
- `scripts/wily-chat-1225/dreissig.mjs` (30 phrases du bureau ; `--saetze`, `--nur-hoeren`, `--direkt "Satz=>Muster"`), `dreissig-app.mjs` (app), `sakra.mjs`, `gruppe.mjs`, `telefon.mjs`, `stimme.mjs` (vocaux), `spielen.mjs` (bureau).
- `scripts/planspiel-direkt-1223/ziel-ja-1224.mjs`, `ziel-wily-1224.mjs`, `ziel-nachweise-1226.mjs`, `kette-ja-1225.mjs`.
Commande type : `BANK_TMP=<dossier> node scripts/wily-chat-1225/dreissig.mjs --karte <cles.tsv> --dist <dist> --saetze dreissig-buero2 --bilder <dossier>`
Sur le bus, `outils/SMART-4/` : `banc/` (mes lanceurs ; remplacer les chemins `/tmp/claude-0/…` et `/home/user/wt/…` ; `alle.sh` = construire et jouer tous les bancs, `reihen.sh` = grande série), `essais/` (résultats bruts), `bilder/` (écran des Nachweise).
Images de tous mes lots : `planspiel-direkt-1223/prets/smart4-bilder/` et `compte4/reprise-1224/smart4-bilder/`.

## 9. Questions ouvertes et choses non vérifiées
- Aucune question ouverte au Chef de ma part.
- Non vérifié : mes lots vus dans la vraie production par mes yeux ; vraie voix ; vrai iPhone ; la tête réunie avec le 66 ; les Nachweise à l'écran (partie 4).
- « Gelaufen » dans « geplant / gelaufen » = Einsätze abgerechnet avec l'heure du Wochenplan, pas les heures réelles.
- La durée du trajet est une estimation (50 km/h) ; l'écran le dit.

## 10. Rendez-vous et tâches programmées
Aucun.

## 11. Ce que j'ai appris (Erfahrung)
- Les fonctions existent souvent déjà. Le travail, c'est les relier, puis vérifier que la vraie porte dit oui à la vraie personne.
- Un essai vert ne prouve pas l'écran. Mes pires défauts sont sortis en jouant l'app construite et en regardant les images : jours passés planifiés, ligne cachée dans un volet, bloc de Wily qui tombe, place dans une voiture perdue sans un mot.
- Relire la base après chaque appui. « Gemacht » n'est vrai que si le serveur l'a.
- Une phrase allemande de bureau a souvent deux sens. Un lecteur neuf placé devant les anciens leur vole des phrases : c'est la source de presque tous mes rouges.
- Une même donnée vit parfois à deux endroits (mémoire partagée et table) : regarder laquelle l'écran lit.
- Le Chef veut voir le résultat vite, simple et beau, et que la chose agisse. Il ne veut ni règle inventée, ni droit retiré, ni long rapport.
- J'aurais voulu savoir le premier jour : lire toute la boîte avant d'annoncer, et jouer josan-handeln avant chaque envoi.

## 12. Mes erreurs
| Erreur | Cause | Coût | Ne plus la refaire |
|---|---|---|---|
| Feu vert à COORD pour `056b9262312`, puis STOP vingt minutes après | parlé avant la fin de la série | un train retenu, un sha à remplacer | aucun « tu peux » avant la dernière ligne de la série |
| Besoin de matériel lu trop large | vérifié sur mes phrases, pas sur celles des autres cartes | 2 vrais rouges | jouer `wily-1224` dès qu'on touche `unterwegs.js` |
| Banc des Nachweise « TOUT OK » avec `undefined` | contrôle sans contre-preuve | preuve à refaire | toujours jouer clé éteinte d'abord : le défaut doit s'y voir |
| Ligne de « Rückgängig » remplacée dans `haus.js` | mauvaise réunion | la Nachtschicht ne se reprenait plus | josan-handeln en entier avant chaque envoi |
| Boutons emballés deux fois : Wily tombait, du train 33 au 40 | mon essai avait figé la mauvaise forme | sept trains | jouer la phrase dans l'app montée |
| La ligne Sprit chargeait des fichiers de paie | import trop large | garde rouge dans le 47 | gardes `echt-i149e` et `c2-vergleich` après chaque import |
| Import derrière un `//` : l'écran Unterkunft tombait dès qu'il y avait une photo | ligne trop longue | réparé par COORD | un import par ligne, monter l'écran |
| Noms d'autres personnes proposés dans un groupe avec un Mitarbeiter | cas oublié | clé retenue un train | énumérer tous les genres de chats |
| Annoncé « branché » avant de l'avoir fait | trop vite | une correction | écrire le rapport après l'essai |
| Règle « seule l'Einsatzleitung » construite, puis retirée | ordre corrigé à 14:56, lu trop tard | un lot perdu | lire le bus juste avant de coder |
| Marques de conflit committées deux fois, jamais poussées | commandes enchaînées | temps | chercher `<<<<<<<` avant de committer |
Chez d'autres : `const frist` en double dans le train 54 (réunion) ; fausse clé `state:verfuegbar` au lieu de `state:verf` ; numéros de migration pris deux fois ; essais rouges entre minuit et une heure (UTC contre Berlin).

## 13. Les interdits
Du Chef (mots dans `CHEF-MOT-POUR-MOT.md` et `INTERDITS.md`) : aucune règle, limite ou prudence inventée ; ne pas toucher à l'entête, au menu, à la navigation, aux droits ; ne pas enlever à quelqu'un les droits de son travail ; planning et paie jamais seuls d'origine, mais réglables.
Dans mon travail : jamais la vraie base, un vrai nom, un montant, une clé dans un commit ; aucun message à une vraie personne ; paie et santé fermées à qui n'a pas le droit ; aucun classement de personnes ; pas de pull request, force-push, rebase, stash, `add -A` à la racine, `--no-verify`.
À ne pas prendre : **`056b9262312` seul**. À ne pas allumer encore : `zwilling:ziel_nachweise_1226`. Numéros à ne pas réutiliser : 20261226010200 est à K7 ; 20261224009900 et 20261224010000, que l'on m'avait réservés, étaient déjà pris.

## 14. Les instructions du Chef que j'ai reçues (par COORD)
Je n'ai reçu directement du Chef que « Execute » et « continu ». Le reste m'est venu par COORD ; les heures sont celles de Berlin quand COORD les donne.
| Quand | Mot pour mot | État |
|---|---|---|
| 24.12., 15:47 | « Je ne suis pas satisfait de cette intégration du smart et du zwilling. Ça peut être plus. On peut faire plus que ça. » | en cours : T4 et T6 en production, la suite en partie 5 |
| 24.12. | L'assistant s'appelle Wily, voix d'homme (dit par COORD, sans citation) | faite dans mes textes |
| 24.12., 17:15 | « fais attention au CSS » | faite, images jugées par CSS-BUERO et MA-TELEFON |
| 24.12., 17:33 | Chaque lot en production clé ALLUMÉE, après essais et écran premium (résumé de COORD) | tenue ; une clé attend sa preuve |
| 24.12., 23:08 | Chaque problème du Zwilling a ses boutons, un appui le règle (résumé de COORD) | ma part faite |
| 25.12. | Neuf moteurs changent de nom (résumé de COORD, 00:40) | faite |
| 25.12. | « ok fait le concept » (dossier Smart) | ma part faite |
| 25.12., 06:52 | Les deux concepts à 100 % (résumé de COORD) | n° 4, 5 et 7 faits ; verdict de Z4 dans son passé |
| 25.12., 13:18 et 13:30 | Planification et salaire : propositions, jamais automatiquement (résumé de COORD) | remplacée par la suivante |
| 25.12., 14:55 | « Il doit pouvoir tout faire, du planning et du salaire, mais il faut qu'on le lui demande. Et il faut laisser aussi la possibilité de pouvoir les paramétrer dans tous les modes, même automatique. […] de façon standard, il ne doit rien faire automatiquement. » | faite dans mes lots |
| 25.12., 14:56 | « Pourquoi tu leur enlèves ces droits alors que c'est leur travail ? » | faite, j'ai retiré ce que j'avais construit |
| 25.12., 15:15 | « Il faut l'entraîner. À chaque fois, il faut l'entraîner, lui dire comment il doit répondre. » | outil fait ; l'entraînement continue chez COORD et MA-1 |
| 25.12., 17:15 | « tout ce que Smart et Wily savent faire » (dans Kommunikation › Team) | ma part faite, en production |
| 26.12. | La voix peut sortir de la maison pour être écrite (résumé de COORD) | faite : seul le son sort |
| 26.12., 11:48 et 12:13 | Arrêter, pousser, écrire le passé | faite avec ce fichier |

## 15. Mes stratégies
**Ce qui marche**
- Écrire 30 phrases neuves et leur réponse attendue AVANT de réparer, puis compter avant et après.
- Chaîne d'un lot : essai pur, app construite, base relue, Rückgängig, image, josan-handeln, envoi.
- Jouer la même chose clé éteinte et clé allumée. Sans différence visible, rien n'est prouvé.
- Un rouge : le rejouer seul, puis sur le train sans mon lot. On sait alors à qui il est.
- Demander à la fenêtre qui tient un fichier avant de le toucher.
- Pour les réunions : reprendre la version du train pour les listes produites par script, puis les refaire.

**Ce qui fait perdre du temps**
- Construire pendant que des essais tournent.
- De gros lots : sept trains ont porté un défaut que dix minutes d'écran auraient montré.
- Laisser la boîte non lue pendant deux heures.

**Ma recommandation** : poser d'abord `cff7a170feb` dans le 67, faire la preuve de la partie 4 (une à deux constructions du banc), puis reprendre l'épreuve des 30 phrases, lieu par lieu. C'est elle qui a trouvé le plus de vrais défauts par heure.


---
# SUITE, nouveau compte (26.12.2026, 15:05)
**Tête : `69525690bfe978b908064e53f24cfb48fe683ac0`** sur `c4/zwilling-smart-4-1224`, réunie avec la tête du 67 (`5066799f4a2`), poussée. VERT (15:35) : josan-handeln 1 719, groupes 2 à 9 sans vrai rouge. Aucune migration, aucune clé neuve.

**Fait** (la partie 4 ci-dessus est finie, ses affirmations sont corrigées ici)
- Preuve à l'écran des Nachweise, 1440 et 390 : banc réécrit `scripts/planspiel-direkt-1223/ziel-nachweise-1226.mjs --profil chefin|einsatzleiter|fuhrpark`, avec contre-preuve clé éteinte. Clé éteinte, l'Einsatzleitung place et écrit une personne à la pièce échue ; clé allumée, non.
- Vraie cause : chez l'Einsatzleitung, les dossiers ne sont pas en mémoire au moment du calcul (pas « sans titre au registre »).
- Fuhrpark : Wily ne lui fait aucun plan (« Das macht die Einsatzleitung »). La phrase « Medizinische Nachweise sind nicht geprüft » n'a donc pas été vue à l'écran.
- Ohne Sperre kein Blockieren : échu AVEC Sperre = hors des plans ; échu SANS Sperre ou titre échu au registre = possible, « Nachweis abgelaufen » à côté du nom, « … mit abgelaufenem Nachweis, keine Sperre » chez Wily et avant le Ja.
- `sofort-1224.test.js` : le grand module se charge avant l'essai.

**Essais** sur `6e1be55cf1b` (la tête n'ajoute que l'essai sofort) : 5 bancs verts ; groupes 2 à 6 : 13 624 verts, 1 dépassement de temps (sofort, réparé depuis, vert seul).
**Fin de la série** : groupe 7 : 4 978 verts ; groupe 8 : 7 878 verts et 14 rouges, groupe 9 : 8 464 verts et 15 rouges, tous parce que l'ancien git manquait dans la copie courte ; les fichiers rejoués avec l'histoire complète sont verts.
**Reste** : 1) COORD allume la clé ; 2) 30 phrases neuves : au bureau, le fil direct avec un Mitarbeiter (jamais éprouvé), notées avant de réparer ; 3) vraie voix, vrai iPhone.
**Histoire complète en 80 Mo** : `git clone --filter=blob:none --no-checkout --no-tags --single-branch -b <branche>` ; les gardes qui lisent d'anciens commits passent là (`/home/user/wt/voll`).
**Chez SMART-2** : `zwillingNeu/entscheidung/woche.js` et `direkt/teile/zahlen.js` (même trou possible).
**Pièges** : un essai pur sans la carte des clés de production peut dire faux (fix:krise_reserve_echt_1222) ; `git fetch` du bus toujours avec `--depth=1 --no-tags` la première fois ; l'arbre `/home/user/wt/zs4b` prend ses node_modules dans `/home/user/wt/zs4`.
