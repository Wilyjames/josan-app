# Interrupteur `lohn:minijob_baustelle_mindest` — le Minijobber de la Baustelle a lui aussi le plancher de 8 h (T47 d)

**Position par défaut : AUS** (= la paie d'aujourd'hui, au centime : un contrat geringfügig n'a pas de plancher).
Règle de PAIE : M2 allume après la preuve.

## Règle du propriétaire (12.11.2026 13:00Z, via M2 — définitive)
- Pour les Mitarbeiter de la BAUSTELLE (pas le Büro), moins de 8 h de travail = payé 8 h. Le MINIJOBBER de la Baustelle a lui
  AUSSI ce plancher.
- Le Lohnmanager peut décider des exceptions, qui passent AVANT le plancher.

## Ce qu'il change
`src/modules/lohn/logic.js` : `mindestOhneMinijob()` = `MINDEST_OHNE_MINIJOB && !minijobBaustelleMindest()`, lu par
`mindestJeTag` (le plancher) et par `mindestGrundPflicht` (mindestGrund.js : un décompte du Lohnmanager sous 8 h demande un
Grund). La constante `MINDEST_OHNE_MINIJOB` reste `true` : sous AUS, rien ne bouge.

| Jour ≥ 09.11.2026 (MINDEST_V2_AB) | AUS | AN |
|---|---|---|
| Minijob, Schicht de chantier 6 h | 6 h payées | 8 h payées (+2 h, ligne 1006) |
| Minijob, Schicht de chantier 9 h | 9 h | 9 h |
| Minijob, Büro (999) 6 h | 6 h | 6 h |
| Minijob, chantier 6 h, Sonderfall ou décompte du Lohnmanager | 6 h | 6 h (l'exception passe avant) |
| Minijob, décompte du Lohnmanager sous 8 h, chantier | pas de Grund exigé | Grund exigé |
| Vollzeit / Teilzeit | inchangé | inchangé |

Réutilisés, pas doublés : `mindestJeTag`, `MINDEST_NUR_BAUSTELLE`, `lohnSonderfall`, `LOHN_MANAGER_IST_VOR_BODEN`.

## Lecteurs (tous par `mindestJeTag` / `mindestGrundPflicht`)
Lohn-Monat et DATEV, Mitarbeiter-Verlauf, Monats-Detail, Lohnabrechnung (PDF legacy), Nachweis, porte du décompte
(zeitbefund `abrechnungSetzen` / `abrechnungNachtragen`). Tous changent ensemble sous AN.

## Mois clos
Aucun mois clos n'est recalculé : la clôture garde ses instantanés. Le plancher lui-même ne vaut qu'à partir du 09.11.2026.
Attention 603 € : AN peut faire monter un Minijob au-dessus de la limite mensuelle ; la preuve doit le compter.

## Bascule et retour arrière
`app_config.read_from["lohn:minijob_baustelle_mindest"] = "an"`, lu à chaque calcul. Absent, autre valeur, carte illisible :
AUS. Retour : retirer la valeur. Banc : `minijobBaustelleMindestSetzen(true|false|null)` (minijobMindest.js).
Registre : ligne générée de src/lib/echtzeitKarte.js (A.chef-lib).

## Preuve avant AN
Pour le mois ouvert, lu PAR L'APP : le nombre de jours de Minijob relevés, les heures et l'euro ajoutés, et le nombre de
Minijobs qui passeraient la limite mensuelle (aucun nom).

## Bancs
`src/modules/lohn/__tests__/t47d-minijob-baustelle-8h-1112.test.js` : AUS = aujourd'hui (Minijob 6 h → 6 h) ; AN = Minijob
de chantier 6 h → 8 h, 9 h inchangé, Büro 6 h → 6 h, exceptions avant le plancher, Lohn-Monat, Grund. Les bancs rmh0-mindest-8h,
audit1011-mindest-ein-rechenweg et ln-opt-mindest-grund (« pas de plancher pour le Minijob ») restent tels quels, verts sous AUS.
