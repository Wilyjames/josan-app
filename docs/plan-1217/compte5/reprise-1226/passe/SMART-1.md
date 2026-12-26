# SMART-1 (ZWILLING-SMART-1)
Écrit le 26.12.2026, vers 12:30 (heure de Berlin). Les dates et heures sont celles de Berlin. « Banc » = l'app construite, jouée dans un navigateur contre une base inventée ; jamais la vraie base.

## 1. Qui je suis : mission et ordres reçus
Fenêtre de travail sur l'app Josan (dépôt `Wilyjames/josan-app`). COORD me dirige et met seul en ligne. Ma part : Smart, Wily (l'assistant) et ce qu'ils savent faire quand on leur parle.

**Mots du Chef**
- 24.12. (naissance de la fenêtre) : « Je ne suis pas satisfait de cette intégration du smart et du zwilling. Ça peut être plus. On peut faire plus que ça. »
- 24.12., écrit à moi : « Execute » ; puis « Josan s'appelle maintenant Willy. Et fais attention au CSS, c'est trop moche. » Il a tranché ensuite par écrit (16:21) : l'assistant s'appelle **Wily** (un seul l). « Josan » reste l'entreprise et l'app.
- 24.12., 23:08, priorité n° 1, transmis par COORD : chaque problème du Zwilling a ses boutons, un appui le règle, avec des alternatives.
- 25.12., 01:48 : « ok fait le concept » (le dossier commun Smart ↔ Zwilling, `compte4/reprise-1224/DOSSIER-SMART-1225.md`).
- 25.12., transmis par COORD : « mots clairs et professionnels sur chaque bouton. »
- 25.12., 14:10, transmis par COORD : Wily doit faire TOUS les Aufträge de son répertoire, avec toutes leurs phrases, et bien plus. À moi : Zwilling, Koordination, Leitwerk, Berichte, Chat, Aufgaben, Einstellungen ; puis un Auftrag pour chaque bouton qui n'en a pas.
- 25.12., 16:01 : Wily « doit pouvoir faire même des choses qu'on ne lui demande pas ».
- 25.12., 17:15 : « Tout ce que Smart et Willy peuvent faire, il faut également l'intégrer dans Team [côté Dispo]. »
- 26.12., 11:17 : « Les 7 dimensions du smart doivent etre optmisées urgemment. meme wily et son motwur doivent etre optimisée ». À moi : la dimension **Assistent** (cartes, gestes, réponses dans Smart).
- 26.12., 11:48 : arrêt et passation (`ORDRE-ARRET.md`).
- 24.12., 21:10, écrit à moi : « continu ».

**Règles de travail données par COORD, encore valables**
- Commits sur ma branche, poussés souvent. Jamais de pull request, force-push, rebase, stash, `add -A` à la racine, ni `--no-verify`. Fin de commit : une ligne Co-Authored-By et une ligne Claude-Session, sans autre nom de modèle.
- Jamais la vraie base ; jamais un vrai nom, montant, clé ou mot de passe dans un commit ou sur le bus. Aucun message à une vraie personne.
- Entête, menu, navigation et droits : pas touchés. N'inventer aucune règle ni limite. Un seul calcul par chiffre. Jamais « nicht gelesen » par paresse. Rien en haut de l'écran.
- « Un ordre dit à Wily EST la demande : un « Ja » suffit. » Ne pas écrire « nur die Einsatzleitung » ni « nie von allein ». Jamais une carte fausse ou dangereuse pour gagner un point ; dans le doute, une question avec 2 ou 3 boutons.
- Lexoffice jamais automatique. Wily ne change jamais la Frist de la G25. Salaire et santé restent fermés.
- Pas de `(?<!` ni `(?<=` dans le code de l'app : un ancien iPhone ne lit pas le fichier.
- Clé neuve livrée éteinte ; COORD l'allume. Images 1440 et 390, clair et sombre, jugées par CSS-BUERO et MA-TELEFON. Seul le Chef valide.
- Un lot prêt = une ligne en bas de `planspiel-direkt-1223/prets/FILE-LOTS-1224.md` et un message à COORD.

## 2. Fait et EN PRODUCTION
Le train 66 est en ligne depuis le 26.12., 11:36 (`be458bc4b7d9`, passé de COORD). J'ai vérifié par git que les commits ci-dessous sont dedans. Je n'ai pas regardé la production moi-même.

| Sujet | Commit | Clé | Effet pour la personne |
|---|---|---|---|
| « Zeig mir … », « Mach das », « Mach weiter » | `df04992dab14`, `9123c76a810` | `zwilling:stadt_sprechen_1224` | Wily montre le cas dans la ville ; « Mach das » pose la carte. Il commence par le premier cas de « Das brennt ». |
| Un bouton après chaque réponse à problème | `53a4be10b82`, `0292d4034e4`, `a00ba145622` | `josan:loesung_knopf_1224` | 317 réponses sur 317 ont un bouton. Un rappel, une demande ou une tâche part en un appui. |
| Les mêmes boutons partout | `f9e49c6ed61`, `dd046b3266a` | `zwilling:loest_alles_1224` | Lage, Heute, Wily, tous les services. |
| Contrat du dossier | `b690f2cafbd` | `zwilling:dossier_1225` | Le même cas voyage de Smart à la ville et revient. |
| « Noch N, dann ist deine Woche fertig » | `ce184bdb254`, `6e235cbffb0`, `0986b0357eda`, `40506d051c94` | `zwilling:dossier_1225` | Liste d'étapes de Smart et de la ville : mêmes cas, même ordre, même nombre. |
| Le sens des phrases (mes sept domaines) | `4bc8eaef07a`, `e2b6f54a59e` | `josan:zwilling_eins_1223` | Dialecte, dictée, fautes. Cinq Aufträge neufs. |
| Groupes du chat | `3728da4f4eb` | la même | Écrire, créer, ajouter, renommer, quitter, voir qui est dedans, mettre en muet. |
| « Freitag » dit un vendredi ; Wörterbuch à l'Administrator seul | `d9233769cdb` | la même | Un ordre demande quel vendredi ; une question répond pour aujourd'hui. |
| Son dernier message, photo ou fichier au chat, épingler, favoris ; lettre à un client | `785ed6d7571`, `fad034b57cf` | la même | La lettre est un texte à copier, rien ne part. |
| Phrases de Z0, six cartes fausses de SMART-2, phrases « par sorte » | `34aa0f69fd4`, `ceb5bb93919`, `6f53a9b7966`, `4ee53b53d35` | la même | Moins de cartes fausses ; une question n'est plus prise pour un ordre. |

Aucune migration de moi en ligne. La migration `20261224023100` (Wörterbuch pour la Geschäftsführung) est **retirée** : ne pas la reprendre.

## 3. Fait, PAS encore en ligne
**Branche `c4/zwilling-smart-1-1224`, tête `47f8d2eb0d4dbacb8d6b24e4bc752ba91ad9c527`.** Base contenue : `c4/zug66-stand-1050` (`be458bc4b7d9`). Aucune migration, aucune clé neuve. Je n'ai pas trouvé ces commits dans `c4/zug67-halb-1148`.

1. **`3c10fe54dac0ae9fa967ff1f8be860299ac65456` : prêt.** Passe large : 13 523 essais verts, 38 sautés. Un seul fichier rouge : ma mesure temporaire, effacée pendant la passe, absente du commit. Contient :
   - « mach aus dem Vorschlag eine Aufgabe » garde sa carte ;
   - un client enregistré comme fiche garde son nom (`src/lib/stammdaten.js`) ; « [object Object] » a été vu au banc seulement ;
   - « Ja dann machen wir das so. » sans carte ouverte : une question ;
   - « setz dem piet sein passwort zurück der kommt seit heut früh nich rein » ouvre sa carte ;
   - une Schulung avec un jour libre, en dialecte, ne perd plus le jour libre ; « Artikel Winterjacke für die Schutzausrüstung » ne met que « Winterjacke » dans le nom.
   - Ces phrases ont été jouées dans l'app construite. L'e-mail du mot de passe ne part pas au banc (404) : non vérifié.
2. **`d5ad50156f8ec3eff625a6e4c5f0bfa3fec8178c` et `47f8d2eb0d4d` : Smart, dimension Assistent, lot 1.**
   - Les phrases des boutons « Wily: … » : 2 350 phrases uniques, 15 profils, par la voie entière des lecteurs. Avant : 7 mauvaises cartes et 38 sans carte. Après : 0 et 0.
   - Un ordre qui attend le « Ja » a sa ligne dans la Lage ; un clic rouvre la même carte, sans deuxième brouillon. Joué dans l'app construite avec `d5ad50156f8`, profil chefin, 390 et 1440.
   - Essais : 716 verts (tasten, smart, Lage, z0-einfach) sur `d5ad50156f8` ; 621 verts (`src/modules/smart`) sur `47f8d2eb0d4d`.
   - **La passe large n'a PAS été finie sur ce commit** : arrêtée par l'ordre d'arrêt, aucun résultat partiel. À refaire avant la pose.
   - La phrase dite, ajoutée sous le titre de la ligne dans `47f8d2eb0d4d`, n'a pas été vue en image.

Images sur le bus : `planspiel-direkt-1223/captures/smart-karten-1226` (88) et `captures/smart-assistent-1226` (8). MA-TELEFON et CSS-BUERO ont reçu le premier dossier ; aucune réponse à cette heure.

## 4. À MOITIÉ FAIT
Aucun code à moitié fait : l'arbre de travail est propre et tout est poussé. Il n'y a donc pas de branche `halb`.
Le travail ouvert est la suite de la dimension Assistent. Pas suivant exact : lancer la passe large sur `47f8d2eb0d4d` (commande au point 8), puis donner le « vert » à COORD.

## 5. À FAIRE ENSUITE, dans l'ordre
1. **Passe large sur `47f8d2eb0d4d`.** Fini quand elle est verte et que le lot est dans un train.
2. **Assistent, critère « utile ».** Einweisung, Unterkunft et Führerschein pour plusieurs personnes ou sans personne nommée ouvrent seulement l'écran (`src/modules/smart/profil/auftrag.js`, `JE_REGEL`). Fini quand chaque ligne a un geste jusqu'au bout ou « Aufgabe an … ».
3. **Assistent, critère « rapide ».** Pas mesuré. Critère : moins de 100 ms au bureau, moins de 300 ms à 390 avec le processeur ÷ 4.
4. **Assistent, critère « relié ».** Pas mesuré : la même affaire, avec le même état, dans Zwilling, Team et Wily.
5. **Dimension « Erfahrung » (part de FONCTIONS-1).** Même défaut que j'ai réparé pour Assistent : un nombre, aucune ligne (`dimensionenVon`, `src/modules/smart/lageListe.js`). Mon message à COORD sur ce point n'est pas parti.
6. **Phrases neuves à l'aveugle.** Refaire 50 phrases jamais lues et donner le chiffre brut. Dernier résultat : 16 sur 50.
7. **Répondre à MA-TELEFON** : la rangée de propositions au-dessus du champ dépasse à droite à 390. Pas vérifié si elle glisse au doigt.
8. **Trois manques connus** : une facture bloquée vue par l'Einsatzleitung, un Monatsbericht par client, et la phrase v40 (non vérifiée).

## 6. Décisions et raisons ; ce qui ne marche pas
- **Ajouter des règles ne suffit pas.** Trois séries de 50 phrases neuves, jouées dans l'app et jugées par des aides séparées, chiffres bruts :

| Série | Bonnes (dont bonne question) | Dangereuses |
|---|---|---|
| 1 (`neu50`) | 7 | 9 |
| 2 (`neu51`) | 14 (5) | 10 |
| 3 (`neu52`) | 16 (4) | 5 |

  La série 2, rejouée après réparation, donne 36 sur 50 ; ces phrases étaient alors connues, ce n'est pas une preuve. Les cinq dangereuses de la série 3 sont réparées ; cette série n'a pas été jugée de nouveau.
- Le banc n'a **pas de KI**. L'app dit « Unklare Sätze formuliert eine KI um » : le résultat réel peut être différent, il n'est pas mesuré.
- Lecteur entraîné (`josan:wily_trainiert_1225`) : au banc, il changeait 7 réponses sur 50, aucune clairement en mieux. J'avais conseillé de le laisser éteint. COORD écrit qu'il est allumé en production.
- **Une phrase de bouton est prise au mot** (`wieGelegt`, `src/modules/assistent/auftragPost.js`). Relue comme une phrase dite, « Informiere die Besatzung … » devenait un changement de véhicule.
- Les anciens essais (`smart/profil/__tests__/auftrag.test.js`) étaient verts malgré ces fautes, car ils appellent le lecteur du bureau directement. Toujours mesurer avec `lies` (`src/__tests__/wily-1224/_lies1225.js`), puis dans l'app.
- Mes règles trop larges ont plusieurs fois pris la phrase d'un autre domaine. Après chaque règle, lancer tout `wily-1224`, `wily-plan-1224` et `josan-handeln-1223`.
- 109 lignes « changées » après un retour en arrière : bruit de comptage du banc, pas une faute (31 essais tracés, `e4317cef5e8`).
- `alsVorschlag1226.js` sans `(?<!` : la version de JUMEAU-3 est gardée. Ne pas reprendre `c0cc6104970` seul : il est remplacé par `3c10fe54dac`.

## 7. Pièges
- **Mémoire** : jamais la construction de l'app et la passe large en même temps ; le système tue l'un des deux.
- Durées : passe large environ 20 minutes ; construction environ 1 à 2 minutes ; mesure des boutons 4 minutes seule, 11 minutes à côté d'autres essais.
- Ne pas créer ou effacer un fichier d'essai pendant une passe : il sort en rouge.
- Deux lecteurs agissent avant la carte : `mundFrueh` (dans l'app) et `unterwegs`. Une phrase bonne dans une petite sonde peut être fausse dans l'app.
- Une question ne passe pas par l'ordre : `nurFrage` (`src/lib/assistent/wissen/planbar1224.js`). « Frag die Verwaltung: … » y est maintenant exclu.
- Dans une liste jouée au banc, la première phrase de chaque profil sert à chauffer (« Wer ist heute krank? ») ; ne pas la compter.
- Une image prise juste après un défilement peut être blanche : attendre 2 à 3 secondes.
- `wirt.test.js` était rouge sur une base plus ancienne, sans lien avec moi ; vert dans la passe de `3c10fe54dac`.
- Si l'on touche `schritteAus` dans `wilyPlattform1224/daten/smartDossier.js`, garder les deux lignes de mémoire de JUMEAU-1 (`4ed4fed0b11`).
- `.wt-bus/` et `.wt-code/` dans le dossier principal sont des arbres de travail, à ne jamais mettre dans un commit.

## 8. Outils
Tout est dans `docs/plan-1217/compte5/reprise-1226/outils/SMART-1/`. Les scripts portent des chemins de mon ancienne machine (`X=…/scratchpad`, `/home/user/josan-app/.wt-code`) : les changer d'abord. Commandes à lancer dans l'arbre de l'app.
- **Passe large** : `npx vitest run src/__tests__/josan-handeln-1223 src/__tests__/wily-1224 src/__tests__/wily-saetze-1225 src/__tests__/wily-plan-1224 src/__tests__/ma2-sprache-1224 src/__tests__/allein-1225 src/__tests__/ma3-1224 src/__tests__/ma-stimme-1224 src/__tests__/jumeau2-1224 src/__tests__/zwilling-steuerung-1223 src/__tests__/smart-assistent-1223 src/__tests__/smart-lage-1223 src/modules/assistent src/modules/dispoteam src/modules/smart src/modules/wilyPlattform1224 src/modules/stammdaten src/lib/assistent src/lib/__tests__/stammdaten.test.js`
- **Construire l'app du banc** : `BANK_TMP=<dossier> node banc/bau.mjs` ; le résultat est dans `<dossier>/dist`.
- **Jouer des phrases** : `bash banc/spiel.sh <liste.tsv> <dossier-images> [390|1440]`. Liste : numéro ⇥ profil ⇥ phrase. Il dit « Ja », montre ce qui change dans la base inventée, puis « Rückgängig ». Clés : `docs/plan-1217/compte4/reprise-1224/ma1-outils/cles-heute.tsv`.
- **Ordre en attente depuis la Lage** : `banc/zz-lage.mjs` (mode d'emploi dans le fichier). C'est une réunion de mes deux scripts de travail ; sous cette forme il n'a pas été relancé.
- **Planche d'images** : `node banc/mont.cjs sortie.png image1.png image2.png …`
- **Mesure des boutons de Smart** : copier `smart7/zz-smart7.test.js` dans `src/__tests__/wily-1224/`, lancer `TASTE7=1 AUS7=nach npx vitest run src/__tests__/wily-1224/zz-smart7.test.js`, effacer la copie, puis `python3 smart7/zahl.py nach`. Le compteur affiche encore 12 « FALSCHE KARTE » : ce ne sont pas des fautes, mais la même carte sous deux noms (« Im Plan ausführen » et « oeffnen ») et le message voulu à la personne (« ln_abgelehnt »). `vor.tsv` et `nach.tsv` : mes deux mesures.
- **Phrases à l'aveugle** : `blind/neu50`, `neu51`, `neu52` (phrases, sens voulu, réponses brutes, notes) ; `neu52n` : la série 3 rejouée après réparation. `python3 banc/pruef.py <dossier>` prépare la feuille pour le juge.
- **Sonde rapide sans app** : `sonden/zz-sinnliste.test.js`, avec `LISTE` et `AUS`. À confirmer dans l'app.
- Dans l'app : `src/__tests__/wily-1224/smart7-tasten-1226.test.js` garde les boutons de Smart ; `src/modules/smart/__tests__/lage-auftrag-1226.test.jsx` garde les ordres en attente.

## 9. Questions ouvertes et non vérifié
- Aucune question ouverte au Chef de ma part.
- Non vérifié : la passe large sur `47f8d2eb0d4d` ; un vrai ancien iPhone ; l'e-mail du mot de passe ; Wily avec la vraie KI ; la vitesse et le lien entre Zwilling, Team et Wily pour Assistent ; l'ordre en attente avec d'autres profils que chefin.
- Six cartes fausses de SMART-2 : cinq écrivent juste après « Ja ». La sixième (Check-in) ouvre la bonne carte, mais le banc n'a pas de Check-in à corriger. COORD voulait dix phrases voisines par cause : pour certaines causes il y en a moins.

## 10. Rendez-vous et tâches programmées
Aucun. Rien n'est à recréer.

## 11. Ce que j'ai appris
**Le Chef**
- Il juge en ouvrant l'app, pas en lisant nos nombres. Un écran vide, un mot obscur ou un ton moche efface dix réparations.
- Il écrit vite et parle souvent au micro. « off-trades », « off-tags » veulent dire « Aufträge » ; « swilling », « feeling » veulent dire « Zwilling » ; « Willy » est Wily. Lire le sens.
- Il veut un geste qui va au bout, pas une explication ni un lien.

**Wily**
- Une phrase traverse beaucoup de lecteurs, dans cet ordre : danger, `mundFrueh`, deux demandes à la fois, `unterwegs`, puis la carte ou la réponse. Le premier qui croit comprendre gagne. La plupart des cartes fausses viennent d'un lecteur trop sûr de lui, pas d'une carte absente.
- Mes propres règles sont dans `src/modules/assistent/voll1224/` : `smart1Sinn1225.js` (sens), `smart1Klar1226.js` (ordre des règles), `smart1Weise1226.js` (façons de parler), `smart1Arten1226.js` (sortes de phrases).
- `kartenWache.js` et `kartenDeckung1225.js` relisent la carte et la retiennent si un mot de la phrase y manque. Un refus étrange vient souvent de là : « heute » dans une raison bloquait le mot de passe.
- Un message à un service s'écrit « Frag den Fuhrpark: … ». « Sag dem … » cherche une personne.
- Le droit de voir un bouton et le droit d'exécuter son ordre sont deux choses. Lohn et QM voyaient « Erinnern » et recevaient un refus.

**Les données**
- L'app enregistre les clients comme des noms simples ; le banc y met des fiches. Un défaut vu au banc n'est pas toujours un défaut réel : vérifier qui écrit la donnée.
- Un ordre sans « Ja » reste dans le livre des Aufträge. Pour le rouvrir, donner son `entwurfId`, sinon il en naît un deuxième.

**Ce que j'aurais voulu savoir le premier jour** : un essai vert ne prouve que le chemin qu'il emprunte. Il faut entrer par la même porte que la personne.

## 12. Erreurs
**Les miennes**
| Erreur | Cause | Ce qu'elle a coûté | Ne plus la refaire |
|---|---|---|---|
| Des règles trop larges prenaient la phrase d'un autre domaine : « Was von … meinst du? » avalait « Ennos Tankbeleg freigeben » ; un rappel de Führerschein devenait une Vorwarnzeit | Règle écrite sur mes phrases, sans chercher ses voisines | Plusieurs tours de réparation et de tests | Écrire d'abord cinq phrases que la règle ne doit PAS prendre |
| Avoir cru les nombres sur des phrases connues (858 et 879 sur 980) | Je réparais et mesurais les mêmes phrases | À l'aveugle : seulement 7 sur 50 | Toujours finir par des phrases jamais lues, jugées par quelqu'un d'autre |
| « Schreib in das Ganze Team » sans texte aurait envoyé « Ganze Team » à tous | Le reste de la phrase servait de texte | Trouvé avant l'envoi | Un message sans texte demande le texte |
| Construction et passe de tests en même temps | Mémoire de la machine | Programme tué, passe perdue | L'un après l'autre |
| Avoir annoncé à COORD une panne iPhone déjà réparée | Je regardais une copie de la base vieille d'une heure | Une fausse alerte, un conflit à régler | Relire la branche sur GitHub juste avant d'alerter |
| Fichier de mesure effacé pendant une passe | Deux travaux dans le même arbre | Un faux rouge à expliquer | Un arbre séparé pour les mesures |

**Trouvées chez d'autres**
- Les essais des boutons de Smart étaient verts pendant que 45 phrases sur 2 350 échouaient : ils sautaient les lecteurs de l'app.
- `alsVorschlag1226.js` contenait des « (?<! » : illisible pour un ancien iPhone. Le garde-fou de la pose l'a arrêté.
- Après la réunion du train 65, deux phrases justes étaient devenues fausses, chaque lot étant vert seul. Rejouer les phrases après chaque réunion.

## 13. Interdits qui touchent mon travail
**Mots du Chef**
- « N'invente aucune règle, limite ou prudence. Ne touche ni à l'entête, ni au menu, ni à la navigation, ni aux droits. »
- « Lexoffice jamais automatique ».
- Planning et salaire : seulement si quelqu'un le demande (texte entier en partie 14).
- « L'Administrator seul » pour le Wörterbuch.

**Règles de COORD** : partie 1. La liste complète est dans `INTERDITS.md`, à côté.

**Ce qui casse l'app**
- « (?<! » et « (?<= » dans le code.
- Des règles CSS « :has(…) » sur les réponses de Wily : lentes à chaque frappe ; poser une classe dans le composant.
- Relire ou réécrire une phrase posée par un bouton.

**À ne pas prendre**
- Migration `20261224023100` (Wörterbuch pour la Geschäftsführung).
- Commit `c0cc6104970` seul : remplacé par `3c10fe54dac`.
- Clé `team:wily_dispo_1225` : remplacée par `team:wily_buero_1225`.

## 14. Instructions du Chef, mot pour mot, et leur état
Je n'ai reçu que trois messages directs du Chef ; ils portent « à moi ». Les autres me sont venus par COORD ou sont recopiés de `CHEF-MOT-POUR-MOT.md` parce qu'ils touchent mon travail. Ce recueil contient tous ses autres ordres.

| Date | Ses mots | État |
|---|---|---|
| 24.12. | « Je ne suis pas satisfait de cette intégration du smart et du zwilling. Ça peut être plus. On peut faire plus que ça. » | **En cours.** Smart, la ville et Wily partagent la même liste, le même dossier et les mêmes boutons (partie 2). Le Chef n'a pas dit que c'était assez. |
| 24.12., à moi | « Execute » | **Faite** : le travail a commencé tout de suite. |
| 24.12., à moi | « Josan s'appelle maintenant Willy. Et fais attention au CSS, c'est trop moche. » | **Faite** pour le nom (« Wily », renommé partout par S5). **En cours** pour le CSS : images envoyées à CSS-BUERO et MA-TELEFON, seul le Chef valide. |
| 24.12. | « Et u ne doit plus appeler cela josan assistant u va l appeler.. Wily..mon prenom..donc il a interet a etre optimiswr et performant.. » | **En cours.** Le nom est fait. « Performant » ne l'est pas : 16 phrases neuves réussies sur 50. |
| 24.12. | « dit à toutes tes fenêtres que c'est interdit de se donner des limites. Là où ils doivent toucher le code, là où ils doivent toucher ou avoir accès à quelque chose qui relève de leur travail, ils doivent le faire. Ils ne doivent pas se mettre des limites ni des règles de prudence. C'est interdit et j'ai interdit ça, que ce soit la dernière fois. Dis cela à toutes tes fenêtres. Ils doivent travailler sans des limites, sans limite, et ils ne doivent pas se mettre des limites de prudence. Là où ils doivent faire leur travail en profondeur, ils doivent pouvoir le faire en profondeur, sans règles de prudence. » | **Faite** : je touche tout fichier utile à mon travail. Reste valable. |
| 24.12. | « Quand tu mets en production, ça doit être avec les clés allumées. Et quand tu mets une clé allumée, tu regardes, tu fais d'abord les tests. Si ça n'a rien cassé, si l'écran est premium. Mais aucune clé ne doit être éteinte. » | **Faite par COORD**, qui allume les clés. Mes derniers lots n'ont pas de clé neuve. |
| 24.12. | « wily doit etre capable de tout repondre et de faire tout les aufträge il doit etre capable de comprendre tout  les vocabulaire..il doit meme etre trainiert poour pouvoir repondre efficassement a tout dans l app » | **En cours** (parties 5 et 6). |
| 24.12. | « ici je devais avoir par exemple une action faisable depuis lejumeaux..je devrais pouvoir appuyer sur un bouton pour erriner ceux qui n ont pas encore envoyer les tankbeleg...c est un exemple. le jumeaux numerique doit avoir pour chaque cas tout les boutons necessaire pour pouvoir resoudre les problemes.a chaque probleme poser..le jumeaux devrais avoir des alternative proposer de telle en sorte qu il faut seulment qu il appuis sur un bouton et ca va...c st ca qui manque..on doit pouvoir tout regler du digital zwilling..par exemple appuiyer sur un bouton et tout ceux qui n ont pas encore envoyer leur tankbeleg recoivent un rappel. » | **Faite** pour les réponses de Wily et la Lage (317 réponses sur 317 ont un bouton). « Chaque cas du Zwilling » entier : non vérifié par moi. |
| 25.12. | « ok fait le concept » | **Faite** pour ma part : contrat du dossier, onglet Smart, « Noch N ». |
| 25.12. | « pourquoi je ne voit pas l integration de smart et de wily ds le zwilling? » | **Faite** pour ma part : la ville reçoit la liste de Smart et la réponse de Wily. |
| 25.12. | « et n oublie pas le smart et le zwilling doit etre a 100% ..il doit pouvoir tt comprendre et faire tout les aufträge » | **En cours.** Pas à 100 %. |
| 25.12. | « mots clairs et professionnels sur chaque bouton » | **En cours** : règle suivie dans mes écrans ; aucun inventaire complet de tous les boutons par moi. |
| 25.12. | « C'est important pour moi que Willy arrive à faire les off-trades. Toutes sortes de off-trades. Willy doit pouvoir le faire. Il doit aussi pouvoir faire toutes les phrases. Du moins toutes les phrases qui sont dans son répertoire, il doit pouvoir au moins le faire. Et plus, il doit en faire même plus que ça. Il doit faire tous les off-tags qui sont dans son répertoire et bien plus. » | **En cours.** Mes sept domaines sont couverts en série connue (858 et 879 phrases sur 980) ; les phrases neuves restent faibles. |
| 25.12. | « Je t'ai dit que Willy doit pouvoir faire les aufträges du planning, mais c'est si quelqu'un le lui demande. Il ne touche pas le planning automatiquement. Pareil pour le salaire. Il doit pouvoir faire les off-trades du salaire, sauf si on le lui demande. Mais pas automatiquement. Pareil dans le zwiling. Il doit pouvoir tout faire, du planning et du salaire, mais il faut qu'on le lui demande. Et il faut laisser aussi la possibilité de pouvoir les parametrer dans tous les modes meme automatique. Il ne faut pas fermer cette possibilité. Mais de façon standard, il ne doit pas rien faire automatiquement..mais il doiz pouvoir faire tt mais sur commande » | **Faite** pour mes Aufträge : planning et salaire attendent une demande et un « Ja ». Le réglage automatique n'est pas mon travail, non vérifié. |
| 25.12. | « Continue de l'entraîner. Il doit être ultra performant. Willy doit être ultra performant. Il doit être ultra performant. Il doit pouvoir faire même des choses qu'on ne lui demande pas. Continue de l'entraîner. » | **En cours.** « Wily denkt weiter » est construit par S1. L'affichage dans Smart et Wily m'était demandé : état non vérifié, à demander au passé de S1. |
| 25.12. | « Tu dois également inclure Willy dans Team côté dispo. » | **Faite avec CSS-BUERO et SMART-2** (« Frag Wily » dans Team). |
| 25.12. | « Tu n'as pas besoin de reprendre la même chose forcément. Regarde comment ça existe côté métabyte, hein. Mais côté dispo, ça doit être plus optimisé. Plus poussé. Le concept doit être plus poussé, plus optimisé, plus travaillé, plus premium. Les off-tags, on peut aussi directement donner les off-tags à Willy depuis Team. Tout ce que Team et Smart peuvent faire, il faut le mettre également dans Team. Tout ce que Smart et Willy peuvent faire, il faut également l'intégrer dans Team. » | **En cours** : modifier un message, photo, fichier, groupes, épingler et favoris se font depuis Wily ; SMART-2 tient le reste. |
| 07.10., rappelé le 26.12. | « L'Administrator seul » | **Faite** : le Wörterbuch ne s'écrit que par l'Administrator. |
| 26.12. | « Les 7 dimensions du smart doivent etre optmisées urgemment .meme  wily et son motwur doivent etre optimisée » | **En cours** : Assistent, lot 1 poussé, pas en ligne. Restent utile, rapide, relié (partie 5). |
| 26.12. | « Le zwilling n est vraiment pas optimisée..les infos données ne sont pas structurée et optimiser..l information dans le zwilling doit wtre de qualite superieur..le zwilling doit devenir un veritable poste de pilotage » | **Pas faite par moi** : je n'ai pas reçu cet ordre directement, je l'ai lu dans le recueil. Il touche la même liste que Smart. |
| 24.12., 21:10, à moi | « continu » | **Faite.** |
| 26.12., 11:48 | « Toutes les fenêtres doivent arrêter et pousser leur travail et donner leur passé. » | **Faite.** |
| 26.12., 12:13 | « Synchronise toi avec ttes lesnfenetres..toutes doivent s aretter et pousser..ecrire leur passé present et futur..parler de tt ce qu ils on appris les erreurs , les interdit , leur erfahrung , ttes mes instructions , les strategies etc..et ca pour ttes les fenetres » | **Faite** : parties 11 à 15. |

## 15. Stratégies
**Ce qui marche**
1. Mesurer d'abord par la vraie voie, sur tous les profils, et garder le fichier. Il montre où sont les fautes en un seul tour.
2. Chercher le lecteur qui a pris la phrase, puis réparer là. Une seule cause corrigée règle souvent dix phrases.
3. Entre une carte devinée et une question à deux boutons, prendre la question.
4. Vérifier en trois étages : la sonde rapide, les tests voisins, puis l'app construite jusqu'à la base et au « Rückgängig ».
5. Faire juger les phrases neuves par des aides qui n'ont pas vu mon code, et donner le chiffre brut.
6. Petits commits, une ligne dans FILE-LOTS, réunion avec la dernière base avant d'annoncer « prêt ».

**Ce qui fait perdre du temps**
- Ajouter une règle par phrase ratée.
- Réparer une phrase qu'une autre fenêtre répare aussi.
- Lancer la passe large avant les tests voisins.

**Ma recommandation**
1. Mettre en ligne `3c10fe54dac`, puis `47f8d2eb0d4d` après sa passe large.
2. Finir la dimension Assistent (partie 5).
3. Pour la compréhension, arrêter d'empiler les règles. Mesurer d'abord Wily avec la vraie KI sur 50 phrases neuves. Ensuite décider entre un meilleur lecteur entraîné et la KI, avec les règles comme garde-fou contre les cartes dangereuses. C'est mon avis, il n'est pas prouvé.

---
## Fenêtre neuve · état du 26.12.2026, 15:05
**Tête poussée** : `850d81a8878a090a8ef8fee4a180b3c1fd39b069` sur `c4/zwilling-smart-1-1224` (contient le 67 final `311a25f1aa6`). **PAS ENCORE VERT.**
**Fait** : gestes quand plusieurs personnes sont nommées (`141696cd46f`) ; un ordre en attente visible dans Lage (`80a48280ab9`) ; « ist das erledigt? » après un appui (`f3041c06c1e`) ; mot de passe d'une autre personne (`7ec2a643df9`) ; lignes déclarées d'App.jsx et AssistentFrage.jsx (`67e5d76eae3`) ; gardes du train 67 (`c73f74be8ef`, `850d81a8878`).
**Essais** : passe large sur `1708d793a19` : 15 441 passés, 38 ignorés, 0 rouge. Gardes (1 091 fichiers) sur `67e5d76eae3` : 1 079 verts, 9 rouges, 1 ignoré, 2 coupés par la mémoire. Sur les 9 : 6 corrigés, les 2 « p057 » bâtissent l'app et passent seuls (le premier 4/4, le second en cours), 1 reste.
**Rouge connu, pas à moi** : `lauf4/leser-anker-uebertragen` ⑪, le nom « lohn » sans décision (`lohn:konstat_monat_1226`).
**En cours** : la liste des gardes rejouée sur `850d81a8878`.
**Vu à l'écran** (app bâtie de `1708d793a19`, 1440, Fuhrpark) : Wily → « Heute », chaque ligne affichée a son bouton. Pas encore joué : l'appui jusqu'au bout, 390, « ist das erledigt? », la phrase du mot de passe.
**Reste, dans l'ordre** : ces essais à l'écran ; images des réponses k1, k3, k4, k6, k7, n09 à refaire avec `outils/COORD/karte-66.tsv`, et 360 en plus (MA-TELEFON) ; un fondu au bord droit de la rangée au-dessus du champ ; vitesse (100 ms au bureau, 300 ms à 390 processeur ÷4) ; 50 phrases à l'aveugle ; trois manques (facture bloquée vue par l'Einsatzleitung, Monatsbericht par client, phrase v40) ; `CONCEPTS-100-1225.md` à tenir à jour.
**Pièges** : les 1 107 essais qui lisent App.jsx ne sont pas dans la passe large, les jouer avant de dire « vert » ; les deux p057 se jouent un par un ; aucun banc pendant une passe (la mémoire lâche) ; après AssistentFrage.jsx, relancer `scripts/smart-assistent-1223/komplemente.mjs`.

## État au 26.12., 20:05 (SMART-1)
**Livré, à poser** (lignes dans FILE-LOTS-1224.md) :
1. `14ea87da8e6` (`c4/smart-1-lot-1226`) : Audit-Meldung, effet d'un réglage sur les autres Bahnhöfe, migration 20261226013900 (posée au TEST par COORD à 18:51), Wily nomme la personne et non son adresse. Clés éteintes : `audit:meldung_1226`, `zwilling:quer_wirkung_1226`.
2. `2d7891e5f64` (`c4/smart-1-wily-text-1226`, contient le premier) : le texte d'une tâche reste mot pour mot, l'Abteilung avant le deux-points la reçoit, aucune chose devinée, « Falsch verstanden? » une seule fois. Aucune clé.
3. Werkstatt : page `c610a7ab191`, app `99d550c1c0f`.

**Joué dans l'app bâtie, 1440 et 390** : cinq chaînes « Ja » puis « Rückgängig » (panne, lit, trajet, trajet manquant, absence ; les deux dernières avec `faketime -f '@2026-12-30 10:00:00'`), dossier aller et retour, essai complet avec une collègue qui écrit entre-temps, Wily jusqu'au bout.
**Leçon** : une collègue simulée doit écrire par `plan_woche_schreiben_zeile`. Effacer la ligne de `plan_wochen` donne un faux écrasement.

**Reste** : « ist das erledigt? » après un appui, texte d'échec du mot de passe (n46-2), Werkstatt dans l'app montée avec la vraie page, vitesse (moins de 100 ms, moins de 300 ms à 390), 50 phrases à l'aveugle, trois manques (facture bloquée vue par l'Einsatzleitung, Monatsbericht par client, phrase v40).
