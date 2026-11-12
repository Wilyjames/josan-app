# Baustellen-Checkliste : matrice de remplissage

Relevé établi le 28.09.2026, en lecture seule, sur trois pièces de `C:\Users\wilfr\Downloads\JOSAN_Claude_13_Updates` et sur le dépôt `josan-app`, branche `v2-socle`. Aucun fichier de `src/` ni de `supabase/` n a été modifié.

Les PDF ont été lus par `pdfjs-dist` depuis `node_modules` du dépôt, avec les coordonnées de chaque fragment de texte, ce qui permet de distinguer une case vide d une case remplie. Le DOCX a été lu en ouvrant `word/document.xml`. Le classeur de Dispo a été lu en ouvrant `xl/sharedStrings.xml` et les feuilles.

Les personnes ne sont désignées que par leurs initiales. Les numéros de téléphone ne sont désignés que par leur nature et leurs trois premiers chiffres.

## 0. Avertissement préalable : deux gabarits portent le même numéro de version

Les deux pièces se présentent toutes les deux comme `JOS-QM-CL-BAU-001 | V1.0`, et elles ne portent pas la même liste de champs.

| Point | `JOS-QM-CL-BAU-001_V1.0_...docx` | `Josan_Baustellen_Checkliste_TEMPLATE_LEER.pdf` |
|---|---|---|
| Pied de page | `VERSION 1.0 | STAND 08/2026 | SEITE 1 / 1` | `Seite 1`, puis `Seite 2` |
| Nombre de pages | 1 | 2, la seconde étant `PERSONAL-ANLAGE` |
| En-tête de dossier | `BAUSTELLE / BEZEICHNUNG`, `AUFTRAGGEBER`, `FUNKTION & ANZAHL` | ligne de titre sans intitulé imprimé, `AKTE ____ | __.__.____ - __.__.____`, `AUFTRAGGEBER / AUFTRAG`, `FUNKTION & ANZAHL (MAX.)` |
| Ligne A.2.1 | `Sakra / Helfer` | `Personal / Funktion`, colonne `ANGABE` pré-imprimée `Personal-Anlage` |
| Lignes A.4.4 et A.4.5 | intitulé vide | `Weiteres Material` |
| Ligne B.1.2 | intitulé vide | `Weitere Leistung` |

C est le PDF `TEMPLATE_LEER` qui correspond aux 38 fiches réellement remplies, et c est donc lui qui fait foi ci-dessous. Le DOCX reste utile pour une seule chose : il confirme que les numéros de ligne officiels sont bien `A.1.1` à `A.4.5` et `B.1.1` à `B.4.8`, numéros que le PDF n imprime pas. **R35 · 27.10.2026, Inhaber-Entscheid (a) : DOCX `JOS-QM-CL-BAU-001_V1.0_…docx` — nicht geführt (ersetzt durch die PDF-Vorlage, die die App ausfüllt). Nicht gelöscht.**

## 1. Le gabarit vierge, champ par champ, dans l ordre d apparition

### 1.1 Page 1, en-tête de dossier

Ces six champs ne sont pas des lignes de contrôle : ils n ont pas de case `OK` et ils identifient la fiche.

| Ordre | Intitulé exact imprimé | Nature |
|---|---|---|
| 1 | aucun intitulé imprimé, ligne `________________________________` sous le titre `BAUSTELLEN-CHECKLISTE` | nom du chantier |
| 2 | `AKTE ____` | numéro de dossier |
| 3 et 4 | `__.__.____ - __.__.____` | période couverte, début et fin |
| 5 | `AUFTRAGGEBER / AUFTRAG` | donneur d ordre et numéro de commande, sur une seule ligne |
| 6 | `FUNKTION & ANZAHL (MAX.)` | fonctions présentes et effectif maximal par fonction |

### 1.2 Page 1, sections A et B : les lignes de contrôle

Vérification demandée par le prompt, et voici ce que le gabarit dit réellement.

Premièrement, `OK` n est pas un drapeau global. Le gabarit porte exactement 29 cases `OK`, une par ligne de contrôle, et le comptage automatique le confirme : les 38 fiches remplies portent 1 102 cases, soit 38 fois 29 exactement. La case est donc bien déclinée ligne par ligne.

Deuxièmement, `SOLL` et `IST` ne sont pas présents partout, contrairement à ce que le prompt suppose. Ils n existent que dans les sous-sections `MATERIAL`, c est à dire `A.4` et `B.4`. Les autres sous-sections portent une colonne unique de valeur, nommée `ANGABE` pour `LEISTUNGSUMFANG` et `PERSONAL`, et nommée `NR. / STAND` pour `DOKUMENTATION`.

Troisièmement, la déclinaison demandée existe bien, mais par sous-section et non par colonne : la prestation vit en `x.1`, le personnel en `x.2`, la documentation en `x.3`, le matériel en `x.4`.

| Section | Titre exact | Colonnes exactes | Lignes exactes, dans l ordre |
|---|---|---|---|
| `A` | `A VON JOSAN GMBH ZU ERLEDIGEN` | bandeau de section | |
| `A.1` | `A.1 LEISTUNGSUMFANG` | `POSITION`, `ANGABE`, `OK` | `FA`, `LA` |
| `A.2` | `A.2 PERSONAL` | `POSITION`, `ANGABE`, `OK` | `Personal / Funktion` (valeur pré-imprimée `Personal-Anlage`), `Baustelle / Standort`, `Ansprechpartner` |
| `A.3` | `A.3 DOKUMENTATION` | `POSITION`, `NR. / STAND`, `OK` | `Betra`, `Sipla`, `LN` |
| `A.4` | `A.4 MATERIAL` | `MATERIAL`, `SOLL`, `IST`, `OK` | `FA`, `LA`, `PSA / Ausrüstung Warnkleidung Kl. 3 | Sicherheitsschuhe | Schutzhelm | Schutzhandschuhe | GSM-R`, `Weiteres Material`, `Weiteres Material` |
| `B` | `B VON FREMDEN BAUFIRMEN` | bandeau de section | |
| `B.1` | `B.1 LEISTUNGSUMFANG` | `POSITION`, `ANGABE`, `OK` | `Tätigkeit / Leistung`, `Weitere Leistung` |
| `B.2` | `B.2 PERSONAL` | `POSITION`, `ANGABE`, `OK` | `Disposition`, `Baustelle / Standort`, `Ansprechpartner` |
| `B.3` | `B.3 DOKUMENTATION` | `POSITION`, `NR. / STAND`, `OK` | `Betra`, `Sipla`, `LN` |
| `B.4` | `B.4 MATERIAL` | `MATERIAL`, `SOLL`, `IST`, `OK` | `FA`, `LA`, `ATWS`, `TD`, `Sh 2`, `El 6`, `Erdungsgarnitur`, `PSA / Ausrüstung Warnkleidung Kl. 3 | Sicherheitsschuhe | Schutzhelm | Schutzhandschuhe | GSM-R` |

La section A porte 13 lignes de contrôle, la section B en porte 16, ce qui fait bien 29 cases `OK`.

Les deux sections ne sont pas symétriques. La section A porte deux lignes libres `Weiteres Material` que la section B n a pas, et la section B détaille sept articles ferroviaires nommés que la section A ne nomme pas. Un même article, `FA` par exemple, existe donc des deux côtés.

### 1.3 Page 1, section C

| Intitulé exact | Champs |
|---|---|
| `C UNTERSCHRIFTEN` | bandeau |
| `EINSATZLEITUNG` | `Name`, `Datum / Ort`, `Unterschrift` |
| `SICHERUNGSAUFSICHT (SA)` | `Name`, `Datum / Ort`, `Unterschrift` |
| `LAGERIST` | `Name`, `Datum / Ort`, `Unterschrift` |

### 1.4 Page 2, `PERSONAL-ANLAGE`

L en-tête reprend le nom du chantier, `AKTE ____ | __.__.____ - __.__.____`, puis le donneur d ordre. Un bandeau répète ensuite `AKTE ____ | BAUSTELLE ____________________ | AUFTRAGGEBER ____________________`, donc en redondance de la page 1.

Le tableau du personnel porte six colonnes, dans cet ordre exact : `FUNKTION`, `MITARBEITER`, `EINSATZDATUM 2026`, `UHRZEIT`, `ANZ.`, `STATUS`.

Le bloc `EINSATZDETAILS` porte trois colonnes, `BEZUG`, `ANGABE`, `DATUM`, et une seule ligne pré-imprimée, `Ansprechpartner`. Les fiches remplies ajoutent librement des lignes `Material / Leistung`.

### 1.5 Décompte

| Ensemble | Champs |
|---|---|
| En-tête de dossier, page 1 | 6 |
| Section A, 13 lignes de contrôle | 31 cellules |
| Section B, 16 lignes de contrôle | 40 cellules |
| Section C, signatures | 9 |
| Bandeau de la page 2 | 3 |
| Total des cellules fixes | 89 |
| Colonnes des deux tableaux répétitifs, 6 plus 3 | 9 |
| **Total des champs distincts** | **98** |

## 2. Les exemples remplis

Le fichier `Josan_Baustellen_Checklisten__01.08-10.09.2026.pdf` ne contient pas quatre pages mais **82**, soit **38 dossiers** numérotés `AKTE 01` à `AKTE 38`. Bad Neustadt et Main KORIDOR ne sont que les deux premiers. Le PDF ne porte aucun champ de formulaire et aucune annotation : c est un document figé, imprimé pour être rempli à la main.

### 2.1 Les deux dossiers demandés

`Bad Neustadt` est `AKTE 01`, pages 1 et 2, période du 01.08.2026 au 11.08.2026. Donneur d ordre `Infrago A755875`. `FUNKTION & ANZAHL (MAX.)` porte `BED (1), HFE (2), Helfer (9), SA (2), SIPO (2)`. C est la fiche la plus complète du lot : `A.1` porte `FA 600 M | ABBAU` et `LA ABBAU`, et `A.4` a été détournée, ses deux lignes libres ayant reçu les intitulés manuscrits `Sh 2` avec `SOLL` à 6 et `ATWS` avec `SOLL` à 60 M, en plus de `FA` à 600 M.

`Main KORIDOR` est `AKTE 02`, pages 3 et 4, période du 01.08.2026 au 10.09.2026. Donneur d ordre `Arge Stölting`. `FUNKTION & ANZAHL (MAX.)` porte `HIBA (1)`.

Sur la durée : du 01.08 au 10.09 inclus, cela fait 41 jours, soit **cinq semaines pleines et six jours**, ou encore six semaines calendaires entamées. Sur la forme : c est **une seule fiche**, une page de checklist et une page d annexe Personal, pas une fiche par semaine. Le dossier consolide donc bien des Schichten successives réparties sur plus d un mois, ce qui est exactement le comportement que l update 3 demande de reproduire.

L annexe Personal de Main KORIDOR le confirme : une même personne y occupe plusieurs lignes selon ses périodes et ses horaires, avec des intervalles discontinus écrits dans une seule cellule, par exemple `13.08. - 30.08., 07.09. - 10.09.` ou `01.08. - 03.08., 13.08. - 20.08.`. Treize lignes couvrent la période, dont quatre sans nom de collaborateur mais avec un effectif en colonne `ANZ.`.

### 2.2 Les cases laissées vides, mesurées sur les 38 fiches

Une case vide ne vaut pas `OK`. Ce point mérite d être écrit noir sur blanc, parce que le corpus réel est presque entièrement vide.

| Champ | Fiches renseignées sur 38 |
|---|---|
| `AKTE` et période | 38 |
| `FUNKTION & ANZAHL (MAX.)` | 38 |
| `AUFTRAGGEBER / AUFTRAG` | 37 |
| `A.2` `Baustelle / Standort` et `Ansprechpartner` | 38 |
| `A.4` colonne `SOLL` | 11 |
| `A.1` colonne `ANGABE` | 7 |
| `A.3` colonne `NR. / STAND` | 3 |
| `A.4` colonne `IST` | **0** |
| Toute la section `B` | **0** |
| Cases `OK` cochées | **0 sur 1 102** |
| Signatures de la section `C` | **0** |

Le comptage des cases a été fait caractère par caractère : les 1 102 occurrences sont toutes le glyphe `☐` (U+2610), et aucun `☑`, `☒` ou `✓` n apparaît nulle part dans le document.

Les trois seules cellules `A.3` renseignées ne portent d ailleurs pas de numéro de document. Elles portent des consignes en texte libre, du genre `SIPLA AUSGEDRÜCKT BRINGEN`, `SIPLA FÜR VEGETATION BEACHTEN`, `Treffpunkt BITTE SIPLA BEACHTEN`. Autrement dit, la colonne `NR. / STAND` n a jamais servi à consigner un numéro ou un indice de version de `Betra` ou de `Sipla`.

Conclusion de lecture : dans leur usage réel de six semaines, ces fiches sont des **feuilles de préparation** émises par la Disposition, et non des **procès-verbaux de contrôle**. La partie « contrôle », c est à dire `IST`, `OK` et les signatures, n a jamais été exercée une seule fois. Rien dans le corpus ne permet donc de distinguer une ligne contrôlée et conforme d une ligne jamais regardée.

### 2.3 Données personnelles rencontrées

Les fiches portent des noms de collaborateurs en clair dans l annexe Personal, et des interlocuteurs de chantier en `A.2.3` et dans `EINSATZDETAILS`, sous la forme d un nom suivi d un numéro. Sur les deux fiches demandées, l interlocuteur de Bad Neustadt est `J. K.` avec un numéro de mobile commençant par `015`, celui de Main KORIDOR est `M.` avec un numéro de mobile commençant par `016`. Une autre fiche porte `R. B.` avec un numéro de mobile au format international. Toute reprise de ces champs dans l application tombe sous le régime des données personnelles.

## 3. La matrice de remplissage

Règle de fer appliquée partout : `SOLL` vient du plan, `IST` vient des présences et des consommations confirmées, `OK` ne vient jamais d un calcul. Un champ sans source dans l application est écrit « aucune source, à renseigner à la main », jamais une valeur par défaut.

Les chemins sont relatifs à la racine du dépôt.

### 3.1 En-tête de dossier, page 1

| Champ du gabarit | Source JOSAN | Règle de remplissage | Si absent |
|---|---|---|---|
| ligne de titre du chantier, sans intitulé imprimé | `src/modules/projekte/logic.js`, `baustellenRegister({weeks})`, champ `baustelle` du cluster ; en amont `src/lib/woche.js`, `weekEinsaetze` champ `baustelle`, issu de `block.titles[d]` | Le nom le plus fréquent du cluster porte la fiche. Les graphies variantes restent disponibles dans `namen[]` et doivent être montrées à côté, jamais fusionnées en silence. | Le registre écrit `—` quand un bloc n a pas de titre. Ne pas imprimer `—` : demander le nom à la Disposition avant d émettre la fiche. |
| `AKTE` | aucune | aucune source, à renseigner à la main. L application n a aucun compteur de dossier. Le plus proche est la clé de dossier `${week.tag}|${bi}` de `postfachBaustellen`, mais elle change à chaque semaine et ne peut donc pas numéroter une fiche qui en couvre six. | Laisser vide et faire attribuer le numéro par la Disposition. Ne jamais dériver un numéro d un identifiant technique. |
| `__.__.____` de début | `src/lib/woche.js`, `weekEinsaetze` plus `dayDate(week.monday, e.tag)` ; le cluster de `baustellenRegister` donne les semaines concernées dans `wochen[]` | Date la plus ancienne parmi les Schichten non `Storniert` du cluster. | Ne pas écrire. Une fiche sans période ne se contrôle pas. |
| `__.__.____` de fin | même source | Date la plus récente parmi les Schichten non `Storniert` du cluster. Tant que le chantier est ouvert, laisser vide plutôt que d écrire la date du jour. | Laisser vide. |
| `AUFTRAGGEBER / AUFTRAG` | `src/lib/woche.js`, `weekEinsaetze` champs `kunde` et `anr` ; consolidé par `baustellenRegister`, champs `kunde` et `anrs[]` | Le `kunde` du cluster, puis les `anrs[]` séparées par une virgule. Le format observé est `Infrago A755875`, donc client puis numéro. | Écrire le client seul si l `anr` manque. Si le client manque aussi, le registre rend `— ohne Kunde —` : ne pas imprimer cette chaîne, demander le client. |
| `FUNKTION & ANZAHL (MAX.)` | `src/lib/woche.js`, `computeWeek(week, nameOf)` champ `perFn`, ou regroupement de `weekEinsaetze` par `funktion` ; libellés dans `src/lib/funktionen.js`, `FUNKTIONS_KATALOG` et `funktionsCode` | Pour chaque fonction présente, effectif **maximal** constaté sur un même jour, pas le total de personnes vues sur la période. Le gabarit écrit `(MAX.)`. | Voir le point 4.3 : plusieurs sigles de la Dispo ne se résolvent pas. Écrire le sigle brut de la Dispo et le signaler, jamais le rattacher d office à une fonction voisine. |

### 3.2 Section A, `VON JOSAN GMBH ZU ERLEDIGEN`

| Champ du gabarit | Source JOSAN | Règle de remplissage | Si absent |
|---|---|---|---|
| `A.1.1 FA`, colonne `ANGABE` | aucune | aucune source, à renseigner à la main. L application ne modélise pas la prestation en mètres. Les exemples écrivent du texte libre du genre `FA 600 M | ABBAU`. | Laisser vide. Ne pas reconstruire à partir du métrage matériel de `A.4.1` : le montage et le démontage ne sont pas la même prestation. |
| `A.1.1 FA`, case `OK` | aucune | contrôle humain. Ne jamais cocher par calcul. | Laisser la case vide, et rappeler qu une case vide ne vaut pas `OK`. |
| `A.1.2 LA`, colonne `ANGABE` | aucune | aucune source, à renseigner à la main. Voir aussi le point 4.4 : le sigle `LA` n existe nulle part au catalogue. | Laisser vide. |
| `A.1.2 LA`, case `OK` | aucune | contrôle humain. | Laisser vide. |
| `A.2.1 Personal / Funktion`, colonne `ANGABE` | valeur pré-imprimée `Personal-Anlage` ; le contenu vient de `src/lib/woche.js`, `weekEinsaetze` | Ne rien écrire, la valeur est imprimée. Le renvoi n est valable que si l annexe de la page 2 est effectivement produite. | Si l annexe est vide, ne pas imprimer la fiche : le renvoi pointerait vers rien. |
| `A.2.1`, case `OK` | aucune | contrôle humain. | Laisser vide. |
| `A.2.2 Baustelle / Standort`, colonne `ANGABE` | `src/lib/woche.js`, `weekEinsaetze` champs `baustelle` et `tp` ; `block.addr` par `src/modules/dateien/logic.js`, `postfachBaustellen` champ `addr` | Nom du chantier, puis le `Treffpunkt` s il existe. Les exemples n écrivent que le nom. | Écrire le nom seul. |
| `A.2.2`, case `OK` | aucune | contrôle humain. | Laisser vide. |
| `A.2.3 Ansprechpartner`, colonne `ANGABE` | `src/lib/woche.js`, `weekEinsaetze` champ `ap`, alimenté par `src/lib/excel.js` sur la ligne marquée `A` | Le champ de l application est décrit comme `Ansprechpartner (Name · Tel · Mail)`. Reprendre tel quel. Champ à données personnelles, à traiter comme tel dans les exports et les captures. | Laisser vide. Ne jamais remplacer par le contact de la Disposition JOSAN : le gabarit demande l interlocuteur du chantier. |
| `A.2.3`, case `OK` | aucune | contrôle humain. | Laisser vide. |
| `A.3.1 Betra`, colonne `NR. / STAND` | aucune | aucune source, à renseigner à la main. Le mot `Betra` n apparaît nulle part dans `src/`. | Laisser vide. Voir le point 5. |
| `A.3.1`, case `OK` | aucune | contrôle humain. | Laisser vide. |
| `A.3.2 Sipla`, colonne `NR. / STAND` | aucune | aucune source, à renseigner à la main. Le mot `Sipla` n apparaît nulle part dans `src/`. Le concept voisin qui existe est `src/lib/psa.js`, entrée `Sicherungsplan (aktuell)` des listes `SAFE` et `PSA`, mais c est un rappel de consigne, pas un numéro de plan. | Laisser vide. |
| `A.3.2`, case `OK` | aucune | contrôle humain. | Laisser vide. |
| `A.3.3 LN`, colonne `NR. / STAND` | partielle : `src/modules/ln/logic.js`, `lnKey(tag, bi, d)`, `LN_STATUS`, `mapStatus` ; `src/modules/dateien/logic.js`, `postfachLn(week, bi, lnState)` ; drapeau `ln` du jour dans `src/lib/woche.js` | L application connaît l **état** du Leistungsnachweis, `angefordert`, `eingereicht`, `abgelehnt`, `akzeptiert`, et son absence par `lnFehltGesamt`. Elle ne connaît pas de **numéro** de LN. Écrire l état, et seulement l état. | Si aucun LN n est déposé, écrire l état `fehlt` plutôt que laisser vide : l absence constatée est une information, le vide n en est pas une. |
| `A.3.3`, case `OK` | aucune | contrôle humain. Un LN `akzeptiert` ne coche pas la case : l acceptation du Nachweis et le contrôle de chantier sont deux gestes différents. | Laisser vide. |
| `A.4.1 FA`, colonne `SOLL` | `src/lib/woche.js`, `block.mat[]`, champs `name`, `menge`, `einheit` ; catalogue `src/modules/material/logic.js`, `MATERIAL_STAMMDATEN`, entrées `std-fa-normal`, `std-fa-magnet`, `std-fa-weiche` | Quantité planifiée sur le Kasten du chantier, somme des lignes `mat` dont le nom se rattache au groupe `FA`. C est du plan, donc du `SOLL`. | Laisser vide, ne pas écrire zéro. Zéro signifierait « rien de prévu », le vide signifie « non renseigné ». |
| `A.4.1 FA`, colonne `IST` | `src/modules/material/logic.js`, `materialVerlauf(weeks, {inventar, bewegungen, rueckgaben})` puis `bestandJeBaustelle(verlauf)` ; statuts dans `MAT_STATUS` et `src/modules/material/bestandslage.js`, `lageVon` | Dernier mouvement **confirmé** par chantier et par article, filtré sur `DRAUSSEN_STATUS`, c est à dire `auf Baustelle` et `bei Mitarbeiter`. Une sortie encore en `Ausgabe in Prüfung` n est pas un `IST`. | Laisser vide. Ne jamais recopier le `SOLL` dans l `IST`. |
| `A.4.1 FA`, case `OK` | aucune | contrôle humain, et c est ici que le gabarit prend tout son sens : `OK` atteste que quelqu un a comparé `SOLL` et `IST` sur place. Une égalité calculée n est pas ce contrôle. | Laisser vide. |
| `A.4.2 LA`, colonnes `SOLL` et `IST` | partielle : mêmes fonctions que `A.4.1`, mais aucun article `LA` n existe dans `MATERIAL_STAMMDATEN` | Voir le point 4.4. Tant que le sigle n est pas défini, traiter la ligne comme du texte libre. | Laisser vide et faire trancher le sens de `LA`. |
| `A.4.2 LA`, case `OK` | aucune | contrôle humain. | Laisser vide. |
| `A.4.3 PSA / Ausrüstung ...`, colonne `SOLL` | `src/lib/psa.js`, `psaFuer(sd, funktion, zweitfunktion)` et `PSA_BASE` ; fonctions par `src/lib/funktionen.js` | La dotation est déclinée **par fonction**, pas par chantier. Le `SOLL` de la fiche est l union des dotations des fonctions présentes, ce que `psaFuer` sait déjà faire pour la Zweitfunktion. Attention au vocabulaire : `psa.js` dit `Warnkleidung EN ISO 20471 Kl. 3`, `S3-Sicherheitsschuhe`, `Schutzhelm`, `Schutzhandschuhe`, `Funkgerät`, là où le gabarit dit `Warnkleidung Kl. 3`, `Sicherheitsschuhe`, `Schutzhelm`, `Schutzhandschuhe`, `GSM-R`. `GSM-R` n existe pas dans `psa.js`. | Ne pas faire correspondre `Funkgerät` et `GSM-R` d office : ce sont deux équipements radio différents. Signaler l écart. |
| `A.4.3 PSA`, colonne `IST` | partielle : `block.mat[]` si la PSA est portée comme article de stock, ce que fait la donnée de démonstration avec `Warnweste` ; sinon aucune | La PSA n est pas suivie comme un stock dans `psa.js`, qui n est qu un catalogue de consignes. Le `IST` d une PSA ne peut venir que d un constat sur place. | Laisser vide. |
| `A.4.3 PSA`, case `OK` | aucune | contrôle humain. | Laisser vide. |
| `A.4.4` et `A.4.5 Weiteres Material`, intitulé, `SOLL`, `IST` | `src/lib/woche.js`, `block.mat[]` ; catalogue `MATERIAL_STAMMDATEN` | Lignes libres. Les remplir avec les articles planifiés qui ne sont ni `FA` ni `LA` ni PSA, en reprenant le nom du catalogue. Les exemples y écrivent `Sh 2` et `ATWS`. | Laisser vide. Ne pas déborder sur une autre ligne. |
| `A.4.4` et `A.4.5`, cases `OK` | aucune | contrôle humain. | Laisser vide. |

### 3.3 Section B, `VON FREMDEN BAUFIRMEN`

Aucune des seize lignes de cette section n a de source dans l application, à une exception près. L application ne modélise que les Einsätze de JOSAN : elle n a ni entreprise tierce, ni personnel tiers, ni matériel tiers. Le tableau est donc court, et c est le constat qui compte.

| Champ du gabarit | Source JOSAN | Règle de remplissage | Si absent |
|---|---|---|---|
| `B.1.1 Tätigkeit / Leistung` et `B.1.2 Weitere Leistung`, colonne `ANGABE` | aucune | aucune source, à renseigner à la main, d après ce que l entreprise tierce déclare. | Laisser vide. Ne pas recopier la prestation JOSAN de `A.1`. |
| `B.2.1 Disposition`, colonne `ANGABE` | aucune | aucune source, à renseigner à la main. L application a un rôle interne nommé `Disposition`, adressé `dispo:chefin`, mais c est la Disposition **de JOSAN**. L y écrire serait un contresens. | Laisser vide. |
| `B.2.2 Baustelle / Standort`, colonne `ANGABE` | partielle : même chantier que `A.2.2`, donc `weekEinsaetze` champ `baustelle` | Seul champ de la section B qui puisse légitimement venir de l application, puisque le lieu est commun aux deux entreprises. | Laisser vide si le tiers intervient sur un autre tronçon. |
| `B.2.3 Ansprechpartner`, colonne `ANGABE` | aucune | aucune source, à renseigner à la main. Le champ `ap` de l application est l interlocuteur du donneur d ordre de JOSAN. | Laisser vide. |
| `B.3.1 Betra`, `B.3.2 Sipla`, `B.3.3 LN`, colonne `NR. / STAND` | aucune | aucune source, à renseigner à la main. | Laisser vide. |
| `B.4.1 FA` à `B.4.8 PSA`, colonnes `SOLL` et `IST` | aucune pour les valeurs ; le **vocabulaire** seul a une source dans `src/modules/material/logic.js`, `MATERIAL_STAMMDATEN` et `MAT_KATEGORIEN` | Les huit intitulés se retrouvent presque tous au catalogue : `ATWS` correspond à `std-atws-zollner` et `std-atws-se`, `TD` à `std-atws-zollner-td` et `std-atws-se-td`, `Sh 2` à `std-sh2-scheibe`, `El 6` à `std-el6-signal`, `Erdungsgarnitur` à `std-erdungsgarnitur`, `FA` aux trois articles `std-fa-*`. Seul `LA` manque. Mais connaître le nom d un article ne donne pas la quantité qu une autre entreprise a apportée. | Laisser vide. Ne jamais reporter ici le stock JOSAN : ce serait attribuer à un tiers du matériel de la maison. |
| toutes les cases `OK` de la section B, soit 16 | aucune | contrôle humain. | Laisser vide. |

### 3.4 Section C, signatures

| Champ du gabarit | Source JOSAN | Règle de remplissage | Si absent |
|---|---|---|---|
| `EINSATZLEITUNG` `Name` | partielle : le rôle existe dans l application, notamment par `src/modules/durchfuehrung/` qui fait de l Einsatzleitung l auteur du constat de réalisation | Le nom peut être proposé, jamais pré-rempli comme signé. | Laisser vide. |
| `SICHERUNGSAUFSICHT (SA)` `Name` | partielle : `src/lib/woche.js`, `sakraOf(week, bi, d, sd, eins)` et `teamHatSakra` désignent la Sakra d une équipe ; code de fonction `150 SA` | Même règle : proposer, jamais affirmer. Sur une fiche couvrant six semaines, plusieurs Sakra se succèdent, et le gabarit n a qu une ligne. | Laisser vide et voir le point 5. |
| `LAGERIST` `Name` | aucune | aucune source, à renseigner à la main. Aucun rôle `Lagerist` n existe dans l application. | Laisser vide. |
| les trois `Datum / Ort` et les trois `Unterschrift` | aucune | aucune source. L application ne capte aucune signature manuscrite. Le geste le plus proche est le `quittiert` des Anschläge, qui est un accusé de lecture et non une signature de chantier. | Laisser vide. Une fiche non signée reste non signée. |

### 3.5 Page 2, `PERSONAL-ANLAGE`

| Champ du gabarit | Source JOSAN | Règle de remplissage | Si absent |
|---|---|---|---|
| bandeau `AKTE ____ | BAUSTELLE ____ | AUFTRAGGEBER ____` | `AKTE` aucune ; `BAUSTELLE` et `AUFTRAGGEBER` comme en 3.1 | Reprise stricte de la page 1, sans recalcul, pour que les deux pages ne puissent pas diverger. | Si la page 1 est incomplète, l annexe l est aussi. |
| `FUNKTION` | `src/lib/woche.js`, `weekEinsaetze` champ `funktion` ; libellés par `src/lib/funktionen.js`, `funktionAnzeige(funktion, zweitfunktion)` | Une ligne par couple fonction et personne. La Zweitfunktion voyage avec l Einsatz et doit apparaître, mais seule la première fonction compte pour la paie. | Écrire le sigle brut s il ne se résout pas, et le signaler. |
| `MITARBEITER` | `src/lib/woche.js`, `weekEinsaetze` champ `name`, qui vaut `abgerechnet` sinon `gemeldet` | Nom tel que l application le porte. Champ à données personnelles. Les exemples laissent la cellule vide quand la ligne vaut pour un effectif collectif, par exemple neuf `Helfer` le même jour. | Laisser vide et renseigner uniquement `ANZ.`. |
| `EINSATZDATUM 2026` | `src/lib/woche.js`, `einsaetzeImZeitraum(data, name, von, bis)` et `dayDate` | Le gabarit attend des **intervalles compressés**, avec plusieurs plages dans une seule cellule, par exemple `13.08. - 30.08., 07.09. - 10.09.`. Il faut donc regrouper les jours consécutifs d une même personne au même horaire, pas lister chaque jour. | Ne pas écrire. |
| `UHRZEIT` | `src/lib/woche.js`, `weekEinsaetze` champs `von` et `bis`, issus de `splitUhrzeit(D.uhrzeit)` | Format observé `07:00 - 19:00`. Une plage différente ouvre une nouvelle ligne pour la même personne, comme le montrent les exemples. La forme `Ab 23:30` existe aussi pour une prise de poste sans fin connue. | Laisser vide. |
| `ANZ.` | comptage de `weekEinsaetze` sur la ligne | Nombre de personnes couvertes par la ligne. Vaut 1 pour une ligne nominative, davantage pour une ligne collective. | Ne pas écrire. |
| `STATUS` | `src/modules/durchfuehrung/logic.js`, `DURCH_STATUS` et `statusVon(state, tag, name, schichtKey)` ; `src/modules/bestaetigung/logic.js`, `statusFuer` et `wochenStatus` ; libellés dans `src/lib/woche.js`, `STATUS_LABEL` | C est le seul endroit de tout le gabarit où un état constaté a une source solide. Écrire l état de réalisation, `offen`, `durchgefuehrt` ou `nicht_durchgefuehrt`, éventuellement doublé de l état de confirmation. La colonne est **vide sur les 38 fiches**, elle est donc à inaugurer. | Écrire `offen`, qui est l état par défaut assumé de `durchfuehrung`, et non laisser vide. |
| `EINSATZDETAILS`, colonne `BEZUG` | partielle : deux valeurs observées, `Ansprechpartner` qui est pré-imprimée, et `Material / Leistung` ajoutée à la main | Catégorie de la ligne. Il n existe pas de liste fermée dans l application. | Utiliser les deux seules valeurs observées, ne pas en inventer. |
| `EINSATZDETAILS`, colonne `ANGABE` | `weekEinsaetze` champ `ap` pour l interlocuteur ; `block.mat[]` pour les lignes matériel, avec le format observé `6 X Sh2 Scheiben`, `ATWS 60 M`, `FA 600 M | ABBAU` | Reprendre la quantité puis l article. Le format des exemples n est pas uniforme, il n y a donc pas de gabarit d écriture à imposer. | Laisser vide. |
| `EINSATZDETAILS`, colonne `DATUM` | `dayDate(week.monday, e.tag)` pour la Schicht concernée | Date du fait, pas date d édition de la fiche. Les exemples datent la livraison ou le démontage. | Laisser vide. |

### 3.6 Décompte des sources

| Ensemble | Champs | Avec source JOSAN | Sans aucune source |
|---|---|---|---|
| En-tête de dossier | 6 | 5 | 1 |
| Section A | 31 | 14 | 17 |
| Section B | 40 | 1 | 39 |
| Section C | 9 | 0 | 9 |
| Bandeau page 2 | 3 | 2 | 1 |
| Colonnes des tableaux page 2 | 9 | 9 | 0 |
| **Total** | **98** | **31** | **67** |

Les 31 champs pourvus se concentrent sur l identification du chantier, le matériel JOSAN et l annexe Personal. Les 67 champs sans source sont, pour l essentiel, les 29 cases `OK`, les 9 champs de signature et les 39 champs de la section B.

## 4. Le point délicat : la propriété de la mesure

### 4.1 Ce que porte réellement le classeur de Dispo

Le fait a été vérifié et non pas supposé. Le classeur `Einsatzplanung Dispo 2026 (1).xlsx` contient 5 001 chaînes partagées, dont une qui s écrit exactement `ACHTUNG  MAßNAHME IST NICHT VON JOSAN `, avec deux espaces après `ACHTUNG`, un `ß`, et une espace finale. Cette chaîne est référencée par **112 cellules**, réparties sur **huit feuilles** : `FSG Schichten`, `17.08.26-23.08.26`, `24.08.26-30.08.26`, `31.08.26-06.09.26`, `07.09.26-13.09.26`, `14.09.26-20.09.26`, `21.09.26-27.09.26` et `28.09.26-04.10.26`.

Les cellules concernées se répartissent sur les colonnes `E`, `K`, `Q`, `W`, `AC`, `AI`, `AO` et `AU`, soit un pas de six colonnes, ce qui est la trame journalière de ces feuilles. La marque est donc posée **par jour et par ligne de chantier**, et non une fois par chantier.

C est du **texte libre dans une cellule**. Il n existe aucune colonne dédiée, aucune case à cocher, aucun code. La marque n est pas une donnée structurée.

### 4.2 L application ne peut pas la lire, et n a pas de champ pour l accueillir

Deux constats indépendants, tous deux mesurés.

Premièrement, la chaîne `ACHTUNG` suivie de `MASSNAHME` ou de `JOSAN` n apparaît **nulle part** dans `src/`.

Deuxièmement, et c est le point demandé, `src/lib/woche.js` ne porte **aucun champ de propriété de la mesure ni d entreprise tierce**. La recherche des termes `fremd`, `firma`, `eigentum`, `betreiber`, `massnahme`, `extern` et `dritt` dans ce fichier ne rend que des commentaires français contenant le mot « confirmation ». Le modèle de Schicht est le suivant, et il est complet :

| Niveau | Champs |
|---|---|
| bloc | `addr`, `rechnr`, `titles[7]` |
| jour | `uhrzeit`, `kunde`, `anr`, `ln`, `lo`, `re`, `status`, `kritisch`, `tp`, `ap`, `pnr`, `shareId`, `sap` |
| personne et jour | `funktion`, `gemeldet`, `abgerechnet`, `auto`, `maId`, `abMaId`, `zweitfunktion` |
| matériel | `tag`, `name`, `menge`, `status`, `standort`, `artikelId`, `empfaengerId`, `empfaenger`, `einheit` |

Aucun de ces champs ne dit à qui appartient la mesure. Le seul champ qui s en approche est `kunde`, mais il désigne le **donneur d ordre**, pas l entreprise qui exécute. Il faut le dire franchement : **ce champ n existe pas**.

Il existe par ailleurs une seconde barrière, indépendante. La fonction d import `src/lib/excel.js` ne retient que les feuilles dont le nom correspond au motif `/^\d\d\.\d\d-\d\d\.\d\d\.\d\d$/`, par exemple `17.08-23.08.26`. Les feuilles du classeur de Dispo s appellent `17.08.26-23.08.26`, avec une année en plus dans la première date, et ne correspondent donc pas. Ce classeur n est pas lisible par cet import, et sa trame journalière de six colonnes ne correspond pas non plus au pas de neuf colonnes attendu. Les 112 marques ne franchissent aucune porte de l application.

### 4.3 Ce que le gabarit permet, et ce qu il ne permet pas

Le gabarit répond correctement à la nuance posée : il **ne demande pas** à qui appartient la mesure, il demande **qui exécute quoi**. C est une découpe différente, et plus fine.

Un salarié JOSAN travaillant sur une mesure qui n est pas de JOSAN se note en section `A`, parce que c est JOSAN qui fournit la personne. Une prestation exécutée par une autre entreprise sur une mesure de JOSAN se note en section `B`, parce que c est l autre entreprise qui l exécute. Les deux cas demandés sont donc représentables, et le gabarit est bien construit pour cela.

Mais il le permet **au niveau de la ligne, pas au niveau de la fiche**. Rien sur la fiche ne porte la propriété de la mesure elle-même. Il n y a pas de case `Maßnahme von`, pas de champ `Bauherr`, pas de mention de l entreprise tierce ailleurs que dans `B.2.1 Disposition`, qui n a reçu aucune valeur sur les 38 fiches. La marque de la Dispo n a donc **aucune case où se poser** sur le gabarit actuel. Elle ne pourrait aller que dans `B.1.1 Tätigkeit / Leistung` en texte libre, ce qui dirait la prestation et non la propriété.

Deux conséquences pratiques.

D abord, comme la section `B` n a jamais été renseignée sur aucune des 38 fiches, tout ce qui a été noté jusqu ici l a été en section `A`, c est à dire sous la responsabilité de JOSAN, sans qu aucune fiche ne dise jamais qu une mesure appartenait à quelqu un d autre.

Ensuite, un générateur automatique qui alimenterait la fiche depuis l application n aurait, aujourd hui, aucun moyen de faire autrement, puisque le champ n existe ni dans le modèle ni dans le flux d import.

### 4.4 Deux sigles sans définition

`LA` apparaît quatre fois sur le gabarit, en `A.1.2`, `A.4.2`, `B.4.2`, toujours à côté de `FA`, et toujours mesuré en mètres dans les exemples, par exemple `LA ABBAU`. Or `FA`, pour `Feste Absperrung`, a trois articles au catalogue, `std-fa-normal`, `std-fa-magnet` et `std-fa-weiche`, plus une catégorie `feste_absperrung`. `LA` n a **aucun article et aucune catégorie**. La catégorie `lf_signale` et l article `std-lf-set`, `Set Lf-Signalisierung`, existent, mais rien ne permet d affirmer que `LA` et `Lf` désignent la même chose. La signification de `LA` est donc **inconnue**. Pour la connaître, il faut demander à la Disposition ou au Lagerist, puisque aucune pièce lue ne la donne.

Les sigles de fonction de l en-tête posent le même problème, et là encore la mesure est nette. La table `ALTE_SCHREIBWEISEN` de `src/lib/funktionen.js` résout `SIPO` vers `100`, `SA` vers `150`, `HIBA` vers `375` et `HFE` vers `425`. Elle ne contient **ni `BED`, ni `BAE`, ni `HELFER` seul**, alors qu elle contient `HELFER FA`. Or les exemples écrivent `BED (1)`, `Helfer (9)` pour Bad Neustadt et `BAE` ailleurs. Pour ces trois sigles, `funktionsCode` rend `null`, ce qui est le comportement voulu, puisque le fichier dit explicitement qu une fonction inventée doit se voir et non se faire absorber. La correspondance reste donc **inconnue**, et pour la lever il faut faire dire par la Disposition ce que `BED`, `BAE` et `Helfer` désignent, puis ajouter les lignes correspondantes à la table plutôt que de laisser un rattachement se deviner.

## 5. Ce que la consolidation par chantier exige encore

L update 3 demande un brouillon unique par chantier consolidant ses Schichten successives. Deux fonctions du dépôt s en approchent, et elles ne consolident pas de la même façon.

`baustellenRegister({weeks})`, dans `src/modules/projekte/logic.js`, regroupe **à travers les semaines** : il fusionne par nom, par A-Nummer et par Projekt-Nr, de façon transitive, écarte les Schichten `Storniert`, et rend pour chaque grappe le nom dominant, les variantes, les numéros et la liste des semaines. C est la bonne maille pour une fiche qui couvre six semaines comme Main KORIDOR.

`postfachBaustellen(weeks)`, dans `src/modules/dateien/logic.js`, regroupe **par semaine et par bloc** : sa clé est `${week.tag}|${bi}`. Les volets du dossier, `postfachLn`, `postfachMaterial`, `postfachTeam` et `postfachEreignisse`, prennent tous `(week, bi)` en argument. Un chantier de six semaines produit donc environ six dossiers distincts, et non un seul.

Autrement dit, le contenu riche du Baustellen-Postfach est disponible à la semaine, alors que la fiche demandée est à la grappe. Il manque une fonction qui, à partir d une grappe de `baustellenRegister`, rassemble les volets de toutes les semaines concernées. Elle n existe pas aujourd hui.

Deux autres conséquences de la maille méritent d être notées. La ligne unique `SICHERUNGSAUFSICHT (SA)` de la section `C` suppose une seule Sakra, alors que six semaines en voient plusieurs se succéder. Et la période `__.__.____ - __.__.____` de l en-tête suppose une continuité, alors que l annexe Personal des exemples montre des intervalles discontinus, par exemple `13.08. - 30.08., 07.09. - 10.09.`, donc un chantier qui s interrompt puis reprend.

## 6. Ce qui reste à trancher par le propriétaire

1. **La propriété de la mesure.** Faut-il ajouter au modèle de Schicht un champ disant que la mesure n est pas de JOSAN, et si oui à quel niveau, le jour, le bloc ou le chantier ? Tant qu il n existe pas, 112 marques du classeur de Dispo restent hors de l application, et toute fiche générée les taira. Une décision de conception, donc pour vous.

2. **La provenance de cette marque.** Le classeur de Dispo n est pas lisible par `src/lib/excel.js`, ni par le nom de ses feuilles ni par sa trame de colonnes. Faut-il écrire un import dédié, ou bien saisir la marque à la main dans l application ?

3. **Le sens de `LA`.** Le sigle figure quatre fois au gabarit et n existe nulle part au catalogue matériel. Sans sa définition, `A.4.2` et `B.4.2` resteront du texte libre.

4. **Les sigles `BED`, `BAE` et `Helfer`.** Ils ne se résolvent pas. Faut-il les ajouter à `ALTE_SCHREIBWEISEN`, et vers quels codes ? Le fichier refuse volontairement de deviner, et c est à vous de nommer la correspondance.

5. **Le numéro `AKTE`.** Il n a aucune source. Qui l attribue, selon quelle règle, et l application doit-elle le porter ou seulement l afficher ?

6. **La colonne `STATUS` de l annexe Personal.** Elle est vide sur les 38 fiches. Faut-il y écrire l état de réalisation de `durchfuehrung`, l état de confirmation de `bestaetigung`, ou les deux ?

7. **Le lien entre `A.3.3 LN` et le module `ln`.** L application connaît l état du Leistungsnachweis mais pas son numéro, alors que la colonne s appelle `NR. / STAND`. Faut-il y écrire l état, ou bien créer un numéro de LN ?

8. **Quel gabarit fait foi.** Le DOCX et le PDF portent tous deux `V1.0` et ne portent pas les mêmes champs. Il faut une version unique avant d écrire quoi que ce soit qui s y appuie. — *Tranché le 27.10.2026 (R35, Inhaber, a) : la version unique est le PDF TEMPLATE_LEER que l'app remplit ; le DOCX est « nicht geführt ».*

9. **La consolidation à la grappe.** Faut-il écrire la fonction qui manque, celle qui rassemble les volets du Baustellen-Postfach de toutes les semaines d une même grappe ? Et que faire de la ligne `SICHERUNGSAUFSICHT (SA)` unique quand plusieurs Sakra se succèdent sur six semaines ?

10. **Le geste `OK`.** Sur 1 102 cases, aucune n a jamais été cochée, et aucune fiche n a jamais été signée. Avant d automatiser quoi que ce soit, il faut décider qui coche, quand, et sur quel support. Ma position est qu aucune case ne doit être cochée par l application, en aucune circonstance, parce que `OK` est l attestation d un regard humain et que rien dans l application ne mesure ce regard.
