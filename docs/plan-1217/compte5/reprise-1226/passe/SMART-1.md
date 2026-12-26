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
- 26.12., écrit à moi : « continu ».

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
