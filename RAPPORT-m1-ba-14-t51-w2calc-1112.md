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
- **« Bezahlt » = une date de paiement valide**, exactement la SPEC (`ISNUMBER(G)`), sans comparaison au jour. **Différence avec ba-13 (W4)** : `trackerAlarm.js` compte aussi un Abruf « validé » sans date, et ne compte une date qu'à partir du jour (E2). Les deux modèles sont à aligner ; voir le mot à ba-13.
- **Erreur de calcul dans T51-BANCS.md**, signalée à ba-04 : « 33,94 % » pour 46 830,25 / 138 000 (B-KPI-4 010, B-MON-4). La valeur exacte est 33,935 %, qui s'arrondit à **33,93 %**. Le banc teste le rapport exact.
- **Hors périmètre, pas codé ici** : B-AZ-* et B-HB-* (Alarm-Zentrale et Handlungsbedarf : ba-13), B-NTA-* (NT-Antrag : W5), B-REG-* (Übersicht du registre : W3). B-NTV-1 à 7 sont couverts, puisque le NT-Vorschlag est une colonne de position.

## Bancs
`src/__tests__/t51-w2calc-1112/` (aucun navigateur), sur le jeu fictif de T51-BANCS §0 (4 Lose, 17 positions, 6 lignes de registre, 15 LN) :
- `b-ln` (B-LN-01 à 15, ligne vide, E1, casse, date invalide) ;
- `b-pos` (B-POS-010 à 013, B-PROG, B-GR-09/13/14/17, B-NTV-6/7, seuils en paramètre) ;
- `b-kpi-cockpit` (B-KPI-1 à 16, B-SUM, B-KACH, B-COCK-1 à 7, B-MON-1 à 5, E9, EDATE).

Valeurs au centime et au jour.

| Course | Résultat |
|---|---|
| Bancs W2 calcul | 3 fichiers, **69 verts** |
| Avec `src/modules/projekte/__tests__/*` (filtre transitif : 0 navigateur, puis piège ; garde @6dfaaf9adb, vitest, env -u) | **66/66 fichiers, 549 verts, tentatives sortantes : 0** |

Aucune assertion retirée, aucune borne montée. Lint propre. Interrupteur : aucun ici, puisque rien n'appelle ces fonctions avant les écrans de W2 (sous `projekte:nachtrag_tracker`). Migration : aucune.

## POINT D'ARRÊT
Livré. RENDU WAGON à A, puis un mot à ba-04 et à ba-13 avec la tête.
