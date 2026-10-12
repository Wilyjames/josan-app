# LAUF 4 · K2 · le jeu des jours au banc (phase C, première tentative)

Tête `77c7f4acf`, thermomètre d'entrée `JOUBAR-TABELLE.json` (mesuré le 12.10 à 11 h 15 sur `048ddd50e`). Un jour par processus (clause 285), horloge posée à l'heure de chaque geste (leçon R17), aucune base, aucun navigateur, aucun déploiement. Preuves par jour sous `LAUF-4/` (`BEWEIS-BANC-<jour>.jsonl`, `SCHNAPPSCHUSS-BANC-<jour>.json`, `VERGLEICH-<jour>.json`) ; tableau par jour sous `RAPPORTS/JOURS-BANC/<jour>.json` ; joueur appelé par `src/__tests__/lauf4/banc-jourjeu.test.js`.

Les classes sont celles du comparateur. Sans témoin d'écran un écart ne peut valoir que **A** (la logique) ou **M** (le monde) ; mon joueur y ajoute ses propres verdicts quand le geste n'arrive pas jusqu'à l'oracle (FAIL, MONDE, NICHT_SPIELBAR, FEHLER), et c'est ce mot-là que le tableau porte.

## Les 28 jours, joués dans l'ordre du calendrier (tête `e3ae3658c`)

Modèle : **Opus 5** (clause 548 : le joueur du banc, le comparateur et le classement de chaque rouge). Thermomètre régénéré sur `4e45328b3` : 2 226 jouables sur 7 275 (30,6 %). La chaîne entière est rejouée d'un seul tenant après chaque correction du joueur, pour que les 28 preuves soient d'un même âge.

| jour | joués | verts | écarts | injouables | ms |
|---|---|---|---|---|---|
| 2026-11-26 | 113 | 83 | 30 | 870 | 4269 |
| 2026-11-27 | 82 | 42 | 40 | 458 | 1148 |
| 2026-11-28 | 97 | 55 | 42 | 718 | 1192 |
| 2026-11-29 | 120 | 63 | 57 | 697 | 1087 |
| 2026-11-30 | 82 | 46 | 36 | 645 | 1009 |
| 2026-12-01 | 54 | 23 | 31 | 158 | 2707 |
| 2026-12-02 | 56 | 23 | 33 | 149 | 626 |
| 2026-12-03 | 194 | 75 | 119 | 249 | 30086 |
| 2026-12-04 | 120 | 63 | 57 | 453 | 26014 |
| 2026-12-05 | 153 | 69 | 84 | 55 | 44272 |
| 2026-12-06 | 166 | 72 | 94 | 98 | 81822 |
| 2026-12-07 | 105 | 46 | 59 | 128 | 27749 |
| 2026-12-08 | 144 | 56 | 88 | 75 | 92579 |
| 2026-12-09 | 75 | 55 | 20 | 158 | 7407 |
| 2026-12-10 | 105 | 29 | 76 | 20 | 30355 |
| 2026-12-11 | 106 | 21 | 85 | 20 | 25126 |
| 2026-12-12 | 59 | 19 | 40 | 19 | 7695 |
| 2026-12-13 | 53 | 19 | 34 | 17 | 3478 |
| 2026-12-14 | 109 | 24 | 85 | 18 | 30612 |
| 2026-12-15 | 102 | 19 | 83 | 27 | 28417 |
| 2026-12-16 | 121 | 19 | 102 | 22 | 31999 |
| 2026-12-24 | 1 | 0 | 1 | 0 | 137 |
| 2026-12-25 | 1 | 0 | 1 | 0 | 133 |
| 2026-12-26 | 1 | 0 | 1 | 0 | 147 |
| 2026-12-31 | 1 | 0 | 1 | 0 | 145 |
| 2027-01-04 | 2 | 0 | 2 | 0 | 1584 |
| 2027-01-06 | 3 | 0 | 3 | 0 | 7327 |
| 2027-01-07 | 1 | 0 | 1 | 0 | 3447 |
| **total** | **2 226** | **921** | **1 305** | **5 054** | **492 569** |

Les 2 226 joués sont exactement les 2 226 jouables du thermomètre : aucun geste jouable n'a été sauté, aucun non jouable n'a été joué. Écarts par classe : **FAIL 648, MONDE 534, NICHT_SPIELBAR 121, FEHLER 2**.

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

## Les deux points du dernier message de l'état du test
1. **Le nom de la porte du 16.12 est bon.** Ma preuve `BEWEIS-BANC-2026-12-16.jsonl` porte désormais `rechnungRepository.zeitraumZuordnen`, le nom du registre, et plus `rechnung_zeitraum_zuordnen`. Rejoué sur `e3ae3658c`.
2. **La 512e porte n'est PAS jouée, et ce n'est pas mon rejeu qui y changera quelque chose.** Ses cinq gestes engendrés existent bien (`2026-11-29.kontrolle.json`, `2026-12-04.kontrolle.json`), mais le juge de K9 les déclare tous les cinq FAUTIFS : « aucune recette » ou « essai interdit sans ancre », plus « schirm illisible » pour les cinq. Ils ne sont donc pas dans le sous-ensemble jouable, et mon joueur ne les prend pas. Il faut d'abord leur recette et leur ancre.
