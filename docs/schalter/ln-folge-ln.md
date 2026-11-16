# Interrupteur `ln:folge_ln` (train 41, P3 P75 D4, 14.11.2026)

Reprise de feat/qcm-los-l1@d8fd3d7fa5, QCM D4 (Inhaber-Entscheid 30.10.2026) : « Figer la version signée ; nouveaux jours dans un LN de suite ; « Archiver » retire toute la chaîne ».

- Où : `app_config.read_from["ln:folge_ln"]`. `"an"` = allumé ; absent ou autre valeur : AUS.
- Code :
  - `src/lib/dokument/lnL1Schalter.js` (`lnFolgeLnAn`) ;
  - `src/lib/dokument/folgeLn.js` (pur : `folgeLnPlan`, `ganzeKette`) ;
  - `src/lib/dokument/ablage.js` (`nachfuehren`, `ketteArchivieren`, portes `zustand` et `archivieren`), modifié SUR les lignes existantes ;
  - `src/lib/dokument/objekt.js` (`folgeVon` gardé par `normDokument` s'il est posé).

## AUS (défaut) : comme aujourd'hui
Un LN signé dont le plan change reçoit une Fassung v(n+1), sans signature. « Archivieren » ne prend que le document nommé.

## AN, pour les Leistungsnachweise seulement (`istLnwVorlage`)
- ① La Fassung signée reste figée : un changement sur SES jours n'écrit rien.
- ② Les jours neufs vont dans un Folge-LN : une chaîne à part, qui pointe sur la Fassung signée (`folgeVon`). Un Folge-LN ouvert est mis à jour.
- ③ « Archivieren » (et la porte Postfach `zustand → archiviert`) retire toute la chaîne : toutes les Fassungen et les Folge-LN. Une chaîne archivée n'est plus mise à jour sans geste ; la geste de la Disposition reste possible.
- Aucun droit changé. Aucune migration.

## Bancs
- `src/__tests__/t41-ln-a-1114/p75-folge-ln-digital.test.js` (AN et AUS).
- `src/__tests__/w4/r33-dokument-setzen-client-pglite.test.js` ⑥ : 24 écritures (réécriture déclarée, +ketteArchivieren, même forme).

## Écran
LN-Management › un LN signé, puis le plan change (jour neuf, jour signé). Datencenter › archiver un LN signé qui a un Folge-LN.

## Retour arrière
Retirer la valeur. Les Folge-LN déjà nés restent des documents normaux (leur `folgeVon` n'est plus lu). Allumage par M4 seul, staging d'abord.
