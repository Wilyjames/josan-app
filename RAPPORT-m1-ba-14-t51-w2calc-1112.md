# RAPPORT M1.ba-14 — T51 W2, moitié CALCUL : `src/modules/projekte/tracker.js` (12.11.2026)

Branche `m1/t51-w2calc-1112`, tirée de la prod @41e9dfc9f7 et fusionnée avec `m1/t51-nachtrag-1112` (docs T51). Ligne de M1 (10:24Z). C'est le second poste de W2 prévu par A ; les ÉCRANS de W2 sont à ba-04, qui importera ces fonctions.

## Livré
- `src/modules/projekte/tracker.js` (NEUF, pur : aucun import, ni React, ni stockage, ni horloge ; la date du jour est un paramètre) :

  | Fonction | Ce qu'elle calcule |
  |---|---|
  | `lnStatusProjekt(projekt, param)` | le statut et les montants de chaque LN (§3.1, §3.2) sur tout le projet |
  | `losTracker(los, { ln, register, param })` | les positions (§3.3), la ligne SUMME et les KPI du Los (§3.4), la tuile |
  | `projektTracker(projekt, { register, param, heute })` | tous les Lose, le Cockpit (§3.5) et la vue mensuelle |
  | `monatsUebersicht(lose, { param, heute })` | E8 (budget actuel) et E9 (fenêtre) |
  | `statusVon`, `kachelText`, `fixedDe`, `balken`, `edate`, `tagNr`, `isoVonTag`, `trackerParameter` | les aides |
  | `STATUS`, `STATUS_KURZ`, `LN_STATUS`, `TRACKER_STANDARD`, `MOIS`, `ABWEICHUNG_EUR`, `MONATE_MAX`, `MONATE_TABLEUR` | les constantes |

- **Seuils = PARAMÈTRES d'entrée** : `param = { alarm, warn, ziel, mwst, beginn, ende }`. Les défauts sont 25 / 40 / 50 % et 19 % ; W6 de ba-04 fournira les valeurs. Une valeur absente ou non numérique prend le défaut.
- **Entrées neutres**, documentées en tête du fichier :
  - `los.positionen[] { nr, kurztext, preis, mengeLV, mengeNT (manuelle) }` ;
  - `los.abrufe[] { ln, datum, rechnungNr, rechnungBrutto, bezahltAm, mengen }` ;
  - `los.tracker { budgetNetto, ntManuellEur }` ;
  - `register[] { losId, nr, status: entwurf|beantragt|genehmigt|abgelehnt, mengeBeantragt, mengeGenehmigt }` (W3 y ramène ses statuts).
- Pas de Handlung ni d'Alarm-Zentrale : c'est le rôle de ba-13 (ligne de M1).

## Décisions et écarts déclarés
- **E1** : le doublon de Rechnungs-Nr. se cherche sur **tous les Lose du projet**, et toutes les occurrences sont marquées. Le doublon de LN-Nr. se cherche dans le Los. Les deux comparaisons ignorent la casse et les espaces (COUNTIF).
- **E8** : la vue mensuelle utilise le budget **actuel** pour tous les mois, comme le tableur.
- **E9 — écart au tableur** : la fenêtre va de Projektbeginn à Projektende, au moins jusqu'au mois de `heute`, avec un plafond de 36 mois. Sans Ende ni `heute`, elle garde les 13 mois du tableur. Le jeu fictif (01.01 → 31.12.2026) donne donc 12 mois, là où B-MON-5 en compte 13. Un banc le dit.
- **E2 (tête corrective, décision de M1) — « Bezahlt » a UNE source, `tracker.js`** : `lnStatusProjekt(projekt, param, { heute })`, `losTracker(los, { …, heute })` et `projektTracker(…, { heute })` prennent la date du jour en PARAMÈTRE (le fichier reste pur).
  - date de paiement valide ≤ `heute` = Bezahlt (le jour même compte) ; sans `heute`, toute date valide compte ;
  - date valide après `heute` = **ne compte pas** : la ligne reste « RE offen », avec `bezahltZukunft: true` ;
  - sans date valide mais `validiert === true` = Bezahlt, avec `bezahltOhneDatum: true`, si `param.ohneDatumZaehltValidiert` (**défaut true**, `false` le coupe) ; la ligne n'est PAS comptée en RE offen (pas de double compte). Seul `true` vaut validé ;
  - vue mensuelle : un LN validé sans date se place à son LN-Datum (`kurvenDatum`) ; sans aucune date, il compte dès le 1er mois (le reste mensuel = le reste du KPI).
  - `rechnungBrutto` : rempli par l'appelant depuis `state:rechnreg` (brutto, sinon netto × (1 + mwst)) ; `tracker.js` ne lit aucun stockage.
  - **Correctif 2 (bug signalé par ba-04)** : un LN validé sans AUCUNE date (ni LN-Datum ni paiement, cas réel des LN importés) donnait letzterTag = -Infinity, puis RangeError dans isoVonTag. Maintenant letzterTag = null, comme « aucun LN payé » : la prévision est neutralisée et les quantités payées comptent. C'est un écart déclaré, car la SPEC §3.4 M4 ne couvre pas ce cas. Il a son banc dans b-e2. L'ancienne tête reproduisait l'exception, la nouvelle est verte.
  - **`param.toleranzEur`** (go de M1, demandé par ba-04) : c'est la tolérance de l'écart Rechnung − LN, le champ « Toleranz RE – LN (€) » de W6. Défaut 1 €, la constante ABWEICHUNG_EUR, devenue le défaut : le comportement par défaut est identique, et les bancs B-LN sont inchangés et verts. Une valeur absente, négative ou non numérique donne 1 €. Bancs dans b-e2.
  - **Réponses du propriétaire (E1–E17, 10:39Z), correctif 4** :
    - E2 : un LN compte AU PAIEMENT. `ohneDatumZaehltValidiert` passe à **false par défaut**. « Validé, pas payé » reste RE offen, avec `validiert: true` sur la ligne pour l'affichage à part. L'option `true` reste possible, mais ce n'est plus la règle.
    - E8/E9 : la courbe va de Projektbeginn à **Projektende**, plafond 36 mois, et ne s'étend plus jusqu'au mois de `heute` quand l'Ende est passé. Sans Ende, elle va jusqu'au mois de `heute`, et sans les deux elle garde 13 mois. Banc E9 : Ende 31.03 → 3 mois (au lieu de 11) ; sans Ende, au 12.11 → 11 mois.
    - E3 (contrôle d'écart à 1 €, `toleranzEur`), E6 (NT-Vorschlag selon la formule du tableur, seulement Alarm/Erschöpft) et E17 (une position sans quantité a une base 0, donc le statut « – », hors alarme) : déjà conformes, rien n'a changé.
  - **Correctif 5, scanner n91 (trouvé par ba-01)** : le texte C8 de la tuile (`kpi.text`) composait `${fixedDe(x)} €` à la main. Il passe maintenant par `euro()` de lib/format.js (lecture seule de lib) et donne « 46.830,25 € von 138.000,00 € netto ». C'est un écart déclaré au FIXED(x, 0) du tableur : la règle de l'app passe avant. Le banc B-KPI-16 porte les nouvelles valeurs au centime ; aucune assertion n'est retirée.
  - `trackerParameter(param)` garde son nom ; il rend en plus `ohneDatumZaehltValidiert`.
  - Pas codé ici (contre-ordre de M1 : seulement E2 et les formes) : l'aide registre ← nachtraege ; la correspondance des statuts est donnée à ba-13 dans le mot.
- **E9** : M1 : « d'accord, 13 mois. Garde l'écart déclaré. » Je le lis ainsi : 13 mois quand il n'y a ni Ende ni `heute`, et la fenêtre projet comme écart déclaré. Le code de E9 n'a donc pas changé.
- **Erreur de calcul dans T51-BANCS.md**, signalée à ba-04 : « 33,94 % » pour 46 830,25 / 138 000 (B-KPI-4 010, B-MON-4). La valeur exacte est 33,935 %, qui s'arrondit à **33,93 %**. Le banc teste le rapport exact, et `prozentDe()` (nouveau) l'affiche « 33,93 % » (banc d'affichage, demandé par M1).
- **Hors périmètre, pas codé ici** : B-AZ-* et B-HB-* (Alarm-Zentrale et Handlungsbedarf : ba-13), B-NTA-* (NT-Antrag : W5), B-REG-* (Übersicht du registre : W3). B-NTV-1 à 7 sont couverts, puisque le NT-Vorschlag est une colonne de position.

## Bancs
`src/__tests__/t51-w2calc-1112/` (aucun navigateur), sur le jeu fictif de T51-BANCS §0 (4 Lose, 17 positions, 6 lignes de registre, 15 LN) :
- `b-ln` (B-LN-01 à 15, ligne vide, E1, casse, date invalide) ;
- `b-pos` (B-POS-010 à 013, B-PROG, B-GR-09/13/14/17, B-NTV-6/7, seuils en paramètre) ;
- `b-kpi-cockpit` (B-KPI-1 à 16, B-SUM, B-KACH, B-COCK-1 à 7, B-MON-1 à 5, E9, EDATE) ;
- `b-e2` (tête corrective) : un banc par cas de E2 (date ≤ heute, validé sans date, date future), la vue mensuelle, l'affichage « 33,93 % ».

Tête corrective : `b-pos` et `b-kpi-cockpit` passent maintenant `heute: "2026-12-31"`, car le jeu fictif paie le Los 013 les 20 et 30.11. Au 12.11 ces paiements sont futurs (cas 3 de E2, banc dans `b-e2`). Correction de banc : dans B-KPI-4, l'assertion du Los 011 était tombée dans un commentaire. Elle est remise en code, et elle est verte.

Valeurs au centime et au jour.

| Course | Résultat |
|---|---|
| Bancs W2 calcul (E2, correctif 2, toleranzEur, réponses du propriétaire) | 4 fichiers, **78 verts** |
| Avec `src/modules/projekte/__tests__/*` (filtre transitif : 0 navigateur, puis piège ; garde @6dfaaf9adb, vitest, env -u) | **67/67 fichiers, 558 verts, tentatives sortantes : 0** (r35-akte-pglite : timeout sous charge parallèle, vert seul, 13/13) |

Aucune assertion retirée, aucune borne montée. Lint propre. Interrupteur : aucun ici, puisque rien n'appelle ces fonctions avant les écrans de W2 (sous `projekte:nachtrag_tracker`). Migration : aucune.

## POINT D'ARRÊT
Tête corrective E2 livrée (W6 non touché). RENDU correctif à A, la tête annoncée à ba-04 (qui la fusionne dans m1/t51-w2-1112) et à ba-13.
