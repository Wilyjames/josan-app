# Interrupteur `lohn:feiertag_stundengenau` — FZ heure par heure, coupé à minuit (T47)

**Position par défaut : AUS** (= la règle ⑤ d'aujourd'hui, à l'identique). Règle de PAIE : A allume après la preuve
(accord permanent du propriétaire, T47 du 12.11.2026).

## Règle du propriétaire
Une heure faite pendant un jour réglé férié (liste Lohn › Konditionen › FEIERTAGE) est une heure FZ ; une heure d'un
jour normal ne l'est pas. La Schicht à cheval sur minuit se coupe à minuit. Taux inchangés.

## Ce qu'il change (src/lib/lnOptimierung.js `zuschlagStundenOpt`, une condition)
| Schicht (à partir du 01.12.2026, Stichtag ⑤) | AUS (⑤, aujourd'hui) | AN |
|---|---|---|
| 24.12 20:00 → 25.12 04:00 (25 férié) | 0 h | 4 h (3,5 h avec la pause légale) |
| 25.12 20:00 → 26.12 04:00 (25 et 26 fériés) | 8 h | 8 h (7,5 h avec la pause) |
| 31.12 22:00 → 01.01 06:00 (01.01 férié) | 0 h | 6 h (5,5 h avec la pause) |
| 26.12 20:00 → 27.12 04:00 (27 non férié) | 8 h (toute la Schicht) | 4 h |
| jour normal | 0 h | 0 h |
Avant le 01.12.2026, ⑤ ne s'appliquait pas : rien ne change (heure par heure dans les deux positions).
**La pause** : la pause de la Schicht est déduite de la part après minuit (lohn.js:700-704, `pauseNachMitternachtAb`).
Les valeurs du concept (4/8/6 h) sont celles d'une Schicht sans pause. À confirmer par le propriétaire si besoin.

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
src/modules/lohn/__tests__/t47-feiertag-stundengenau-1112.test.js (9) : AN 4/8/6/0 h + 26→27 + variante pause ;
AUS = ⑤ à l'identique ; « ein » = AUS ; avant le Stichtag inchangé. Rouge sans le patch lib (4 cas AN), vert avec.
