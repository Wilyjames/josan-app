# K9 : les portes que la colonne écran peut disculper du défaut de l'adaptateur

Mesuré le 13.10 sur le socle du train 53 (`1b082ede4`), à la demande de la coordination, et c'est une LECTURE : rien n'est corrigé ici, et aucun de ces fichiers n'est à ce lot.

## La réponse en une phrase

**Chemin propre.** L'exécuteur d'écran n'importe rien de `banc/`, ne mentionne `aufrufer` nulle part, et ne construit AUCUN argument de porte : il clique, il remplit, il lit, et c'est l'app qui appelle sa porte avec ce qu'elle a dans ses propres champs. De `src/` il ne prend que trois déclarations pures, et un banc le tient en relisant la source (`ecran-vergleich` ⑦) :

| Ce que mon lot importe de l'app | Ce que c'est |
|---|---|
| `src/lib/navigation/adresse.js` | l'autorité sur l'adressabilité d'un écran |
| `src/lib/umgebung.js` | la résolution de l'environnement |
| `src/modules/todo/aufgabe.js` | la table `BEFEHLE`, pour la loi du `braucht` nul |

La liste des portes « sans entrée dédiée et à paramètre déstructuré » est donc sans objet pour moi, et je ne double pas le travail de M7.

**Une seule exception, et je la nomme plutôt que de la taire** : l'essai interdit PAR LA BASE construit bien une requête (`basisAnfrage`, depuis `eingabe.basis`). Ce n'est pas l'adaptateur du banc et le défaut mesuré ne s'y applique pas, mais c'est le seul endroit où ce lot fabrique des arguments, et il a sa propre garde : `pruefeBasis` refuse avant l'envoi une table, une méthode ou un filtre absents, et un PATCH ou un DELETE sans filtre.

## `aufruf.modus` est désormais écrit, et il coûtait une phrase

Votre règle est juste et je l'ai appliquée : ce qui a agi sur le verdict doit être lisible dans le verdict. La preuve d'écran porte maintenant `aufruf` :

| `modus` | Ce qu'il dit |
|---|---|
| `interface` | des pas joués dans l'app, et `quelle` dit d'où ils viennent (le geste, un gabarit de famille, le gabarit d'une porte, ou « ancres seules, à blanc ») |
| `basis-rest` / `basis-rpc` | l'essai interdit par la base, avec `anker` et `basisArt` |
| `lecture` | aucune porte appelée, le geste ne fait que relire |
| `aucun` | rien n'a été joué : geste écarté, compte d'une autre machine, dépendance non verte, ou essai décrit mais non envoyé à blanc |

Il est posé AU FIL du geste et non reconstruit après, pour qu'un geste arrêté en route dise quand même où il en était.

## Et le service que la colonne écran peut rendre, chiffré

Puisque mon chemin est immune à ce défaut, la colonne écran est le TÉMOIN INDÉPENDANT qui peut disculper un refus du banc. Mesuré sur les 28 artefacts `BEWEIS-BANC`, 6 783 lignes :

| Ce qui est mesuré | Combien |
|---|---|
| lignes appelées en `modus: "adaptateur"` | 1 724 |
| lignes appelées en `modus: "objet"` | **3 261** |
| lignes appelées en `modus: "signature"` | 11 |
| portes distinctes touchées par le mode `objet` | 457 |
| gestes en mode `objet` dont le verdict n'est PAS PASS | **1996** |
| et dont mon juge dit qu'ils sont jouables à l'écran AUJOURD'HUI | **952** |

Votre 449 était la mesure d'un seul jour ; sur la fenêtre entière c'est 3 261. Et voici la liste utile, qui est le jumeau de celle de M7 vue de l'autre côté : **les portes dont un refus de banc en mode `objet` pourrait être disculpé dès maintenant par l'écran, parce que leurs gestes sont jouables.** À prendre dans cet ordre, le gain décroissant :

| Jouables à l'écran | Suspects | Porte |
|---|---|---|
| 80 | 82 | `sonstigeAntraegeRepository.checkinBuchen` |
| 35 | 35 | `fuhrparkRepository.kfzKostenSpeichern` |
| 13 | 14 | `lohnRepository.freigeben` |
| 12 | 13 | `aktenRepository.setzen` |
| 11 | 11 | `dokumentAblage.nachfuehren` |
| 11 | 12 | `verlaufRepository.richtigstellen` |
| 10 | 16 | `verwaltungRepository.mitarbeiterEntfernt` |
| 9 | 9 | `koordinationRepository.berichtSpeichern` |
| 9 | 9 | `dokumentAblage.archivieren` |
| 8 | 8 | `koordinationRepository.zielSpeichern` |
| 8 | 8 | `rechnungRepository.zeitraumZuordnen` |
| 7 | 7 | `anschlaegeRepository.erstellen` |
| 7 | 8 | `lohnRepository.freigabeZuruecknehmen` |
| 7 | 8 | `koordinationRepository.todoSpeichern` |
| 7 | 7 | `lnAnfrageRepository.anfordern` |
| 7 | 11 | `sonstigeAntraegeRepository.vorschussAbziehen` |
| 7 | 7 | `lohnRepository.konditionenSetzen` |
| 7 | 7 | `abschlussRepository.schliessen` |
| 7 | 7 | `zeitbefundRepository.abrechnungNachtragen` |
| 6 | 9 | `koordinationRepository.berichtAlsGelesen` |
| 6 | 6 | `bueroRepository.monatOeffnen` |
| 6 | 6 | `materialRepository.nichtErhaltenZuruecknehmen` |
| 6 | 6 | `verwaltungRepository.uebertragVerfallAufheben` |
| 6 | 6 | `fuhrparkRepository.fahrzeugAnfrageStellen` |
| 6 | 9 | `dokumentAblage.unterschreiben` |

La liste entière compte 298 portes et vit dans ce fichier ; elle se refait en une commande, et je la republierai à la demande plutôt que de la figer ici en entier.

**Ce que cette liste N'EST PAS** : elle ne dit pas que ces refus SONT le défaut de l'adaptateur. Elle dit que, pour ces gestes, le banc seul ne peut pas distinguer un refus de droit d'un refus d'argument fusionné, et que l'écran peut le faire parce qu'il n'a pas construit l'argument. C'est une liste de priorités pour une comparaison, pas un verdict.

## Deux choses que je ne peux pas faire d'ici

**Jouer.** Playwright demande les deux variables de staging dans l'environnement cloud, et ce blocage est à la main de le propriétaire seul. Je ne contourne pas.

**Vous écrire.** Le pont refuse les messages depuis cette fenêtre, en toutes lettres : « this cloud session cannot message other sessions yet ». J'ai essayé à chaque échange. Cette page et mes rapports sont mon seul canal, et ce que j'y écris attend votre lecture.
