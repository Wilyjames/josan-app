# Interrupteur `lohn:feiertag_stundengenau` — FZ heure par heure, coupé à minuit (T47)

**Position par défaut : AUS** (= la règle ⑤ d'aujourd'hui, à l'identique). Règle de PAIE : A allume après la preuve
(accord permanent du propriétaire, T47 du 12.11.2026).

## Règle du propriétaire (correction du 12.11 12:21Z ; elle remplace « pause non retirée » de 10:44Z)
1. Une heure faite pendant un jour réglé férié (Lohn › Konditionen › FEIERTAGE) est une heure FZ ; la Schicht se coupe à
   minuit ; la pause se retire selon les RÉGLAGES de l'app (lib/lohn.js:697-704 : sur la part après minuit).
2. Chantier : moins de 8 h de travail = payé 8 h — plancher EXISTANT (src/modules/lohn/logic.js:1777 `mindestJeTag`), réutilisé.
3. Le Lohnmanager décide des exceptions — EXISTANT (`lohnSonderfall` l.1766, `LOHN_MANAGER_IST_VOR_BODEN` l.2031), réutilisé.
Taux inchangés.

## Ce qu'il change (src/lib/lnOptimierung.js:187, une ligne) — le FZ seulement ; le plancher et les exceptions ne bougent pas
| Schicht (à partir du 01.12.2026, Stichtag ⑤ ; pause 30 min selon l'app) | AUS (⑤, aujourd'hui) | AN |
|---|---|---|
| 24.12 20:00 → 25.12 04:00 (25 férié) | 0 h | 3,5 h (+ plancher : 7,5 h nettes → 8 h payées) |
| 25.12 08:00 → 16:30 (jour férié) | 8 h | 8 h |
| 25.12 20:00 → 26.12 04:00 (25 et 26 fériés) | 7,5 h | 7,5 h |
| 31.12 22:00 → 01.01 06:00 (01.01 férié) | 0 h | 5,5 h |
| 26.12 20:00 → 27.12 04:00 (27 non férié) | 7,5 h (toute la Schicht) | 4 h |
| jour normal | 0 h | 0 h |
Avant le 01.12.2026, ⑤ ne s'appliquait pas : rien ne change.

## Lecteurs (tous passent par `zuschlaegeFuer`, src/lib/lohn.js:741 → `zuschlagStundenOpt`)
Tous CHANGENT avec AN, de la même façon (une seule source) :
- Lohn-Monat / Brutto / DATEV : lib/lohn.js:876 `lohnVoll` ← src/modules/lohn/logic.js `lohnEinsatz` (et l.240) ;
- Nachweis / Stundenzettel : src/modules/lohn/nachweis.js:190 ;
- LN (Lohnnachweis-Dokument) : src/lib/lnw.js:351 ;
- Statistik : src/modules/statistik/logic.js (lohnVoll) ;
- Urlaubsentgelt (moyenne des Zuschläge) : src/modules/lohn/urlaubsentgelt.js (lohnVoll) ;
- Durchführung / Einsatzsteuerung / App.jsx (coûts, bandeaux) : lohnVoll ; lib/geld.js.

## Mois clos
Aucun mois clos n'est recalculé : la clôture garde ses instantanés ; AN ne touche que les mois ouverts recalculés.
Les mois d'avant le 01.12.2026 ne bougent pas (⑤ ne s'y appliquait pas).

## Bascule et retour arrière
`app_config.read_from["lohn:feiertag_stundengenau"] = "an"`, lu à chaque calcul (carte relue toutes les 5 min).
Absent, autre valeur, carte illisible : AUS. Retour : retirer la valeur. Banc : `feiertagStundengenauSetzen(true|false|null)`.
Registre : ligne générée de src/lib/echtzeitKarte.js (A.chef-lib).

## Preuve avant EIN
Pour le mois ouvert (décembre), l'écart FZ avant/après lu PAR L'APP, en compte de Schichten et en heures (aucun nom).

## Bancs
src/modules/lohn/__tests__/t47-feiertag-stundengenau-1112.test.js (14) : point 1 (AN 3,5 / 8 / 7,5 / 5,5 / 4 / 0 h) —
rouge sans le patch lib (3 cas), vert avec ; AUS = ⑤ à l'identique ; « ein » = AUS ; avant le Stichtag inchangé ;
point 2 (plancher 8 h existant) et point 3 (exceptions existantes) : témoins, verts avant et après.
