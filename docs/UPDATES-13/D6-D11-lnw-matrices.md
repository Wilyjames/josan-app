# Leistungsnachweise : les deux modèles, FWD et InfraGO

Relevé du 28.09.2026. Travail en lecture seule sur `C:\Users\wilfr\josan-app` (branche `v2-socle`). Aucun fichier de `src/` ni de `supabase/` n'a été touché.

## 0. Ce qui a été lu, et comment

| Pièce | Nature | Comment elle a été lue |
|---|---|---|
| `Vorlage LNW _Infrago-Josan_leer.xls` | Gabarit InfraGO, une seule feuille nommée `SiLei`, plage `B1:AB49` | Lecture cellule par cellule avec adresse et fusions |
| `Lohr am Main_13.09.pdf` | Exemple InfraGO rempli, 1 page, A4 paysage 842x595 pt | Extraction du texte avec les positions, puis calcul du centre de chaque valeur pour la rattacher à sa colonne |
| `LNW_Tagesnachweis_Protokoll_Personal_TEMPLATE_LEER.pdf` | Gabarit FWD vierge, 1 page, A4 paysage 842x595 pt | Extraction du texte avec les positions |
| `LNW Groß-Gerau 22.02.26 A676103.pdf` | Exemple FWD MANUSCRIT numérisé (CamScanner) | Aucune couche de texte. Le JPEG embarqué (3031x2048) a été extrait du flux PDF et examiné VISUELLEMENT |
| `Vorlage_FWD_LNW_commentremplir1.xlsx` | 50 feuilles | Agrégation des en-têtes, des codes de rôle et des remarques |
| `Vorlage Leistungsnachweis_FWD_commment remplir 2.xlsx` | 11 feuilles | Idem |

Avertissement tenu : le gabarit InfraGO dit « leer » mais il porte des valeurs anciennes. La cellule `S12` contient `Datum, Unterschrift: 112.03.2026` et la cellule `S13` contient `Josan GmbH`. Ces deux valeurs sont des résidus, pas des valeurs par défaut, et le `112` est de surcroît une faute de frappe visible. Elles ne sont reprises nulle part dans ce relevé.

Les pièces portent des données personnelles réelles. Les personnes ne sont donc désignées que par leurs initiales, et les numéros de téléphone que par leur nature et leurs trois premiers chiffres.

---

## 1. Le modèle InfraGO

### 1.1 Identité et géométrie

Le document est un classeur Excel d'une seule feuille, `SiLei`, imprimé en A4 paysage. Le papier à en-tête est celui de Josan GmbH : raison sociale, mention `Sicherungssparte`, adresse à Pfungstadt, puis deux blocs de contact, `Einsatzleitung:` avec les initiales A. B. et `Verwaltung:` avec les initiales R. M. Chacun porte un `Tel.:` (portable, commence par 017) et un `E-Mail:`. La case `Stand:` porte l'année.

### 1.2 En-tête, champ par champ, intitulé allemand exact

| Intitulé exact | Cellule | Ce que l'exemple Lohr am Main y écrit |
|---|---|---|
| `Leistungsnachweis - Nr.:` | `B9` | `475` |
| `Monat` | `J9` | `09` |
| `Jahr` | `K9` | `2026` |
| `Objekt-Nr.:` | `N9:P9` | vide |
| `Auftraggeber:` | `B12` | `DB Infrago AG` |
| `Projekt:` | `J12` | `A639419` |
| `Einsatzort:` | `B14` | `Lohr Am Main` |
| `Projekt-Nr.:` | `J14` | vide |
| `Sachlich richtig durch SAKRA:` | `S9:Y9` | bloc de validation interne |
| `Datum, Unterschrift:` (côté SAKRA) | `S12:Y12` | une date |
| `Firma  und Name des SAKRA in Blockschrift:` | `S15:Y15` | `Josan GmbH` |
| `Sachlich richtig durch Auftraggeber:` | `Z9:AB9` | bloc de validation client |
| `Datum, Unterschrift:` (côté Auftraggeber) | `Z12:AB12` | vide |
| `Firma  und Name des Auftraggebers in Blockschrift:` | `Z15:AB15` | vide |

Le gabarit écrit bien `Firma  und Name` avec deux espaces. C'est le Wortlaut du fichier, il est reproduit tel quel.

### 1.3 Les sept zones numérotées

La ligne 17 du gabarit porte sept chiffres, de `1` à `7`, posés au-dessus des groupes de colonnes. Ce sont des repères de remplissage, et ils découpent le tableau ainsi.

| Zone | Colonnes | Contenu |
|---|---|---|
| 1 | `B` à `E` | `Nr` et `Name / Mitarbeiter` |
| 2 | `F` à `G` | `Datum` et `Tag` |
| 3 | `H` à `K` | `Arbeitszeit` : `von`, `bis`, `Pause` |
| 4 | `L` | `Tätigkeit` |
| 5 | `M` à `R` | `GSMR`, `WGH`, `EG`, `EB`, `Sh2`, `PKW / km` |
| 6 | `S` à `Y` | `Arbeitszeit`, second du nom, marqué `*** Im Büro auszufüllen!!! ***` |
| 7 | `Z` à `AB` | `Bemerkungen` |

### 1.4 Le tableau de personnel et ses colonnes

| Intitulé exact | Sous-intitulé | Unité affichée |
|---|---|---|
| `Nr` | | |
| `Name / Mitarbeiter` | | |
| `Datum` | | |
| `Tag` | | abréviation `MO` à `SO` |
| `Arbeitszeit` | `von` | `Std. / Min.` |
| `Arbeitszeit` | `bis` | `Std. / Min.` |
| `Arbeitszeit` | `Pause` | `Min.` |
| `Tätigkeit` | | une lettre |
| `GSMR` | | |
| `WGH` | | |
| `EG` | | |
| `EB` | | |
| `Sh2` | | |
| `PKW / km` | | |
| `Arbeitszeit` (bureau) | `SVS` | |
| `Arbeitszeit` (bureau) | `NK` | fusionnée sur deux colonnes |
| `Arbeitszeit` (bureau) | `ÜZ` | |
| `Arbeitszeit` (bureau) | `NZ` | |
| `Arbeitszeit` (bureau) | `SZ` | |
| `Arbeitszeit` (bureau) | `FZ` | |
| `Bemerkungen` | | |

Le libellé `Arbeitszeit` apparaît DEUX FOIS sur le même document, et il ne désigne pas la même chose. La zone 3 est la plage réelle travaillée sur le chantier, saisie par le Sakra. La zone 6 porte le même mot mais elle est explicitement réservée : `*** Im Büro auszufüllen!!! ***`. Le Sakra ne doit pas y toucher. La fusion `T23:V23` porte par ailleurs la mention `*** LE ***` au-dessus de `NK` et `ÜZ`, et la légende du pied confirme la formule : `LE: Leistungseinheit = NK + ÜZ`.

### 1.5 Combien de lignes de personnel sont imprimées

Il y a ici une divergence mesurée, et elle doit être tranchée avant tout remplissage automatique.

| Pièce | Lignes numérotées | Où |
|---|---|---|
| Gabarit `Vorlage LNW _Infrago-Josan_leer.xls` | `1` à `12`, soit DOUZE | lignes 26 à 37 de la feuille `SiLei` |
| Exemple `Lohr am Main_13.09.pdf` | `1` à `15`, soit QUINZE | quinze rangs lisibles dans le PDF |

Le gabarit fourni ne peut pas produire le document fourni. La plage déclarée du gabarit est `B1:AB49` et la légende commence en ligne 41 : il n'y a physiquement pas la place pour quinze lignes. L'exemple vient donc d'une autre version du classeur.

### 1.6 Les dates sont en LIGNES, pas en colonnes

Vérifié. La colonne `F` s'appelle `Datum` et la colonne `G` s'appelle `Tag` : chaque LIGNE de personnel porte sa propre date. Aucune colonne du tableau n'est une date. Dans l'exemple Lohr am Main, les neuf lignes remplies portent toutes `SO` et `13`, c'est-à-dire la même date, parce que c'est un service unique. Une même personne sur trois jours occupe donc trois lignes.

### 1.7 Espace matériel et remarques

Les six colonnes de la zone 5 sont le matériel : `GSMR`, `WGH`, `EG`, `EB`, `Sh2`, `PKW / km`. Elles sont toutes VIDES dans l'exemple Lohr am Main. La légende du pied les explicite : `WGH: Warnsignalgeber`, `EG: Erdungsgarnitur`, `EB: Erdungsbesteck`. `GSMR`, `Sh2` et `PKW / km` n'ont pas de ligne de légende. La colonne `Bemerkungen` de la zone 7 est un champ libre, elle aussi vide dans l'exemple.

### 1.8 Zones de signature

Deux blocs, côte à côte, en haut à droite. Le premier est `Sachlich richtig durch SAKRA:` et contient `Datum, Unterschrift:` puis `Firma  und Name des SAKRA in Blockschrift:`. Le second est `Sachlich richtig durch Auftraggeber:` et contient les mêmes deux sous-champs pour le client. Dans l'exemple, seul le bloc SAKRA est rempli : le client n'a rien signé sur la pièce transmise.

Le pied porte encore la mention `SUMME` en `K41`, et deux légendes, celle des jours de la semaine et celle des lettres de fonction.

---

## 2. Le modèle FWD, en propre

Rien de la mise en page InfraGO ne s'applique ici, et rien de la mise en page FWD ne s'applique à InfraGO. Ce sont deux formulaires d'éditeurs différents. Le FWD est un imprimé de DB Fahrwegdienste GmbH, Zentrale à Berlin, avec un téléphone et un fax d'entreprise (fixe, commence par 030). Il porte ses propres références de gestion documentaire : `Stand: Dezember 2023`, `FB B1-02-01`, `Gültig ab: 01.01.2024`.

### 2.1 Une différence de nature, avant toute différence de mise en page

Le FWD s'appelle `Tagesnachweis/-Protokoll Personal`. Son en-tête porte UN `Datum` au singulier, et toutes les feuilles des deux classeurs d'exemple ne couvrent qu'UN jour chacune. L'InfraGO s'appelle `Leistungsnachweis`, porte `Monat` et `Jahr` dans l'en-tête, et une date par ligne : il couvre une PÉRIODE. Le FWD est un justificatif de journée, l'InfraGO un justificatif de période. C'est la différence la plus lourde de conséquences pour le remplissage.

### 2.2 En-tête, champ par champ, intitulé allemand exact

| Intitulé exact | Ce que l'exemple manuscrit Groß-Gerau y écrit |
|---|---|
| `Tagesnachweis/-Protokoll Personal` `Nr.` | `2478386` |
| `zur AAR Nummer` | VIDE, alors que le document concerne bien un A-numéro |
| `zur SAP / IH-Nummer` | `133356869` |
| `Bahnstelle` | vide |
| `Rahmenkostenstelle` | vide |
| `Bündelmaßnahme zu:` | première ligne barrée, seconde ligne `MZ-15146` |
| `Baumaßnahme` | `Schienenwechsel A676103` |
| `Monat / Jahr der Ausführung` | `022026`, en cases, format MMAAAA |
| `interne Nr. / Objektnr.` | `546B0537` |
| `Ort / Strecke, km` | `Groß-Gerau / 3534, Km 21` |
| `Datum` | `22.02.2026` |
| `Auftragnehmer / Beauftragter des Auftragnehmers` | `Josan GmbH` |
| `Auftraggeber` `sachl. richtig` | signé |
| `OE, Datum` | `23.02.2026` |
| `Name in Druckbuchstaben` | un paraphe, pas des capitales |
| `Unterschrift, Funktion` | signé |
| `Firmenintern geprüft; sachlich richtig` `Datum` | vide |
| `Unterschrift Vorgesetzter` | vide |

La bande de droite porte la ventilation des exemplaires : `Auftraggeber` `Original`, `Niederlassung FWD`, `1. Kopie AZE`, `2. Kopie Auftraggeber`.

Observation qui compte : le A-numéro `A676103` a été écrit dans `Baumaßnahme`, pas dans `zur AAR Nummer`, qui est restée vide. Les deux classeurs Excel font pareil, la cellule `B5` portant par exemple `A689732` juste au-dessus du libellé `Baumaßnahme` en `B6`. La case `zur AAR Nummer` n'existe d'ailleurs pas du tout dans les classeurs Excel. On ne peut donc PAS affirmer que `zur AAR Nummer` reçoit l'A-Nr. de JOSAN. Inconnu. Pour le savoir, il faudrait un exemplaire FWD où cette case est effectivement remplie, ou la consigne du donneur d'ordre.

### 2.3 Le tableau et ses colonnes

Quatorze colonnes, dans cet ordre exact, avec les unités imprimées sur une ligne dédiée.

| Ordre | Intitulé exact | Unité imprimée |
|---|---|---|
| 1 | `Tag` `Datum /` `Abkürz.` | |
| 2 | `Mitarbeiter` `(Name, Vorname)` `in Druckbuchstaben` | |
| 3 | `Personalnummer` | |
| 4 | `beschäftigt als` | une lettre |
| 5 | `Arbeitszeit` `von` `Uhrzeit` | |
| 6 | `Arbeitszeit` `bis` `Uhrzeit` | |
| 7 | `Arbeitszeit` `Pause` `Std./Min` | |
| 8 | `Betriebszeit MFW` | `h` |
| 9 | `Einschalt-stellen` | `St` |
| 10 | `Handein-schalter` | `St` |
| 11 | `Baustellen-länge` | `m` |
| 12 | `Sh2 - Scheiben` | `St` |
| 13 | `Warngeber` | `St` |
| 14 | `Bemerkungen` | |

La quinzième colonne est la signature : `Meine Angaben sind vollständig und richtig`, puis `Unterschrift Mitarbeiter`. Sur l'exemple manuscrit, elle est VIDE sur les huit lignes remplies, alors que c'est la colonne qui porte l'attestation du salarié.

### 2.4 Combien de lignes sont imprimées

Le prompt annonçait dix. Vérifié, et c'est exact : les rangs `1` à `10` sont imprimés sur le gabarit vierge comme sur l'exemple manuscrit. Huit sont remplis sur Groß-Gerau, les rangs 9 et 10 restent vides. Les classeurs Excel, eux, n'offrent que neuf rangs utiles, des lignes 12 à 20.

### 2.5 AAR, SAP, IH, lieu et mesure

`zur AAR Nummer` et `zur SAP / IH-Nummer` sont deux cases distinctes, superposées dans le même bloc. `SAP` et `IH` partagent UNE seule case, séparés par une barre oblique : le formulaire attend l'un OU l'autre, pas les deux. Les valeurs observées sont à neuf chiffres, `133356869` sur le manuscrit et `133434563` dans un classeur.

Le lieu et la mesure sont éclatés sur quatre cases qu'il ne faut pas confondre. `Baumaßnahme` est la nature des travaux, `Ort / Strecke, km` est la localisation avec le numéro de ligne et le kilomètre, `Bahnstelle` et `Rahmenkostenstelle` sont deux imputations restées vides partout, et `interne Nr. / Objektnr.` porte une référence de la forme trois chiffres, la lettre B, quatre chiffres, comme `546B0537`, `546B0840`, `516B0724`, `516B0761`.

### 2.6 WFM et matériel

Aucune colonne du gabarit FWD ne s'appelle `WFM`. Le bloc de six colonnes techniques s'ouvre sur `Betriebszeit MFW`, exprimée en heures. Si le terme `WFM` a été employé ailleurs, il désigne probablement `MFW`, mais ce n'est pas établi et ce relevé ne le tranche pas : inconnu. Pour le savoir, il faudrait la définition de `MFW` par le donneur d'ordre ou un exemplaire où la case est remplie.

Le matériel FWD est donc compté en unités dans six colonnes chiffrées, alors que le matériel InfraGO l'est dans six colonnes d'un autre jeu. Les deux jeux ne se recouvrent que sur `Sh2`.

| Colonne FWD | Colonne InfraGO équivalente |
|---|---|
| `Sh2 - Scheiben` | `Sh2` |
| `Warngeber` | `WGH`, soit `Warnsignalgeber`, correspondance PROBABLE mais non prouvée |
| `Betriebszeit MFW` | aucune |
| `Einschalt-stellen` | aucune |
| `Handein-schalter` | aucune |
| `Baustellen-länge` | aucune |
| aucune | `GSMR` |
| aucune | `EG`, `Erdungsgarnitur` |
| aucune | `EB`, `Erdungsbesteck` |
| aucune | `PKW / km` |

Dans la pratique observée, ces colonnes ne sont presque pas utilisées. Sur Groß-Gerau, seules deux cases sont remplies, `Handein-schalter` à `04` et `Warngeber` à `04`, toutes deux sur la ligne 1 uniquement. Le reste du matériel part en texte libre dans `Bemerkungen` : `60 m`, `ATWS.`, et dans les classeurs `5 SH2`, `ATWS 60m Auto`, `FA 60M`, `1 x Erdungsgarnitur`, `ZMP Einweisung`. La longueur de chantier est écrite `60 m` en remarque alors qu'il existe une colonne `Baustellen-länge` en mètres.

### 2.7 Champs de même nom, sens différent

| Nom | Sens sur FWD | Sens sur InfraGO |
|---|---|---|
| `Datum` | UNE date, dans l'en-tête, celle du jour couvert par la feuille | une date par LIGNE de personnel, dans le tableau |
| `Bemerkungen` | fourre-tout où atterrit le matériel faute de colonnes utilisées | champ libre, vide dans l'exemple |
| `Pause` | `Std./Min`, colonne du tableau, remplie par le Sakra | `Min.`, colonne du tableau, remplie par le Sakra, même sens |
| `Arbeitszeit` | un seul bloc, `von` / `bis` / `Pause` | DEUX blocs : le réel du chantier, puis un second bloc réservé au bureau |
| lettre de fonction | légende FWD de douze lettres | légende InfraGO de quatorze lettres, partiellement contradictoire, voir §3 |

### 2.8 Ce que les deux classeurs Excel « comment remplir » contiennent vraiment

Ce ne sont PAS le formulaire FWD. Ce sont des feuilles Josan à six colonnes, `B` à `G`, qui résument le formulaire et en perdent une partie.

| Cellule | Intitulé du classeur |
|---|---|
| `B11` | `Tag Datum / Abkürz` |
| `C11` | `MA (Name, Vorname) in Druckbuchstaben` |
| `D11` | `beschäftigt als` |
| `E11` | `Von                  Bis                Pause` |
| `F11` | `Bemerkungen` |
| `G11` | `Meine Angaben sind vollständig und richtig Unterschrift Mitarbeiter` |

Trois écarts par rapport au formulaire officiel. La colonne `Personalnummer` a DISPARU. Les six colonnes techniques ont DISPARU. Les trois valeurs `Von`, `Bis` et `Pause` sont écrasées dans UNE seule cellule, sous la forme `22:00 - 06:30 Uhr / 30min`, ce qui interdit tout calcul et toute reprise automatique.

---

## 3. Les codes de rôle

### 3.1 Les codifications relevées, telles quelles

Légende imprimée au pied du gabarit FWD, sous le titre `Legende (beschäftigt als)`, douze lettres.

| Lettre | Libellé FWD |
|---|---|
| `A` | `Sicherungsposten / Absperrposten` |
| `C` | `Sicherungsaufsicht` |
| `G` | `Helfer im Bahnbetrieb` |
| `H` | `Arbeiter` |
| `K` | `Bahnübergangsposten` |
| `L` | `Hilfsposten` |
| `M` | `Bahnerder` |
| `O` | `Schaltantragsteller` |
| `U` | `AWS - Bediener` |
| `W` | `AWS - Monteur` |
| `X` | `Planprüfer` |
| `Z` | `Projektant / Techn. Zentrale Funktionsabnahmeberechtigter` |

Légende du gabarit InfraGO, quatorze lettres, cellules `K44` à `P47` et `T44` à `T45`.

| Lettre | Libellé InfraGO |
|---|---|
| `A` | `Sipo` |
| `C` | `Sakra` |
| `D` | `Azf` |
| `F` | `HIB` |
| `H` | `Arbeiter` |
| `K` | `BüP` |
| `L` | `HBüP` |
| `M` | `Bahnerder` |
| `O` | `SAS` |
| `P` | `Räumkraft` |
| `Q` | `Monteur Lf-Signale` |
| `U` | `Bediener ATWS` |
| `V` | `HFE-Bediener ATWS` |
| `W` | `ServiceTechniker` |

### 3.2 Trois faits gênants, mesurés

Premier fait. Trois lettres portent des sens DIFFÉRENTS sur les deux imprimés.

| Lettre | FWD | InfraGO | Verdict |
|---|---|---|---|
| `O` | `Schaltantragsteller` | `SAS`, soit Sakra Selbstsicherung | contradiction franche |
| `L` | `Hilfsposten` | `HBüP`, soit Hilfs-Bahnübergangsposten | voisins, pas identiques |
| `W` | `AWS - Monteur` | `ServiceTechniker` | contradiction franche |

Deuxième fait. Les classeurs FWD de la maison utilisent des lettres qui ne figurent PAS dans la légende FWD. Le relevé exhaustif de la colonne `beschäftigt als` sur les soixante et une feuilles des deux classeurs donne : `A` 8 fois, `C` 48, `C/U` 8, `F` 108, `G` 10, `H` 6, `K` 118, `M` 6, `O` 4, `U` 8, `V` 14. Or `F` et `V` n'existent pas dans la légende FWD : ce sont des lettres InfraGO. Les deux codifications ont donc déjà été mélangées, et `F` est la deuxième lettre la plus employée. Une seule feuille porte une note de légende maison, `Aschaffenburg A644661_09-12.03!C25`, qui dit `V: HFE`.

Troisième fait. Sur l'exemple manuscrit Groß-Gerau, l'équipe a rempli à la main la ligne vierge de la légende imprimée pour y ajouter `V. = Handferneinschalter`, lecture la plus probable de l'écriture manuscrite. L'imprimé FWD ne connaît pas `V` ; l'équipe a donc inventé son entrée sur le document officiel, ce qui confirme que le besoin existe et que la codification FWD ne le couvre pas.

### 3.3 Table de correspondance, code JOSAN vers code du modèle FWD

Catalogue officiel JOSAN : `src/lib/funktionen.js`, tableau `EINGEBAUT`, treize lignes de `100` à `425`. Elles ne se suppriment pas depuis l'écran. Le même fichier permet d'ajouter des fonctions maison, qui exigent elles aussi un code à trois chiffres.

| Code JOSAN | Sigle | Nom | Code FWD | Sûreté | Code InfraGO |
|---|---|---|---|---|---|
| `100` | `SI` | Sicherungsposten | `A` | sûr | `A` |
| `150` | `SA` | Sakra | `C` | sûr | `C` |
| `175` | `SA W` | Sakra Weiche | AUCUN | impossible | AUCUN |
| `200` | `ARB` | Arbeiter | `H` | sûr | `H` |
| `225` | `ARB W` | Arbeiter Weiche | AUCUN | impossible | AUCUN |
| `250` | `BE` | Bahnerder | `M` | sûr | `M` |
| `275` | `MO LF` | Monteur / Lokführer | AUCUN | impossible | `Q` à confirmer |
| `300` | `SAS` | Sakra Selbstsicherung | AUCUN | impossible | `O` |
| `325` | `BÜP` | Bahnübergangsposten | `K` | sûr | `K` |
| `350` | `HBÜP` | Hilfs-Bahnübergangsposten | `L` à confirmer | incertain | `L` |
| `375` | `HIB` | Hilfsbediener | `G` à confirmer | incertain | `F` |
| `400` | `ATWS B` | ATWS-Bediener | `U` | sûr | `U` |
| `425` | `WS HFE` | Weichenschließer / HFE | AUCUN | impossible | `V` |

Bilan côté FWD sur treize codes : six rapprochements sûrs, deux incertains, cinq impossibles.
Bilan côté InfraGO sur treize codes : dix rapprochements sûrs, un incertain, deux impossibles.

### 3.4 Les lignes que je ne peux PAS rapprocher, et pourquoi

`175 SA W` et `225 ARB W`. Ni l'un ni l'autre imprimé ne distingue la variante Weiche. Écrire `C` pour `175` ferait disparaître l'aiguillage du justificatif, et le supplément de fonction attaché au code `175` ne serait plus justifiable devant le client.

`275 MO LF`. Le FWD a `W = AWS - Monteur`, qui est le monteur du système d'alerte, pas un Lokführer. L'InfraGO a `Q = Monteur Lf-Signale`, qui est plus proche mais dont l'abréviation `Lf` n'est pas établie comme signifiant Lokführer. Deux hypothèses, aucune preuve.

`300 SAS`. L'InfraGO dit `O: SAS` et le FWD dit `O = Schaltantragsteller`. La même lettre porte deux métiers. Écrire `O` sur un FWD pour un Sakra Selbstsicherung déclarerait au client un demandeur de mise hors tension. C'est le rapprochement le plus dangereux du lot, et il doit être refusé.

`350 HBÜP` vers `L`. Le FWD dit `Hilfsposten`, sans la mention Bahnübergang. Un Hilfsposten générique n'est pas forcément un Hilfs-Bahnübergangsposten.

`375 HIB` vers `G`. JOSAN nomme `375` `Hilfsbediener`. Le FWD `G` est `Helfer im Bahnbetrieb`, dont l'abréviation usuelle donne aussi `HiB`. L'InfraGO, lui, place `F: HIB`. Deux lettres candidates, deux libellés qui ne disent pas la même chose.

`425 WS HFE`. Aucune lettre imprimée sur le FWD. La lettre `V` est employée quatorze fois dans les classeurs et a été ajoutée à la main sur un document officiel, mais elle n'a aucune valeur contractuelle tant que le donneur d'ordre ne l'a pas reconnue.

Règle qui en découle, et qui doit être appliquée sans exception : un code JOSAN sans correspondance ÉTABLIE bloque la finalisation du Leistungsnachweis. Il ne se devine pas, il ne se rapproche pas de la ligne « la plus proche », et il ne s'écrit pas en blanc. Le document reste en attente et la ligne entre dans la liste « à compléter ».

### 3.5 La double fonction se transporte déjà

Les classeurs FWD écrivent `C/U` huit fois, et le manuscrit Groß-Gerau porte `V/W` sur sa ligne 4. JOSAN connaît cette écriture : `funktionKurz` et `funktionenTeilen` dans `src/lib/funktionen.js` produisent et découpent la forme `SA/BE`, et l'Einsatz porte `funktion` et `zweitfunktion` depuis `src/lib/woche.js`. La règle de paie est écrite noir sur blanc dans le même fichier : seule la PREMIÈRE fonction compte pour le Lohn, les deux s'affichent. La barre oblique des deux imprimés se remplit donc directement, à condition que les deux codes aient chacun leur correspondance.

---

## 4. Les deux matrices de remplissage

Les sources JOSAN citées ci-dessous ont toutes été lues. L'Einsatz est construit par `weekEinsaetze` dans `src/lib/woche.js` et porte notamment `name`, `funktion`, `zweitfunktion`, `von`, `bis`, `net`, `baustelle`, `kunde`, `anr`, `tp`, `ap`, `pnr`, `shareId`, `sap`.

Règle de fer sur les quatre numéros, telle que l'écran la pose dans `src/legacy/App.jsx` lignes 6167 et 6190 à 6198.

| Champ JOSAN | Libellé à l'écran | Portée |
|---|---|---|
| `D.anr` | `A-Nr.` | tous clients |
| `D.pnr` | `Projekt-Nr.` | tous clients, InfraGO, Leonhard Weiss et les autres |
| `D.shareId` | `Share-ID (FWD)` | projets Fahrwegdienst uniquement |
| `D.sap` | `SAP-Nr. (FWD)` | projets Fahrwegdienst uniquement |

Ce sont QUATRE champs distincts. Ils ne se substituent jamais l'un à l'autre.

Règle de fer sur les heures : l'autorité unique de la substitution est `istEinsatz` dans `src/lib/lohn.js`. Le réel constaté ne remplace le prévu QUE si l'enregistrement `state:ist` porte `st === "ok"` avec un `von` et un `bis` exploitables. Sinon le plan est rendu tel quel. Toute valeur issue du prévu doit donc être marquée `geplant` sur un brouillon, et un brouillon marqué `geplant` ne se transmet pas au client.

Règle de fer sur le matériel : dans `src/modules/material/repository.js`, un mouvement a pour type `ausgabe` ou `rueckgabe`. Il n'existe AUCUN type `verbrauch`. Une `ausgabe` est une sortie de stock vers un chantier, pas une consommation constatée. La consommation confirmée doit donc se déduire, et cette déduction n'est aujourd'hui écrite nulle part.

### 4.1 Matrice InfraGO

| Champ du modèle (intitulé exact) | Source JOSAN (fichier et fonction, ou « aucune ») | Règle | Que faire si absent |
|---|---|---|---|
| `Leistungsnachweis - Nr.:` | aucune | JOSAN porte `b.rechnr`, qui est un numéro de FACTURE, et `boxKey` dans `src/modules/ln/management.js`, qui est une clé technique. Ni l'un ni l'autre n'est un numéro de Leistungsnachweis | BLANC, et entrée dans « à compléter ». Ne jamais recopier le `475` de l'exemple |
| `Monat` | calculé depuis `dayDate(week.monday, e.tag)`, `src/lib/woche.js` | mois du premier jour de la période couverte, sur deux chiffres | impossible sans date, la ligne ne peut pas exister |
| `Jahr` | calculé, même source | quatre chiffres | idem |
| `Objekt-Nr.:` | aucune | ne PAS y mettre `pnr` ni `anr` ni `sap` ni `shareId` | BLANC, « à compléter » |
| `Auftraggeber:` | `D.kunde`, `src/lib/woche.js#weekEinsaetze` | le client du Kasten, tel que saisi | BLANC, « à compléter » |
| `Projekt:` | `D.anr`, même source | l'exemple y porte `A639419`, donc l'A-Nr. Correspondance PROBABLE, un seul exemple l'atteste | BLANC, « à compléter » |
| `Einsatzort:` | `b.titles[d]`, et `b.addr` pour l'adresse, `src/lib/woche.js` | le titre du chantier du jour, repli sur le premier titre non vide | BLANC, « à compléter » |
| `Projekt-Nr.:` | `D.pnr`, même source | jamais `D.anr` | BLANC, « à compléter ». L'exemple Lohr am Main le laisse vide, ce n'est donc pas bloquant côté client |
| `Datum, Unterschrift:` côté SAKRA | date : `src/modules/ln/logic.js`, date d'acceptation du LN. Signature : aucune | la signature manuscrite n'existe pas dans JOSAN | BLANC pour la signature, toujours |
| `Firma  und Name des SAKRA in Blockschrift:` | `lnBaustellenboxen().sakra`, `src/modules/ln/management.js`, plus la raison sociale fixe | le Sakra désigné de la box, premier trouvé par ordre de jour | BLANC, « à compléter » |
| `Datum, Unterschrift:` côté Auftraggeber | aucune | validation client, hors système | toujours BLANC |
| `Firma  und Name des Auftraggebers in Blockschrift:` | aucune | idem | toujours BLANC |
| `Nr` | calculé | numérotation séquentielle de la ligne, de 1 à 12 ou 15 selon la version du gabarit | sans objet |
| `Name / Mitarbeiter` | `e.name`, `src/lib/woche.js#weekEinsaetze` | `e.name` vaut `abgerechnet` s'il existe, sinon `gemeldet` | une ligne sans nom n'est pas produite du tout |
| `Datum` | `dayDate(week.monday, e.tag)` | une date par LIGNE | la ligne ne peut pas exister |
| `Tag` | calculé depuis la même date | abréviation `MO` à `SO`, selon la légende du pied | idem |
| `Arbeitszeit` `von` | `istEinsatz(e, ist[e.id]).e.von`, `src/lib/lohn.js` | le réel tranché, sinon le prévu marqué `geplant` | BLANC, « à compléter » |
| `Arbeitszeit` `bis` | même source | idem | BLANC, « à compléter » |
| `Arbeitszeit` `Pause` | `pauseMinFor(brut)`, `src/lib/lohn.js`, règle réglable dans les Stammdaten | ATTENTION, voir §6 : la règle par défaut de JOSAN ne donne PAS la valeur de l'exemple | BLANC, « à compléter » |
| `Tätigkeit` | `funktionsCode(e.funktion)` puis la table §3.3, colonne InfraGO | double fonction écrite avec une barre oblique, première fonction en tête | code sans correspondance : BLANC et BLOCAGE de la finalisation |
| `GSMR` | `MATERIAL_STAMMDATEN`, entrée `std-gmsr` nommée `GMSR`, `src/modules/material/logic.js` | consommation CONFIRMÉE seulement. ATTENTION, JOSAN écrit `GMSR` et l'imprimé écrit `GSMR` | BLANC, « à compléter » |
| `WGH` | aucune, `Warnsignalgeber` n'est pas au catalogue | ne pas y mettre `Mehrklangsignalhorn` sans décision | BLANC, « à compléter » |
| `EG` | `MATERIAL_STAMMDATEN`, entrée `std-erdungsgarnitur` | consommation confirmée | BLANC, « à compléter » |
| `EB` | aucune, `Erdungsbesteck` n'est pas au catalogue | | BLANC, « à compléter » |
| `Sh2` | `MATERIAL_STAMMDATEN`, entrée `std-sh2-scheibe` nommée `SH2 Scheibe` | consommation confirmée, en pièces | BLANC, « à compléter » |
| `PKW / km` | aucune | le module Kraftstoff existe mais aucun kilométrage par Einsatz n'a été trouvé | BLANC, « à compléter » |
| `SVS` | aucune | zone `*** Im Büro auszufüllen!!! ***`. Sens du sigle inconnu | toujours BLANC pour le Sakra |
| `NK` | aucune | idem. Entre dans `LE = NK + ÜZ` | toujours BLANC pour le Sakra |
| `ÜZ` | aucune | idem. Entre dans `LE` | toujours BLANC pour le Sakra |
| `NZ` | aucune. `zuschlaegeFuer` dans `src/lib/lohn.js` calcule des majorations, mais rien ne prouve que `NZ` soit la même grandeur | idem | toujours BLANC pour le Sakra |
| `SZ` | aucune, même remarque | idem | toujours BLANC pour le Sakra |
| `FZ` | aucune, même remarque | idem | toujours BLANC pour le Sakra |
| `Bemerkungen` | aucune structurée | champ libre. Ne JAMAIS y déverser du matériel que le modèle sait compter en colonne | BLANC |
| `SUMME` | calculé | somme des colonnes de la zone bureau, établie au bureau | BLANC pour le Sakra |

### 4.2 Matrice FWD

| Champ du modèle (intitulé exact) | Source JOSAN (fichier et fonction, ou « aucune ») | Règle | Que faire si absent |
|---|---|---|---|
| `Tagesnachweis/-Protokoll Personal` `Nr.` | aucune | numéro propre au carnet FWD, sept chiffres sur l'exemple | BLANC, « à compléter » |
| `zur AAR Nummer` | inconnue | `D.anr` est le candidat, mais les deux exemples laissent la case VIDE et écrivent l'A-Nr. dans `Baumaßnahme`. À mesurer sur un exemplaire où la case est remplie | BLANC, « à compléter », jamais deviné |
| `zur SAP / IH-Nummer` | `D.sap`, `src/lib/woche.js`, libellé écran `SAP-Nr. (FWD)` | jamais `D.anr`, jamais `D.pnr`, jamais `D.shareId` | BLANC, « à compléter » |
| `Bahnstelle` | aucune | | BLANC, « à compléter » |
| `Rahmenkostenstelle` | aucune | | BLANC, « à compléter » |
| `Bündelmaßnahme zu:` | inconnue | les classeurs y mettent douze chiffres, le manuscrit `MZ-15146`. `D.shareId` est un candidat non vérifié | BLANC, « à compléter » |
| `Baumaßnahme` | `b.titles[d]`, `src/lib/woche.js`, et en pratique `D.anr` accolé | les deux exemples écrivent la nature des travaux PUIS l'A-Nr. dans la même case | BLANC, « à compléter » |
| `Monat / Jahr der Ausführung` | calculé depuis `dayDate(week.monday, e.tag)` | six cases, format MMAAAA, sans séparateur | impossible sans date |
| `interne Nr. / Objektnr.` | aucune | format observé : trois chiffres, `B`, quatre chiffres | BLANC, « à compléter » |
| `Ort / Strecke, km` | `b.addr`, `src/lib/woche.js` | le numéro de ligne et le kilomètre ne sont PAS modélisés dans JOSAN, seule l'adresse l'est | BLANC, « à compléter » |
| `Datum` | `dayDate(week.monday, e.tag)` | UNE date pour toute la feuille. Une feuille couvre UN jour | impossible sans date |
| `Auftragnehmer / Beauftragter des Auftragnehmers` | raison sociale fixe de la maison | constante | sans objet |
| `Auftraggeber` `sachl. richtig` | aucune | signature client | toujours BLANC |
| `OE, Datum` | aucune | date de contreseing client | toujours BLANC |
| `Name in Druckbuchstaben` | aucune | nom du signataire client, en capitales | toujours BLANC |
| `Unterschrift, Funktion` | aucune | | toujours BLANC |
| `Firmenintern geprüft; sachlich richtig` `Datum` | aucune | contrôle interne Josan, vide sur l'exemple | BLANC |
| `Unterschrift Vorgesetzter` | aucune | | toujours BLANC |
| `Tag` `Datum /` `Abkürz.` | calculé depuis `dayDate` | l'écriture varie : `So` seul sur le manuscrit, `MO. 09` dans les classeurs. Choisir UNE écriture et s'y tenir | impossible sans date |
| `Mitarbeiter` `(Name, Vorname)` `in Druckbuchstaben` | `e.name`, `src/lib/woche.js#weekEinsaetze` | l'imprimé exige les CAPITALES et l'ordre Nom puis Prénom. Les classeurs mélangent les deux ordres | pas de ligne sans nom |
| `Personalnummer` | `personalnr` de la fiche Mitarbeiter, `src/lib/stammdaten.js` | le champ EXISTE dans JOSAN, contrairement à ce que les classeurs laissent croire | BLANC, « à compléter » |
| `beschäftigt als` | `funktionsCode(e.funktion)` puis la table §3.3, colonne FWD | double fonction avec une barre oblique. Sept codes JOSAN sur treize n'ont pas de correspondance sûre | code sans correspondance : BLANC et BLOCAGE de la finalisation |
| `Arbeitszeit` `von` `Uhrzeit` | `istEinsatz(e, ist[e.id]).e.von`, `src/lib/lohn.js` | réel tranché, sinon prévu marqué `geplant` | BLANC, « à compléter » |
| `Arbeitszeit` `bis` `Uhrzeit` | même source | idem | BLANC, « à compléter » |
| `Arbeitszeit` `Pause` `Std./Min` | `pauseMinFor(brut)`, `src/lib/lohn.js` | voir §6, la règle par défaut diverge de l'exemple InfraGO | BLANC, « à compléter » |
| `Betriebszeit MFW` `h` | aucune | unité en heures | BLANC, « à compléter » |
| `Einschalt-stellen` `St` | aucune | unité en pièces | BLANC, « à compléter » |
| `Handein-schalter` `St` | aucune | rempli à `04` sur la seule ligne 1 de l'exemple | BLANC, « à compléter » |
| `Baustellen-länge` `m` | aucune | l'exemple écrit `60 m` en remarque au lieu d'utiliser cette colonne | BLANC, « à compléter » |
| `Sh2 - Scheiben` `St` | `MATERIAL_STAMMDATEN`, entrée `std-sh2-scheibe`, `src/modules/material/logic.js` | consommation CONFIRMÉE seulement, jamais une simple `ausgabe` | BLANC, « à compléter » |
| `Warngeber` `St` | aucune | rempli à `04` sur la seule ligne 1 de l'exemple | BLANC, « à compléter » |
| `Bemerkungen` | aucune structurée | ne pas y déverser ce que les six colonnes savent compter | BLANC |
| `Meine Angaben sind vollständig und richtig` `Unterschrift Mitarbeiter` | aucune | attestation manuscrite du salarié, vide sur les huit lignes de l'exemple | toujours BLANC |

---

## 5. Les cas qui cassent la mise en page

### 5.1 Un service 21:00 à 09:45 se termine le LENDEMAIN

Ce que l'exemple Lohr am Main en fait. La ligne 1 porte `SO` dans `Tag`, `13` dans `Datum`, `21:00` dans `von`, `09:45` dans `bis`, `45` dans `Pause`. Il n'y a NI seconde date, NI marque `+1`, NI seconde ligne, NI astérisque. Le passage de minuit est entièrement implicite dans la zone du Sakra.

Le lendemain apparaît en revanche dans la zone bureau, et c'est là que la mesure a été faite en rattachant chaque valeur au centre de sa colonne.

| Colonne bureau | Valeur portée par les neuf lignes |
|---|---|
| `SVS` | `10,00` |
| `NK` | `1,00` |
| `ÜZ` | vide |
| `NZ` | `6,50` |
| `SZ` | `3,00` |
| `FZ` | vide |

La valeur `3,00` en `SZ` correspond exactement aux trois heures de 21:00 à minuit, qui sont les seules heures tombant le dimanche 13. Le bureau a donc bien séparé les deux journées civiles, mais dans SA zone, pas dans celle du chantier. Cela dit, la signification des six sigles n'est pas écrite sur le document et reste INCONNUE : seul `LE = NK + ÜZ` est défini par la légende. Pour la connaître, il faudrait la consigne de remplissage du bureau ou le contrat cadre.

Ce que l'exemple FWD en fait. Le manuscrit Groß-Gerau porte `So`, `22:00`, `06:30`, `30`, sans aucune date ni marque de lendemain, et la colonne `Tag Datum / Abkürz.` n'y contient même pas le quantième. Les classeurs écrivent `MO. 09` et `22:00 - 05:30 Uhr / 30min`, donc le jour de DÉBUT seulement. Les deux modèles se comportent pareil : le service de nuit s'écrit sur UNE ligne, datée du jour de début.

Ce que JOSAN sait déjà en faire. `netMinutes` dans `src/lib/lohn.js` ajoute un tour d'horloge quand `bis` est inférieur à `von`, ligne 693 : `let d=b-a;if(d===0)return 0;if(d<0)d+=1440;`. `spanneMinuten` dans `src/modules/durchfuehrung/differenz.js` fait le même geste et son commentaire le dit explicitement, le service de nuit passe minuit, sinon `21:00 → 05:00` vaudrait moins seize heures. La garde `echteUhrzeit` accepte `24:00` comme minuit de fin. Enfin un banc porte le nom de la règle d'imputation : `src/modules/lohn/__tests__/agenten-e35-die-nacht-gehoert-dem-monat-ihres-datums.test.js`, la nuit appartient au mois de sa date, c'est-à-dire au jour de DÉBUT.

Conclusion : la règle JOSAN et la règle des deux imprimés coïncident déjà. Une ligne, la date de début, l'heure de fin plus petite que l'heure de début. Aucune adaptation de mise en page n'est nécessaire pour le service de nuit lui-même.

Ce qui reste ouvert, en revanche, c'est la pause. Pour 21:00 à 09:45, la durée brute est de 12 h 45. La règle de pause par défaut de JOSAN, `PAUSENREGEL` dans `src/lib/lohn.js` ligne 614, vaut `[{h:5,min:30},{h:9,min:45},{h:10,min:60}]`, et `pauseMinFor` retient le dernier palier atteint, donc SOIXANTE minutes. Le document imprime QUARANTE-CINQ. Il y a quinze minutes d'écart sur une pièce contractuelle. Ou bien la maison a réglé une autre règle dans les Stammdaten, ou bien la pause du Leistungsnachweis est une valeur déclarée qui ne se calcule pas. Inconnu. Pour trancher, il faudrait lire la `pausenregel` effectivement enregistrée en production et la comparer à plusieurs Leistungsnachweise acceptés.

### 5.2 Vingt salariés sur trois jours

Soixante lignes de personnel à produire, puisque chaque ligne porte une personne et un jour. Les deux modèles imposent des choses différentes.

| Question | InfraGO | FWD |
|---|---|---|
| Lignes imprimées | 12 sur le gabarit fourni, 15 sur l'exemple fourni, divergence non résolue | 10 sur le gabarit et sur l'exemple manuscrit, 9 utiles dans les classeurs |
| Feuilles nécessaires | 5 feuilles à 12 lignes, ou 4 feuilles à 15 lignes | 6 feuilles au minimum, mais voir la ligne suivante |
| Découpage imposé par l'en-tête | aucun, l'en-tête porte `Monat` et `Jahr`, la période tient sur une feuille si les lignes suffisent | l'en-tête porte UN `Datum`. Il faut donc au moins une feuille PAR JOUR, soit 3 jours fois 2 feuilles de 10 lignes, soit 6 feuilles |
| En-tête répété | oui, intégralement, les 12 champs sur chaque feuille | oui, intégralement, les 12 champs de gestion sur chaque feuille |
| Numéro de document | `Leistungsnachweis - Nr.:` : faut-il un numéro par feuille ou un numéro pour la liasse ? INCONNU | `Nr.` : chaque exemplaire du carnet porte son propre numéro, donc un par feuille |
| Zone de signature répétée | oui, les deux blocs `Sachlich richtig` sont dans l'en-tête et se répètent. Le SAKRA et le client signent donc 4 ou 5 fois | oui, et en plus chaque LIGNE porte sa propre `Unterschrift Mitarbeiter`, soit 60 signatures individuelles |
| Ajouter des lignes | possible dans le classeur Excel, mais cela déplace la légende du pied, qui commence en ligne 41 | impossible, le PDF est un imprimé à dix rangs |
| Ventilation des exemplaires | non gérée par le document | `Original` au client, `Niederlassung FWD`, `1. Kopie AZE`, `2. Kopie Auftraggeber`, donc 4 exemplaires fois 6 feuilles |

Le point le plus coûteux est la colonne `Unterschrift Mitarbeiter` du FWD. Elle exige une signature manuscrite par ligne, donc soixante signatures pour ce cas. JOSAN ne porte aucune signature manuscrite. L'exemple manuscrit Groß-Gerau laisse d'ailleurs cette colonne entièrement vide sur ses huit lignes, ce qui suggère une pratique tolérée, mais une pratique n'est pas une règle.

---

## 6. Ce qui a été trouvé dans JOSAN, et ce qui manque

### 6.1 Ce qui est déjà là

| Besoin des modèles | Où c'est dans JOSAN |
|---|---|
| Quatre numéros distincts | `src/lib/woche.js`, champs `anr`, `pnr`, `shareId`, `sap` du jour, portés jusqu'à l'Einsatz. Libellés à l'écran dans `src/legacy/App.jsx` lignes 6167 et 6190 à 6198 |
| Nom du salarié | `src/lib/woche.js#weekEinsaetze`, `e.name` égale `abgerechnet` sinon `gemeldet` |
| Numéro de personnel | `src/lib/stammdaten.js`, champ `personalnr` de la fiche Mitarbeiter |
| Fonction et seconde fonction | `src/lib/funktionen.js` et `src/lib/woche.js`, `funktion` et `zweitfunktion` |
| Heures réelles contre prévues | `src/lib/lohn.js#istEinsatz` et `src/modules/durchfuehrung/differenz.js#istAbweichung` |
| Passage de minuit | `src/lib/lohn.js#netMinutes` et `src/modules/durchfuehrung/differenz.js#spanneMinuten` |
| Pause | `src/lib/lohn.js#pauseMinFor`, réglable dans les Stammdaten |
| Chantier et période | `src/modules/ln/management.js#lnBaustellenboxen`, qui rend `title`, `kunde`, `anr`, `von`, `bis`, `team`, `teamFns`, `sakra`, `ap` |
| Sakra désigné | même fonction, champ `sakra`, plus `istSakra` dans `src/lib/funktionen.js` |
| Trois matériels des imprimés | `src/modules/material/logic.js`, `MATERIAL_STAMMDATEN` : `std-erdungsgarnitur`, `std-sh2-scheibe`, `std-gmsr` |

### 6.2 Ce qui manque, et qui doit rester BLANC

Aucune source JOSAN pour : `Leistungsnachweis - Nr.`, `Objekt-Nr.`, `Bahnstelle`, `Rahmenkostenstelle`, `Bündelmaßnahme zu`, `interne Nr. / Objektnr.`, `Betriebszeit MFW`, `Einschaltstellen`, `Handeinschalter`, `Baustellenlänge`, `Warngeber`, `WGH`, `EB`, `PKW / km`, `SVS`, `NK`, `ÜZ`, `NZ`, `SZ`, `FZ`, et toutes les signatures.

Comptage vérifié par recherche sur `src/`, hors traductions automatiques et hors bancs : `Bahnstelle` 0 occurrence, `Rahmenkostenstelle` 0, `Bündelmaßnahme` 0, `Baumaßnahme` 0, `Objektnr` 0, `Handeinschalter` 0, `Einschaltstelle` 0, `Baustellenlänge` 0, `Warngeber` 0, `GSMR` 0, `Erdungsbesteck` 0. Les seules présences sont `Erdungsgarnitur` et `Sh2`, dans le catalogue matériel.

### 6.3 Le trou de la consommation confirmée

La règle exige que le matériel vienne d'une consommation CONFIRMÉE. `src/modules/material/repository.js#bewegungBuchen` n'accepte que `ausgabe` et `rueckgabe`, et `MAT_BEWEGUNG_TYP` le confirme dans `src/modules/material/logic.js` ligne 681. Une `ausgabe` exige une baustelle et un `empfaenger`, mais elle reste une SORTIE DE STOCK. Une `rueckgabe` passe par un contrôle, `offeneRueckgabeMenge` mesurant ce qui est encore en attente. Il n'existe aucun type `verbrauch` ni aucun drapeau de consommation constatée.

Conséquence directe : aujourd'hui, remplir `Sh2` ou `EG` depuis JOSAN reviendrait à recopier une sortie de stock, ce que la règle de fer interdit. Les colonnes matériel doivent donc rester BLANCHES tant que la notion de consommation confirmée n'existe pas.

---

## 7. Bilan chiffré

| Modèle | Champs relevés | Avec une source JOSAN | Sans source |
|---|---|---|---|
| InfraGO | 34 | 19, dont plusieurs partielles | 15 |
| FWD | 32 | 14, dont plusieurs partielles | 18 |

| Table des codes de rôle | Sûrs | Incertains | Impossibles |
|---|---|---|---|
| JOSAN vers FWD, sur 13 codes | 6 | 2 | 5 |
| JOSAN vers InfraGO, sur 13 codes | 10 | 1 | 2 |

---

## Ce qui reste à trancher par le propriétaire

1. Les cinq codes JOSAN sans correspondance FWD. `175 SA W`, `225 ARB W`, `275 MO LF`, `300 SAS` et `425 WS HFE` n'ont aucune lettre sûre sur l'imprimé FWD. Tant que ces cinq lignes ne sont pas tranchées, aucun Leistungsnachweis FWD portant l'une de ces fonctions ne peut être finalisé. Faut-il les faire reconnaître par DB Fahrwegdienste, ou les rabattre sur une lettre existante en acceptant la perte d'information ?

2. La lettre `O`. Elle vaut `SAS` sur InfraGO et `Schaltantragsteller` sur FWD. Écrire `O` sur un FWD pour un `300 SAS` déclarerait au client un autre métier. Confirmez que le rapprochement `300 → O` reste INTERDIT côté FWD.

3. Les lettres `F` et `V` dans les classeurs FWD de la maison. Elles n'existent pas dans la légende FWD, et `F` est la deuxième lettre la plus employée, 108 fois. Faut-il corriger les classeurs, ou faire reconnaître ces deux lettres par le donneur d'ordre ?

4. Le nombre de lignes du gabarit InfraGO. Le fichier `Vorlage LNW _Infrago-Josan_leer.xls` en a douze, l'exemple `Lohr am Main_13.09.pdf` en a quinze. Quelle est la version de référence ? Le gabarit fourni ne peut pas produire l'exemple fourni.

5. La pause. Pour 21:00 à 09:45, la règle `PAUSENREGEL` de JOSAN donne 60 minutes et le document imprime 45. Quelle est la règle en vigueur, et la pause du Leistungsnachweis se calcule-t-elle ou se déclare-t-elle ?

6. Les six sigles de la zone bureau InfraGO, `SVS`, `NK`, `ÜZ`, `NZ`, `SZ`, `FZ`. Seule la formule `LE = NK + ÜZ` est écrite. Faut-il que JOSAN les alimente un jour, ou cette zone reste-t-elle définitivement hors du système ?

7. `zur AAR Nummer`. Les deux exemples FWD laissent la case vide et écrivent l'A-numéro dans `Baumaßnahme`. Est-ce la pratique voulue, ou une omission ? Si `D.anr` doit y aller, il faut le dire, car c'est aujourd'hui un rapprochement non prouvé.

8. `Bündelmaßnahme zu`. Les classeurs y mettent douze chiffres, le manuscrit une référence `MZ-`. `D.shareId` est-il ce champ, ou un autre ?

9. `Leistungsnachweis - Nr.` sur InfraGO. Numéro par feuille ou numéro pour toute la liasse, et d'où vient-il ? JOSAN ne porte aujourd'hui qu'un numéro de facture, `b.rechnr`, qui est autre chose.

10. La consommation confirmée de matériel. JOSAN ne connaît que `ausgabe` et `rueckgabe`. Faut-il créer une notion de consommation constatée, sans laquelle les colonnes matériel des deux modèles resteront blanches ?

11. La signature du salarié sur le FWD. L'imprimé exige une signature par ligne, soit soixante pour vingt personnes sur trois jours. L'exemple manuscrit les laisse toutes vides. Quelle est la règle ?

12. L'écriture du jour sur le FWD. Le manuscrit écrit `So`, les classeurs écrivent `MO. 09`. Une seule écriture doit être retenue avant tout remplissage automatique.
