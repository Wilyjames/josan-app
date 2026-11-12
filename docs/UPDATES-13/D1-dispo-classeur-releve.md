# D1. Le classeur de planification de septembre 2026 face à l'importeur actuel

Relevé du 28.09.2026. Travail en lecture seule. Aucun fichier de `src/` ni de `supabase/` n'a été touché.

Le classeur mesuré est `C:\Users\wilfr\Downloads\JOSAN_Claude_13_Updates\Einsatzplanung Dispo 2026 (1).xlsx` (7 323 241 octets, 67 onglets).
L'importeur mesuré est `C:\Users\wilfr\josan-app\src\lib\excel.js`, fonction `parseWorkbook` (lignes 22 à 70) et les fonctions qu'elle appelle : `cellV`, `addr`, `vv`, `sheetMaxRow`, `pickVal`, `clean` et `normTel` de `src/lib/format.js`, `emptyBlock` et `leererTag` de `src/lib/woche.js`, `funktionenTeilen` de `src/lib/funktionen.js`.

La bibliothèque `xlsx` utilisée pour la mesure est celle du dépôt, version 0.20.3. Les scripts de mesure sont jetables et vivent dans le répertoire temporaire de la session, jamais dans le dépôt.

Les données du classeur portent des personnes réelles. Dans tout ce relevé, une personne n'apparaît que par ses initiales, et un numéro de téléphone que par sa nature et ses trois premiers chiffres.

## 1. Les onglets

Le classeur porte 67 onglets. Cinq sont vides au sens strict (aucune plage utilisée). Le filtre de nom de `parseWorkbook` en retient **zéro**.

| # | Onglet | Plage utilisée | Lignes non vides | Cellules non vides | Retenu par le filtre actuel |
|---|---|---|---|---|---|
| 1 | UV Listen 2026 | A1:AF289 | 211 | 1959 | non |
| 2 | UV-RAUM ( KOBLENZ ) | A3:Q42 | 36 | 152 | non |
| 3 | UV-RAUM( KAR ) | A4:R84 | 72 | 350 | non |
| 4 | UV-RAUM( STG ) | A1:O105 | 93 | 815 | non |
| 5 | UV-RAUM( MITTE ) | A3:M60 | 55 | 307 | non |
| 6 | UV-RAUM( WÜR ) | A5:I38 | 33 | 138 | non |
| 7 | FSG Schichten | A4:T53 | 48 | 233 | non |
| 8 | 29.12-04.01.2026 | A1:AV69 | 60 | 697 | non |
| 9 | 05.01-11.01.2026 | A1:AV111 | 102 | 1163 | non |
| 10 | 12.01.26-18.01.26 | A1:AV134 | 121 | 1662 | non |
| 11 | 19.01.26-25.01.26 | A1:AV163 | 148 | 1987 | non |
| 12 | 26.01.26-01.02.26 | A1:AV209 | 193 | 2366 | non |
| 13 | 02.02.26-08.02.26 | A1:AV184 | 171 | 1987 | non |
| 14 | 09.02.2026-15.02.2026 | A1:AV149 | 138 | 1705 | non |
| 15 | 16.02.26-22.02.26 | A1:AV111 | 105 | 1463 | non |
| 16 | 23.02.26-01.03.26 | A1:AV137 | 130 | 1823 | non |
| 17 | 02.03.26-08.03.26 | A1:AZ184 | 175 | 2201 | non |
| 18 | 09.03.26-15.03.26 | A1:BB155 | 137 | 2087 | non |
| 19 | 16.03.26-22.03.26 | A1:BB248 | 229 | 2919 | non |
| 20 | 23.03.26-29.03.26 | A1:BE237 | 201 | 2272 | non |
| 21 | 30.03.26-05.04.26 | A1:BE146 | 111 | 1523 | non |
| 22 | 06.04.26-12.04.26 | A1:BE156 | 144 | 1742 | non |
| 23 | 13.04.26-19.04.26 | A1:BE197 | 157 | 2122 | non |
| 24 | 20.04.26-26.04.26 | A1:BE231 | 196 | 2917 | non |
| 25 | 27.04.26-03.05.26 | A1:BE221 | 196 | 2660 | non |
| 26 | 04.05.26 10.05.26 | A1:BE226 | 180 | 2573 | non |
| 27 | 11.05.26-17.05.26 | A1:BE187 | 151 | 2127 | non |
| 28 | 18.05.26-24.05.26 | A1:BE237 | 197 | 3159 | non |
| 29 | 25.05.26-31.05.26 | A1:BE252 | 223 | 3062 | non |
| 30 | 01.06.26-07.06.26 | A1:BE328 | 240 | 3336 | non |
| 31 | 08.06.26-14.06.26 | A1:BE266 | 223 | 3288 | non |
| 32 | Tabelle1 | (aucune) | 0 | 0 | non |
| 33 | 15.06.26-21.06.26 | A1:BE254 | 218 | 3332 | non |
| 34 | 22.06.26-28.06.26 | A1:BD266 | 216 | 3113 | non |
| 35 | 29.06.26-05.07.26 | A1:BE321 | 220 | 3509 | non |
| 36 | 06.07.26-12.07.26 | A1:AV227 | 184 | 2939 | non |
| 37 | 13.07.26-19.07.26 | A1:AP223 | 184 | 2147 | non |
| 38 | 20.07.26-26.07.26 | A1:AP167 | 128 | 1447 | non |
| 39 | 27.07.26-02.08.26 | A1:AP182 | 150 | 1899 | non |
| 40 | 03.08.26-09.08.26 | A1:AP118 | 89 | 1298 | non |
| 41 | 10.08.26-16.08.26 | A1:AP166 | 116 | 1035 | non |
| 42 | 17.08.26-23.08.26 | A1:AP143 | 98 | 1075 | non |
| 43 | 24.08.26-30.08.26 | A1:AP133 | 95 | 1499 | non |
| 44 | 31.08.26-06.09.26 | A1:BB253 | 181 | 2227 | non |
| 45 | 07.09.26-13.09.26 | A1:AV147 | 133 | 1559 | non |
| 46 | 14.09.26-20.09.26 | A1:AV162 | 132 | 1314 | non |
| 47 | 21.09.26-27.09.26 | A1:AP134 | 110 | 1217 | non |
| 48 | Mitarbeiter-Liste | A1:X139 | 112 | 695 | non |
| 49 | 28.09.26-04.10.26 | A1:AV58 | 51 | 606 | non |
| 50 | 05.10.26-11.10.26 | A1:AP26 | 18 | 82 | non |
| 51 | 12.10.26-18.10.26 | A1:AP33 | 22 | 117 | non |
| 52 | 19.10.26-25.10.26 | A1:AP16 | 12 | 93 | non |
| 53 | 26.10.26-01.11.26 | A1:AP62 | 43 | 141 | non |
| 54 | 02.11.26-08.11.26 | A1:AP9 | 7 | 67 | non |
| 55 | 09.11.26-15.11.26 | A1:AP14 | 8 | 41 | non |
| 56 | 16.11.26-22.11.26 | A1:AP7 | 3 | 30 | non |
| 57 | 23.11.26-29.11.26 | A1:AP18 | 9 | 43 | non |
| 58 | 30.11.26-06.12.26 | A1:AP1 | 1 | 28 | non |
| 59 | 07.12.26-13.12.26 | A1:AP41 | 19 | 56 | non |
| 60 | 14.12.26-20.12.26 | A1:AP1 | 1 | 28 | non |
| 61 | 21.12.26-27.12.26 | A1:AP1 | 1 | 28 | non |
| 62 | 28.12.26-03.01.27 | A1:AP1 | 1 | 28 | non |
| 63 | 04.01.27-10.01.2027 | A1:AP1 | 1 | 28 | non |
| 64 | Tabelle10 | (aucune) | 0 | 0 | non |
| 65 | Tabelle11 | (aucune) | 0 | 0 | non |
| 66 | Tabelle12 | (aucune) | 0 | 0 | non |
| 67 | Tabelle13 | (aucune) | 0 | 0 | non |

Cinquante-quatre onglets sont des semaines. Treize ne le sont pas : les sept listes et plans de secteur du début, `Mitarbeiter-Liste`, et les cinq onglets `TabelleN` vides. Il n'existe **aucun onglet nommé `Stammdaten`**, celui que `parseWorkbook` cherche pour les données de personnel.

Une remarque sur la plage utilisée. Plusieurs onglets déclarent un `!ref` qui va jusqu'à AV, AZ, BB, BD ou BE, mais la mesure colonne par colonne montre que rien n'est écrit au-delà de AP dans les quatre onglets de septembre : les colonnes AQ à AV y comptent zéro cellule non vide. La plage déclarée déborde donc la plage réellement remplie, et il ne faut pas lire ce débordement comme la preuve d'un huitième groupe.

## 2. La grammaire réelle des quatre onglets de septembre

### 2.1 L'affirmation des six colonnes est EXACTE

L'affirmation de le propriétaire est que le jour occupe six colonnes et que les sept groupes commencent en A, G, M, S, Y, AE et AK. La mesure la confirme entièrement, sur les quatre onglets.

Première preuve, la ligne 1. Elle porte sept fois le même motif, et à des intervalles de six colonnes exactement.

| Groupe | Colonne de départ | Date en ligne 1 (07.09.26-13.09.26) | Abréviation | « Gemeldet als » | « Abgerechnet als » |
|---|---|---|---|---|---|
| 1 | A | lundi 07.09.2026 | C = MO | E | F |
| 2 | G | mardi 08.09.2026 | I = DI | K | L |
| 3 | M | mercredi 09.09.2026 | O = MI | Q | R |
| 4 | S | jeudi 10.09.2026 | U = DO | W | X |
| 5 | Y | vendredi 11.09.2026 | AA = FR | AC | AD |
| 6 | AE | samedi 12.09.2026 | AG = SA | AI | AJ |
| 7 | AK | dimanche 13.09.2026 | AM = SO | AO | AP |

La date n'est pas un texte : c'est une cellule de type date (`t: "d"`), posée en A1, G1, M1, S1, Y1, AE1 et AK1.

Deuxième preuve, les lignes de titre de chantier. Le triplet d'étiquettes `LN` / `LO` / `RE` se trouve toujours aux colonnes B, C, D puis H, I, J puis N, O, P puis T, U, V puis Z, AA, AB puis AF, AG, AH puis AL, AM, AN. Ce sont exactement les offsets 1, 2 et 3 des sept groupes de six.

Troisième preuve, la dernière colonne écrite est AP, c'est-à-dire la sixième colonne du septième groupe. Sept fois six font quarante-deux, et AP est bien la quarante-deuxième colonne.

Le pas est donc de six, et les origines sont bien A, G, M, S, Y, AE, AK. Rien dans la mesure ne contredit l'affirmation, sur aucun des quatre onglets.

### 2.2 Ce qu'il y a dans les six colonnes d'un jour

À l'intérieur d'un groupe, la place d'une valeur dépend du type de la ligne. Quatre types de lignes ont été mesurés.

| Type de ligne | Comment on la reconnaît | Offset 0 | Offset 1 | Offset 2 | Offset 3 | Offset 4 | Offset 5 |
|---|---|---|---|---|---|---|---|
| En-tête (ligne 1) | c'est la ligne 1 | date du jour | vide | abréviation du jour | vide | « Gemeldet als » | « Abgerechnet als » |
| Titre de chantier | `LN`, `LO`, `RE` aux offsets 1, 2, 3 | nom du chantier | `LN` | `LO` | `RE` | horaire | Kunde **et** A-Nr dans une seule cellule |
| Personnel | offset 0 porte une fonction, offsets 4 ou 5 portent un nom | Funktion | `X` si LN | `X` si LO | `X` si RE | nom « Gemeldet als » | nom « Abgerechnet als » |
| Étiquette | offset 0 vaut `Ansprechpartner`, `Treffpunkt` ou `Art der Arbeit` | l'étiquette | valeur possible | valeur possible | vide | valeur possible | vide |

Exemple de ligne de titre, onglet 21.09.26-27.09.26, ligne 9 : `A9 = "Reutlingen"`, `B9 = "LN"`, `C9 = "LO"`, `D9 = "RE"`, `E9 = "09:00-17:00"`, `F9 = "Infrago A719293"`.

Exemple de ligne de personnel, même onglet, ligne 10 : `A10 = "SA"`, `B10 = "X"`, `D10 = "X"`, `E10` et `F10` portent le même nom.

Le point le plus délicat est la ligne d'étiquette. La valeur ne se pose pas toujours au même offset, parce que l'auteur a fusionné les cellules différemment selon les cas. Trois placements réels ont été mesurés :

| Placement mesuré | Exemple | Offset de la valeur |
|---|---|---|
| Valeur en offset 4 | `21.09!A13 = "Ansprechpartner"`, valeur en `E13` | 4 |
| Valeur en offset 1 | `28.09!G8 = "Art der Arbeit"`, valeur en `H8` | 1 |
| Valeur en offset 2 | `28.09!M9 = "Treffpunkt"`, valeur en `O9` | 2 |

Une lecture qui ne regarderait que l'offset 4 perdrait donc une partie des Ansprechpartner et des Treffpunkt. Il faut balayer les offsets 1 à 5 du groupe, comme le fait déjà `pickVal` pour la grammaire de l'app.

### 2.3 Ce qui est à cheval, et ce qui déborde

Le Kunde et le numéro d'affaire ne sont pas séparés. Ils cohabitent dans la seule cellule d'offset 5 : `"Infrago A719293"`, `"FWD  A822635"`, `"FWG  A820533"`, `"Arge Stölting"` sans numéro, `"FWD  "` sans numéro, `"Infrago Projekt FSG"` sans numéro. Le modèle de l'app a deux champs distincts, `kunde` et `anr`. Il faudra une règle de découpe, et elle devra accepter le cas où le numéro manque.

La colonne A sert deux choses à la fois. Elle est l'offset 0 du premier groupe (le lundi), et elle porte aussi, tout en haut de l'onglet, le bandeau `Mitarbeiter Abwesendheit` suivi d'une ligne par absence, sous la forme `"<nom> : Von 14.09.2026 bis 25.09.2026"`. Ces lignes n'appartiennent à aucun chantier et à aucun jour. Il y en a neuf dans les quatre onglets.

Enfin, les fusions sont nombreuses et verticales autant qu'horizontales : 52 fusions sur 07.09, 50 sur 14.09, 54 sur 21.09, 51 sur 28.09. Une fusion verticale comme `AC66:AD67` fait qu'une même valeur couvre deux lignes, et la valeur n'est stockée que dans la cellule en haut à gauche.

### 2.4 Le poids de chaque onglet de septembre

| Onglet | Lundi | Cellules non vides | Lignes non vides | Cellules de titre de chantier | Lignes portant un titre | Lignes de personnel |
|---|---|---|---|---|---|---|
| 07.09.26-13.09.26 | 07.09.2026 | 1 559 | 133 | 73 | 30 | 66 |
| 14.09.26-20.09.26 | 14.09.2026 | 1 314 | 132 | 77 | 23 | 52 |
| 21.09.26-27.09.26 | 21.09.2026 | 1 217 | 110 | 63 | 25 | 48 |
| 28.09.26-04.10.26 | 28.09.2026 | 606 | 51 | 30 | 9 | 19 |
| Total | | **4 696** | 426 | 243 | 87 | 185 |

La colonne « cellules de titre de chantier » compte une cellule par jour : un chantier tenu trois jours de suite apparaît trois fois sur la même ligne. La colonne « lignes portant un titre » compte les lignes, donc à peu près les Kästen.

### 2.5 Ce qui n'existe pas dans ces onglets

Aucun marqueur `T`, `D`, `P`, `A`, `R`, `M`, `G`, `S` ni `■` n'a été trouvé en colonne A, sur aucun des quatre onglets. La colonne A y porte des dates, des noms de chantier, des fonctions, des étiquettes, des quantités de matériel et des consignes, jamais une lettre de marquage.

La cellule `C4`, celle où `parseWorkbook` va chercher le lundi de la semaine, est **vide** sur les quatre onglets. Le lundi se trouve en `A1`.

## 3. La grammaire que parseWorkbook attend, écrite noir sur blanc

`parseWorkbook` a été écrite pour relire l'export de l'app elle-même (`exportWorkbook`, mêmes lignes 137 à 173 du fichier). Sa grammaire est celle de cet export, et rien d'autre.

### 3.1 Le choix des onglets

Le filtre est `/^\d\d\.\d\d-\d\d\.\d\d\.\d\d$/`. Il accepte la forme `JJ.MM-JJ.MM.AA`, c'est-à-dire une date de début **sans année** et une date de fin **avec année sur deux chiffres**. Par exemple `12.01-18.01.26`.

### 3.2 Le lundi de la semaine

Le lundi est lu en `C4`, comme nombre Excel ou comme date. À défaut, il est reconstruit à partir du nom de l'onglet par `/^(\d\d)\.(\d\d)-\d\d\.\d\d\.(\d\d)$/`, c'est-à-dire le même motif que le filtre.

### 3.3 Les colonnes

La colonne A porte un marqueur de ligne. Les sept jours occupent des groupes de **neuf** colonnes, le jour `d` commençant à la colonne `2 + d * 9` en numérotation à partir de 1. Les origines sont donc B, K, T, AC, AL, AU et BD, et la dernière colonne utile est BL.

### 3.4 Les marqueurs et leurs offsets

Le tableau ci-dessous se lit ainsi : `b` est la colonne de départ du jour, et `b+n` est la colonne d'offset `n` à l'intérieur du groupe de neuf.

| Marqueur en colonne A | Ce que la ligne apporte | Offsets lus |
|---|---|---|
| `T` | ouvre un nouveau bloc et pose les sept titres | `b` |
| `D` | le jour | `b+1` = ln, `b+2` = lo, `b+3` = re, `b+4` = uhrzeit, `b+5` = kunde, `b+6` = anr |
| `P` | une ligne de personnel | `b` = funktion (découpée sur `/` en funktion et zweitfunktion), `b+4` = gemeldet, `b+5` = abgerechnet, `b+7` = auto |
| `A` | Ansprechpartner | `pickVal` : d'abord `b+4`, puis balayage de `b+0` à `b+8`, en ignorant la valeur littérale « Ansprechpartner » |
| `R` | Treffpunkt | `pickVal` : d'abord `b+4`, puis balayage de `b+0` à `b+8`, en ignorant la valeur littérale « Treffpunkt » |
| `M` | une ligne de matériel | `b` = name, `b+1` = menge, `b+4` = status, `b+5` = standort |
| `G` | le numéro de facture du bloc | `pickVal` avec l'étiquette « Rechnung / Ref. », premier non vide retenu |
| `S` | le statut du jour | `b+4` = status, `b+6` = kritisch |
| `■` | fin de la feuille, la boucle s'arrête | aucun |

Toute ligne dont la colonne A ne porte pas l'un de ces marqueurs est ignorée. Et tant qu'aucun `T` n'a été vu, la variable `cur` reste nulle : les marqueurs `D`, `P`, `A`, `R`, `M`, `G` et `S` sont alors sans effet.

### 3.5 Le personnel

`parseWorkbook` cherche une feuille nommée exactement `Stammdaten` et y lit, des lignes 4 à 220 : `H` = nom, `I` = point de départ, `J` = téléphone (normalisé par `normTel`, les quatre derniers chiffres devenant le PIN), `T` = date de naissance, `U` = langue, `V` = nom du contact d'urgence, `W` = téléphone du contact d'urgence. Elle lit aussi `S7` pour la consommation et `S8` pour le prix du carburant.

## 4. Le verdict, mesuré

Le script jetable `verdict.mjs`, écrit dans le répertoire temporaire de la session, charge le classeur avec la même bibliothèque que l'app, appelle `parseWorkbook` importée telle quelle depuis `src/lib/excel.js`, et rapporte ce qui sort.

| Grandeur mesurée | Valeur obtenue |
|---|---|
| Onglets dans le classeur | 67 |
| `weeks.length` | **0** |
| Blocs (Kästen) | **0** |
| Lignes de personnel | **0** |
| Lignes de matériel | **0** |
| Titres non vides | **0** |
| Jours renseignés | **0** |
| `stammdaten.mitarbeiter.length` | **0** |
| `blatt.stammdaten` | `false` |
| `blatt.verbrauch` / `blatt.preis` | `null` / `null` |
| `verbrauch` / `preis` restitués | 8 / 2, c'est-à-dire les valeurs par défaut du code |
| `dispoPin` restitué | `"2026"`, valeur par défaut du code |

L'importeur ne lit donc rien du tout. Il ne se trompe pas de valeur : il rend un résultat entièrement vide, et un résultat vide qui a l'air normal, puisque `verbrauch` et `preis` reviennent peuplés par les défauts du code et non par le classeur. C'est un silence, pas une erreur.

Quatre causes ont été mesurées séparément, et chacune suffirait à elle seule.

**Première cause, le nom des onglets.** Sur les 67 noms, **zéro** passe le filtre `/^\d\d\.\d\d-\d\d\.\d\d\.\d\d$/`. Le classeur écrit `07.09.26-13.09.26`, c'est-à-dire l'année aussi sur la date de début, alors que le filtre exige `07.09-13.09.26`. La boucle sur les semaines ne s'exécute pas une seule fois. À titre de mesure complémentaire, un filtre élargi de la forme `/^\d{2}\.\d{2}(\.\d{2,4})?\s*[-\s]\s*\d{2}\.\d{2}\.\d{2,4}$/` retiendrait 54 onglets sur 67, et exactement les 54 onglets de semaine : il laisserait dehors les sept listes de secteur, `Mitarbeiter-Liste` et les cinq `TabelleN` vides. Ce filtre élargi couvre aussi les deux formes irrégulières `29.12-04.01.2026` et `04.05.26 10.05.26`, où le tiret est remplacé par une espace.

**Deuxième cause, les marqueurs.** Même si le filtre de nom était corrigé, la lecture rendrait zéro bloc, parce qu'aucune cellule de la colonne A ne porte `T`. Sans `T`, `cur` reste nulle, et toutes les autres lignes sont ignorées.

**Troisième cause, le pas des colonnes.** Même si le filtre et les marqueurs étaient corrigés, l'importeur lirait aux colonnes B, K, T, AC, AL, AU, BD alors que le classeur écrit en A, G, M, S, Y, AE, AK. Les colonnes AU et BD sont vides dans ces onglets. Le dimanche et le samedi ne seraient jamais lus, et les cinq autres jours seraient lus décalés.

**Quatrième cause, le personnel.** Il n'y a pas de feuille `Stammdaten`. La feuille voisine `Mitarbeiter-Liste` n'est pas une fiche de personnel mais une matrice de qualifications : la ligne 1 porte les intitulés de fonctions (`Sicherungsaufsicht` en A, `Bediener ATWS` en E, `Sicherungsposten-Handfernschalter` en H, `Bahnerder` en L, `SAS` en O, `BüP` en P, `HiB` en Q, `Im Ausbildung` en R, `Lf-Signale` en S, `HELFER` en T) et la ligne 2 des sous-catégories de contrat (`VOLLZEIT`, `TEILZEIT`, `WERKSTUDENT`, `MINIJOB`). Sous chaque intitulé, une liste de noms. Plus bas, vers la ligne 43, commence une autre table, avec ses propres en-têtes `Name`, `GSM-R Nummer`, `Handy Nummer`. Renommer cette feuille `Stammdaten` ne réparerait rien : `parseWorkbook` lirait 46 noms de la colonne H entre les lignes 4 et 220, prendrait la colonne I (`TEILZEIT`) pour un point de départ et la colonne J (`WERKSTUDENT`) pour un téléphone. Le résultat serait faux, pas vide, ce qui est pire.

Le lundi est un cinquième écart, sans conséquence tant que les quatre premiers tiennent : `C4` est vide sur les quatre onglets, et le lundi est en `A1` sous forme de vraie date.

## 5. Les cellules citées, une par une

Aucune des douze cellules ne contient de caractère de remplacement `U+FFFD`. Les caractères allemands sont lus correctement : `ß` est bien `U+00DF` et `Ü` bien `U+00DC`, y compris dans une suite de capitales comme `MAßNAHME`. Les longueurs indiquées comptent les caractères de la valeur brute, espaces compris.

Les douze cellules sont **perdues** par `parseWorkbook`, sans exception, pour la raison unique et suffisante donnée au point 4 : l'onglet qui les porte n'entre jamais dans la boucle de lecture. La colonne « place dans la grammaire » décrit donc ce qu'une lecture réparée devrait en faire, pas ce que la lecture actuelle en fait.

| Cellule | Contenu exact | Longueur | Fusion | Groupe et offset | Jour | Chantier rattaché | État actuel |
|---|---|---|---|---|---|---|---|
| 07.09!AC66 | `ACHTUNG  MAßNAHME IST NICHT VON JOSAN ` (deux espaces après ACHTUNG, une espace finale) | 38 | AC66:AD67 | groupe Y, offset 4, c'est-à-dire la colonne « Gemeldet als » | vendredi 11.09.2026 | `( FSG ) Bruchsal`, ligne 54, horaire `21:00 - 05:30`, Kunde `FWD   A812979` | perdue |
| 14.09!E64 | `ACHTUNG  MAßNAHME IST NICHT VON JOSAN ` | 38 | E64:F65 | groupe A, offset 4 | lundi 14.09.2026 | `( FSG ) ` (titre réduit à un sigle), ligne 60, horaire `07:00 -17:00`, Kunde `FWG  A820533` | perdue |
| 21.09!M46 | `Einweisung Flapo und ZMP: [mobile allemand, 015…]` | 39 | M46:R46 | groupe M, offset 0 | mercredi 23.09.2026 | ` FSG   (Bf Neckargemünd)`, ligne 30, horaire `22:00 - 05:00`, Kunde `FWD  821904` | perdue |
| 21.09!M47 | `Einweisung SAS: W. H.: [mobile allemand, 016…] / [mobile allemand, 017…]` | 61 | M47:R47 | groupe M, offset 0 | mercredi 23.09.2026 | même chantier que M46 | perdue |
| 21.09!AC23 | `Abgesagt Flapo hat kein Einweisung bekommt` | 42 | aucune | groupe Y, offset 4, colonne « Gemeldet als » | vendredi 25.09.2026 | ` FSG   (Bf Mannheim)`, ligne 13, horaire `22:00 - 05:00`, Kunde `FWD  A822635` | perdue |
| 21.09!AE31 | `Einweisung SAS bitte unterschreiben lassen, das ist Mitte` | 57 | AE31:AJ31 | groupe AE, offset 0 | samedi 26.09.2026 | ` FSG   (Bf Werlau)`, ligne 15, horaire `21:00 - 05:00`, Kunde `FWD  A821344` | perdue |
| 28.09!B34 | `ACHTUNG  MAßNAHME IST NICHT VON JOSAN ` | 38 | B34:F34 | groupe A, offset **1**, sur une ligne dont l'offset 0 porte l'étiquette `Treffpunkt` | lundi 28.09.2026 | ` FSG   (Karlsruhe)`, ligne 24, horaire `21:00 - 06:00`, Kunde `FWD  A831300` | perdue |
| 28.09!A36 | `Einweisung SAS: L. K.: [mobile allemand, 016…]` | 41 | A36:F36 | groupe A, offset 0 | lundi 28.09.2026 | même chantier que B34 | perdue |
| 28.09!M49 | `130m ATWS` | 9 | aucune | groupe M, offset 0 | mercredi 30.09.2026 | ` FSG   (Karlsruhe)`, ligne 38, horaire `22:00 - 06:00`, Kunde `FWD  ` sans numéro | perdue |
| 28.09!N49 | `4TD` | 3 | N49:R49 | groupe M, offset **1**, juste à droite de `130m ATWS` | mercredi 30.09.2026 | même chantier que M49 | perdue |
| 28.09!G9 | `Alle Unterlagen sind in Papierform mitzunehmen, um einen Vorfall wie am Montag zu vermeiden. Ansonsten ist auf die PSA und co. zu achten.` | 137 | G9:L10 | groupe G, offset 0, sur deux lignes de hauteur | mardi 29.09.2026 | `Seckenheim.`, ligne 3, horaire `Ab 08:50-17:00`, Kunde vide | perdue |
| 28.09!S10 | `SIPLA FÜR VEGETATION BEACHTEN` | 29 | S10:X11 | groupe S, offset 0, sur deux lignes de hauteur | jeudi 01.10.2026 | `Stuttgart Nord`, ligne 2, horaire `Ab 08:30`, Kunde `Infrago A758128` | perdue |

Trois observations tirées de ces douze cellules.

La première est que l'avertissement `ACHTUNG MAßNAHME IST NICHT VON JOSAN` se pose à trois endroits différents selon les onglets : en offset 4 sur une ligne libre (07.09!AC66), en offset 4 sur la ligne `Treffpunkt` (14.09!E64), et en offset 1 sur la ligne `Treffpunkt` (28.09!B34). La même information change de place. Une lecture qui viserait une colonne fixe en manquerait les deux tiers.

La deuxième est que la colonne « Gemeldet als » sert parfois à autre chose qu'à un nom. `07.09!AC66` et `21.09!AC23` y déposent un avertissement. Une lecture qui prendrait tout ce qui est en offset 4 d'une ligne de personnel pour un nom fabriquerait deux faux Mitarbeiter.

La troisième est que `21.09!AE31` se termine sur `das ist Mitte`, sans point. Ce n'est pas une troncature de lecture : la valeur brute fait bien 57 caractères et s'arrête là. La phrase est inachevée **dans le classeur**.

## 6. L'inventaire des cellules non mappées

Dans l'état actuel de l'importeur, la réponse est immédiate et sans nuance : les **4 696** cellules non vides des quatre onglets de septembre sont perdues, soit 1 559 pour 07.09, 1 314 pour 14.09, 1 217 pour 21.09 et 606 pour 28.09. `parseWorkbook` n'en lit aucune.

La question utile est donc l'autre : une fois le lecteur réparé sur le nom des onglets, les marqueurs et le pas des colonnes, que resterait-il sans destination ? Le classement ci-dessous répond à cette question. Les quatre premières catégories sont reconnues **structurellement**, par la position dans la grille, et sont fiables. Les suivantes sont reconnues par le texte, à l'aide d'expressions régulières, et sont donc approximatives : une cellule mal orthographiée peut tomber dans la mauvaise case.

| Nature | Cellules | Champ existant dans le modèle de l'app | Commentaire |
|---|---|---|---|
| Nom en « Gemeldet als » ou « Abgerechnet als » | 1 136 | `pers[].perDay[].gemeldet` et `.abgerechnet` | reçu, une fois le lecteur réparé |
| Étiquette `LN` / `LO` / `RE` d'une ligne de titre | 729 | `days[].ln`, `.lo`, `.re` | reçu |
| Fonction en tête de ligne de personnel | 657 | `pers[].perDay[].funktion` | reçu, `funktionenTeilen` gère déjà `SIPO/Helfer` et `SAS/BEB` |
| Étiquette `Ansprechpartner` / `Treffpunkt` / `Art der Arbeit` | 496 | les marqueurs `A` et `R` | reçu pour les deux premières |
| Valeur d'un `Ansprechpartner` | 269 | `days[].ap` | reçu |
| Titre de chantier | 243 | `titles[]` | reçu |
| Kunde et A-Nr dans une seule cellule | 242 | `days[].kunde` et `days[].anr` | reçu, mais **il faut une règle de découpe** |
| Horaire | 239 | `days[].uhrzeit` | reçu |
| Croix `X` de LN, LO ou RE d'une personne | 205 | `days[].ln`, `.lo`, `.re` | reçu |
| Valeur d'un `Treffpunkt` | 185 | `days[].tp` | reçu |
| En-tête de jour (ligne 1) | 112 | la date et le nom du jour | structure, pas donnée |
| **Quantité de matériel** | **100** | `mat[]` existe, mais rien ne le déclenche | **sans issue en l'état** |
| **Consigne ou instruction** | **24** | aucun | **aucun champ** |
| **Avertissement** | **22** | `days[].kritisch` existe, mais n'est alimenté que par le marqueur `S` | **sans issue en l'état** |
| **Valeur d'un `Art der Arbeit`** | **10** | aucun | **aucun champ** |
| **Absence déclarée en colonne A** | **9** | aucun dans `parseWorkbook` | **aucun champ** |
| **Repérage de voie (km, Strecke)** | **6** | aucun | **aucun champ** |
| **Reste non classé** | **7** | aucun | **aucun champ** |
| **Numéro isolé préfixé `G.`, nature inconnue** | **4** | aucun | **aucun champ**, et le compte est prudent, voir la note ci-dessous |
| Lien de carte posé comme Treffpunkt | 1 | `days[].tp` | reçu |
| Total | **4 696** | | |

En résumé de ce tableau, et en ne comptant chaque cellule qu'une fois : **182 cellules resteraient à terre** même après réparation du nom des onglets, des marqueurs et du pas des colonnes. Elles se répartissent en deux familles. La première, **82 cellules**, n'a aucun champ où aller : les consignes, les `Art der Arbeit`, les absences, les repérages de voie, les numéros préfixés `G.` et le reste non classé. Les 22 avertissements en font partie ; le champ `days[].kritisch` existe bien, mais il n'est alimenté que par le marqueur `S`, absent du classeur, donc rien ne l'atteindrait. La seconde famille, **100 cellules**, décrit du matériel : le champ `mat` existe, mais aucune règle ne le déclenche puisque le classeur ne porte pas de marqueur `M`. Le reste, soit **4 514 cellules**, a une destination, sous réserve de la règle de découpe du Kunde et de l'A-Nr.

### Exemples réels, avec leurs coordonnées

Avertissements, 22 cellules.

| Coordonnées | Valeur |
|---|---|
| 07.09!AC66, 07.09!AI66, 07.09!AO66 | `ACHTUNG  MAßNAHME IST NICHT VON JOSAN` |
| 07.09!A70 | `BITTE BEACHTEN DIE FA SIND BEREITS VOR ORT` |
| 07.09!F31 et 07.09!E74 | `AUSFALL` |
| 21.09!AC23 | `Abgesagt Flapo hat kein Einweisung bekommt` |
| 07.09!E72 | `BITTE  SIPLA  BEACHTEN` |

Consignes et instructions, 24 cellules.

| Coordonnées | Valeur |
|---|---|
| 14.09!W14 | `PS: Vorlage BK ausfüllen und archivieren` |
| 14.09!A15 | `EINWEISUNG um 15H voer Ort :` |
| 14.09!E23 | `EINWEISUNG VOR ORT` |
| 21.09!AC48 et 21.09!AO48 | `Sipla für Arneit bitte machen` |
| 21.09!AE31 et 21.09!AE80 | `Einweisung SAS bitte unterschreiben lassen, das ist Mitte` |
| 28.09!G9 | `Alle Unterlagen sind in Papierform mitzunehmen, um einen Vorfall wie am Montag zu vermeiden. Ansonsten ist auf die PSA und co. zu achten.` |
| 28.09!S10 | `SIPLA FÜR VEGETATION BEACHTEN` |

Quantités de matériel, 100 cellules.

| Coordonnées | Valeur |
|---|---|
| 07.09!Y28, 07.09!AE28, 07.09!AK28 | `3 X Edungsgarnitur` (l'orthographe est celle du classeur) |
| 07.09!Y29, 07.09!AE29, 07.09!AK29 | `6 X Sh2` |
| 07.09!Y41 et 07.09!AE51 | `FA  70 M  + 30 WEICHE` |
| 07.09!S48 | `1 X Erdungsgarnitur` |
| 07.09!AC62 | `hier wurde nur 100m aufgebaut` |
| 28.09!M49 et 28.09!N49 | `130m ATWS` puis `4TD` |
| 21.09!AL76 | `4TD` |
| 14.09!A89 et 14.09!A90 | `4 x SH2 scheibe` puis `1 x 30m FA  Magnet` |
| 14.09!M95, 14.09!Y95, 14.09!AE95, 14.09!AK95 | `5Sh2 Scheiben` puis trois fois `4 X Sh2 Scheibe` |
| 21.09!Y48 et 21.09!AK48 | `12 x Sh2 Scheiben` |
| 14.09!A104 | `Gleismagnet 1000 Hz` |

Téléphones et contacts. Ils ne sont presque jamais isolés : ils sont collés au nom de l'Ansprechpartner, dans la valeur de l'étiquette, sous la forme `<nom> : <numéro>`. Sur les 269 valeurs d'Ansprechpartner mesurées, la très grande majorité porte un numéro. Un autre format apparaît sans étiquette : la lettre `G.` suivie de neuf chiffres.

| Coordonnées | Valeur, masquée |
|---|---|
| 07.09!Q10, 07.09!W10, 07.09!AC10 | `F. L. : [mobile allemand, 015…]` |
| 07.09!AI16 et 07.09!AO16 | `F. S. :  [mobile allemand, +49 151…]` |
| 07.09!W26 | `T. Y. : [mobile allemand, 015…]` |
| 14.09!A94 | `EINWEISUNG SAS : [mobile allemand, 017…]` |
| 14.09!A128 | `EINWEISUNG  FLAPO : [mobile allemand, 015…]` |
| 14.09!A129 | `EINWEISUNG SAS : [mobile allemand, 016…]` |
| 07.09!AE18, 07.09!AK18, 07.09!A35, 07.09!G35 | `G.` suivi de neuf chiffres, [016…] |
| 14.09!F17 | `G.` suivi de neuf chiffres, [016…] |
| 28.09!AF8 | `E. D. : [mobile allemand, 015…]` |

Une note sur ces numéros préfixés `G.`. Leur nature est **inconnue**. Ce n'est pas la forme des `GSM-R Nummer` de la feuille `Mitarbeiter-Liste`, qui commencent toutes par `01835` et portent un tiret, ni celle des `Handy Nummer`, qui commencent par `0049`. Pour savoir ce que `G.` désigne, il faudrait le demander à la Dispo. Le compte de quatre donné dans le tableau des natures est celui du classement automatique : une cinquième occurrence, `14.09!F17`, est tombée dans la catégorie des noms parce qu'elle se trouve à l'offset 5 d'un groupe, là où le classeur écrit d'ordinaire un « Abgerechnet als ». Il y en a donc cinq au total, et cet écart montre bien la limite d'un classement par la forme du texte.

Repérages de voie, 6 cellules.

| Coordonnées | Valeur |
|---|---|
| 07.09!AI18 et 07.09!AO18 | `km 310,600 - 319,200` |
| 14.09!A18 | `BÜ km 190,1 Strecke 4500` |
| 14.09!E18 | `BÜ km 190,7 Strecke 4500` |
| 14.09!Q106 | `Brücke Kirch Göns Str. 3900 km 146.585` |
| 28.09!G57 | `Der Aufbau hat zwischen km 35,300 - 35,930 zu erfolgen. Hierbei ist der Weichenb…` (valeur tronquée ici pour la lisibilité, le classeur la porte en entier) |

Absences déclarées, 9 cellules, toutes en colonne A et toutes hors chantier.

| Coordonnées | Nature |
|---|---|
| 07.09!A2, 14.09!A3, 21.09!A3 | le bandeau `Mitarbeiter Abwesendheit` |
| 07.09!A4, 14.09!A5, 14.09!A6, 14.09!A7, 21.09!A5, 21.09!A7 | une absence par ligne, sous la forme `<initiales> : Von 14.09.2026 bis 25.09.2026` |

Reste non classé, 7 cellules, dont les plus parlantes.

| Coordonnées | Valeur |
|---|---|
| 21.09!Z73 | `ab 8 Stunden bitte Folge ATWS Schicht auf LN Bemerken` |
| 21.09!Z105 et 28.09!B46 | `SBR - 5163` |
| 07.09!J76 | `AUSFALL` |

**Signatures.** Aucune cellule de signature n'a été trouvée dans les quatre onglets. Deux cellules seulement demandent qu'un document soit signé, `21.09!AE31` et `21.09!AE80`, toutes deux portant le même texte `Einweisung SAS bitte unterschreiben lassen, das ist Mitte`. La présence éventuelle d'images ou de dessins signés à l'intérieur des feuilles est **inconnue** : la bibliothèque `xlsx` 0.20.3 utilisée ici n'expose pas les dessins d'une feuille, et les seules clés techniques présentes sur les quatre onglets sont `!ref`, `!margins`, `!merges` et, pour 07.09 seulement, `!autofilter`. Pour savoir s'il y a des images, il faudrait ouvrir le `.xlsx` comme une archive et lister `xl/drawings/` et `xl/media/`.

## 7. Ce qui reste à trancher par le propriétaire

**1. Le découpage du Kunde et de l'A-Nr.** Le classeur écrit `Infrago A719293`, `FWD  A822635`, `FWG  A820533` mais aussi `Arge Stölting`, `Infrago Projekt FSG` et `FWD  ` sans aucun numéro. Faut-il couper sur le premier groupe qui ressemble à un numéro d'affaire, et laisser `anr` vide quand il n'y en a pas, ou bien garder la cellule entière dans `kunde` et ne jamais remplir `anr` ? La seconde voie ne perd rien mais ne gagne rien non plus. La première suppose une règle de reconnaissance du numéro, et le classeur en montre au moins quatre formes : `A719293`, `821904` sans la lettre, `SBR-4189`, `STG-5335`.

**2. Les cent cellules de matériel.** Le champ `mat` existe dans le modèle, avec `name`, `menge`, `status` et `standort`. Le classeur écrit `3 X Edungsgarnitur`, `6 X Sh2`, `130m ATWS`, `FA  70 M  + 30 WEICHE`, `4TD`, c'est-à-dire la quantité et l'article **dans la même cellule**, et sans aucune ligne d'en-tête pour les annoncer. Faut-il les reconnaître par leur forme, au risque d'attraper une consigne, ou bien les ranger dans une remarque libre du jour et laisser `mat` vide sur les imports de Dispo ? L'orthographe du classeur n'est pas stable (`Edungsgarnitur` pour `Erdungsgarnitur`, `SH2 scheibe` et `Sh2`), et une reconnaissance par catalogue échouerait souvent.

**3. Les quatre-vingt-deux cellules sans champ.** Les avertissements, les consignes, les `Art der Arbeit`, les repérages de voie et le reste n'ont aucune destination dans le modèle actuel. Trois voies s'offrent. Ajouter un champ de remarque libre par jour, qui recevrait tout ce qui n'a pas de case. Faire entrer les avertissements dans `days[].kritisch`, qui existe déjà, et jeter le reste. Ou refuser de les importer et les signaler à l'écran comme non repris. Le choix engage la conception, il n'est pas de mon ressort.

**4. Les absences en colonne A.** Neuf lignes annoncent des absences nommées avec leurs dates, en haut de chaque onglet. Elles ne concernent aucun chantier. Faut-il les faire entrer dans le module Urlaub, en rapprochant les noms de la liste des Mitarbeiter, ou bien les ignorer à l'import ? Le rapprochement suppose une correspondance de noms, et le classeur n'écrit pas toujours un nom de la même façon d'un onglet à l'autre.

**5. Le personnel.** Il n'y a pas de feuille `Stammdaten` dans ce classeur, et `Mitarbeiter-Liste` est une matrice de qualifications, pas une fiche de personnel. Faut-il apprendre à l'importeur à lire cette matrice, c'est-à-dire à en tirer les qualifications par fonction plutôt que les fiches, ou bien laisser l'import de Dispo ne toucher que les semaines et ne jamais toucher au personnel ? La seconde voie est la plus sûre, puisqu'une lecture naïve des colonnes H, I et J produirait des fiches fausses et non vides.

**6. La place de la valeur d'une étiquette.** La valeur d'un `Ansprechpartner` ou d'un `Treffpunkt` se pose selon les cas en offset 1, 2 ou 4 du groupe. Un balayage des offsets 1 à 5 les attraperait toutes, mais attraperait aussi ce qui traîne à côté. Faut-il balayer, au risque de prendre du bruit, ou bien viser l'offset 4 seul et accepter d'en perdre ? La mesure ne tranche pas cette question, elle ne fait que montrer les trois placements.

**7. Le périmètre des onglets à importer.** Le filtre élargi retiendrait 54 onglets, soit toute l'année 2026 et la première semaine de 2027. Faut-il importer les 54, ou seulement une fenêtre demandée par l'utilisateur ? Les onglets de novembre et décembre ne portent souvent qu'une seule ligne non vide, celle des en-têtes de jour, et un import complet écraserait peut-être des semaines déjà saisies à l'écran.

**8. Les images éventuelles.** La présence de dessins ou de photos dans les quatre onglets est inconnue. Pour la mesurer, il faudrait ouvrir le `.xlsx` comme une archive ZIP et lister `xl/drawings/` et `xl/media/`. Faut-il le faire avant de décider quoi que ce soit sur l'import ?
