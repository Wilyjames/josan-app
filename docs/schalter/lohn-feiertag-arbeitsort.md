# Interrupteur `lohn:feiertag_arbeitsort` — le FZ suit le férié du lieu de travail (T44, option A)

**Position par défaut : AUS** (= aujourd'hui, à l'identique). Règle de PAIE : décision M6 du 16.11.2026 16:28Z
(option A ; des chantiers existent hors de Hesse). Base : la tête prod 8b2c35a640.

## Règle
- Le Feiertagszuschlag (FZ, Lohnart 8102) se juge au jour férié du **Land où l'on travaille** (le chantier de la Schicht),
  pas à celui du siège.
- AN : si le chantier de la Schicht (`e.baustelle`) porte un Land saisi **et** que ce Land diffère de celui de l'entreprise
  (réglage A12 `feiertage.bundesland`, standard « HE »), le FZ se calcule sur les fériés **légaux** de ce Land
  (`feiertageLand`, src/lib/feiertageLand.js). Sinon : la liste de la maison (Lohn › Konditionen › FEIERTAGE), comme AUS.
- Le jour où la Schicht **commence** décide (règle ⑤ en vigueur depuis le 01.12.2026, inchangée).
- Fériés partiels (selon la commune) : non comptés.
- Taux inchangés.

## Ce qui ne change PAS (lot B, à venir)
- Le jour férié payé non travaillé (Nachweis, Lohnart 1004 : src/modules/lohn/nachweis.js:1219-1228) reste sur la liste de la maison.
- Congés, compte d'heures, Büro : liste de la maison.

## Saisie du Land du chantier
- Stammdaten › Baustellen-Adressen : colonne « Bundesland » (16 sigles), **visible seulement sous AN**.
- Rangé dans `stammdaten.baustellenAdrFelder[<chantier>].bundesland` : même groupe de droits que l'adresse
  (`baustellen.adresse_bearbeiten`, serveur 20261031146100) → **aucune migration**.
- Réécrire l'adresse garde le Land (`mitBaustellenAdresse`). La lecture de l'adresse (`baustellenAdresseFelder`) ne change pas.

## Lecteurs (tous passent par `zuschlaegeFuer`, src/lib/lohn.js:695)
Lohn-Monat / Brutto / DATEV (`lohnVoll`), Nachweis (`zuschlagStunden`), LN (lnw.js), Statistik, Urlaubsentgelt (moyenne des
Zuschläge), lnOptimierung (règle ⑤ et `feiertag_stundengenau` reçoivent le même Set).

## Effet en prod à la bascule
Le carnet des chantiers n'a aujourd'hui **aucun Land** : allumer = **0 écart** tant qu'aucun Land n'est saisi
(banc ④ : 1 460 Schichten 2026-2027, AN = AUS). Les écarts n'apparaissent qu'au premier Land saisi ≠ HE.

## Mois clos
Aucun mois clos n'est recalculé (la clôture garde ses instantanés).

## Bascule et retour arrière
`app_config.read_from["lohn:feiertag_arbeitsort"] = "an"`, lu à chaque calcul. Absent, autre valeur, carte illisible : AUS.
Retour : retirer la valeur (les Länder saisis restent, sans effet). Banc : `feiertagArbeitsortSetzen(true|false|null)`.
Registre : ligne générée de src/lib/echtzeitKarte.js.

## Banc
src/lib/__tests__/t44-feiertag-arbeitsort.test.js — 9 tests ; 3 rouges si l'on retire le branchement de lohn.js:695.

## Hors lot (DIAG)
- src/modules/antraege/logic.js:992-996 : `deutscheFeiertage(j)` sans `sd`.
- src/modules/lohn/stundenzettelRegel.js:57-61 : fériés de Hesse 2026 écrits en dur.
