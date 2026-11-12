# K9 répond : les deux règles de l'écran, et qui reprend quoi

Wortlaut 540 et 541. Écrit le 12.10.2026 sur la branche `lauf4-k9-ecran`. Ce fichier ne contient que les deux règles que K5, K6, K7, K13 et la coordination attendent, et la liste de ce qui revient à chacun. Le détail du mécanisme est dans `scripts/v10/lauf4/ecran/README.md` ; les mesures sont dans `K9.md`.

## 1. Les pas d'un geste : la famille d'abord, et seize fichiers au lieu de 621

**La règle.** Un geste n'a pas à nommer ses pas. Le joueur les cherche dans cet ordre, et il ne devine jamais :

1. **Les pas du geste** : `rezept.schritte`, ou `eingabe.schritte`. Un geste qui les porte ne regarde pas plus loin.
2. **Le gabarit de sa famille** : `scripts/v10/lauf4/ecran/rezepte/<familie>.json`, apparié sur `rezept.familie` exacte. À défaut de famille, sur `tor`, et seulement si **un seul** gabarit déclare cette porte ; deux gabarits pour une porte, aucun des deux ne s'applique.
3. **Rien d'autre.** Pas de recherche par id, par mot du `text`, ni par lecture au vol de la recette puppeteer de la maison : une recette n'est pas une liste de pas, et la lire au vol serait deviner.

**Ce que le geste doit porter pour être joué par un gabarit** : `rezept.familie` (ou une porte qu'un seul gabarit déclare), et les valeurs que le gabarit déclare exiger (`braucht`). Une valeur qui manque ne devient jamais du vide : le geste est refusé, cause `rezept`, et la clef manquante est nommée. La preuve porte le gabarit qui a joué (`lu.rezept` vaut `katalog:<familie>`).

**Ce que le geste n'a pas à porter** : les pas. 343 des gestes convertis sont déjà dans cette forme (`rezept.familie` plus `eingabe`).

**Qui reprend quoi.**

| Qui | Quoi |
|---|---|
| K5, K6, K7, K13 | Rien à reprendre sur les gestes dont `rezept.familie` est posée. Pour les autres, ajouter la famille (ou la porte) : c'est une ligne par geste, pas une liste de pas |
| Celui qui écrit les gabarits (M3 à la machine, ou le lot qui prend la famille) | Seize fichiers, un par famille, dont les ancres se LISENT dans la recette de la maison de cette famille (`scripts/v10/schirm/proben/rz-<famille>.schirm.mjs`) et dont le champ `anmerkung` dit où. Les trois premières valent 231 gestes : `rz-el-schicht` (77), `rz-ma-schicht` (77), `rz-el-durchfuehrung` (77), puis `rz-lohn-buero` (30), `rz-fg-team` (19), `rz-ma-antrag` (14), `rz-ks-beleg-pruefen` (10), `rz-ma-kraftstoff-anfrage` (8), `rz-mat-rueckgabe-annehmen` (8), `rz-ks-freigabe` (7) et six familles de moins de sept gestes |
| K9 | Le mécanisme, le format, les gardes et le juge : faits (`rezepte.mjs`, `rezepte/LISEZ-MOI.md`, banc `ecran-rezepte.test.js`) |

Le dossier `rezepte/` naît **vide**, et c'est voulu : un gabarit faux cliquerait et écrirait dans le monde du test, il est donc pire qu'un gabarit absent. Pour mesurer ce qu'une famille débloque, avant tout navigateur : `node scripts/v10/lauf4/ecran/pruefen.mjs --rezepte scripts/v10/lauf4/ecran/rezepte`.

## 1 bis. Un geste sans recette d'écran : refus nommé, pas d'improvisation

Troisième demande du dirigeant de la phase F (12.10). Un exécuteur générique qui devine un clic est **pire** qu'un exécuteur qui s'arrête : il clique dans le monde du test, et son vert ne veut plus rien dire. Il n'y a donc que les trois chemins du §1, et quand aucun ne mène à des pas, le refus dit lequel a été essayé, pourquoi il n'a pas abouti, et quoi écrire. Un seul endroit l'écrit (`rezeptFehlt`, dans `rezepte.mjs`), et **le joueur et le juge le disent mot pour mot**, pour que le lot qui écrit le geste n'ait pas à lire un BEWEIS :

```
aucune recette d'écran : rezept.schritte absent ; eingabe.schritte absent ;
rezept.familie non nommée ; aucun gabarit ne déclare la porte
koordinationRepository.berichtGelesen. L'exécuteur générique ne devine pas un
geste (ni par son id, ni par les mots de son texte, ni par le nom de sa porte,
ni en lisant une recette de la maison au vol). À écrire : poser rezept.familie
sur le geste, ou ses pas dans rezept.schritte. Et il ne nomme pas une seule
ancre : même à blanc, il ne se traverse pas.
```

**Les quatre improvisations sont nommées dans le refus lui-même**, pour qu'on ne les propose plus : par l'id du geste, par les mots de son `text`, par le nom de sa porte (hors du cas où **un seul** gabarit la déclare), et par la lecture au vol d'une recette puppeteer de la maison. Une recette de la maison n'est pas une liste de pas ; la lire au vol serait deviner.

Quatre cas, et chacun dit autre chose :

| Ce que le geste porte | Ce que le refus dit |
|---|---|
| Rien | Les trois chemins essayés, et « poser `rezept.familie`, ou ses pas » |
| Une famille absente du catalogue | Le gabarit à écrire, avec son chemin (`rezepte/<famille>.json`), et les familles chargées. Il ne retombe **pas** sur la recherche par la porte : une famille nommée et inconnue n'est pas une invitation à choisir |
| Une porte que deux gabarits déclarent | Lesquels, et « on ne choisit pas » |
| Des ancres mais aucun pas | Qu'elles suffisent au jeu à blanc, pas au jeu réel |

Et le compte du juge ne dépend plus du **texte** du refus : « ce geste ne se joue qu'à blanc » se décide par les faits (une porte, aucun pas trouvé, au moins une ancre nommée), par `nurTrockenSpielbar`. Un refus peut donc se reformuler sans fausser un compte, ce qui n'était pas vrai le matin du 12.10 : le juge reconnaissait le refus à ses premiers mots.

## 2. Les écrans P5 : le lecteur nomme l'écran, le joueur ouvre

**La règle.** On ne donne pas d'adresse à un écran P5, et **les 540 lecteurs n'ont rien à reprendre.** Deux raisons : donner une adresse à un P5 voudrait dire changer l'app (la clause 407 adresse les vues, les sept onglets du Mitarbeiter et trois sortes de choses ouvertes, pas les volets d'un écran), ce que ce lot ne fait pas ; et l'app dit déjà où est la porte de chaque P5, dans `src/diagnose/schirme-nach-abbildung.json` (`tueren[].sicht`, la vue hôte ; `tueren[].anker`, les ancres du volet). `p5.mjs` lit cette table, le joueur arrive par la vue hôte et ouvre le volet par ces ancres, en essayant chacune.

| L'écran nommé par le lecteur | Ce que le joueur fait |
|---|---|
| Un P5 dont la porte nomme une vue (39 sur 52) | Il arrive sur la vue hôte et ouvre le volet par ses ancres |
| Un P5 dont la porte est l'app du Mitarbeiter (6) | Il arrive sur l'onglet (`ma/heute`) et ouvre le volet |
| Un P5 présent partout (6 : `menue`, `nav-lupe`, `mobbar`…) | Aucune arrivée : l'écran courant suffit |
| `cloche` (162 lecteurs) | Aucune arrivée : la cloche est dans la coque (`NotificationBell`, `src/legacy/App.jsx:5536`) ; son panneau s'ouvre par `schale-glocke-knopf` |
| Un id qui est à la fois une vue et un P5 (`lage`, `bilanz`) | La vue gagne : elle a son adresse |

**Qui reprend quoi.**

| Qui | Quoi |
|---|---|
| K5, K6, K7, K13 | **Rien** sur les 540 lecteurs qui nomment un P5. Trois exceptions seulement : `buero-kalender` (sa porte nomme « kalender », qui n'est ni une vue ni un onglet : nommer la vue hôte, `<vue> › buero-kalender`) ; les quatre P5 à plusieurs portes quand la bonne importe (même forme) ; et les ids qui ne sont ni vue, ni onglet, ni P5, mesurés sur les 21 jours : `ma` (9 lecteurs), `radar` (4), `baustellen` (1), `bericht` (1) |
| M3 | Le fichier `P5-A-OUVRIR.json` n'a pas à être rempli à la main : 41 de ses 42 entrées se résolvent par le registre. Attention en le lisant, il devinait l'hôte pour 30 entrées (`"quelle": "deduit du titre, A CONFIRMER"`) et le registre contredit au moins trois devinettes : `dokument-ansicht` est sous `datencenter`, `baustellen-checkliste` et `kontrolle-vorbereiten` sous `plan` |
| K9 | La résolution, le volet ouvert par ses ancres, et le juge qui ne tient plus un P5 pour une faute : faits (`p5.mjs`, banc `ecran-p5.test.js`) |

La forme à préférer quand un doute subsiste, et qui passe avant toute table : `<vue> › <volet>`, par exemple `durchfuehrung › Zeiterfassung`.

## 2 bis. Le partage des écrans P5 : qui lit quoi, à quel passage, après quel geste

Réponse au dirigeant de la phase F (12.10). La règle du §2 dit comment on ARRIVE sur un P5 ; celle-ci dit dans quel ORDRE la journée les ouvre, et elle se lance : `node scripts/v10/lauf4/ecran/leseplan.mjs`.

**La règle.** L'autorité est le Drehbuch, jamais une liste écrite à côté : chaque lecteur vit dans le `lesen` d'un geste, et l'ordre d'un jour est celui du joueur (`uhr`, puis `nach`, puis la source). Un **passage** réunit les lectures d'un même compte sur un même écran d'arrivée, faites d'affilée. Et la seule règle qui pouvait se tromper : **un geste qui écrit ferme tous les passages ouverts.** Ce qui se lit après lui est une relecture, et elle ne se regroupe jamais avec ce qui précède, sinon le « même fait partout » ne se vérifie plus. Un refus attendu n'écrit pas, donc ne ferme rien.

**Mesuré le 12.10 sur le Drehbuch du socle, une fois l'échelle des noms posée** (§2 quater ; avant elle, les 828 lectures de la cloche ne se voyaient pas) : 1 331 lectures d'écran P5, en **1 176 passages**, sur 14 jours, 44 écrans P5 distincts. 343 passages arrivent par une vue hôte, 825 n'ont aucune arrivée, 8 butent sur `buero-kalender`, 18 lectures ne nomment aucun homme. **936 des 1 176 passages sont des relectures** (une écriture avait fermé le passage précédent) ; 97 passages groupent plus d'une lecture. Le jour le plus chargé est le 2026-11-29, 295 lectures. Les cinq profils les plus lecteurs, en passages : `einsatzleiter` 244, `mitarbeiter` 211, `lnb` 104, `gf` 85, `unterkunft` 74. Les quatre écrans les plus lus : `cloche` 828, `telefon-hochformat-474` 70, `akte` 68, `dokument-ansicht` 55.

**Le fichier livré à la phase F** : `docs/AUTOPILOT/VT2609/LAUF-4/LESEPLAN-P5.json`. Chaque passage y porte `nr`, `konto`, `profil`, `wirtSchirm`, `pfad`, `voletAnker` (les ancres à essayer, celle que le lecteur nomme lui-même d'abord), `nach` (l'id du geste après lequel le passage s'ouvre) et `lesungen` (chaque lecture avec son ancre, sa valeur et son état attendus). Le code de sortie vaut 1 dès qu'un lecteur nomme un écran sans porte connue, ou qu'une lecture n'a pas de compte : le plan se relance après chaque correction des lots de gestes.

**Qui reprend quoi.**

| Qui | Quoi |
|---|---|
| Le dirigeant de la phase F | Rien à écrire à la main : le plan se lance et se relit. Il ordonne les lectures par `tag`, puis `nr` du passage |
| Les lots de gestes | Les 16 lectures sans compte, toutes sous un profil `mitarbeiter` (`ma-dokument` 8, `kraftstoff-meine-woche` 4, `kontrolle-vorbereiten` 2, `ma-abweichung` 2) : nommer l'homme (`eingabe.maId`, ou l'id du geste en « …\|M03 »). C'est la même faute que les 310 du §3 |
| Le lot qui tient `buero-kalender` | Les 8 passages sans porte : nommer la vue hôte, `<vue> › buero-kalender` (§2) |
| K9 | Le plan, sa règle et son banc : faits (`leseplan.mjs`, banc `ecran-leseplan.test.js`) |

## 2 ter. Le jeu à blanc est SCELLÉ : rien ne sort de la machine, et la preuve est la liste des refus

Réponse au dirigeant de la phase F (12.10) : « l'exécuteur à sec doit refuser TOUTE sortie réseau par construction, pas par promesse ». La garde du matin ne le faisait pas. Elle fermait une **liste de chemins mesurés la veille** par M3 sur l'hôte de la base, et laissait passer tout le reste : un hôte que personne n'avait encore vu partait sans un mot. Une liste vaut ce que valent les mesures de la veille. La garde est donc renversée.

**La règle.** À blanc, chaque contexte route **tout** (`**/*`), et **une seule origine répond** : celle de la copie figée, servie en local (`http://lauf4.staging.localhost:4609`). Tout le reste est abandonné du côté du navigateur, quel que soit l'hôte, la méthode et le chemin, mesuré ou non, et une adresse illisible aussi. Quatre conséquences, toutes tenues par le banc `ecran-netz.test.js` (sept épreuves) :

1. **Chaque refus est noté** sous le geste en cours, et la preuve du jour s'écrit à côté du BEWEIS : `ABGEWIESEN-<jour>.json` (la règle, le mode, les refus groupés par cible avec leur nombre et les gestes concernés, puis la liste entière). La note ne porte **que les NOMS** des paramètres de requête, jamais leurs valeurs ni un en-tête, parce qu'une valeur peut être un jeton ; l'écriture est refusée si la trace d'un secret s'y trouve.
2. **Sans garde, le jeu à blanc ne démarre pas** (cause `garde`). Un contexte qui n'accepte pas de route laisserait partir la cascade de l'app vers le staging, et nul ne le saurait avant la mesure du lendemain.
3. **Ce qui sortirait malgré elle est mesuré**, pas supposé : une requête abandonnée échoue, une requête servie finit, donc toute fin vers une autre origine que la copie est une FUITE. Elle est notée `SORTIE MALGRÉ LA GARDE` et **fait rougir le jour**, même si tous les gestes sont verts.
4. **Les service workers restent bloqués** : Playwright ne route pas leurs requêtes (`context.route` ne voit que le trafic des pages) et l'app en enregistre un en build de production (`src/main.jsx:137-141`), donc sur la copie figée.

**La preuve, et elle se refait sans navigateur, sans base et sans réseau** : `node scripts/v10/lauf4/ecran/netz.mjs`. Elle ne soumet pas à la garde une liste choisie par K9 : elle lit dans `src/` tous les hôtes extérieurs que l'app nomme, toutes ses fonctions rpc et toutes ses tables, et demande à la garde ce qu'elle en fait.

| Mesuré le 12.10 sur `src/` | Scellé | Avec `--lesen-durchlassen` |
|---|---|---|
| 208 adresses construites par l'app (46 hôtes extérieurs, 34 fonctions rpc, 23 tables) | **206 arrêtées** | 139 arrêtées |
| | **2 passées**, les deux de la copie figée | 69 passées, toutes vers la base, aucune en écriture |

Les cinq chemins d'écriture que M3 avait mesurés sont donc fermés, mais ce n'est plus la raison pour laquelle ils le sont : ils le sont parce qu'ils ne sont pas la copie figée. Le code de sortie de la mesure vaut 1 si autre chose que les deux adresses de la copie passe.

**Ce qu'un jeu à blanc scellé ne mesure pas, et il faut le dire** : les écrans arrivent sans leurs données. Il prouve que les écrans s'ouvrent, que les pas se résolvent et que les ancres de la coque existent ; il ne prouve pas l'existence d'une ancre qui n'apparaît qu'une fois les données chargées. Pour cette répétition-là, et **seulement sur demande explicite**, `--lesen-durchlassen` laisse repasser les LECTURES de la base, et le tri ne se fait alors jamais par la méthode seule : chez Supabase, `POST /rest/v1/rpc/plan_woche_lesen` est une lecture (36 appels mesurés par M3 sur dix gestes), et la bloquer viderait les écrans qu'on vient vérifier. Aucune écriture ne passe pour autant, et la preuve porte `modus: "trocken-lesen-offen"` : ce mode n'est pas scellé, et il le dit lui-même.

**Qui reprend quoi.**

| Qui | Quoi |
|---|---|
| La coordination | Rien. `--trocken` est scellé par défaut, et le premier jeu à blanc sur le PC produira `ABGEWIESEN-<jour>.json` avec la liste réelle des requêtes que l'app a tentées |
| M3 | Sa mesure du matin reste la raison d'être de la garde, mais sa liste n'en est plus le moyen : inutile de l'allonger quand un nouveau chemin d'écriture apparaît |
| Celui qui veut une répétition avec les données | `--trocken --lesen-durchlassen`, en sachant que ce jeu n'est pas scellé et que la preuve le dira |
| K9 | La garde, la preuve, la mesure reproductible et le banc : faits (`netz.mjs`, banc `ecran-netz.test.js`) |

## 2 quater. Le nom que le Drehbuch écrit, et l'écran que l'app connaît

Ce n'était pas demandé, et c'était pourtant la faute la plus lourde du 12.10 au soir : **4 365 des 13 942 noms d'écran du Drehbuch ne se résolvaient pas**, et ce n'était pas la faute des lots de gestes. Ils écrivent l'écran comme le menu de l'app l'écrit (« Leistungsnachweise », « Unterkunft », « Lohn »), c'est-à-dire par son **titre allemand**, pendant que l'exécuteur ne connaissait que l'**id** (`ln`, `unterkunft`, `lohn`). Demander 4 365 réécritures pour une table que l'app porte elle-même aurait été du travail pour rien, et une occasion de se tromper 4 365 fois.

**La règle.** `schirmnamen.mjs` lit cette table dans l'inventaire de l'app (`APP-STRUKTUR-LAUF-4.json`) et résout le nom par une échelle **exacte à chaque barreau**, l'id d'abord, donc rien de ce qui se résolvait hier ne change. Et elle **enrichit sans refuser** : l'autorité de ce qui est adressable reste `adresseBauen`, qui connaît des vues absentes de l'inventaire (`statistik`, `radar`) ; un refus de l'échelle est un avis porté au juge, jamais une barrière devant le joueur.

| Le nom écrit | Résolu en |
|---|---|
| `durchfuehrung` | L'id d'une vue, tel quel |
| `heute`, `Profil`, `Chat` sous un profil `mitarbeiter` | L'onglet du Mitarbeiter, y compris sous son titre (« Mitarbeiter › Profil ») |
| `Leistungsnachweise`, `Abweichungen & Maßnahmen` | Le titre EXACT d'une vue, et seulement si une seule le porte |
| `Projekte`, `Lohn`, `Diagnose` | L'id d'une vue à la casse et aux umlauts près |
| `Akte`, `Dokument-Ansicht` | L'id ou le titre exact d'un écran P5 : le joueur arrive par sa porte (§2) |
| `glocke`, `Glocke (en-tête)` | La cloche de la coque, sous ses deux noms (l'app l'ancre `schale-glocke-knopf`) |

**Et ce qui ne se devine pas est refusé en nommant ce qu'il faut écrire**, parce qu'un à-peu-près nous ferait arriver sur le mauvais écran et appeler ça un vert : un nom qui n'est que le DÉBUT d'un titre (« Rentabilität » pour « Rentabilität je Baustelle ») ; une SECTION du menu (« Statistik », « Qualität ») qui n'est pas un écran ; un titre que deux vues portent (« Bestätigungen ») ; un onglet du Mitarbeiter nommé par un autre profil. Chaque refus tient en une ligne et se corrige en une ligne.

**Mesuré avant et après, dans la même mesure : 9 577 noms résolus sur 13 942 (68,7 %) avant, 13 218 après (94,8 %)** — 3 641 noms gagnés et **aucun perdu**, l'id passant en premier. Chez le juge, les causes d'écran sont passées de **4 334 occurrences à 728**, et les 728 **disent toutes leur raison** : plus un seul « écran illisible : « Statistik » » (c'était une faute de la première passe, `schirmAdresse` jetant son propre message au lieu de celui de l'échelle ; corrigé, et gardé par le banc). Les 724 refus qui restent tiennent sur **cinq raisons** : 192 occurrences où le geste dit lui-même qu'il n'y a pas d'écran (24 formulations différentes), et 532 sur **25 noms distincts**. Le premier refus couvre ces deux cas, d'où six lignes pour cinq raisons :

| Occurrences | Ce qui manque | Pour qui |
|---|---|---|
| 192 | le geste dit lui-même qu'il n'y a pas d'écran (« aucun écran : cascade de Durchführung », « Démarrage de l'app, sans écran ») | les lots de gestes : porter `ecran.spielbar: false` et son motif, au lieu de l'écrire dans le nom de l'écran |
| 316, sur **18 noms distincts** | un nom que l'app ne connaît pas : `QR-Verfolgung` (94), `Mitarbeiter-App` (62), `Urlaub-Verwaltung` (43), `Mitarbeiter` (39), `Zuordnung` (35), `ma` (9), `WhatsApp-Rückmeldung` (7), `App Mitarbeiter` (7), puis `Mappe`, `Medizinische Unterlagen`, `anmeldung`, `baustellen`, `bericht`, `daten`, `dispo`, `renta`, `session`, `zeit` | les lots de gestes : dix-huit lignes, et c'est tout |
| 118 | une section du menu (`Statistik` 70, `Qualität` 41, `Verwaltung` 7) | les lots de gestes : nommer la vue, le refus les énumère |
| 43 | le début d'un titre (`Rentabilität`) | les lots de gestes : le titre entier, ou l'id |
| 34 | un titre ambigu (`Bestätigungen`) | les lots de gestes : l'id de la vue voulue |
| 21 | un onglet du Mitarbeiter sous un autre profil | les lots de gestes : `ma/<onglet>` |

**Ce que cela n'a PAS débloqué, et il faut le dire** : le nombre de gestes jouables pour de bon n'a pas bougé (1 722). Les gestes dont le nom d'écran se résout maintenant portent tous une autre faute en plus, presque toujours l'absence de recette (§1). Le gain est ailleurs, et il est grand pour la phase F : les LECTURES, elles, n'avaient besoin que du nom, et le plan de lecture est passé de 434 à **1 331 lectures d'écran P5** (§2 bis).

## 3. Ce que le juge dit aujourd'hui, pour router le reste

`node scripts/v10/lauf4/ecran/pruefen.mjs`, sur les 21 jours du socle, **mesuré le 12.10 après la pose des neuf faits de K4** (le Drehbuch est passé de 3 825 à 7 265 gestes ; les chiffres d'avant sont donc caducs) : **7 265 gestes, 1 722 jouables pour de bon, 1 221 de plus à blanc, 5 147 à reprendre, zéro faute de schéma.** Les causes du reste, par poids, et chacune se voit sans navigateur :

| Occurrences | Cause | Pour qui |
|---|---|---|
| 728 (4 334 avant l'échelle des noms) | un écran dont le nom ne se résout pas | **fait par K9** pour 3 606 des 4 334 (§2 quater) ; les 728 restantes tiennent sur cinq raisons nommées et une vingtaine de noms, et reviennent aux lots de gestes |
| 1 930 | une porte sans un seul pas et sans aucune ancre nommée | les lots de gestes : poser `rezept.familie`, puis un gabarit par famille (§1) |
| 1 851 | un essai interdit sans ancre d'action | les lots de gestes : `rezept.anker`, ou ses pas |
| 1 331 | une porte sans pas mais avec ses ancres : ces gestes passent déjà à blanc | un gabarit de famille les joue pour de bon (§1) |
| 899 et 883 | `essai par la base` sans table ni rpc nommée, et `WRONG ACTOR` sans `eingabe.basis` | les lots de gestes : nommer la table ou la rpc de la porte |
| 0 (804 avant, dont 789 fois `glocke`) | un id d'écran hors de l'inventaire | **fait par K9** : `glocke` est la cloche de la coque, désormais connue sous ses deux noms (§2 quater) |
| 135 | un lecteur `mitarbeiter` dont le geste ne nomme aucun homme | les lots de gestes : `eingabe.maId`, ou l'id du geste en « …\|M03 » |

Ces nombres comptent les CAUSES, non les gestes : un geste peut en porter plusieurs. Le juge les rend geste par geste, avec l'id, à chaque lancement.

## 4. Les trois demandes du plan F1, mesurées le 12.10 au soir

### 4.1 La garde réseau (préalable technique 1, correctif a de M3-PHASE-D §9)

Le plan F1 §5.1 nomme deux endroits où la garde est due. **Le premier était déjà fait, et plus fortement que demandé ; le second manquait vraiment.**

| Où | État mesuré |
|---|---|
| `spielen.mjs --trocken` | **Posée depuis le 12.10 après-midi, et scellée** : la garde route **tout** (`**/*`), pas seulement la base, et une seule origine répond — celle de la copie figée. Les six chemins d'écriture mesurés par M3 sont donc fermés, mais ce n'est plus la raison pour laquelle ils le sont : ils le sont parce qu'ils ne sont pas la copie figée. Le constat « aucun `context.route` » du plan F1 lisait un état antérieur à ce commit ; la garde est dans `v2-socle` (§2 ter) |
| `anmelden.mjs` | **Posée ce soir.** C'était le vrai manque : les connexions n'écrivaient rien « par marge, pas par garde ». La garde y est posée **avant la première page**, selon les deux lois de M3 et non scellée (se connecter exige d'atteindre `/auth/v1/…`) : passent les lectures, y compris en POST (`rpc/…_lesen`, `…_laden`, `…_holen`), et toute la porte des sessions ; s'arrête tout le reste, nommé ou non. Chaque refus est compté sous `anmeldung:<compte>` et dit en fin de connexion. **Sans garde possible, la connexion ne commence pas** : la page ne s'ouvre pas |

Pour re-mesurer sans navigateur : `npx vitest run src/__tests__/lauf4/ecran-netz.test.js` (huit épreuves, dont la ⑧ pour la connexion et la ⑦ qui soumet à la garde les 208 adresses que l'app construit, 206 arrêtées, 2 passées).

### 4.2 Les jours que les outils balaient : 28, et pas en cassant `joubar.mjs`

`imFenster` comptait déjà les 21 jours et les sept jours d'hiver ; les outils de l'écran ne balayaient que les 21. **Fait**, mais pas comme demandé, et pour une raison mesurée : ajouter les `WINTERTAGE` dans `fensterTage()` les compterait **deux fois** dans `joubar.mjs:40`, qui compose ses jours en `[...fensterTage(), ...WINTERTAGE]` (mesuré avant correction : 35 entrées pour 28 jours distincts). `fensterTage()` garde donc ses 21 jours, et les jours du test s'appellent **`testTage()`** (21 + 7), que `pruefen.mjs` et `leseplan.mjs` prennent.

Mesuré : `pruefen.mjs` sans `--tag` juge **28 jours, 7 267 gestes, 2 684 jouables pour de bon, 7 de plus à blanc, 3 128 à reprendre, 0 faute de schéma** (remesuré sur `0e7437f88` ; c'était 7 236 et 2 256 sur `3b96d032b`), et `joubar.mjs` garde ses 28 jours distincts.

**Reste ouvert, et pas à moi** : `bilan.mjs:144` et `deckung-plan.mjs:164` définissent **leur propre** `fensterTage` sur 21 jours. La demande « `bilan.mjs --tag 2026-12-24` rend un bilan au lieu d'un refus » n'est donc pas réglée par ce commit : elle revient au lot qui tient ces deux outils, et la correction y est la même (un nom séparé, ou les sept jours ajoutés là où rien ne les respread).

### 4.3 Le chemin du J0 : la fenêtre ne bloque plus, mais deux autres choses bloquent

`FENSTER.j0` (2026-11-25) est la veille du jour 1, donc hors fenêtre par construction. M5 l'avait nommée d'avance (`J0-PLAN.json`, `avertissement_fenetre` : « la SEULE faute attendue, nommée et non corrigée »). Les outils de l'écran retirent cette faute, **et elle seule, pour cette date seule** (`ohneJ0Fensterfehler`, `ecran/tagesplan.mjs`) : un geste réellement hors fenêtre reste refusé, et tout le reste du schéma est jugé comme ailleurs.

Mesuré sur les dix gestes du `J0-PLAN.json`, versés dans un dossier **hors du dépôt** (`pruefen.mjs --tag 2026-11-25 --drehbuch <dossier J0>`) : **0 faute de schéma**, sortie 0. Mais **0 geste jouable**, pour deux raisons qui ne sont pas la fenêtre, et chacune sur les dix :

1. `akteur.konto` n'est pas un compte : « einsatzleiter·vt2609 (compte exact non relevé par M5, voir registre des comptes du LAUF 4) ». À remplacer par le compte du registre.
2. Ni recette, ni une seule ancre : les dix ne se traversent donc même pas à blanc. Leur `tor` est un emplacement dans le source (`src/modules/bestaetigung/repository.js:349 …`) et non une porte du registre, ce qui empêche aussi l'appariement par la porte.

**Donc `spielen.mjs --tag 2026-11-25 --drehbuch <dossier J0> --trocken` ne sortira pas 0 avant ces deux corrections**, et elles reviennent à M5 ou à la coordination. Je n'ai pas versé le J0 dans `drehbuch/` : ce n'est pas un fichier de ce lot, et son dossier porte son exception.

**Et la vraie correction de la fenêtre n'est pas chez moi** : un mot dans `imFenster` (`geste-schema.mjs`) vaudrait pour tous les lots qui lisent le Drehbuch, au lieu d'un filtre dans les outils de l'écran. Tant qu'il n'est pas posé, le filtre évite au J0 d'être injouable pour une faute que son auteur avait nommée d'avance.

## 5. La répétition générale à sec, et deux trouvailles pour la phase F

Demande de la mobilisation du 12.10 : prouver le jeu à blanc sur ce qui est déjà vert, et rendre les BLOCKED et les SKIP par cause. Mesuré sur le socle `3b96d032b`.

**Ce que je ne peux pas faire ici, et pourquoi.** Le jeu à blanc réel (`spielen.mjs --trocken`) demande trois choses qui vivent sur le PC de le propriétaire et nulle part ailleurs : la copie figée servie en local, les trente états de session, et un Chrome. Les obtenir depuis cette session cloud voudrait dire télécharger le paquet depuis le staging et se connecter avec les comptes de campagne, c'est-à-dire ouvrir un navigateur sur une adresse réelle : c'est précisément ce que la consigne interdit. **Les sorties 0 de `--trocken` se mesurent donc sur le PC, pas ici.**

**Ce que j'ai fait à la place, et qui n'est pas un pis-aller** : `probe.mjs`, la répétition à sec **sans navigateur**. Elle joue les mêmes jours, le même ordre, le même exécuteur, sur la doublure. Elle prouve l'ordre du jour sur le vrai Drehbuch, un compte par acteur et par lecteur, l'arrivée sur chaque écran par les adresses de l'app (les P5 par leur porte), les pas résolus et joués, la garde réseau posée sur chaque contexte, une ligne BEWEIS par geste, et la cause de chaque rouge.

**Et elle dit ce qu'elle ne prouve pas**, sinon elle ne vaudrait rien : la scène est construite **depuis le geste lui-même**, donc une ancre qui n'existe pas dans la vraie app passe, et une valeur fausse passe. **Tout rouge rendu ici est une faute du Drehbuch ou de l'exécuteur, jamais de l'app ; un vert ne dit rien de l'app.** C'est écrit dans le rapport lui-même, et un banc le garde.

### ① Les sept jours du 10 au 16.12

```
node scripts/v10/lauf4/ecran/probe.mjs --ab 2026-12-10 --bis 2026-12-16
```

**761 gestes, 740 traversés (ANKER_OK), 13 SKIP annoncés, 8 BLOCKED** (remesuré sur `0e7437f88` ; c'était 748 et 727 sur `3b96d032b`). Les huit sont tous du 15.12 et tous de cause `rezept` : ce sont les huit que le juge donne déjà à reprendre. **Zéro requête sortie, sur les sept jours.** Le code de sortie vaut 1 tant que ces huit n'ont pas leur recette. Les six autres jours passent entiers.

### ③ Les 28 jours, par cause

| Statut et cause | Gestes | Pour qui |
|---|---|---|
| `ANKER_OK` | 2 487 | traversés |
| `BLOCKED` / `rezept` | 3 121 | les lots de gestes : `rezept.familie` puis un gabarit par famille (§1) |
| `SKIP` / non jouable à l'écran | 1 455 | annoncés par le Drehbuch (`ecran.spielbar: false`), dont **242 pour un motif caduc, voir ci-dessous** |
| `ANKER_FEHLT` / `objekt` | 204 | **201 ne sont pas des fautes** : le pas nomme un sélecteur CSS de descendance ou un `:nth-of-type` (97 sélecteurs distincts, par exemple `.wm-zelle.wm-neu.today .wm-slot` 30 fois, `.seg button:nth-of-type(4)` 27 fois) qu'une doublure ne peut porter sans maquetter le DOM de l'app. Ils se mesureront au PC. Les **3 autres sont de vraies fautes**, ci-dessous |

Garde réseau sur les 28 jours : **0 requête abandonnée, 0 sortie** — à blanc l'exécuteur ne demande rien à personne. Sortie : `docs/AUTOPILOT/VT2609/LAUF-4/PROBE-TROCKEN.json`.

### Trouvaille 1 : 236 gestes sont écartés pour un motif que ce lot a levé

242 gestes portent `ecran.spielbar: false` avec ce motif : « lecteur sur un écran P5 sans chemin d'ouverture confirmé (`P5-A-OUVRIR.json` : hôte deviné du titre, « A CONFIRMER », `ouverture:null` pour les 42 écrans) : deviner l'ancre inventerait ce que personne n'a encore vérifié ». Le motif était juste le 12.10 au matin. Il ne l'est plus : l'app dit elle-même où est la porte de chaque P5 (`src/diagnose/schirme-nach-abbildung.json`), et c'est ce que `p5.mjs` lit (§2).

**Mesuré : sur ces 242 gestes, 236 ont TOUS leurs lecteurs P5 résolus aujourd'hui.** Les six restants butent sur `buero-kalender` (neuf occurrences de lecteur), le seul P5 dont la porte nomme « kalender », qui n'est ni une vue ni un onglet. **Ces 236 gestes peuvent revenir en jeu**, et c'est la plus grosse réserve de gestes jouables que cette répétition ait trouvée. Le lot qui a posé ces `ecran.spielbar: false` peut les retirer ; pour les six, le lecteur doit nommer sa vue hôte (`<vue> › buero-kalender`).

### Trouvaille 2 : trois lecteurs mettent une adresse d'écran là où va une ancre

| Geste | Ce qui est écrit |
|---|---|
| `2026-11-27|k10-mitarbeiter-tache-mitarbeiter-tag-material-nicht-erhalten#deckung` | `{ schirm: "ma/heute", anker: "ma/heute" }` |
| `2026-11-28|k10-mitarbeiter-tache-mitarbeiter-woche-ln-sakra-bereich#deckung` | `anker: "ma/antr"` |
| `2026-11-29|k10-mitarbeiter-tache-mitarbeiter-woche-stellungnahme-erklaerung#deckung` | `anker: "ma/antr"` |

L'ancre répète l'écran. Le joueur cherche donc `[data-anker="ma/heute"]`, qui n'existe dans aucune app. Pour le lot qui tient ces gestes : nommer l'ancre que le lecteur lit vraiment sur cet onglet.

### ② Le J0

Pas encore jouable : au socle `3b96d032b`, les dix gestes du `J0-PLAN.json` n'ont **ni `rezept`, ni `rezept.schritte`** (zéro sur dix), et leur `akteur.konto` est toujours « compte exact non relevé par M5 ». La fenêtre, elle, ne bloque plus (§4.3 : 0 faute de schéma, sortie 0 chez le juge). Dès que M5 pousse les pas et les comptes, la mesure est d'une commande, et je la rendrai.

## 6. L'ancre de l'action retombe sur le gabarit de la porte — fait, et ce que ça ferme vraiment

Demande de la phase F du 12.10 au soir, présentée comme « le levier qui ferme les 1 461 essais interdits sans ancre ». **Le mécanisme est fait ; le levier, mesuré, n'est pas celui-là, et c'est K12 qui l'avait déjà écrit.**

**Ce qui est fait.** `aktionsAnker` (`ecran/schritte.mjs`) cherche l'ancre de l'action dans cet ordre : le dernier pas qui agit du geste, puis `rezept.anker`, puis — nouveau — **le gabarit de sa famille ou de sa porte** (`ecran/rezepte/`, apparié par `rezeptFuerGeste`). Le juge et le joueur le passent tous les deux. Aucune devinette n'est ajoutée : un gabarit qui déclare une porte dans `toren` DIT que ses pas la jouent, le geste garde le dernier mot avec sa propre ancre, et deux gabarits qui se disputent une porte n'en fournissent aucune. La faute nomme ses trois sources. Bancs : `ecran-schritte` ⑤ et `ecran-pruefen` ③.

**Ce que ça ferme aujourd'hui, mesuré avant/après sur le même arbre (`0e7437f88`) : 1 461 → 1 459, soit deux gestes.** Le catalogue contient un seul gabarit (`rz-dok-lohn-senden`, une porte). Je ne vous annonce pas davantage que ce que la mesure donne.

**Pourquoi ce levier ne peut pas fermer 1 461, et K12 l'avait mesuré** (`ANCRES-ESSAIS-INTERDITS-K12.md`) : les 1 461 fautes se répartissent **à plat sur 497 portes, trois gestes par porte en moyenne, cinq au plus**. Mesuré de mon côté sur la tête d'aujourd'hui : un gabarit pour les **dix** portes les plus lourdes fermerait **62** gestes ; pour les **cinquante** premières, **259**. Atteindre 1 459 demanderait donc environ cinq cents gabarits, et K12 a mesuré que pour 171 de ces portes aucune ancre n'existe nulle part : ces gabarits-là sont du vrai travail à la source, pas une recopie.

**Le levier que K12 a mesuré est l'HÉRITAGE, et il vaut 971 gestes** : pour 328 portes (959 gestes), l'ancre existe déjà sur un geste de scénario du même Drehbuch qui joue la même porte ; six portes de plus (12 gestes) l'ont au registre de couverture. K12 route cela vers **le générateur des essais (lot K4)**, et c'est la bonne place : c'est au générateur de recopier dans l'essai ce que le geste de scénario porte déjà.

**Ce que je peux faire si la coordination le préfère chez moi**, et que je n'ai pas fait de ma propre initiative : `aktionsAnker` pourrait aussi retomber sur l'ancre d'un autre geste du même Drehbuch jouant la même porte. Je ne l'ai pas posé parce que ce serait l'exécuteur qui déciderait quel geste fait foi, sans qu'aucun auteur l'ait déclaré — exactement l'improvisation que le §1 bis refuse. Avec une règle écrite (« l'essai hérite du geste de scénario de même porte et de même jour, et de lui seul »), c'est quelques lignes de plus et un banc ; dites-le et je le pose.

**Par où commencer, pour celui qui écrit les gabarits** : les douze portes les plus lourdes, qui valent 72 gestes à elles seules.

| Gestes fermés | Porte |
|---|---|
| 12 | `verwaltungRepository.mitarbeiterEntfernt` |
| 8 | `durchfuehrungRepository.setzen` |
| 7 | `sonstigeAntraegeRepository.checkinKorrigieren` |
| 5 | `planungRepository.writeWeek`, `kraftstoffRepository.annehmen`, `kraftstoffRepository.ablehnen`, `bilanzRepository.wochenbildVormerken`, `bueroRepository.konditionEntfernen`, `bueroRepository.monatOeffnen`, `bueroRepository.pruefungAufheben`, `lnDossierRepository.phaseZuruecknehmen`, `lohnRepository.freigabeZuruecknehmen` |

## 7. L'interpolation dans les ancres, et deux capacités de plus au DSL

Demande de la phase F sur la mesure de CET : quinze portes sondées, **treize bloquées par la structure et non par les ancres**, parce qu'une ligne de liste se vise par un sélecteur composé. Fait, avec ses gardes.

**① `${eingabe.<chemin>}` s'interpole à l'intérieur d'une ancre ou d'une valeur.** `"$eingabe.x"` ne valait que pour une chaîne entière ; les deux formes coexistent maintenant et ne font pas la même chose : la forme entière **garde le type** (`"$eingabe.n"` rend le nombre 3), la forme interpolée rend une chaîne (`"${eingabe.n}"` rend `"3"`). Les sélecteurs que CET a relevés passent tels quels :

| Ce que le gabarit écrit | Ce que le joueur vise |
|---|---|
| `[data-anker="woerterbuch-vorschlag"][data-id="${eingabe.id}"]` | `[data-anker="woerterbuch-vorschlag"][data-id="K42"]` |
| `mlv-storno-${eingabe.id}` | `mlv-storno-K42` |

**② `zustand` se résout comme le reste**, donc un seul gabarit sert au retrait et à la rendue : `{ "lies": "$eingabe.zelle", "zustand": "$eingabe.vorher" }`, la case cochée avant le clic et décochée après. **③ L'état se dit dans les deux sens** : `zustandPasst` connaît `unchecked`, et par symétrie `unselected`, `unpressed`, `unexpanded`, lus dans les attributs (`aria-checked="false"`) et jamais dans un mot seul.

**Les gardes, parce qu'une ancre à trou est pire qu'une ancre absente** : elle cliquerait la mauvaise ligne, ou rien, et on appellerait ça un vert.

1. Un chemin cité qui ne se lit pas est une **faute nommée** (`valeur introuvable : ${eingabe.absent}`), jamais du vide.
2. `pruefeSchritte(schritte, eingabe)` la dit **avant le premier clic**, et le juge l'a donc sans navigateur.
3. Le joueur la transforme en cause `rezept` (classe I) au lieu de **lever au milieu du geste** — c'était une vraie faille : `schritteAufloesen` lève, et son appel dans `spielen.mjs` n'était pas gardé.
4. `fehlendeWerte` compte les chemins cités **en plus** de `braucht` : un gabarit qui cite `${eingabe.id}` l'exige sans que son auteur ait à le répéter, et le geste qui ne le porte pas est refusé au lieu d'être joué à moitié.

Bancs : `ecran-schritte` ⑪ et ⑫, `ecran-rezepte` ⑧.

**Effet mesuré aujourd'hui : aucun, et c'est normal.** Aucun gabarit du catalogue n'utilise encore l'interpolation (il n'y en a qu'un, `rz-dok-lohn-senden`), donc le juge rend les mêmes chiffres qu'avant : 7 267 gestes, 2 684 jouables, 3 128 à reprendre. La capacité est là pour les gabarits que CET écrit ; c'est en les posant que les gestes tomberont, et chaque gabarit se mesurera par `node scripts/v10/lauf4/ecran/pruefen.mjs`.

## 8. Les trois défauts mesurés par CET, et un quatrième qui était le mien

### (a) `braucht` sur un refus, et la chaîne vide — corrigés, et c'était urgent

Deux fautes qui, ensemble, auraient fait tomber des gestes **de jouables à fautifs** dès le premier gabarit posé.

1. Le juge appliquait le `braucht` du gabarit à **tous** les gestes, refus compris. Or `verbotSpielen` ne joue jamais les pas du gabarit : il ne prend que les pas **propres** du geste et l'ancre de l'action. Réclamer à un essai interdit les valeurs de pas que personne ne jouera est une fausse faute. `braucht` ne se juge plus que là où les pas seront joués ; le même geste attendu « ok », lui, les exige toujours (benché dans les deux sens).
2. `fehlendeWerte` comptait `""` comme manquant. Un contrôle `MISSING REASON` porte **exprès** `grund: ""` pour prouver que l'app refuse sans motif : seuls `undefined` et `null` sont des absences.

### (a bis) Le défaut était le mien : l'ancre de la retombée n'était pas résolue

Trouvé en vérifiant (a). Ma retombée `aktionsAnker` sur le gabarit de la porte, poussée deux commits plus tôt, rendait l'ancre **telle quelle**. Un gabarit écrit avec l'interpolation (`mlv-storno-${eingabe.id}`) aurait donc fait chercher un `${eingabe.id}` **littéral** dans la page, parce que l'essai interdit vise cette ancre directement, sans passer par `schritteAufloesen`. Elle est résolue maintenant, et un chemin cité qui manque donne une faute nommée des deux côtés (juge et joueur) au lieu de lever au milieu du geste.

### (b) Le double clic sur une boîte de question — corrigé, et plus étroitement que demandé

Le voile de la boîte **annule** la question quand on le clique (`.modal-bg` rend `onAbbrechen` si la cible est lui-même, `Bestaetigen.jsx:76-77`), donc un vrai double clic sur le bouton qui l'ouvre finissait par une annulation.

Mais la correction n'est pas « viser le bouton dans la boîte » dans tous les cas, et c'est mesuré : sur les 1 934 gestes `DOUBLE CLICK`, 669 portent des pas propres et **388 nomment déjà leur bouton de confirmation**. Pour ceux-là, `mitDoppelklick` prend le **dernier** clic qui agit, c'est-à-dire déjà le bouton dans la boîte : rien à corriger. Le défaut n'existe que quand le clic qui ouvre la boîte est le dernier qui agit, et un pas `bestaetige` suit. Dans ce seul cas, le « deux fois » se joue en **rejouant le clic et sa confirmation** — ce que le contrôle veut savoir de toute façon.

**Une question pour la coordination** : pour les 388 gestes qui doublent le bouton de confirmation lui-même, le second clic part après la fermeture de la boîte et atterrit sur ce qui se trouve dessous. Je n'ai rien changé là, parce que redéfinir « DOUBLE CLICK » pour 1 934 gestes n'est pas à moi. Dites-moi si le sens voulu est « confirmer deux fois » ou « demander deux fois », et je l'écris.

### (c) Dépôt de fichier et signature — faits, pas exclus

62 gestes en dépendaient : `belegEinreichen` (35), `dokumentAblage.unterschreiben` (13), `urlaubVorlageSetzen` (8), `belegErgaenzen` (6). Deux sortes de pas de plus :

| Le pas | Ce qu'il fait |
|---|---|
| `{ "lade": "<ancre>", "name": "<nom>", "typ": "<type mime>" }` | Pose le fichier dans l'`input[type=file]`, **sans boîte de dialogue du système** et sans chercher un élément visible (l'app les cache derrière un bouton, et un champ caché ne se clique pas) |
| `{ "zeichne": "<ancre>" }` | Trace le plus court trait qui compte comme une signature, en travers du quart central de l'élément, parce qu'un clic ne laisse rien sur un canvas |

**Le fichier est fabriqué en mémoire** : le geste nomme le nom et le type, l'exécuteur fabrique le plus petit contenu valide de ce type (PDF d'une page, PNG de 1×1, sinon du texte). Rien à versionner, rien à trouver sur le PC, et le nom s'interpole comme le reste. Les deux pas **agissent**, donc ne se jouent jamais à blanc, et `pruefeSchritte` refuse un `lade` sans `name`. Bancs : `ecran-schritte` ⑬, ⑭ et ⑮.

**Effet mesuré sur le juge : aucun changement de chiffre** (7 267 gestes, 2 684 jouables, 3 128 à reprendre). Les quatre corrections sont **préventives** : elles enlèvent des régressions et des blocages que le premier gabarit posé aurait déclenchés. C'est en posant les gabarits que les gestes tomberont.

## 9. Les deux pièges de la fenêtre Plugin : ce qu'ils changent chez moi, et ce qu'ils ne changent pas

Diffusés le 13.10 par la coordinatrice adjointe, mesurés sur `lauf4-p5-arriere` à `f1b4dc6e2`. Je les ai lus à la source avant d'agir (`git show f1b4dc6e2:docs/AUTOPILOT/VT2609/LAUF-4/P5-ARRIERE-PLAN-DE-LECTURE.md`).

**Ce qu'ils ne changent pas, et le document le dit lui-même.** Sa section « Le sol » écrit que son terrain est un Vite avec `?dev=dispo`, et **pas** la copie figée du port 4609, « parce que c'est un build de production, où `harnischKonto` est fermé par `import.meta.env.DEV`, donc `?dev=dispo` y est mort ». Les deux pièges visent donc cette fenêtre-là : mon exécuteur n'utilise ni `preview_start`, ni `?dev=dispo`, ni un arbre servi par Vite — il joue la copie figée avec les comptes du parc. Et le piège du choix de profil était déjà couvert : `ankommen` traverse cette porte quand **une seule** tuile s'offre, et refuse de deviner quand il y en a plusieurs.

**Ce qu'ils changent, parce que la discipline vaut pour tout le monde.** Deux choses, faites :

1. **Le marqueur de ce qui est servi.** `manifestPruefen` vérifiait la copie sur le disque, et rien ne vérifiait ce que le serveur répond : un Vite oublié sur le port, une copie d'avant ou un serveur lancé depuis un autre arbre auraient été mesurés sans un mot. `serviertePruefen` confronte le **sha256 du morceau d'entrée tel qu'il est servi** au manifeste, et le joueur le fait **avant d'ouvrir un navigateur** ; sinon il refuse de démarrer, en nommant les deux empreintes. Comme la copie est figée, ce marqueur est plus fort que des occurrences de mots : il ne laisse passer aucun octet d'écart. Banc : `ecran-kopie` ⑦, six cas (le bon, un autre arbre, un 404, un refus de connexion, un manifeste sans entrée, un manifeste sans sha).
2. **Le premier chargement se paie avant la montre.** 90 s était un pari écrit comme tel dans le code ; la fenêtre Plugin a mesuré **110 s**. Son terrain n'est pas le mien — un Vite à froid compile à la demande, un build servi depuis le disque non — mais le coût d'un budget trop large n'est qu'un échec plus lent, celui d'un budget trop court un rouge qui ne parle de rien. Le budget du premier chargement est donc à part (`--erste-ms`, 180 000 par défaut).


## 10. La loi des commandes sans question : calculée, pas apprise

Demandée par la coordination le 13.10, dans ces termes : « une recette qui JOUE une commande dont `braucht` est nul doit DÉCLARER l'écriture attendue, parce que c'est un geste et non un constat », et « la coordination a donc adopté une liste noire par COMPORTEMENT à côté de celle par verbe, et c'est `braucht` nul qui la définit. Ton juge peut la calculer, il n'a pas à l'apprendre par cœur. »

**Le mécanisme, relu à la source avant d'écrire une ligne.** `src/modules/todo/aufgabe.js:390-397` déclare six commandes, chacune avec son `anker` et son `braucht`. `src/modules/todo/components/AufgabePanel.jsx:248-260` en tire tout :

```js
const offenbar = !!b.braucht;
const gesperrt = !offenbar && !!grund;
...
if (offenbar) { setOffen(offen === b.id ? "" : b.id); setEingabe(""); return; }
onBefehl(b, "");
```

Avec `braucht` nul, le premier clic appelle la porte : pas de champ, pas de « Bestätigen », rien à annuler. Les deux concernées sont `starten` (`in_arbeit`) et `pruefen` (`geprueft`), et rien à l'écran ne les distingue de leurs quatre sœurs.

**Le trou que la liste par verbe laissait, mesuré.** `istAktAnker("aufgabe-panel-starten")` rend **vrai** (`starten` est l'un des dix-huit), `istAktAnker("aufgabe-panel-pruefen")` rend **faux**. Et `pruefen` n'a rien à faire dans une liste de verbes qui agissent : « prüfen » veut dire constater dans la moitié de la maison. C'est bien le comportement qui décide, pas le mot.

**Ce qui est posé** (`scripts/v10/lauf4/ecran/befehle.mjs`, banc `ecran-befehle`, dix épreuves) :

1. **la loi négative** : `voletOeffnen` refuse de cliquer une telle ancre, au même rang qu'un verbe qui agit, et le refus nomme le motif. Aucune ancre de volet du registre de l'app n'en est une aujourd'hui (mesuré : 0 sur `schirme-nach-abbildung.json`), donc la garde ne change rien aujourd'hui et couvre demain ;
2. **la loi positive** : un geste qui joue une telle commande sans nommer sa porte (`tor` nul) est refusé par le juge, avec la phrase qui dit quoi écrire ;
3. **le `nav` menteur**, qui est le cas le plus grave et que personne n'avait nommé : `schreibt()` tient un clic marqué `nav` pour une navigation, donc le **jeu à blanc le joue**. Sur une commande sans question, ce serait une écriture pendant une répétition qui ne doit rien toucher. Deux défenses : `schreibt()` tient désormais ce clic pour une écriture (la base est protégée même si un geste passe), et le juge refuse le geste (le Drehbuch se fait corriger au lieu d'être rattrapé en silence) ;
4. **la déclaration au BEWEIS** pour l'essai interdit qui VISE une telle commande. Celui-là est légitime, c'est tout le sujet de l'essai, mais il n'est pas annulable : si l'app laisse passer, l'écriture part au premier clic. Le BEWEIS le dit.

**La liste se calcule.** `befehle.mjs` lit la table que l'app exporte, pas une copie : une septième commande à `braucht` nul y entrerait le jour de son commit, sans qu'on touche à mon code. Deux relevés tiennent la ligne : `mechanismusMessen` relit les trois lignes de l'écran qui fondent la loi (si l'app ouvrait désormais une confirmation, un banc rougit et le dit, au lieu de laisser la loi s'appliquer à une app qui ne la porte plus) ; `tabellenMessen` relève dans `src/` toute table de la forme `{ anker, braucht }`, aujourd'hui **une seule**, six lignes, toutes dans `aufgabe.js`.

**Ce que la loi trouve aujourd'hui : rien.** Sur les 7 279 gestes du Drehbuch, **7** jouent une commande sans question, tous `aufgabe-panel-pruefen`, tous avec `tor: "koordinationRepository.todoStatus"`, aucun marqué `nav`, aucun sans porte. **2** essais interdits la visent (`aufgabe-pruefen-versuch` du 10.12, `aufgabe-pruefen-refus` du 15.12). Le juge ne gagne ni ne perd un geste : 7 279, 2 751 jouables, 0 à blanc seulement, 3 121 à reprendre, 0 faute de schéma, comme avant. La loi garde, elle ne corrige pas.

**Et un fait rassurant, mesuré en chemin** : `gesperrt = !offenbar && !!grund` ne grise QUE les commandes sans question. Pour elles, l'app refuse donc **avant** le clic : `urteil` appelle `aufgabeStatusFehler`, qui rend « Nur wer die Aufgabe gegeben hat, kann sie prüfen » dès que la rôle est connue et n'a pas le droit (`src/modules/todo/aufgabe.js:259-264`), et un `grund` non vide grise le bouton. Les deux essais interdits ci-dessus doivent donc voir un bouton grisé, c'est-à-dire un refus sans un seul octet envoyé, et c'est exactement le verdict que `verbotSpielen` rend sans cliquer. Les quatre sœurs, elles, ne sont jamais grisées : leur refus tombe sur « Bestätigen ». Les deux moitiés de l'écran sont cohérentes entre elles.

Ce qui reste vrai malgré ce fait, et pourquoi la déclaration au BEWEIS n'est pas décorative : si cette garde de rôle **manquait** (c'est précisément ce que l'essai interdit cherche), le bouton serait actif, `verbotSpielen` le cliquerait, et l'écriture partirait au premier clic sans dialogue à annuler. Sur une des quatre sœurs, la même fuite s'arrêterait au champ ouvert. C'est la seule différence, et elle se joue sur un clic.

## 11. Un état écrit en phrase : 955 lecteurs que je compte sans les juger

Trouvé en mesurant le § 10, et ce n'est pas une petite affaire.

Les trois lecteurs de `aufgabe-panel-pruefen` attendent l'état « erledigt, zu prüfen ». Hors du vocabulaire déclaré des états (quatorze mots : `disabled`, `deaktiviert`, `enabled`, `aktiv`, `selected`, `checked`, `pressed`, `expanded`, leurs quatre négations, `sichtbar`, `visible`), `zustandPasst` retombe sur son dernier barreau : il faut que la valeur attendue soit **contenue** dans le `status`, une classe, le libellé ou le `title` de l'élément. Un mot y arrive (« geprüft » est dans la pastille `aufgabe-panel-status`) ; une phrase presque jamais, et ce bouton-là porte « Prüfen » pour libellé, `btn-ghost` pour classe, et un `title` vide quand il n'est pas grisé. L'app n'écrit « erledigt » que dans la pastille, sous une **autre** ancre (vérifié : `statusInfo("erledigt").label` vaut `erledigt`, et la chaîne « erledigt, zu prüfen » n'existe nulle part dans l'app).

**La mesure, sur tout le Drehbuch** : 2 667 `zustand` déclarés, dont **0** du vocabulaire, **1 524** d'un seul mot, **1 143** de plusieurs mots. Sur ces 1 143, 188 sont portés par des gestes déjà écartés avec leur motif (`ecran.spielbar: false`) et aucun n'est hors fenêtre : le juge en marche donc **955**, et 1 143 − 188 = 955 se vérifie dans le banc.

**Ce que je fais, et ce que je ne fais pas.** Je ne peux pas savoir sans écran si la phrase se trouve quelque part dans la page, et réécrire 955 lecteurs dans les fichiers d'autres lots n'est pas ma décision. Le juge les **compte** donc, à côté des gestes dont les ancres ne sont pas confrontées, et ne les déclare ni verts ni rouges :

```
955 lecteur(s) dont le zustand est une PHRASE : hors du vocabulaire déclaré,
l'état attendu doit être contenu dans le status, une classe, le libellé ou le
title de l'élément ; cela se mesure à l'écran, pas ici
```

Trois issues possibles, et c'est à la coordination de choisir : (a) `zustandPasst` cherche aussi la phrase dans le **texte visible** de l'élément et de ses enfants, ce qui en sauverait une partie et se mesure en une soirée sur la copie figée ; (b) ce qui est une valeur attendue passe dans `wert`, qui est déjà fait pour ça, et `zustand` redevient un état ; (c) on laisse tel quel, et on accepte que ces lectures tombent à l'écran avec « ancre présente, état non conforme ». Je ne câble aucune des trois sans un mot écrit : la première change la sémantique d'un relevé, les deux autres touchent 955 lignes qui ne sont pas de mon lot.

**Ce que la mesure dit déjà du choix**, pour qu'il ne se fasse pas à l'aveugle : sur les 955 phrases, **106 existent littéralement dans la source de l'app** (« AU fehlt », « nicht planbar », « Beleg eingereicht », « 0 € offen »), donc l'option (a) en sauverait au plus ce nombre ; **849 n'existent nulle part dans `src/`**, aucune recherche de texte ne les trouvera jamais ; et **461 portent un mot français**, c'est-à-dire sont des descriptions écrites pour un lecteur humain, pas des états à relever.

## 12. Et 362 de ces 955 ne demandaient pas un état : elles demandaient une ABSENCE. C'était ma faute

En comptant le § 11, je suis tombé sur la vraie cause, et elle est chez moi.

**La mesure** : sur les 955, **362** commencent par `aucun`, `aucune`, `kein`, `keine`, `pas de`, `rien`, `nichts` ou `sans`, dont **275 fois la même phrase**, « aucun avis de ce geste », sur l'ancre `glocke`, plus 16 sur `schale-glocke`, 7 sur `verlauf-zeile`, 6 sur `kraftstoff.reiter-anfragen`, 5 sur `verlauf.liste`. Ce ne sont pas des états mal écrits, ce sont des **absences** : « la cloche ne porte aucun avis de ce geste ».

**Et `lesenPruefen` exige l'inverse** : `ok: passend.length > 0`, c'est-à-dire qu'un élément COLLE. Ces 362 lectures ne pouvaient donc pas passer, quoi qu'on décide du vocabulaire des états. Il manquait une capacité à cet exécuteur, et c'est à moi de la poser, pas aux lots qui écrivent les gestes de contourner.

**Posé** (`ohnePruefen` dans `seite.mjs`, bancs `ecran-befehle` ⑫ et ⑬) :

| Le lecteur | Ce qu'il demande |
|---|---|
| `{ "anker": "verlauf-zeile", "ohne": true, "zeuge": "verlauf.liste" }` | L'ancre ne montre **aucun** élément visible |
| `{ "anker": "glocke", "ohne": "Vollbackup erstellt" }` | L'ancre est là, et aucun des siens ne porte ce texte |
| `{ "anker": "glocke", "ohne": { "enthaelt": "M10" } }` | L'ancre est là, et aucun des siens ne contient ce texte |

**Le piège, qui est tout le sujet : une absence est vraie sur une page vide.** Vraie sur une page qui n'a pas chargé, sur un écran où l'on n'est jamais arrivé, sur une session expirée. Un vert ne vaut donc rien sans un **témoin** que le sol est là. Pour les deux formes avec un texte, le témoin est l'ancre elle-même : absente, la lecture est rendue **non concluante** (`ok: null`), jamais verte, et la phrase le dit. Pour `ohne: true`, le témoin est nommé (`zeuge`) ; sans lui, c'est l'arrivée à l'écran qui en tient lieu, et la lecture le dit aussi. Non concluant est **neutre à blanc** (rien à prouver) et **rouge au jeu réel** (on devait prouver une absence, le sol manquait). `voletOeffnen` suit la même règle : il ne sonde jamais l'ancre d'un lecteur d'absence, il sonde son témoin, sans quoi une absence réussie se lisait « le volet ne s'est pas ouvert ».

Le juge refuse aussi `ohne` posé avec `wert` ou `zustand` sur le même lecteur : dire « rien de cela » et « ceci » à la fois ne se joue pas, et le refus propose d'écrire deux lecteurs.

**Personne ne s'en sert encore, et le compte du juge est donc à zéro.** Les 362 sont écrits en `zustand` dans des fichiers qui ne sont pas de mon lot. La clef est là, benchée, documentée ; la réécriture est la vôtre, ou donnez-moi le feu vert écrit et je la fais. Pour les 275 identiques, il faudra en plus dire **ce qui identifie « ce geste »** dans la cloche : la phrase ne le dit pas, et je ne le devinerai pas.

## 13. Les mêmes mesures, sur le train 10

Les paragraphes 10 à 12 ont été mesurés sur le train 7. Le train 10 (`5f81b9dcb`, 103 commits, 34 familles au catalogue) est intégré sans conflit, et voici les mêmes relevés dessus. Les deux sont datés : un chiffre sans son train ne veut rien dire.

| Ce qui est mesuré | Train 7 | Train 10 |
|---|---|---|
| Juge, 28 jours, gestes | 7 279 | 7 279 |
| dont jouables pour de bon | 2 751 | **3 169** |
| dont jouables à blanc seulement | 0 | **274** |
| à reprendre | 3 121 | **2 541** |
| fautes de schéma | 0 | 0 |
| Noms d'écran, jugés par `schirmAdresse` | 15 135, 732 refusés | **18 137, 204 refusés** |
| Commandes sans question jouées / visées | 7 / 2 | 7 / 2 |
| États écrits en phrase, comptés par le juge | 955 | **934** |
| dont des absences | 362 | **345** |
| dont « aucun avis de ce geste » | 275 | **259** |
| Phrases littéralement dans la source de l'app | 106 | 106 |

Rien de ce que les paragraphes 10 à 12 affirment ne change : la loi des commandes sans question trouve toujours sept gestes conformes et deux essais interdits, et les absences restent plus d'une phrase sur trois, dont plus des trois quarts la même sur la cloche.

**Une leçon de méthode, et elle est à moi.** Mes bancs recopiaient ces nombres, donc ils sont devenus faux au train 10 sans que rien n'ait cassé : 188 gestes écartés au train 7, 209 au train 10, et deux épreuves au rouge pour cette seule raison. Ils tiennent maintenant l'**identité** (le compte du juge vaut celui du Drehbuch moins les gestes écartés avec motif, et le juge est recompté indépendamment du juge), les **proportions**, et le **fait** indépendant du train (aucun `zustand` n'emploie le vocabulaire des états). Les nombres du jour vivent dans ce document et dans le tableau, datés, et non dans une assertion.
