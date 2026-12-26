# MA-3

État au 26.12.2026, soir. Tout le travail est poussé. L'état du jour est dans la partie 4 ; la partie 3 décrit le matin.

## 1. Qui je suis : mission, ordres reçus, dans l'ordre
MA-3, « Meine Sachen ». D'abord les écrans du Mitarbeiter (Anträge, Tank, Material, Nachweise, Profil). Depuis le 24.12. au soir, surtout Wily, l'assistant : il doit comprendre et exécuter ce que disent le Mitarbeiter, le Sakra et le Teamleiter.

Ordres du Chef, mot pour mot :
- « Interdit de te créer des règles, des limites ou des prudences : seul le Chef en donne. »
- « C'est important pour moi que Willy arrive à faire les Aufträge. Toutes sortes de Aufträge. […] toutes les phrases qui sont dans son répertoire, il doit pouvoir au moins le faire. Et plus, il doit en faire même plus que ça. »
- « Garde planning et paie : retirée ». Un ordre dit à Wily est la demande, un « Ja » suffit ; seuls les droits du profil décident.
- L'allemand seul dans l'app (ordre du 25.12.).

Ordres de COORD, dans l'ordre : 1) le Tankbeleg perdu en panne d'abord ; 2) les autres saisies en panne ; 3) Wily chez le Mitarbeiter, puis chez le Teamleiter ; 4) le danger avant tout, « mein Kind ist krank » n'est pas ma Krankmeldung, « Kunde sperren », 13 sortes de questions sans réponse ; 5) réparer par cause, pas par phrase, et prouver sur 50 phrases neuves, sans copier le fichier d'examen de Z0 ; 6) alarme : « un vrai danger pour une personne ou un train d'abord ; un outil qui manque, une règle d'heures, une panne sans personne en danger = Problem melden » ; 7) 26.12., 11:48 : tout s'arrête, passation.

Règles de travail données : pas de pull request, pas de force-push, pas de rebase, pas de `stash`, pas de `add -A` à la racine, pas de `--no-verify`. COORD seul met en ligne, pose les migrations et allume les clés. L'entête, les onglets, le menu, la barre du bas et les droits ne changent pas. Rien vers Lexoffice ; `autopilot:geld_1214` ne s'allume jamais. Aucun vrai nom, montant ou jeton dans un commit. Wily ne demande jamais l'IBAN et ne fait pas de G25.

## 2. Fait et EN PRODUCTION
Vérifié par git : ces têtes sont contenues dans `origin/c2/zug66-1226` (ccdc2727b50a). Que le train 66 est en production depuis 11:36 vient du bus (DEMANDES-CHEF-1225.md), je ne l'ai pas contrôlé sur le site. L'état allumé ou éteint des clés n'est pas vérifié.

Wily :
- 4c6402d774fda9880064f56677b4d60b55a69e82 (train 65) : danger d'abord ; enfant malade ; Kunde sperren ; 13 sortes de questions ; rappels ; la chose entière sur la carte. Sans clé, sans migration.
- 0d447bdf11f9fc615eeb4baf04ccff4192daab0a (train 66) : deux listes de 50 phrases à l'aveugle réparées par cause ; corrige une réponse fausse de 4c6402d774fd (« je n'écris pas de Wochenbericht »).
- 608c91ee5b6f, 9227fd364f6d, e3763a0ebc73, 7794e5be884f, aa72bf9a31d7, e28cf744dfcb, 8360130985c5, 0d645da81c13, 60ce2878bcd9, fe06c35dd84a, 93ce8fdbc99e, 0cb5f169546b, 4fed064776b1, 99ebcd1d6040, 1406bce8c578, 111a05c8d0b3, 5512d28e625e, d6aa150d50b6 : lots précédents de Wily (allemand des chantiers, Teamleiter, phrases sans mot-clé, accidents, deux demandes dans une phrase).

Écrans et pannes :
- 5a88c66025bb : le Tankbeleg n'est plus perdu quand le serveur tombe. Clé `tank:beleg_ausgang_1224`.
- 6bbe5a175eb8 et 811be327bb29 : « wartet auf Netz » dit vrai.
- fcbf5f41a998 : Unfall, Schaden, PSA, Bautagebuch, Tagesbericht gardés en panne.
- 355ec52ffa6d, a5e2dcb8d58a, 0e2795239f9e, 8fea2100d94b, 35a9aa8dd5a9 : réseau lent et deux téléphones. Clé `ma:zwei_geraete_1224`.
- 4f735eae4d30 : répondre à une Rückfrage. 23a5e8f2fd3f : Wily au téléphone.
- 86a4d8e05f62, b49e7ed3d0e5, bb49dae3a778, b02a807eb033, 5e3aaf5d0384, c87297494089, 49ff8977ca82, 8e290cab9257 : Material zurück, Übergabe, Bautagebuch, Plan geöffnet, rouges du train 37, mots faux, cloche, Kraftstoff au téléphone.
- 3f10979277e7, 2b83f130c300, 8a9d5909807b, c246dc4469d3 : panne calme, retour du réseau, écrans, Tank et Material.
Le détail de chaque lot (effet, essais, migration éventuelle) est dans `docs/plan-1217/planspiel-direkt-1223/prets/FILE-LOTS-1224.md`, en cherchant le sha.

## 3. Fait, PAS encore en ligne
- **90f642626e59b1c2c4c24c2ce847ac7557c9819a**, branche `c4/ma3-ganze-sache-1226`, base zug65-stand-0940 (b922bf2d5b80), contient 0d447bdf11f9. Clé : aucune. Migration : aucune. À prendre dans le train suivant.
  - Effet : « wegen Kran » n'est plus « krank » ; « Cleo hat gekündigt, was hat der noch von uns » n'ouvre plus « Person entfernen » ; « lass ihn drin, nimm den anderen raus » ne vise que l'autre ; danger pour fatigue au volant, vieille munition, odeur d'alcool ; l'enfant tombé n'est pas un Arbeitsunfall ; heures corrigées avec un motif : Wily demande ; la garde des cartes ne retient plus une carte juste pour un détail.
  - Essais : grande série 12 047 verts, 1 rouge. Le rouge (ma-f9, mitarbeiter.test.js) venait du manuel allemand absent de mon checkout partiel ; avec le manuel, 29 sur 29.
  - Danger : 0 raté sur 280 ; fausses alertes 1 sur 200, 4 sur 80, 2 sur 80 (mesuré sur 804c2c706946, un commit avant).
  - App montée en 390 et 1440 : bon.
  - Réunion avec un train plus neuf : pas faite. Points à surveiller : la ligne d'import de maFrage dans `src/modules/assistent/unterwegs.js` (garder « feierabendWann, maFrage ») ; puis refaire le catalogue : `WILY_KATALOG=bauen npx vitest run src/lib/assistent/wissen/fragen/__tests__/katalog-liste-1224.test.js`.
- 288463be688d, branche `c4/ma3-lohn-verlauf-1224` : ne pas prendre. L'import qui manquait dans LohnBereich.jsx est déjà dans le train 66 (vérifié dans le code).

## 4. ÉTAT DU 26.12., 18:20
Lots envoyés à COORD, pas encore en ligne :
- `c4/ma3-woher-1226` = 0396d884752d55b4c608316ce63cbf1753992ace : lot danger, « Woher weißt du das? ». Grande série 13 094 verts, 0 rouge. Pris par S5.
- `c4/ma3-vier-apps-1226` = ec02cf6028fe406850c2e5804e5770f52033b476 : les quatre applications côté Wily, contient le précédent. Part avec la réunion de SMART-3. Clé `zwilling:vier_apps_1226` (éteinte). Deux rouges connus : c3-dossier-audit-3-1219, fichiers Team.

- `c4/ma3-ablauf-1226` = 1e06a9f65bd681b3694b198f8018230fb4f08899 : une étape d'Ablauf trouvée par son titre. Grande série 13 259 verts, 0 rouge. Part avec les quatre applications (SMART-3).
- `c4/ma3-reste3-1226` = 2888fada8ea0119c34af8e046e387c43d0414b4e : restes du répertoire (530 sur 560). 13 034 verts, 0 rouge. Déjà réuni par S5 dans `c4/zug70-wily-1226`.

En cours :
- `c4/ma3-blind5-1226` = ad51fb06704d93bdd27a6ca710acc66062626600, réuni avec le train 70 de S5 (afe54b7f580). Cinquième et sixième listes inconnues, réparées par cause ; fausses alertes en moins (« nicht da, Handy aus », « Bombe das neue Zimmer », « Schotter abgekippt », « geht nicht auf »). Grande série et app montée en route : pas encore à poser.
- Chiffres avant réparation (le vrai niveau sur des phrases jamais vues, jugés à la main) : cinquième liste environ 30 sur 50, sixième environ 27 sur 50. Après réparation la liste n'est plus une preuve.
- Fichier neuf : `src/modules/assistent/voll1224/harmlosBild1226.js`. Il se tait dès qu'un mot de Gleis, blessure ou feu est dans la phrase.
- L'app complète les prénoms avant `ganzeSache` (« Cleo » devient « Cleo Musterfeld ») : essayer chaque règle neuve avec le nom complet.
- Le banc a un vieux dossier d'un Ablauf supprimé (« neue_baustelle ») : l'app ne le compte plus, mais sa tâche reste. D'où « Gerade läuft kein Ablauf » à côté d'une étape visible. Ce n'est pas une panne de Wily.

Fait aussi : article et pronom mesurés pour S2 (`saetze-artikel/`), codes sans écran comparés au 68 (`CODES-SANS-ECRAN-1226.md`).

Pièges neufs :
- `ueb.sh` refait les listes depuis un dossier à moi et perd les lignes ajoutées dans le dépôt : entraîner avec `node scripts/wily-gefahr-1226/ueben.mjs`.
- `AssistentFrage.jsx` est figé : après tout changement, `node scripts/smart-assistent-1223/komplemente.mjs` dans le même commit.
- Un ancien banc garde le port 4960 : `lauf6.sh` arrête le mien d'abord. Jouer Wily avec `josan:wily_plattform_1224` allumée, comme en ligne.

## 5. À FAIRE ENSUITE, dans l'ordre
1. Lire la grande série de `c4/ma3-ablauf-1226`, puis envoyer le sha à SMART-3 et la ligne LOT à COORD.
2. Restes de MA-3b : 37 sur 560 (`outils/MA-3/mesures/b1.md`), dont l'échange de Schicht qui prend le mauvais jour et « Von Enno keine Spur ».
3. Restes de la troisième liste : a) reprendre un Feierabend touché par erreur ; b) effacer une photo par une phrase ; c) « krieg ich heute früher frei » ; d) « bei zwölf Leuten statt sechs, reicht ein Posten » ; e) « Baustelle abgesagt » : deux boutons.
4. Le Bautagebuch par une phrase est fermé pour le Mitarbeiter dans le banc (clé). À voir avec COORD.
5. Une liste neuve de 50 phrases à l'aveugle, mesurée avant réparation.
6. FONCTIONS-1 peut renvoyer des phrases sans classe sûre : donner la classe.

## 6. Décisions et raisons ; ce qui ne marche pas
- Ordre de lecture dans `unterwegs.js` : question neuve, enfant malade, danger, rappel, ganzeSache, puis les autres. Le danger passe avant toute carte.
- Une carte fausse est pire qu'une question : dans le doute, deux ou trois boutons.
- Un détail que la carte ne porte pas : s'il compte (un motif), Wily le dit et propose de l'écrire ; s'il ne compte pas (lieu du bouchon), `nebensache` l'enlève avant la garde.
- Régler le danger seulement par des règles ne suffit pas : il faut les règles et l'oreille entraînée (`scripts/wily-gefahr-1226`). `fest.txt` pèse 10 fois.
- Un essai vert ne prouve pas l'app : la garde des cartes peut encore retenir la carte. Toujours jouer dans l'app montée.
- Le lecteur entraîné avant les règles (seuil 0,9) appartient à Z0 : pas fait ici, pour éviter le double.
- Réparer une phrase seule n'apporte rien à la liste suivante ; seules les causes aident, et encore peu : les scores à l'aveugle ne montent pas régulièrement.

## 7. Pièges
- Pas de « Lookbehind » (`(?<!`, `(?<=`) dans src : iPhones anciens.
- `\b` ne marche pas devant ä, ö, ü : après chaque règle neuve, `node scripts/wily-tafel-1225/umlaut.mjs`, puis `--pruefen`.
- Checkout partiel : sans `docs/handbuch/mitarbeiter-de.html`, ma-f9 est rouge. Le sortir avec `git show HEAD:docs/handbuch/mitarbeiter-de.html`.
- Jamais deux grandes séries à la fois : les délais dépassent (lohn-tief-1224, smart1-sinn-1225). Seule, la grande série prend environ 15 minutes ; à deux, plus de 30.
- Ne pas modifier l'arbre pendant une série ni pendant la construction de l'app.
- a4-fragen-1226.test.js avait 6 rouges sur zug64-stand-0830, sans mon travail ; vert après la réunion avec zug65-stand-0940.
- Après un changement de `MA_OHNE`, le catalogue de Wily est périmé : le refaire avec WILY_KATALOG=bauen.
- ESLint signale « no-useless-assignment » dans pfaelzisch1225.js et kartenWache.js : déjà là avant.
- Avant de créer un fichier, vérifier que le nom n'existe pas.
- L'écran de connexion montre un nom en bas : couper les images.
- Monde d'essai : jeudi 24.12.2026.

## 8. Outils
`docs/plan-1217/compte5/reprise-1226/outils/MA-3/`, mode d'emploi et commandes dans `LISEZ-MOI.md`. Dans le dépôt de l'app : `scripts/wily-gefahr-1226/ueben.mjs` (oreille de danger), `scripts/ma-sachen-1223/offen.mjs` (banc de l'app montée), `src/__tests__/ma3-1224/ganze-sache-1226.test.js` (109 essais des règles neuves). Non vérifié : l'installation des outils dans un dossier neuf.

Fichiers principaux : `src/modules/assistent/voll1224/ganzeSache1226.js` (la chose entière, `nebensache`), `gefahrLage1226.js`, `familieKrank1226.js`, `maErinnern1226.js`, `zweiAuftraege1225.js`, `kartenWache.js`, `src/lib/assistent/maFrageNeu1226.js`, `gehoert1225.js` (dialecte).

## 9. Questions ouvertes ; non vérifié
- Au Chef, facultatif : Wily peut-il dire au Teamleiter qui s'est annoncé sur place ? Aujourd'hui il répond que ce n'est pas son domaine.
- Non vérifié : l'état des clés `tank:beleg_ausgang_1224` et `ma:zwei_geraete_1224` en production ; la voix sur un vrai téléphone ; l'app ouverte à froid sans réseau ; 90f642626e59 réuni avec le train 66.

## 10. Rendez-vous et tâches programmées
Aucun.

## 11. Ce que j'ai appris (Erfahrung)
**Sur Wily.**
- Une phrase passe par plusieurs étages : le dialecte (`pfaelzisch1225.js`, `gehoert1225.js`, `mundart1225.js`), puis `unterwegs.js`, puis les cartes du bureau (`bueroBefehl`), puis les questions, et à la fin la garde des cartes (`kartenWache.js`, `kartenDeckung1225.js`). Quand une phrase rate, il faut d'abord trouver l'étage. Dans la majorité des cas ce n'est pas la carte qui manque : une règle placée plus haut a pris la phrase.
- La garde compare la phrase dite avec la carte. Si un mot de la phrase manque sur la carte, elle retient la carte. C'est utile, mais elle retenait aussi des cartes justes : « Stau vor Musterstadt » pour une Verspätung, « hab 44, lieber eine größer » pour des chaussures.
- Une phrase courte et un mot corrigé font les pires erreurs : « Kran » devenu « krank », « Hammer » devenu « haben wir », « zehn » lu « Zeh ».
- Les gens racontent. « Cleo hat gekündigt », « Bruno steht drauf, war aber nicht da », « der Kunde will länger » sont des récits ou des questions, pas des ordres.
- Un danger se reconnaît à la situation entière, pas à un mot. Il faut les règles et l'oreille entraînée ensemble.
- Le profil change tout : la même phrase ouvre une carte chez l'un et un refus honnête chez l'autre. Toujours jouer Mitarbeiter, Sakra et Teamleiter séparément.

**Sur l'app et les données.**
- Le téléphone du Mitarbeiter est souvent sans réseau, et parfois deux téléphones ont le même compte. Une saisie doit rester sur le téléphone, partir une seule fois, et dire la vérité (« noch nicht gesendet », puis « gesendet »).
- Une lecture tombée n'est pas un zéro. « Heute frei » alors que le plan n'est pas lu est une faute grave.
- Qui travaille où se lit d'abord sur « abgerechnet als » ; « gemeldet » sert seulement pour la Doppelschicht (essai k436).
- Les réglages du banc comptent. Sans `notifications = tables` et `notifications:kv = aus`, le banc montrait un refus qui n'existait pas en production.

**Sur le Chef.** Il veut que Wily fasse vraiment les choses, dans la langue des chantiers. Il veut des mots simples et justes, un écran calme, rien qui disparaisse sans son accord, et des lots posés tout de suite, un par un. Il préfère un chiffre honnête et mauvais à un beau chiffre faux.

**Ce que j'aurais voulu savoir le premier jour.** Un essai vert ne prouve pas que l'app montre la carte. Et mes propres phrases sont trop faciles : seules des phrases écrites par quelqu'un qui n'a pas vu le code disent la vérité.

## 12. Mes erreurs
| Erreur | Cause | Coût | Pour ne plus la refaire |
|---|---|---|---|
| J'ai écrasé `voll1224/maAlltag1225.js`, un fichier qui existait déjà (25.12.) | nom choisi sans regarder | l'ancien contenu absent de deux de mes têtes (7794e5be884f, 931f5d5ad819), réparé en 64ecbd592088 | vérifier que le nom n'existe pas |
| Wily disait « Einen Wochenbericht schreibe ich nicht von selbst » ; c'était faux, parti avec le train 65 | réponse écrite sans chercher si la carte existe | une réponse fausse en production jusqu'au train 66 | avant toute réponse « ça n'existe pas », chercher la carte et la jouer |
| Alarme de danger trop large : outil qui manque, règle d'heures, panne (26.12.) | la série ma-stimme-1224 n'était pas dans ma grande série | 27 essais rouges trouvés par LOTS-RESTES (plusieurs venaient de l'alarme) | jouer toujours les cinq séries nommées en partie 5, point 1 |
| Deux séries lancées en même temps | impatience | délais dépassés, faux rouges, plus de 30 minutes au lieu de 15 | une seule grande série à la fois |
| f7cc4cc850b0 envoyé avec des séries wily-kurzdeutsch rouges | série courte jugée suffisante | lot retiré du train 50, réunion à refaire | jouer les séries de Z0 avant d'envoyer |
| 3c2a88736c7 avait un cercle d'imports ; en l'enlevant, de bonnes cartes ont disparu | réparation rapide | cartes Tankgeld et Fahrzeug à remettre | après une réparation d'imports, rejouer les listes |
| Mon travail en cinq langues | ordre reçu, puis changé par le Chef : l'app est en allemand seulement | plusieurs heures ; le reste gardé au sha b8d65a728f3, non repris | l'allemand seulement |
| Des règles neuves trop larges (26.12. : « Stiefel Größe 44 » du stock lu comme une commande) | règle écrite pour une phrase | trouvé avant l'envoi grâce à `gz2.mjs` | passer chaque règle neuve sur les 305 000 textes |

Erreurs trouvées ailleurs, réparées ou données à leur fenêtre : un « Lookbehind » dans uhrWorte1224.js (l'app ne démarre pas sur les vieux iPhones) ; des imports manquants dans LohnBereich.jsx et App.jsx après une réunion ; « Heute frei » quand la lecture du plan tombe ; une cloche qui restait au bureau, due aux réglages du banc.

## 13. Les interdits
Du Chef, mot pour mot :
- « Interdit de te créer des règles, des limites ou des prudences : seul le Chef en donne. »
- 24.12., 16:24 : « c'est interdit de se donner des limites. Là où ils doivent toucher le code, là où ils doivent toucher ou avoir accès à quelque chose qui relève de leur travail, ils doivent le faire. Ils ne doivent pas se mettre des limites ni des règles de prudence. […] Là où ils doivent faire leur travail en profondeur, ils doivent pouvoir le faire en profondeur, sans règles de prudence. »
- 24.12., 16:19 : « Il ne sagit pas d effacer nicht gelesen..il sagit que le systeme doit avoir acces aux donnes et pouvoir lire » : ne jamais cacher une lecture tombée.
- 25.12. : « il y a que l'allemand, pourquoi 6 langues ? » : pas d'autres langues dans l'app.

Interdits de travail reçus : ceux de la partie 1 (Git, mise en ligne, Lexoffice, `autopilot:geld_1214`, IBAN, G25, vrais noms). En plus : ne jamais appuyer sur « An Lexoffice senden » pour essayer, ni lire ou écrire sa clé ; ne jamais copier les phrases d'un examen de Z0 ; aucun mail à une vraie personne pendant un essai ; n'écrire nulle part « nur die Einsatzleitung » ni « nie von allein » dans Wily.

Ce qui casse l'app : un « Lookbehind » dans src ; un cercle d'imports entre `maHeute` et `ma.js` (d'où `meineSchichten1225.js`) ; une règle placée avant le danger dans `unterwegs.js` ; un import perdu pendant une réunion.

À ne pas prendre : 4c6402d774fd ou 0d447bdf11f9 seuls (prendre 90f642626e59) ; 288463be688d (déjà réparé) ; f7cc4cc850b0, 931f5d5ad819, 3c2a88736c7 (remplacés) ; b8d65a728f3 (autres langues) ; la clé `netz:lese_bremse_1224` avant contrôle : COORD4 l'a laissée éteinte le 24.12. à 05:20, son état actuel n'est pas vérifié ; migrations 20261224017000 (posée, test et production) et 20261224019400 (numéro rendu, inutile).

## 14. TOUTES les instructions reçues
Les 46 ordres de COORD sont copiés mot pour mot dans `outils/MA-3/ORDRES-RECUS.md`, numérotés ; ce tableau donne leur état. Les ordres d'avant le 24.12., 11:41 (heure de Berlin) ne sont plus dans ma mémoire : voir `compte4/reprise-1224/passe/releve/MA-3.md`. Le Chef m'a presque toujours parlé par COORD.

Instructions du Chef, mot pour mot :
| Date | Instruction | État |
|---|---|---|
| 24.12., 11:41 | « Interdit de te créer des règles, des limites ou des prudences : seul le Chef en donne. » (premier message de la fenêtre, écrit par COORD sur son ordre ; sa suite : continuer sans recommencer, le Tankbeleg perdu en panne d'abord, français simple, jusqu'à ce que la liste soit vide) | suivie ; Tankbeleg fait |
| 24.12., 13:19 (dit par COORD) | Josan-Assistent dans l'app du Mitarbeiter, au téléphone | faite |
| 24.12., 16:19 | « Il ne sagit pas d effacer nicht gelesen..il sagit que le systeme doit avoir acces aux donnes et pouvoir lire » | faite pour ma part (N7) |
| 24.12., 16:24 | « c'est interdit de se donner des limites… » (texte entier en partie 13) | suivie |
| 24.12., 16:21 et 17:15 | l'assistant s'appelle Wily, voix d'homme ; « fais attention au CSS » | faite dans mes textes ; la voix n'est pas à moi |
| 25.12., 00:34 (dit par COORD) | mots professionnels et explicatifs partout, langue simple pour le Mitarbeiter | faite pour les rappels et Wily du Mitarbeiter |
| 25.12., 06:47 (dit par COORD) | Wily à 100 % | en cours, loin du but |
| 25.12., 08:52 | « il y a que l'allemand, pourquoi 6 langues ? » | faite |
| 25.12. | « tout remettre comme avant » | faite pour Teamleiter, Lohn, Verwaltung, Kraftstoff (8e290cab925) |
| 25.12. | « C'est important pour moi que Willy arrive à faire les Aufträge. Toutes sortes de Aufträge. […] toutes les phrases qui sont dans son répertoire, il doit pouvoir au moins le faire. Et plus, il doit en faire même plus que ça. » | en cours : 523 sur 560 sur ma part du répertoire |
| 25.12. | « Garde planning et paie : retirée » | suivie |
| 26.12., 11:48 | « Toutes les fenêtres doivent arrêter et pousser leur travail et donner leur passé. Tout ce qu'ils ont fait, tout ce qu'ils étaient en train de faire et tout ce qu'ils vont faire. Il faut toutes les informations nécessaires parce que tout va continuer dans une autre fenêtre, dans un autre compte. » | faite |
| 26.12., 12:13 | « Synchronise toi avec ttes lesnfenetres..toutes doivent s aretter et pousser..ecrire leur passé present et futur..parler de tt ce qu ils on appris les erreurs , les interdit , leur erfahrung , ttes mes instructions , les strategies etc..et ca pour ttes les fenetres » | faite (ces parties) |

État des ordres de COORD (numéros du fichier) :
L'état vient de mes lots inscrits et posés ; je n'ai pas tout rejoué aujourd'hui.

| Ordres | Sujet | État |
|---|---|---|
| 1 à 3 | Tankbeleg en panne, J1 et J8, Rückfrage, frein de lecture | faits ; frein de lecture : voir partie 13 |
| 4 | vingt questions et dix ordres au téléphone | fait |
| 5, 11, 12, 13 | réseau lent, coupure, deux téléphones, reprise de Material | faits |
| 6 à 10 | vraie lecture au lieu de « nicht gelesen », gestes jusqu'au bout, pas de limites, mots faux, nom de Wily | faits |
| 14 à 17 | signature sans réseau, sept phrases, rouges du train 37, « zuletzt geöffnet » | faits |
| 18 à 25 | les 62 boutons dits à Wily, Krankenschein, mots clairs, push-dispatch, cartes dangereuses, Feiertagszuschlag | faits ; le but « 95 sur 100 » n'est PAS atteint |
| 26 à 31 | réunion chez S1, 600 phrases d'entraînement, accidents dans tous les profils | faits (656 phrases) |
| 32 à 34 | accidents en cinq langues, fausses alarmes, puis allemand seul | accidents faits ; gestes en cinq langues arrêtés par ordre |
| 35, 36 | cloche au bureau, réunion du train 51 | faits |
| 37 | comparer le 17.12. et le train 52 | fait |
| 38 | 60 phrases neuves par profil | fait (608c91ee5b6f) |
| 39 | 100 phrases à l'aveugle, causes, preuve sur 50 autres | fait ; 52 sur 100 au départ ; les preuves suivantes : environ 25, 30 et 22 sur 50, donc le but n'est pas atteint |
| 40 | DANGER, Kind krank, Kunde sperren | fait |
| 41, 42 | 13 classes neuves, 11 pertes sur la carte | fait |
| 43 | alarme trop large, quatre séries à 0 rouge | fait |
| 44 à 46 | arrêt, passé, ces parties | fait |

## 15. Mes stratégies
**Ce qui marche.**
1. Faire écrire 50 phrases par quelqu'un qui ne voit pas le code, les jouer, noter le chiffre avant de toucher quoi que ce soit.
2. Ranger les ratés par danger : d'abord ce qui fait du tort (mauvaise personne, mauvaise heure, effacement), puis le reste.
3. Trouver l'étage avec `spur.mjs`, `gz.mjs` et `pkw.sh`, réparer la cause, puis chercher les reconnaissances de trop avec `gz2.mjs`.
4. Écrire l'essai avec d'autres phrases que celles de la liste.
5. Jouer les cinq séries (environ 8 minutes seules), puis l'app montée en 390 et 1440 avec « Ja » et retour, puis la grande série (environ 15 minutes).
6. Réunir avec le train le plus neuf avant d'envoyer, un lot à la fois, et dire le chiffre honnête.

**Ce qui fait perdre du temps.** Deux séries en même temps. Des règles phrase par phrase. Attendre l'app montée pour découvrir que la garde retient la carte : regarder « WACHE » dans la sortie de `pkw.sh`. `git` sur de vieilles versions dans un clone partiel. Deux fenêtres sur `unterwegs.js` sans se prévenir.

**Ma recommandation.** Les règles à la main plafonnent : après trois jours, environ une phrase neuve difficile sur deux passe. Je conseille de garder les règles pour le danger, les dates, les heures et les noms, et de confier le choix de la carte à un lecteur entraîné sur beaucoup de phrases écrites par d'autres, comme MA-1 et Z0 l'ont commencé. La garde des cartes et la question avec deux ou trois boutons doivent rester derrière lui. Une seule fenêtre devrait tenir `unterwegs.js`.
