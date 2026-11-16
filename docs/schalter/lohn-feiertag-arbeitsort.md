# Interrupteur `lohn:feiertag_arbeitsort` — le FZ suit le férié du lieu de travail (T44, option A)

**Position par défaut : AUS** (= aujourd'hui, à l'identique). Règle de PAIE : décision M6 du 16.11.2026 16:28Z
(option A ; des chantiers existent hors de Hesse). Base : la tête prod 8b2c35a640.

## Règle
- Le Feiertagszuschlag (FZ, Lohnart 8102) se juge au jour férié du **Land où l'on travaille** (le chantier de la Schicht),
  pas à celui du siège.
- AN : si le chantier de la Schicht (`e.baustelle`) a un Land **en vigueur au jour de la Schicht** **et** que ce Land
  diffère de celui de l'entreprise (réglage A12 `feiertage.bundesland`, standard « HE »), le FZ se calcule sur :
  les fériés **légaux** de ce Land (`feiertageLand`, src/lib/feiertageLand.js) **+ les jours que la maison a AJOUTÉS** à sa
  liste (ceux qui ne sont pas des fériés légaux du Land de l'entreprise : un jour offert l'est partout).
  Un jour que la maison a RETIRÉ de sa liste ne retire rien à la loi d'un autre Land (DÉCIDÉ M5, relecture s80h, réserve 3).
  Sinon : la liste de la maison (Lohn › Konditionen › FEIERTAGE), comme AUS.
- Le jour où la Schicht **commence** décide (règle ⑤ en vigueur depuis le 01.12.2026, inchangée).
- Fériés partiels (selon la commune) : non comptés. Fériés uniques comptés : 31.10.2017 (tous les Länder), 08.05.2020 et 08.05.2025 (Berlin).
- Taux inchangés.

## Écarts de paie nommés (sous AN, au premier Land ≠ HE saisi)
FZ (8102) **en hausse** les jours fériés légaux du Land du chantier qui ne sont pas dans la liste de la maison ; **en baisse**
les jours de la liste de la maison qui ne sont ni légaux dans ce Land ni ajoutés par la maison (ex. Fronleichnam à HH).
Montants touchés : Nachweis (Zuschlag), Lohn-Monat et Brutto, DATEV 8102, Urlaubsentgelt (moyenne des Zuschläge des mois
suivants), Statistik ; LN seulement sous `lnw:zuschlaege_wie_paie` AN.

## Ce qui ne change PAS (lot B, à venir)
- Le jour férié payé non travaillé (Nachweis, Lohnart 1004 : src/modules/lohn/nachweis.js:1219-1228) reste sur la liste de la maison.
- Congés, compte d'heures, Büro : liste de la maison.

## Saisie du Land du chantier
- Stammdaten › Baustellen-Adressen : colonne « Bundesland » (16 sigles), **visible seulement sous AN**.
- Rangé dans `stammdaten.baustellenAdrFelder[<chantier>].bundesland` : même groupe de droits que l'adresse
  (`baustellen.adresse_bearbeiten`, serveur 20261031146100) → **aucune migration**.
- **Chaque saisie est DATÉE** : `bundeslandVerlauf: [{ab, land}]` (land "" = effacé), `ab` = le **1er du mois en cours**
  par défaut. Une Schicht se juge au Land en vigueur ce jour-là. Saisir un Land aujourd'hui ne change donc **aucun mois
  passé** (clos, ou déjà en DATEV) : relecture s80h, réserve 1.
- L'écran ne propose PAS de date rétroactive : une saisie vaut toujours à partir du 1er du mois en cours (choix prudent).
  Pour un mois encore ouvert avant celui-ci, le FZ reste celui de la liste de la maison.
- Réécrire l'adresse garde le Land et son Verlauf (`mitBaustellenAdresse`). La lecture de l'adresse (`baustellenAdresseFelder`) ne change pas.

## Lecteurs (tous passent par `zuschlaegeFuer`, src/lib/lohn.js:695)
Lohn-Monat / Brutto / DATEV (`lohnVoll`), Nachweis (`zuschlagStunden`), Statistik, Urlaubsentgelt (moyenne des
Zuschläge), lnOptimierung (règle ⑤ et `feiertag_stundengenau` reçoivent le même Set).
**LN (lnw.js:352)** : ne suit le lieu de travail que si `lnw:zuschlaege_wie_paie` est AN. AUS, le LN passe des Stammdaten
vides, donc pas de Land : la liste de la maison (relecture s80h, réserve 2).

## Effet en prod à la bascule
Le carnet des chantiers n'a aujourd'hui **aucun Land** : allumer = **0 écart** tant qu'aucun Land n'est saisi
(banc ④ : 1 460 Schichten 2026-2027, AN = AUS). Les écarts n'apparaissent qu'au premier Land saisi ≠ HE.

## Mois clos
La clôture (`state:lohnabschluss`) est un verrou d'ÉCRITURE : le Lohn-Monat se recalcule à la lecture (lohn.js:240-252).
Ce qui protège les mois passés, c'est la **date d'effet du Land** (ci-dessus) : une saisie vaut à partir du 1er du mois
en cours. Banc ⑥ : Land saisi au 01.01.2027 → la Schicht du 06.01.2026 reste comme AUS.

## Retour (bascule et retour arrière)
`app_config.read_from["lohn:feiertag_arbeitsort"] = "an"`, lu à chaque calcul. Absent, autre valeur, carte illisible : AUS.
Retour : retirer la valeur (les Länder saisis restent, sans effet). Banc : `feiertagArbeitsortSetzen(true|false|null)`.
Registre : ligne générée de src/lib/echtzeitKarte.js.

## Banc
src/lib/__tests__/t44-feiertag-arbeitsort.test.js — 16 tests. Rouges : 6 sans le branchement de lohn.js:695 ; 2 sans la
date d'effet ; 1 sans les ajouts de la maison (rejoué par paiea39-r, etu9).

## Hors lot (DIAG)
- src/modules/antraege/logic.js:992-996 : `deutscheFeiertage(j)` sans `sd`.
- src/modules/lohn/stundenzettelRegel.js:57-61 : fériés de Hesse 2026 écrits en dur.
