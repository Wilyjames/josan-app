# VT-LNS — BILAN DU TEST ALLÉGÉ « Lohn / Nachweis / Statistik »

**05.09.2026 · à blanc · dépôt `josan-app`, branche `v2-socle`**

> **STATUT : PASS AVEC ANOMALIES DOCUMENTÉES.**
> La campagne est allée jusqu'au bout et tient debout : **11 bancs, 256 mesures — 237 vertes et 19 `it.fails`** qui gardent chacune l'assertion de l'attendu, `npx eslint` propre sur tout le territoire, et pas une ligne de l'application écrite : le test **mesure**, il ne répare pas.
> **Deux des neuf critères PASS du §20 ne sont pas tenus par l'application** — ① *Lohn → Nachweis : identique* et ④ *Erlös → Baustelle : correct*. **15 défauts** sont épinglés, dont **2 critiques**.

---

## 0. Comment la preuve a été faite

Aucune sonde SCHIRM, aucun navigateur, aucun serveur local, aucune base réelle. Le monde vit dans `MEM` (`src/lib/storage.js` — `setDemo(true)`, `setGlobalDemo(false)`), les cloches dans le magasin démo (`_resetDemo`), le journal par `verlaufListe`. Le temps est **piloté** (`vi.useFakeTimers({ toFake: ['Date'] })`), jamais contourné : septembre se ferme à l'horloge du 02.10.2026, octobre au 02.11.2026, et le refus « *Ein Monat in der Zukunft wird nicht geschlossen* » est mesuré des deux côtés.

Chaque geste passe par une **porte**, sous le nom d'un acteur (`alsAkteur`, n°159). Trois écritures directes seulement, chacune nommée dans l'en-tête du banc qui la fait, parce qu'aucun repository n'existe en face : `state:finanzen`, `state:nachweis` (le sidecar du Vormonat manuel, traversé par la logique pure `azkMerkSchreiben` — exactement le geste de l'écran) et l'`state:ist` du test transversal §17.

Un défaut trouvé n'est **jamais** réparé dans l'application : le banc garde l'assertion de l'attendu et se déclare `it.fails`. Il est vert tant que le défaut est là ; il rougira le jour où quelqu'un le répare.

| Territoire | Bancs | Mesures | vertes | `it.fails` |
| --- | ---: | ---: | ---: | ---: |
| `welt/` (monde, calendrier, oracle) | 2 | 55 | 49 | 6 |
| `lohn/` (AZK, Abzüge, Klärung, DATEV, Abschluss) | 5 | 82 | 79 | 3 |
| `nachweis/` (les douze Stundenzettel, §11, §12) | 2 | 60 | 56 | 4 |
| `statistik/` (Rentabilität, gestes, §17, §18, §20) | 2 | 59 | 53 | 6 |
| **TOTAL** | **11** | **256** | **237** | **19** |

Les 19 `it.fails` tiennent les 15 défauts : quinze les épinglent une fois chacun, et **quatre les revoient depuis un second angle** — LNS-002 et LNS-004 relus depuis le §11.A du Nachweis, puis les critères ① (qui couvre LNS-002 **et** LNS-004) et ④ (qui couvre LNS-001) du §20. Chaque ligne de `BEFUNDE.jsonl` cite nommément le ou les `it.fails` qui la tiennent ; les 20 citations résolvent toutes vers un titre de test existant, et couvrent exactement les 19.

---

## 1. Les trois questions du cahier, avec leur réponse chiffrée

### Question 1 — « Est-ce que Lohn calcule correctement toutes les situations ? »

**Réponse : oui pour la masse et pour les chaînes, non pour six situations nommées.**

Ce qui tombe **au centime** :

| Ce qui est mesuré | Valeur |
| --- | ---: |
| Lohn de chantier par homme (§8) — NW01 / NW02 / NW03 | **6.800,00 / 5.900,00 / 5.300,00 €** |
| Lohn de chantier par Baustelle (§13) — B01 / B02 / B03 | **8.000,00 / 6.000,00 / 4.000,00 €** |
| Les deux, en centimes, des deux côtés | **1.800.000 ct = 1.800.000 ct** |
| Brutto complet du bulletin (Schichten + absences payées) | 8.080,00 / 6.796,00 / 5.786,40 € |
| Paie du Büro, séparée (décision 29) | 470,40 € |
| Abzüge (§9) — Vorschuss + Kraftstoff | 325,00 + 200,00 + 40,00 = **565,00 €** |
| Auszahlung | 7.755,00 / 6.596,00 / 5.746,40 = **20.097,40 €** |
| Somme des lignes DATEV = Auszahlung | vraie pour les **6** (homme × mois) |

Ce qui est **exercé** : les 13 codes de fonction, tous vivants ; trois régimes de pause sur la même feuille (1 h / 0,5 h / 0) ; les Zuschläge **lus dans la configuration**, jamais un pourcentage en dur (FZ = 125 %, lu par `nachweisSaetze(sd).fz`) ; la Schicht du 03.10 22:00–06:00 qui remplit **trois colonnes à la fois** (NZ 7,5 h + SZ 5,63 h + FZ 1,88 h) ; la chaîne AZK sur deux mois et sur **deux surfaces** (chantier et bureau, deux clefs, deux Soll, deux journaux) ; la valeur manuelle qui **prime** puis s'efface pour rendre la chaîne ; les deux chaînes qui produisent l'euro retenu (Vorschuss `beantragt→genehmigt→abgezogen`, carburant `Anfrage→Freigabe→Beleg→Prüfung→Lohnabzug`) ; **deux** lignes de Lohnart 2000 pour NW01 avec deux motifs ; les trois Klärungen numérotées `K-2026-09-001..003` corrigées **par la porte de leur module d'origine** (Durchführung 0,00 € · Abwesenheit −128,00 € · Stammdaten +126,00 € en septembre et +378,00 € en octobre) ; la Freigabe dans les deux sens ; le Monatsabschluss, sa réouverture motivée, sa correction (−90,00 €) et sa refermeture.

Ce qui **ne va pas** — six défauts (frage 1) :

| Id | Gravité | En une phrase | Chiffre |
| --- | --- | --- | ---: |
| **LNS-004** | hoch | Le Stundenzettel et la porte de la paie se séparent d'un centime dès qu'un code n'a pas des heures rondes. | 3.367,54 contre 3.367,55 € |
| **LNS-005** | hoch | Le VMA est imprimé sur le document remis à l'homme et ne sort par **aucune** porte (ni Lohn-Monat, ni DATEV, ni CSV). | **910,00 €** |
| **LNS-006** | hoch | La règle ④ du Prüfassistent (« absent **et** des heures le même jour »), bloquante, lit un champ que personne n'écrit : elle est morte depuis sa naissance. | 0 anomalie levée sur le cas §10 |
| **LNS-L01** | hoch | La Freigabe du Lohn ne consulte **jamais** les Klärungen ouvertes du mois — l'écran l'écrit en rouge et laisse le bouton vif. | Freigabe accordée, cas toujours ouvert |
| **LNS-L02** | mittel | La cloche de clôture ne compte aucun fichier de paie que la maison garde. | « 0 Dateien » pour 1 gardée |
| **LNS-L03** | hoch | Le dépôt confond les deux paies de la décision 29 : le DATEV du bureau **archive** celui du chantier — la clef est (mois, type, homme), le **module** n'y entre pas. | 1 pièce survit sur 2 |

### Question 2 — « Est-ce que le Nachweis récupère et affiche toutes les cases possibles ? »

**Réponse : oui pour le remplissage — 100 % du portefeuille — mais quatre choses que le document affiche sont fausses, dont les deux défauts critiques de la campagne.**

Les **douze** documents attendus existent (`nachweisReihe` : 3 MA × Baustelle/Büro × 09-10.2026), avec douze titres distincts, et `nachweisAufteilung` prouve qu'**aucun jour ne compte dans les deux** (les absences restent au chantier : « *ein Urlaubstag ist EIN Tag* »).

Le gabarit `Vorlage_Nachweis_leer.pdf` a été **décodé case par case** : 72 cases (9 en-tête + 22 damier + 13 colonnes + 28 lignes de panneau). Quatre sont structurellement inatteignables et chacune est **prouvée**, pas excusée : ÜZ (colonne + ligne — le régime a été supprimé, n°282, aucune heure n'y tombe sur les douze documents) et Feiertag **en catégorie** (le seul férié des deux mois, le 03.10.2026, est un **samedi**).

| Füllgrad | Cases remplies | % |
| --- | ---: | ---: |
| NW01 | 52 / 52 | **100,00 %** |
| NW02 | 50 / 52 | **96,15 %** (les deux cases FZ : seul homme à n'avoir pas travaillé un férié) |
| NW03 | 52 / 52 | **100,00 %** |
| **Portefeuille** | **68 / 68** | **100,00 %** |

Contrôles du document : le n° 1 (« le damier **est** la somme des lignes ») est vrai sur les douze ; le n° 4 (jamais de Funktionszusatz sur une heure de catégorie) est vrai sur les douze ; chaque case produite trouve sa place dans la grille peinte du PDF (`damierGitter`).

Ce qui **ne va pas** — quatre défauts (frage 2), dont **les deux critiques de la campagne** :

| Id | Gravité | En une phrase | Chiffre |
| --- | --- | --- | ---: |
| **LNS-002** | **kritisch** | Le Nachweis n'a jamais appris à lire un **taux explicite** par fonction : la paie passe par `rateFor` (où `l[funktion]` prime), le document compose sur `lohnRec.std` seul. | **+504,00 €** annoncés et jamais versés |
| **LNS-N02** | **kritisch** | Le Nachweis ne connaît pas la **date** d'une règle de Zuschlag : au premier relais de version, il imprime le taux périmé et calcule avec. | **114,19 €** d'écart sur 2 feuilles |
| **LNS-003** | hoch | Le contrôle n° 3 (« la chaîne AZK se referme ») rend FALSE sur une chaîne juste : `53,05000000000001` contre `53,05`. | 2 des 6 documents s'accusent à tort |
| **LNS-N01** | hoch | « Ges. Lohn — Stunden », le troisième compteur de l'en-tête, est une **copie** de « Grundlohn — Stunden » : il ne totalise rien. | 183 au lieu de 223,5 h · 182,5 au lieu de 341,5 h |

Le critère ① du §20 (« Lohn → Nachweis : identique »), document par document — c'est la même table qui porte LNS-002 et LNS-004 :

| Document | Nachweis imprime | Paie verse | Écart |
| --- | ---: | ---: | ---: |
| NW01 · 2026-09 | 3.817,20 € | 3.817,20 € | 0,00 |
| NW01 · 2026-10 | 4.262,80 € | 4.262,80 € | 0,00 |
| NW02 · 2026-09 | 3.428,45 € | 3.428,45 € | 0,00 |
| NW02 · 2026-10 | 3.367,54 € | 3.367,55 € | **−0,01** (LNS-004) |
| NW03 · 2026-09 | 3.003,80 € | 2.877,80 € | **+126,00** (LNS-002) |
| NW03 · 2026-10 | 3.286,61 € | 2.908,60 € | **+378,01** (LNS-002) |
| **Total** | | | **+504,00 €** |

**Trois documents sur six** ne sont donc pas identiques à la paie. C'est le « FAIL CRITIQUE LOHN ↔ NACHWEIS » du cahier §12, mot pour mot.

### Question 3 — « Est-ce que Statistik récupère Lohnkosten, Kosten et Erlöse pour la Rentabilität, en agrégat par Baustelle sans noms ni taux ? »

**Réponse : oui pour l'agrégat et pour l'anonymat, avec une dérive de 7 centimes sur l'Erlös.**

L'**anonymat est mesuré, pas supposé** : chaque ligne de `baustellenBasis` est sérialisée en entier (`_tage` et `_lohnLinien` compris) et ne contient aucun des trois noms, aucune des trois Personalnummern, aucun des trois ids ; aucune clef `satz` / `stundensatz` / `mitarbeiter` / `personalnr` / `name` ; et les clefs d'agrégation sont des **lignes de Lohnart** (`^\d{4}-\d{2}\|(1000|8100|8101|8102|GRUND)$`), jamais des hommes.

| Baustelle | Erlös | Lohn | Kraftstoff | Material | Unterkunft | Autres | Kosten | Ergebnis | Marge |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| NW-B01 | 18.000,02 | 8.000 | 500 | 300 | 0 | 200 | **9.000,00** | +9.000,02 | 50,00 % |
| NW-B02 | 13.999,98 | 6.000 | 700 | 500 | 700 | 300 | **8.200,00** | +5.799,98 | 41,43 % |
| NW-B03 | 9.000,07 | 4.000 | 600 | 800 | 1.000 | 500 | **6.900,00** | +2.100,07 | 23,33 % |
| **TOTAL** | **41.000,07** | **18.000** | **1.800** | **1.600** | **1.700** | **1.000** | **24.100,00** | **+16.900,07** | |

Les treize positions de coût arrivent par **quatre portes de leurs domaines**, portent treize identifiants uniques, et `nichtUmgelegt = nichtZugeordnet = pauschal.gesamt = 0,00 €`. Les sept gestes de Kosten-Zuordnung sont joués avec leur chemin de retour, la Simulation ne laisse aucune trace, les Wirtschafts-Regeln reviennent au standard, et le Buchungsstapel DATEV rend 16 écritures (3 recettes 41.000,00 € + 13 charges 6.100,00 €).

Ce qui **ne va pas** — cinq défauts (frage 3) :

| Id | Gravité | En une phrase | Chiffre |
| --- | --- | --- | ---: |
| **LNS-001** | hoch | L'Erlös d'une Rechnung se disperse au centime : la part de **chaque** Einsatz est arrondie alors que la répartition est un prorata de minutes. | 41.000,07 pour 41.000,00 € |
| **LNS-008** | hoch | La ligne **Summe** du PDF et de l'Excel a 10 cellules pour un en-tête de 11 : à partir de « Material » tout se décale d'un cran. | Material affiché 2.700 € au lieu de 1.600 € |
| **LNS-009** | hoch | Le Tankbeleg contrôlé et la retenue de paie qui le suit ne redescendent jamais au chantier : la position porte l'**avance**, pas la dépense. | **65,00 €** facturés à tort à B01 et B03 |
| **LNS-007** | mittel | La Defizit-Analyse détecte le déficit et ne dit pas ce qui l'a creusé : les 3.000 € de Fremdleistung tombent sous le poste « Kfz ». | « Kfz … 3.250,00 € » sur un chantier sans véhicule |
| **LNS-010** | mittel | Le Kosten-Inventar annonce « pauschal » ce que le moteur met en **direct**. | 4.500,00 € annoncés pauschal, Umlage réelle 0,00 € |

---

## 2. Les neuf critères PASS du §20, un par un

| # | Critère du cahier | Verdict | Ce qui a été mesuré | Banc |
| --- | --- | --- | --- | --- |
| ① | **Lohn → Nachweis : identique** | **NON TENU** | 3 des 6 documents de chantier divergent : NW02·10 −0,01 € (LNS-004), NW03·09 +126,00 € et NW03·10 +378,01 € (LNS-002). Total **504,00 €** imprimés et non versés. Les **heures**, elles, tombent code par code sur les treize compteurs du damier, dans les deux sens. | `statistik/vt-lns-statistik-gesten.test.js` (①) · `welt/vt-lns-orakel.test.js` · `nachweis/vt-lns-nachweis-abgleich.test.js` |
| ② | **Lohnkosten → Statistik : identiques** | **TENU** | `baustellenBasis` rend 800.000 / 600.000 / 400.000 ct ; le total **1.800.000 ct** est exactement la somme des Schichten de chantier de la paie (Σ `ct(grund)+ct(zuschlagSum)` sur les deux mois). La matrice de transport homme × chantier se recompose sans reste. | `statistik/vt-lns-statistik-rentabilitaet.test.js` |
| ③ | **Kostenquellen → Statistik : aucune perte / duplication** | **TENU** (avec une réserve chiffrée) | 13 positions, **13 identifiants uniques**, 6.100,00 € ; `expandRecurring` n'en fabrique pas une de plus ; la garde anti-double-compte `baustellenMitEchtemKraftstoff` est armée sur les trois chantiers ; `nichtUmgelegt = nichtZugeordnet = pauschal.gesamt = 0`. **Réserve :** aucune position n'est perdue ni doublée, mais deux d'entre elles portent le **mauvais montant** — LNS-009, 65,00 €. | `statistik/vt-lns-statistik-rentabilitaet.test.js` |
| ④ | **Erlös → Baustelle : correct** | **NON TENU** | 41.000,00 € facturés par trois Rechnungen ressortent à **41.000,07 €** (B01 +0,02 · B02 −0,02 · B03 +0,07). C'est le défaut que la décision 4 a fermé du côté du Lohn et qui reste ouvert du côté de l'Erlös. | `statistik/vt-lns-statistik-gesten.test.js` (④) · `welt/vt-lns-orakel.test.js` |
| ⑤ | **Statistik → Ergebnis / Marge : correct** | **TENU** | Kosten 9.000,00 / 8.200,00 / 6.900,00 € **au centime** sur la table du cahier ; colonnes = total ligne par ligne ; Ergebnis = Erlös − Kosten ; marge du champ 50 · 41,4 · 23,3 **et** marge du cahier au centième de point **50,00 % · 41,43 % · 23,33 %** ; le pied du tableau est la somme exacte des trois lignes. Le seul écart est le report des 7 centimes de ④. | `statistik/vt-lns-statistik-rentabilitaet.test.js` |
| ⑥ | **Modification Lohn → Statistik se met à jour** | **TENU** | La Schicht témoin est **choisie par le moteur** (NW01, code 100 SI, 06:00–16:00 sur B01) ; le taux vient de `rateFor` (20,00 €) ; l'heure de fin est **dérivée** par la Pausenregel (+300 min nettes = **+100,00 €**). L'Ist poussé dans `state:ist` puis relu : la paie de NW01 monte de 100,00 € en Grundlohn, NW02 et NW03 ne bougent pas ; **B01 gagne exactement +100,00 €** (8.100,00), B02 et B03 **0,00 €**, l'Erlös immobile. L'Ist retiré, le monde revient à 8.000 / 6.000 / 4.000. | `statistik/vt-lns-statistik-gesten.test.js` (§17) |
| ⑦ | **Modification Statistik → ne touche jamais Lohn / Nachweis** | **TENU** | Les deux positions de carburant de B01 (400 + 100 = **500,00 €**) partent en `manuell` vers B02 → B01 8.500 € / marge 52,8 %, B02 8.700 € / marge 37,9 %, B03 immobile, masse 24.100 € inchangée. L'empreinte de la paie de NW01 (Lohn-Monat des deux mois + Nachweis complet des deux mois + lignes DATEV) est comparée **en JSON, octet pour octet** : identique — puis les nombres un par un (netMin, Grundlohn 3.223,20, Auszahlung 3.492,20, Nachweis 3.817,20). | `statistik/vt-lns-statistik-gesten.test.js` (§18) |
| ⑧ | **Nachweis rempli au maximum** | **TENU** | Füllgrad **NW01 52/52 · NW02 50/52 · NW03 52/52**, portefeuille **68/68 = 100 %** ; les 4 cases exclues du dénominateur sont **prouvées** inatteignables (ÜZ supprimé n°282 ; le seul férié du monde est un samedi) ; 13/13 codes vivants ; Krank / Urlaub / UP à 8 h ; VMA 182,00 € ; chaîne AZK sur les deux surfaces ; la Schicht du 03.10 à trois colonnes. | `nachweis/vt-lns-nachweis-zwoelf.test.js` |
| ⑨ | **B03 détecté en déficit après Fremdleistung** | **TENU** | Les 3.000,00 € entrent **par la porte** (`eigeneKostenSpeichern`, acteur + rôle Statistiker), `wirkungFuer` les met en direct, le journal porte `eigene_kosten_erfasst` avec l'auteur. B03 : Kosten **9.900,00 €**, Ergebnis **−899,93 €**, marge **−10,0**, `defizitaer: 1` ; B01 et B02 immobiles. La Defizit-Analyse décompose les **cinq postes** de S59 (4.000 + 1.000 + 600 + 800 + 3.500 = 9.900, la somme **est** le total). `eigeneKostenLoeschen` remet le monde à 9.000 / 8.200 / 6.900 et range la position au Papierkorb. | `statistik/vt-lns-statistik-rentabilitaet.test.js` |

**Bilan des critères : 7 tenus, 2 non tenus (① et ④).** Le cahier dit « *Le test est réussi uniquement si …* » — l'application ne satisfait donc pas le §20 en l'état. La campagne, elle, a mesuré les neuf sans en assouplir un seul : les deux critères manqués sont portés par des `it.fails` qui gardent l'assertion de l'attendu et rougiront le jour de la réparation.

---

## 3. L'oracle : cible du cahier, valeur dérivée, écart, et pourquoi

L'oracle n'est **pas posé, il est dérivé** : chaque nombre a été **lu dans les moteurs** après `weltBauen()` + `kalenderSpielen()`. La sensibilité €/heure a été **mesurée** en rejouant le monde entier avec +1,00 €/h de Grundlohn ; les taux ont ensuite été réglés sur une grille de 0,40 € — non par goût, mais parce qu'une nuit pleine vaut 1,875 × taux et un dimanche 3,75 × taux : à ce pas-là les deux lectures tombent juste au centime. La dérivation complète est dans `ORAKEL-HERLEITUNG.md`.

| Cible du cahier | Valeur visée | Valeur dérivée (mesurée) | Écart | Pourquoi |
| --- | ---: | ---: | ---: | --- |
| §8 · Lohn par homme | 6.800 / 5.900 / 5.300 = **18.000,00** | 6.800,00 / 5.900,00 / 5.300,00 = **18.000,00** | **0,00 €** | Atteint. Lecture tranchée : voir **A1** ci-dessous. |
| §13 · Lohn par Baustelle | 8.000 / 6.000 / 4.000 = **18.000,00** | 8.000,00 / 6.000,00 / 4.000,00 = **18.000,00** | **0,00 €** | Atteint — et **identique au centime** à la table par homme (1.800.000 ct des deux côtés). |
| §3 · Erlös des trois Rechnungen | 18.000 / 14.000 / 9.000 = **41.000,00** | 18.000,02 / 13.999,98 / 9.000,07 = **41.000,07** | **+0,07 €** | **Défaut de l'app** — BEFUND **LNS-001** (arrondi par Einsatz sur un prorata de minutes). |
| §14 · Kosten complémentaires | 1.800 + 1.600 + 1.700 + 1.000 = **6.100,00** | **6.100,00** | 0,00 € | Atteint, par 13 positions et quatre portes. |
| §15 · Kosten par chantier | 9.000 / 8.200 / 6.900 = **24.100,00** | 9.000,00 / 8.200,00 / 6.900,00 = **24.100,00** | 0,00 € | Atteint au centime. |
| §15 · Ergebnis | +9.000 / +5.800 / +2.100 | +9.000,02 / +5.799,98 / +2.100,07 | **+0,07 €** | Report de l'Erlös — **LNS-001**, rien d'autre. |
| §15 · Marge | 50,00 / 41,43 / 23,33 % | 50,00 / 41,43 / 23,33 % | 0,00 pt | Atteint au centième de point. |
| §15 · B03 déficitaire | Kosten 9.900 · Ergebnis −900 · marge −10 % | 9.900,00 · **−899,93** · −10,0 | **+0,07 €** | Report de **LNS-001**. |
| §9 · Abzüge | 325 / 200 / 40 = **565,00** | **565,00** | 0,00 € | Atteint ; deux lignes de Lohnart 2000 distinctes pour NW01. |
| §7 · AZK Vormonat | +4,0 / −2,0 / +6,0 | posé, chaîné, hérité | — | NEU sept **19 / 30 / 96,5** → Vormonat oct → NEU oct **53,05 / 57,93 / 187,19**. |
| §8 · le VMA « dans les Lohnkosten » | — | **910,00 €** au Nachweis, **0,00 €** en paie | **910,00 €** | **A3** — BEFUND **LNS-005** : imprimé sur six documents officiels, sorti par aucune porte. |

### Les trois écarts de lecture, nommés

**A1 — la contradiction du cahier est résolue, pas contournée. Écart : 0,00 €.**
Le §8 (18.000 € par homme) et le §13 (18.000 € par chantier) ne peuvent pas être deux tranches d'un Brutto qui contiendrait aussi le Büro et les absences payées : la décision 29 dit que Büro, Krank, Urlaub, Feiertag et UP n'ont **pas** de Baustelle. L'oracle tranche donc : **les 18.000 € sont UNE masse de chantier, lue deux fois** — par homme (6.800 / 5.900 / 5.300) et par chantier (8.000 / 6.000 / 4.000). Les deux tombent au centime. Le Brutto complet du bulletin (8.080,00 / 6.796,00 / 5.786,40 €) et la paie du Büro (470,40 €) sont portés **à côté**, nommés. Rien n'est perdu, rien n'est deviné.

**A2 — l'Erlös. Écart : 0,07 €.** Défaut de l'application (LNS-001). L'oracle porte la valeur **dérivée** et le banc garde l'attendu 41.000,00 € dans un `it.fails`.

**A3 — le VMA. Écart : 910,00 €.** Le cahier §8 range le VMA parmi les composantes des Lohnkosten ; la doctrine de la maison le fait vivre à côté du Brutto. Les deux lectures sont tenables — ce qui ne l'est pas, c'est qu'il ne sorte par **aucune** porte (LNS-005). L'oracle le porte séparément et ne l'additionne à aucun Brutto.

---

## 4. Les 15 défauts, par gravité, avec le banc qui les tient

Le fichier de référence est `BEFUNDE.jsonl` : **15 lignes, dédoublonnées, numérotées (`nr`), classées (kritisch → hoch → mittel, puis question 1|2|3), chacune citant le ou les `it.fails` qui la tiennent** (champ `it_fails`, `fichier::titre exact`). Les identifiants d'origine (`LNS-001…010`, `LNS-N01/N02`, `LNS-L01…L03`) sont **conservés** : ils sont gravés dans les titres des tests, dans `ORAKEL.json`, dans `ORAKEL-HERLEITUNG.md` et dans les quatre rapports de bloc ; les renuméroter rendrait toutes ces références fausses pour un gain cosmétique. Le champ `nr` porte le rang dans le classement.

### Critiques (2)

| nr | Id | Q | Le défaut | Le banc |
| ---: | --- | ---: | --- | --- |
| 1 | **LNS-002** | 2 | **Le Nachweis ignore un taux explicite par fonction.** La paie passe par `rateFor`, où `l[funktion]` **prime** sur « Grundlohn + Funktionszusatz » ; `nachweisMonat` compose sur `lohnRec.std` seul et ajoute `zusatzFuer(code)`. Sur NW03 · 400 ATWS B (taux explicite jamais saisi, donc 0), le document annonce **+126,00 €** en septembre et **+378,01 €** en octobre que la fiche de paie ne verse pas. C'est la classe de défauts que JOSAN-P0-004 avait fermée pour le Funktionszusatz et **laissée ouverte pour le taux fixe**. | `welt/vt-lns-orakel.test.js` · revu dans `nachweis/vt-lns-nachweis-abgleich.test.js` et `statistik/vt-lns-statistik-gesten.test.js` |
| 2 | **LNS-N02** | 2 | **Le Nachweis ne connaît pas la date d'une règle de Zuschlag.** `prozAusRegeln` prend la **première** règle active du type et ne lit jamais `gueltigAb`, pendant que la paie juge la règle à la date de la Schicht (`zuschlagAusserKraftAm`, décision 3). Mesuré avec une seconde version du Feiertagszuschlag (200 %, *gültig ab* 2026-10-01) : le document imprime « FZ - 125% » et calcule 47,81 € / 142,50 €, contre 76,50 € / 228,00 € versés et déclarés au DATEV — **114,19 € d'écart** sur deux feuilles du même mois. Les **heures**, elles, viennent de `zuschlaegeFuer` : le document mélange la fenêtre datée et le taux d'avant. | `nachweis/vt-lns-nachweis-abgleich.test.js` |

### Élevés (10)

| nr | Id | Q | Le défaut | Le banc |
| ---: | --- | ---: | --- | --- |
| 3 | **LNS-004** | 1 | Le Stundenzettel arrondit **chaque morceau** (Grundlohn nu × toutes les heures, puis Zusatz × heures du code) là où la paie calcule `(Grundlohn + Zusatz) × heures` **par Einsatz**. NW02 en octobre : 3.367,54 € imprimés contre 3.367,55 € versés. | `welt/vt-lns-orakel.test.js` (+2 revues) |
| 4 | **LNS-005** | 1 | Le **VMA** ne quitte jamais le Stundenzettel : `berechneLohnMonat` ne le connaît pas, `datevZeilen` n'a aucune Lohnart pour lui, `csvMonat` aucune colonne. **910,00 €** annoncés sur six documents officiels, versés par aucun fichier. Famille du n°143. | `welt/vt-lns-orakel.test.js` |
| 5 | **LNS-006** | 1 | La règle ④ du Prüfassistent (« *als abwesend geführt, aber Stunden erfasst* », sévérité `hoch`, donc **bloquante**) lit `z.abwesend`, un champ que son unique producteur `lohnZeilenAus` ne pose **jamais**. Le cas du cahier §10 (NW02, Krank approuvé le 17.09 **et** 9 h travaillées, 128,00 € payés en plus) traverse la porte sans un mot. Morte depuis sa naissance, comme `durchgefuehrt` avant le 10.08. | `welt/vt-lns-orakel.test.js` |
| 6 | **LNS-L01** | 1 | La **Freigabe du Lohn** pose trois gardes (rôle, mois clos, dossier documentaire) et **aucune** sur `offeneFaelleImMonat`, que le Monatsabschluss lit déjà. L'écran écrit l'avertissement en rouge et laisse le bouton vif : « *un texte rouge n'est pas un verrou* » — la faute que S24 a fermée pour les documents le même jour et laissée ouverte pour la Klärung. | `lohn/vt-lns-lohn-klaerung-freigabe.test.js` |
| 7 | **LNS-L03** | 1 | `exportSchluessel` range une pièce sous (mois, type, **homme**) — le module n'y entre pas. Le DATEV du bureau et celui du chantier du même mois portent la même clef et **le second archive le premier** ; l'écran annonce « *Ersetzt die Datei vom …* » d'une pièce qui parle d'une autre paie. La décision 29 dit « aucune fusion, aucun geste lié ». | `lohn/vt-lns-lohn-datev.test.js` |
| 8 | **LNS-003** | 2 | Le contrôle n° 3 (« NEU = Vormonat + Aufbau − Abbau ») compare le `neu` **brut** à `R2(…)` : `53,05000000000001` contre `53,05`. Deux des six Nachweise s'accusent d'une erreur qu'ils n'ont pas faite, et l'écran refuse la case verte sur une paie exacte. | `welt/vt-lns-orakel.test.js` |
| 9 | **LNS-N01** | 2 | « **Ges. Lohn — Stunden** » est écrit `gesLohnStunden: grundStunden` : une copie du premier compteur. Il ne totalise ni la somme que le décodage lui donne (§5), ni le total de sa propre page — l'en-tête de NW03 annonce 182,5 h pendant que le **même feuillet** totalise 190,5 h. | `nachweis/vt-lns-nachweis-zwoelf.test.js` |
| 10 | **LNS-001** | 3 | `baustellenBasis` arrondit la part de **chaque** Einsatz alors que la répartition est un prorata de minutes : 41.000,00 € facturés ressortent à **41.000,07 €**. Exactement ce que la décision 4 a fermé côté Lohn et laissé ouvert côté Erlös. | `welt/vt-lns-orakel.test.js` · `statistik/vt-lns-statistik-gesten.test.js` |
| 11 | **LNS-008** | 3 | La ligne **Summe** du PDF **et** de l'Excel porte 10 cellules pour un en-tête de 11 : `Material` manque, et tout se décale d'un cran (2.700 € affichés sous « Material », « Marge % » vide). Les lignes de données, elles, sont complètes — le décalage ne touche que la ligne qu'on lit pour **vérifier** le tableau. `tabelleBlock` ne compare jamais `summe.length` à `kopf.length`. Le CSV, lui, est juste : deux exports du même écran ne disent pas le même total. | `statistik/vt-lns-statistik-gesten.test.js` |
| 12 | **LNS-009** | 3 | `kostenAusKraftstoff` promet « l'argent réellement sorti » et lit `betragDerAnfrage`, c'est-à-dire l'**avance libérée**. La chaîne §9 entière a été jouée : NW01 n'a dépensé que 75,00 € (25,00 € rendus par la Lohnart 2000), NW03 60,00 € (40,00 € rendus). Les positions portent quand même 100,00 € : **65,00 €** facturés à deux chantiers et déjà rentrés en caisse. | `statistik/vt-lns-statistik-rentabilitaet.test.js` |

### Moyens (3)

| nr | Id | Q | Le défaut | Le banc |
| ---: | --- | ---: | --- | --- |
| 13 | **LNS-L02** | 1 | La cloche de clôture ne compte **aucun** fichier de paie que la maison garde : `gehalteneExporte` a été écrit pour cela (décision 28) et **n'a aucun appelant**. Un DATEV déposé par la porte laisse l'avis à « 0 Dateien ». | `lohn/vt-lns-lohn-abschluss.test.js` |
| 14 | **LNS-007** | 3 | La Defizit-Analyse détecte le déficit et ne dit pas ce qui l'a creusé : `defizitPosten` range sous « Kfz » tout ce qui n'est ni material, ni kraftstoff, ni unterkunft. Le Statistiker lit « *Kfz liegt 1300 % über dem Median — Senkung um 3.250,00 €* » sur un chantier où pas un euro de véhicule n'existe. Celui qui suit le libellé s'adresse à la mauvaise Abteilung. | `statistik/vt-lns-statistik-rentabilitaet.test.js` |
| 15 | **LNS-010** | 3 | Le Kosten-Inventar rend la règle de la **catégorie** sans appliquer la priorité de `wirkungFuer` (« le plus précis gagne ») : 4.500,00 € annoncés « *Pauschal auf alle Baustellen* » alors que les treize positions partent en direct et que l'Umlage vaut 0,00 €. Le compteur prévu pour avertir (`eigeneRegel`) affiche 0. Qui règle une de ces catégories croit déplacer des milliers d'euros ; rien ne bougera. | `statistik/vt-lns-statistik-rentabilitaet.test.js` |

### Trois familles, pas quinze accidents

- **Le Nachweis lit la paie « à peu près »** — LNS-002, LNS-N02, LNS-004, LNS-N01, LNS-003. Cinq défauts, une seule cause : le Stundenzettel **recompose** ce que la paie a déjà calculé, au lieu de le lui demander. C'est la classe de JOSAN-P0-004, fermée pour le Funktionszusatz et rouverte partout ailleurs.
- **Une porte promet un verrou qu'elle n'a pas** — LNS-L01, LNS-006, LNS-L02, LNS-L03. Un texte rouge, une règle qui lit un champ que personne n'écrit, un compteur sans appelant, une clef à qui il manque un terme.
- **Un centime qui se disperse, un euro qui ne redescend pas** — LNS-001, LNS-009, LNS-010, LNS-007, LNS-008. La Statistik agrège juste ce qu'on lui donne ; ce qu'on lui donne est parfois l'avance et non la dépense, et ce qu'elle affiche n'est parfois pas ce qu'elle calcule.

---

## 5. Ce que l'écran seul pourrait encore voir

Le banc mesure les **moteurs** et les **portes**. Cinq choses lui restent structurellement invisibles.

**① L'aspect du PDF.** `nachweisPdfErzeugen` appelle jsPDF puis `doc.save()`. Le banc épingle la **grille** (`damierGitter`), les **pages** (`verlaufSeiten`, marques « · Baustelle » / « · Büro »), les **72 cellules** (`nachweisVorlageDaten`), les huit cases colorées et leurs cinq couleurs — mais pas les octets du document. Restent non mesurés : la mise en page (colonnes groupées Funktion / Arbeitstunden), la note « AZK-Unterdeckung », la pagination, les polices, le nom de fichier réellement écrit, et la superposition de la grille sur le fond `Vorlage_Nachweis_leer.pdf`. Un œil sur un PDF imprimé dirait en dix secondes si la troisième case de l'en-tête (LNS-N01) saute aux yeux ou passe inaperçue.

**② Les exports premium de la Statistik.** `erzeugePremiumPdf` et `erzeugePremiumExcel` ne sont pas **exécutés** (jspdf / exceljs, aucun DOM dans ce module) : LNS-008 est épinglé sur le **modèle** de document et sur les littéraux composés par l'écran, lus à leur source. La page rendue — largeur réelle des colonnes, pagination, à quel point le décalage se voit — reste à voir. `datevLohnCsv` n'est pas exercé non plus (seul le Buchungsstapel l'est).

**③ Le mobile.** Rien n'est mesuré : Capacitor, le Stundenzettel sur un écran étroit, le damier de 22 cases sur 390 px, le partage du PDF (`@capacitor/share`), la caméra pour les Belege, le comportement hors ligne de la file d'attente. C'est la surface où un document juste devient illisible sans qu'aucun banc ne bronche.

**④ Les gestes qui n'ont pas de porte.** Deux chemins vivent **entièrement dans l'écran** et sont donc hors d'atteinte : `state:ist` n'a aucun repository, l'aiguillage « mois clos → ouvrir une Klärung avec motif + cloche au Lohnbüro » est dans `legacy/App.jsx#saveIst` ; et le témoin n°378 des exports (`export_datev` / `export_csv`) est posé par `LohnBereich.jsx#exportSpur` en direct. Le banc mesure le **refus** par les deux portes qui existent, mais un script, un import ou une reprise après panne écrivant `state:ist` directement traverserait le mois clos sans rien rencontrer. Un œil verrait aussi le bouton « Lohn freigeben » **vif** sous son propre texte rouge (LNS-L01) — le banc ne mesure que la porte.

**⑤ Deux chaînes AZK côte à côte.** `NachweisTab.jsx` calcule **un seul** `azkVormonat` (celui de l'onglet actif) et le passe aux **deux** documents. Non observable tant qu'un seul onglet s'affiche — c'est un piège le jour où quelqu'un fait afficher les deux ensemble. La **série** (`nachweisReihe`), elle, calcule bien deux chaînes.

---

## 6. Ce qui n'a pas été joué, et pourquoi

Ni défauts ni oublis : des frontières, nommées.

- **§8 · le Material ne traverse pas son module d'origine.** Les 1.600 € entrent en Eigene Kosten du Statistiker sous la catégorie « material » — bonne colonne, bon poste de déficit, mais la **valorisation d'une sortie de stock** (inventaire valorisé → Ausgabe-Bewegung → `kostenAusMaterial`) n'est pas mesurée.
- **§10 · la fin du cycle.** Les trois Klärungen sont ouvertes, questionnées, répondues **et corrigées par la porte de leur module d'origine** ; ce qui manque est un **second oracle « après correction »** (pour NW03, le taux 400 passe de 0,00 à 16,80 €/h et l'argent change).
- **§16 · les régimes de Kostenmodell autres que « direkt »** (`pauschal_umsatz`, `pauschal_schichten`, `pauschal_gleich`, `aufteilen`, `nicht_umlegen`) ne sont pas exercés — c'est pourtant le panneau que LNS-010 accuse.
- **La serrure du mois clos côté Statistik** n'est pas éprouvée : aucun Monatsabschluss n'existe dans le monde du territoire Statistik, donc `monatsWache` s'y tait.
- **Le Büro-Soll de 6 h/mois est une décision du banc Nachweis**, pas du `DATENSATZ`. Sans lui, le n°63 interdit — à raison — tout AZK au document Büro. Le banc mesure les **deux** états. Si le Bilan veut un monde unique, il faut remonter `bueroKonditionen` dans `DATENSATZ.json` et `welt.js`.
- **Une case du damier ne peut pas s'ouvrir dans ce monde** : « Feiertag » **en catégorie**, parce que le seul férié des deux mois (03.10.2026) est un samedi. Il faudrait un férié **en semaine** au KALENDER — un changement du monde partagé.
- **`azkMerkSchreiben` lit la saisie par `+eingabe || 0`** : une virgule décimale allemande (« 12,5 ») deviendrait un **0 mémorisé et silencieux**. Aucun appelant ne peut le produire aujourd'hui (`<input type="number" step="0.5">`), donc ce n'est **pas un défaut mesuré** et il n'est pas épinglé — mais la fonction est pure et exportée, et la maison a déjà sa doctrine (n°135).
- **Le Monatsabschluss ne calcule pas ses points ouverts** : `erzwungen` et `offenBeimSchliessen` viennent de l'appelant, et septembre s'est fermé sur **trois** Klärungen ouvertes avec `erzwungen: false`. Mesuré et gardé dans un test **vert**, pas en `it.fails` : fermer malgré des points ouverts est explicitement **permis**, et décider que la porte doive les compter elle-même est une règle de conduite qui appartient à le propriétaire.

---

## 7. La suite complète, et deux mots d'honnêteté

La suite entière a été jouée en série (`npx vitest run --no-file-parallelism --reporter=dot`), journal dans `C:/Users/wilfr/JosanV10/vt-lns-suite.log` — 21 min 40 s, pendant qu'une vague de mesure à l'écran (5 Chrome) tournait sur la même machine.

```
 Test Files  5 failed | 1376 passed (1381)
      Tests  10 failed | 18271 passed | 19 expected fail (18300)
   Duration  1299.85s
```

**Les 19 « expected fail » du dépôt entier sont exactement les 19 miens** : aucun autre banc de la maison n'utilise `it.fails`. La ligne de vitest est donc, à elle seule, la preuve que les quinze défauts sont tenus et qu'aucun n'a viré au rouge.

**Les onze bancs VT-LNS sont verts.** Les 19 `it.fails` sont comptés « expected fail » par vitest, jamais rouges. Le territoire rejoué seul, en série :

```
$ npx vitest run src/__tests__/vt-lns --no-file-parallelism --reporter=dot

 Test Files  11 passed (11)
      Tests  237 passed | 19 expected fail (256)
   Duration  29.74s
```

`npx eslint src/__tests__/vt-lns` ne rend pas une ligne.

**Le dépôt, lui, n'est pas entièrement vert au moment de ce bilan**, et cela ne vient pas de ce territoire : les 10 rouges sont dans **5 fichiers, tous hors `src/__tests__/vt-lns/`**. Les cinq ont été **rejoués seuls, machine calme, juste après la course** — et le tri est net : `3 failed | 2 passed (5)` · `8 failed | 39 passed (47)`.

**Deux étaient des artefacts de la course, verts au rejeu :**

- `src/__tests__/agenten-fix-app-boot-ablauf-und-refus-uebersetzt.test.js` — *Test timed out in 20000ms*. Le banc importe `App.jsx` au boot ; sous la charge (suite en série + 5 Chrome + rejeux) il a dépassé son plafond. **Vert au rejeu.**
- `src/modules/lohn/__tests__/agenten-hundert-s08-s24-die-zeile-sagt-woher-und-warum.test.js` — ce banc KETTE **lit le texte source** de `LohnBereich.jsx` et exigeait que la carte des verrous ne s'indexe jamais sur le nom. Le fichier a été **corrigé à 21:12:31, pendant la course** (démarrée à 21:09:07) : il porte aujourd'hui `lohnSperren.get(maIdVon(name))`, la bonne forme. Le banc a lu la version d'avant. **Vert au rejeu.**

**Trois sont de vrais rouges, et chacun date d'un fichier touché aujourd'hui par un agent voisin :**

- `src/__tests__/i18n.coverage.test.js` — **6 rouges**. `src/modules/fuhrpark/components/FahrzeugProtokollSheet.jsx` (modifié à 20:13) introduit la clef `tt("Zuletzt eingetragen")`, absente de `src/i18n.auto.js` (figé à 18:37) dans les **cinq** langues, et laisse le texte JSX brut « `km ·` » hors de `tt()`. Dette de traduction non encore payée.
- `src/__tests__/interaktion.repository-methodes.test.js` — **1 rouge**. `planungRepository.vormerkenWeek()` est appelé par `legacy/App.jsx` et **existe bien** (`src/data/repositories/planung.js:452`, ajouté à 20:11) — mais comme **méthode simple** et non `async`, forme que la détection du garde ne sait pas lire (`^\s*async\s+(\w+)\s*\(`). C'est le garde qui se trompe, pas le code : un faux positif à refermer chez le garde.
- `src/__tests__/szenario.17-assistent-suche-offline.test.js` — **1 rouge**. Étape ⑧ « le serveur redevient la vérité » : `'KW32'` là où `'KW33'` est attendu. `src/lib/storage.js` a été modifié à 20:32:59 le même jour ; la corrélation est notée, la cause n'a pas été instruite — ce n'est pas ce territoire.

**Je n'ai réparé aucun d'eux.** Ce sont les bancs d'agents encore en vol : les corriger sous eux les ferait entrer en collision, et la consigne de ce territoire est de ne toucher que `src/__tests__/vt-lns/`. Ils sont signalés tels quels, avec l'horodatage qui les date et le rejeu qui les trie.

---

## 8. Verdict

> **PASS AVEC ANOMALIES DOCUMENTÉES.**
>
> La campagne est complète, reproductible et verte : 11 bancs, 256 mesures, 237 vertes + 19 `it.fails` qui gardent l'attendu, eslint propre, aucun fichier de l'application touché.
>
> **L'application, elle, ne satisfait pas le §20 :** deux des neuf critères PASS ne sont pas tenus — ① *Lohn → Nachweis identique* (504,00 € imprimés et non versés sur trois documents de six) et ④ *Erlös → Baustelle correct* (7 centimes de dispersion sur 41.000,00 €).
>
> **15 défauts** sont épinglés, tous tenus par un `it.fails` nommé : **2 critiques**, 10 élevés, 3 moyens. Les deux critiques sont de la même famille et touchent le document que l'homme signe : **LNS-002** (un taux explicite par fonction n'est pas lu par le Nachweis) et **LNS-N02** (le taux d'une version de Zuschlag périmée est imprimé et payé sur le papier). Ce sont, mot pour mot, les « FAIL CRITIQUE LOHN ↔ NACHWEIS » que le cahier §12 demandait de chercher.
>
> **Hors territoire :** la suite complète compte 10 rouges dans 5 fichiers, aucun sous `src/__tests__/vt-lns/`. Rejoués seuls, **2 redeviennent verts** (une expiration de délai sous charge, un banc qui avait lu un fichier corrigé pendant la course) et **3 restent rouges** — tous datés d'un fichier touché aujourd'hui par un agent voisin. Détail et horodatages au §7.

**Fichiers du territoire**

| | |
| --- | --- |
| Le cahier | `docs/AUTOPILOT/VT-LNS/CAHIER.md` |
| Le monde | `docs/AUTOPILOT/VT-LNS/DATENSATZ.json` · `KALENDER.json` |
| L'oracle | `docs/AUTOPILOT/VT-LNS/ORAKEL.json` · `ORAKEL-LOHN.json` · `ORAKEL-HERLEITUNG.md` |
| Les défauts | `docs/AUTOPILOT/VT-LNS/BEFUNDE.jsonl` (15 lignes, `nr` 1→15) |
| Ce bilan | `docs/AUTOPILOT/VT-LNS/VT-LNS-BILANZ-2026-09-05.md` |
| Les bancs | `src/__tests__/vt-lns/{welt,lohn,nachweis,statistik}/` |
| Le journal de la suite | `C:/Users/wilfr/JosanV10/vt-lns-suite.log` |
