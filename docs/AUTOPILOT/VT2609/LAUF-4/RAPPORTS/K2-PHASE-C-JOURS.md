# LAUF 4 · K2 · le jeu des jours au banc (phase C, première tentative)

Tête `77c7f4acf`, thermomètre d'entrée `JOUBAR-TABELLE.json` (mesuré le 12.10 à 11 h 15 sur `048ddd50e`). Un jour par processus (clause 285), horloge posée à l'heure de chaque geste (leçon R17), aucune base, aucun navigateur, aucun déploiement. Preuves par jour sous `LAUF-4/` (`BEWEIS-BANC-<jour>.jsonl`, `SCHNAPPSCHUSS-BANC-<jour>.json`, `VERGLEICH-<jour>.json`) ; tableau par jour sous `RAPPORTS/JOURS-BANC/<jour>.json` ; joueur appelé par `src/__tests__/lauf4/banc-jourjeu.test.js`.

Les classes sont celles du comparateur. Sans témoin d'écran un écart ne peut valoir que **A** (la logique) ou **M** (le monde) ; mon joueur y ajoute ses propres verdicts quand le geste n'arrive pas jusqu'à l'oracle (FAIL, MONDE, NICHT_SPIELBAR, FEHLER), et c'est ce mot-là que le tableau porte.

## Les 28 jours, joués dans l'ordre du calendrier (tête `e3ae3658c`)

Modèle : **Opus 5** (clause 548 : le joueur du banc, le comparateur et le classement de chaque rouge). Thermomètre régénéré sur `4e45328b3` : 2 226 jouables sur 7 275 (30,6 %). La chaîne entière est rejouée d'un seul tenant après chaque correction du joueur, pour que les 28 preuves soient d'un même âge.

| jour | joués | verts | écarts | injouables | ms |
|---|---|---|---|---|---|
| 2026-11-26 | 113 | 83 | 30 | 870 | 4383 |
| 2026-11-27 | 82 | 42 | 40 | 458 | 1073 |
| 2026-11-28 | 97 | 55 | 42 | 718 | 1359 |
| 2026-11-29 | 120 | 63 | 57 | 697 | 1158 |
| 2026-11-30 | 82 | 46 | 36 | 645 | 868 |
| 2026-12-01 | 54 | 23 | 31 | 158 | 2586 |
| 2026-12-02 | 56 | 23 | 33 | 149 | 648 |
| 2026-12-03 | 194 | 76 | 118 | 249 | 28904 |
| 2026-12-04 | 120 | 68 | 52 | 453 | 27252 |
| 2026-12-05 | 153 | 69 | 84 | 55 | 44216 |
| 2026-12-06 | 166 | 72 | 94 | 98 | 76278 |
| 2026-12-07 | 105 | 46 | 59 | 128 | 25223 |
| 2026-12-08 | 144 | 56 | 88 | 75 | 82696 |
| 2026-12-09 | 75 | 55 | 20 | 158 | 7678 |
| 2026-12-10 | 105 | 29 | 76 | 20 | 31436 |
| 2026-12-11 | 106 | 21 | 85 | 20 | 25000 |
| 2026-12-12 | 59 | 19 | 40 | 19 | 15544 |
| 2026-12-13 | 53 | 19 | 34 | 17 | 3641 |
| 2026-12-14 | 109 | 24 | 85 | 18 | 27352 |
| 2026-12-15 | 102 | 19 | 83 | 27 | 24691 |
| 2026-12-16 | 121 | 19 | 102 | 22 | 31876 |
| 2026-12-24 | 1 | 0 | 1 | 0 | 141 |
| 2026-12-25 | 1 | 0 | 1 | 0 | 136 |
| 2026-12-26 | 1 | 0 | 1 | 0 | 199 |
| 2026-12-31 | 1 | 0 | 1 | 0 | 160 |
| 2027-01-04 | 2 | 0 | 2 | 0 | 1484 |
| 2027-01-06 | 3 | 0 | 3 | 0 | 6492 |
| 2027-01-07 | 1 | 0 | 1 | 0 | 3506 |
| **total** | **2 226** | **927** | **1 299** | **5 054** | **475 980** |

Les 2 226 joués sont exactement les 2 226 jouables du thermomètre : aucun geste jouable n'a été sauté, aucun non jouable n'a été joué. Écarts par classe : **FAIL 573, MONDE 599, NICHT_SPIELBAR 125, FEHLER 2**. Les FAIL se répartissent en quatre familles : un CONTRÔLE du paragraphe 5 en échec 268, l'oracle inversé (il attend « ok », la porte refuse, ou l'inverse) 147, une RELECTURE qui ne retrouve pas sa valeur 130, et un MOTIF de refus qui n'est pas celui attendu 28.

## « Corrige tout » : ce qui était à moi est corrigé, FEHLER 335 à 2

La première tentative imputait 433 écarts (40 %) à mon banc, presque tous d'une seule cause : 72 écrans sans lecteur. Il en reste **deux**, et ce sont deux gestes qui nomment une porte que le dépôt ne porte nulle part (`konto-einladen`, le registre des comptes d'accès vit dans l'authentification) : une faute de conversion par la définition même de mon banc, pas une faute d'outil.

**Les lecteurs.** Quatre règles de nom d'abord, qui valent pour tous les écrans et n'en recopient aucun : « lohnauto › Büro » est l'écran et sa sous-vue, « ma:plan » et « ma-heute » sont l'onglet du Mitarbeiter, « plan (Kasten) » est la vue avec ce qu'elle montre, « Glocke » est la cloche en allemand (798 lectures des huit jours à elle seule). Puis vingt-six lecteurs nouveaux, chacun par la porte de LECTURE de son module, sans refaire un seul calcul : les sept écrans du parc par `fuhrparkRepository.uebersicht`, le matériel et son suivi QR, le chat et les deux boîtes, les absences, les congés et les formations, les Leistungsnachweise et la boîte du LNB, les logements, les projets, les trois écrans de la coordination, les données de base, et la **Rentabilität** par `buildGeld` (`src/lib/geld.js:175`) puis `rentabilitaetJeBaustelle` (`statistik/logic.js:1090`), les deux fonctions pures que l'écran du Statistiker appelle lui-même.

**Et deux refus de tricher.** 1 107 des 1 918 lectures ne demandaient AUCUNE valeur : elles nomment une ancre, et le banc n'a rien à y chiffrer ; la règle existait déjà et c'est la bonne. Pour les deux écrans qui chiffrent une valeur qu'aucun magasin ne porte (`assistent`, dont la réponse se calcule à la question ; `konto`, dont le registre vit dans l'authentification), la liste est NOMMÉE et courte à dessein : sans elle, il suffirait de ne pas écrire un lecteur pour qu'une lecture se déclare « affaire de l'écran », et les 811 lectures qui chiffraient se seraient évaporées sans qu'un seul lecteur soit écrit.

**Trois bogues de mon joueur, trouvés par la MESURE et non par relecture.**
1. Mon lecteur `stamm` lisait la mauvaise FORME : `stammdatenLesenNorm()` rend `{ mitarbeiter: [...], kunden: [...], loehne: { <maId>: … } }`, pas une table par homme. Il itérait les clefs de tête et fabriquait douze lignes qui ne voulaient rien dire. **Un lecteur qui lit la mauvaise forme est pire qu'un lecteur absent : il rougit au nom d'un chiffre qu'il n'a jamais lu.** C'est le rouge le plus utile de la journée, et je ne l'ai vu qu'en vérifiant mes propres verts.
2. « Le banc ne sait pas relire » se disait d'un lecteur qui avait TOURNÉ sans trouver sa ligne. C'est le monde qui manque, pas l'outil, et le comparateur a une classe pour cela : 50 rouges d'outil étaient des lectures bel et bien faites.
3. Trois imports manquants (`isoDay`, `weekEinsaetze`, `baustelleName`) et le dossier `legacy` écarté de la recherche des composants, alors que c'est justement là que vit `mutiereAnwesen` (`App.jsx:2116`) : le geste dont on voulait dire qu'il se joue à l'écran recevait « porte introuvable ».

**Deux adaptateurs et une table d'identité.** `empfangBestaetigen` (le geste DÉCRIT la pièce entre accolades : on y lit la date et le chantier, les deux identifiants que le monde connaît, et rien d'autre) et `todoStatus` (par titre). Puis 76 gestes se faisaient refuser par une porte qui dit « un champ manque » alors que le geste le nomme sous l'autre nom de la maison : une table d'identité nommée, **additions seulement**, dont chaque paire a été VUE en manque. Au passage, une règle resserrée : pour `xxxRepository.yyy`, un `.jsx` qui définit un `yyy` quelconque ne prouve rien ; seul le PRÉFIXE compte, sinon toute porte inconnue au verbe commun aurait été attribuée à un composant au hasard.

## Ce qui reste, et à qui

**À L'APP (97 écarts, 5 causes), mesurés, aucun corrigé.** La cloche de la confirmation sans identité stable (36 ; `notifications/ereignisse.js:328-338` contre `:341-353`) ; `sonstigeAntraegeRepository.checkinBuchen` qui double au second appel en vol (28) ; `planungRepository.writeWeekZusammengefuehrt` sans ligne d'acte au journal (20, sur des poses RÉELLES) ; `bueroRepository.eintragen` sans garde de doublon (13, mesuré jusqu'à la paie dans `banc-doublon.test.js`) ; et `fahrgemeinschaftRepository.empfangBestaetigen` (`fahrgemeinschaft/repository.js:1141`) qui déstructure son second argument sans objet par défaut, si bien qu'un appelant qui ne le passe pas obtient un `TypeError` AVANT la garde « Wer bestätigt? » de la ligne 1146. 135 portes des repositories écrivent `} = {})` ; celle-ci est la seule de son module à ne pas le faire.

**AU GESTE, le reste.** Le fait qui commande encore les cinq premiers jours n'a pas bougé : du 26.11 au 30.11, aucun des 115 gestes qui POSENT le plan n'est jouable, rien ne pose les Schichten du jour, et les gestes qui les suivent ne trouvent rien. S'y ajoute le même mécanisme en semaine 3 : M16 est embauché par ses propres gestes, et quand ils ne sont pas jouables le monde n'a pas de M16 (ses quatorze gestes du 14 au 16.12 sont désormais classés MONDE, et non plus FEHLER : le banc n'y est pour rien). **Le sous-ensemble jouable n'est pas clos par la causalité du monde**, et c'est la seule chose qui retient maintenant les verts.

## Seconde passe : les onze adaptateurs des 232 refus fabriqués

Les 648 FAIL de la première mesure se répartissaient en quatre familles, et l'une d'elles n'accusait personne de juste : **232 « l'oracle attend ok, le banc obtient refus » dont le motif disait que la porte n'avait pas TROUVÉ son objet**. Le geste le nommait pourtant, mais comme l'écran le montre : « nr 7 » pour une Anfrage de carburant, « M11 Sarah Collins » pour un conducteur, « VT2609 BE-Set » pour un article, « Léa Martin (M08) » pour un homme. Onze adaptateurs font cette traduction, chacun par la porte de lecture de son module : la décision sur une absence (27 gestes, le plus lourd), le dépôt et la vérification d'un Tankbeleg, l'acompte d'un logement, la formation, les deux faces du retour de matériel, l'affectation d'un coût, les deux portes du covoiturage de la semaine 3, et l'heure constatée. Avec eux, la famille tombe de **232 à 147**.

Un lecteur de personne les sert tous : le Drehbuch nomme son homme sous trois formes (« m08 », « M11 Sarah Collins », « Léa Martin (M08) »), et le code prime sur le nom parce qu'il est stable.

**Deux bogues de moi, encore, et tous deux trouvés en vérifiant un rouge qui ne tombait pas.**
1. **J'avais écrit UNE forme pour DEUX registres.** `fahrgemeinschaftenRepository` (clef `state:fahrgn`) prend le conducteur en OBJET (`logic.js:1390`) ; `fahrgemeinschaftRepository` (clef `state:fahrg`, les « Fahrten ») le prend à plat en `fahrerId` et `fahrerName` (`logic.js:188`), et lit en plus le parc pour ses deux contrôles, le véhicule et le permis. Cinq gestes du 12.12 se faisaient refuser « Fahrer ist Pflicht » alors que mon adaptateur avait bel et bien trouvé Sarah Collins : la preuve le montrait dans son `objekt`, et c'est ce qui m'a mis sur la piste.
2. **`baustelleName("B08")` ne résout pas.** B07 et B08 sont des chantiers de la SEMAINE 3, que le monde du J0 ne connaît pas : la fonction rend « B08 » tel quel, là où elle rend « VT2609-B03 Karlsruhe » pour B03. Mon adaptateur cherchait donc « B08 » quand la pièce portait « VT2609-B08 Heidelberg ». Quand le nom complet ne se résout pas, c'est le CODE que le geste et la pièce ont en commun, et c'est par lui qu'ils se rapprochent désormais.

Ces deux corrections ne font pas monter les verts, et c'est normal : elles font parler la porte. Cinq MONDE sont devenus des FAIL, c'est-à-dire cinq « le monde ne porte pas cet objet » remplacés par cinq mesures de ce que la porte répond vraiment. C'est le sens du banc.

**Ce qui reste de cette famille est une longue traîne** : 147 FAIL en 100 causes, la plus lourde à six gestes. Chacune demande son adaptateur, pour deux à six gestes. Je m'arrête là et je le dis : le rapport qualité-prix d'un adaptateur de plus est désormais plus faible que celui d'un geste que la conversion rendrait jouable, ou d'un des cinq défauts de l'app ci-dessous que la maison fermerait.

## Constat neuf de l'app : six portes CASSENT au lieu de refuser

Le constat du 12.10 sur `fahrgemeinschaftRepository.empfangBestaetigen` n'était pas un cas isolé : c'est une FAMILLE, et elle est complète. Six portes de la maison déstructurent un argument POSITIONNEL sans objet par défaut ; les 135 autres portes des repositories écrivent `} = {})`. Un appelant qui ne passe pas cet argument (rejeu d'outbox, appel tronqué, un autre écran, une porte appelée depuis une file) obtient un `TypeError` **avant** la garde de la porte, qui devient inatteignable. La doctrine de la maison veut qu'une porte REFUSE une demande invalide même quand l'interface est contournée ; ces six-là cassent.

| porte | garde rendue inatteignable |
|---|---|
| `src/modules/einsatzsteuerung/repository.js:149` `antworten(fall, { bereich, wer, text, am }, akteur)` | `fallBeantworten` et son `{ ok: false }` (l.150) |
| `src/modules/fahrgemeinschaft/repository.js:1141` `empfangBestaetigen(id, { maId, name }, akteur)` | « Wer bestätigt? » (l.1146) |
| `src/modules/notifications/repository.js:1174` `_korrigieren(id, { grund, aktion })` | la suite de la fonction |
| `src/modules/unterkunft/repository.js:253` `belegen(id, { maId, name, von, … }, akteur)` | « Beginn (von) ist Pflicht. » (l.254) |
| `src/modules/unterkunft/repository.js:478` `zahlungErfassen(id, { monat, betrag, … }, akteur)` | la garde du montant |
| `src/modules/unterkunft/repository.js:1398` `erfassen(id, { betrag, … }, akteur)` | « Betrag muss positiv sein. » (l.1399) |

Deux des six sont MESURÉES au banc en train de casser, parce que mon joueur passait un seul objet là où la porte en prend trois : `empfangBestaetigen` dix fois, et `unterkunft erfassen` sept fois, chacune avec son `TypeError` dans la ligne de preuve. Mes adaptateurs passent désormais les trois arguments, si bien que ces portes disent enfin leur vraie garde ; le défaut, lui, reste entier pour tout autre appelant. Je ne corrige rien dans l'app.

## Six rouges de `src/__tests__/lauf4/` ne sont pas les miens

Sur la tête `e3ae3658c`, six bancs du dossier sont rouges, et je l'ai vérifié en remisant mes propres changements : ils rougissent sans eux. Ce sont des tableaux engendrés qui ont pris du retard sur le Drehbuch, et l'un d'eux le dit en toutes lettres (« tableau en retard sur le Drehbuch ou sur le code : relancer `node scripts/v10/lauf4/joubar.mjs` ») : `woche3.test.js`, `ecran-leseplan.test.js`, `ecran-schirmnamen.test.js`, `joubar.test.js`, `profil-tage.test.js`, `kontrollen.test.js`. Je n'y touche pas : régénérer `JOUBAR-TABELLE.json` déplacerait mon propre thermomètre en pleine course, et cette coordination appartient à l'état du test. Mes six bancs à moi (`banc-spielen`, `banc-last`, `banc-vergleich`, `banc-pruefer`, `banc-befunde`, `banc-doublon`) sont verts : 109 cas.

## Les deux points du dernier message de l'état du test
1. **Le nom de la porte du 16.12 est bon.** Ma preuve `BEWEIS-BANC-2026-12-16.jsonl` porte désormais `rechnungRepository.zeitraumZuordnen`, le nom du registre, et plus `rechnung_zeitraum_zuordnen`. Rejoué sur `e3ae3658c`.
2. **La 512e porte n'est PAS jouée, et ce n'est pas mon rejeu qui y changera quelque chose.** Ses cinq gestes engendrés existent bien (`2026-11-29.kontrolle.json`, `2026-12-04.kontrolle.json`), mais le juge de K9 les déclare tous les cinq FAUTIFS : « aucune recette » ou « essai interdit sans ancre », plus « schirm illisible » pour les cinq. Ils ne sont donc pas dans le sous-ensemble jouable, et mon joueur ne les prend pas. Il faut d'abord leur recette et leur ancre.
