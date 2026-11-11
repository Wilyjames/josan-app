# RAPPORT a/rev-verlauf-1111 (revue 47 verlauf) — arrêt sur ordre, 11.11.2026 ~01:50Z

## Fait (poussé)
- Second audit V1–V4 ; fusion de l'audit a/mod-verlauf-1111 @205c789f98 (4 commits jugés BONS).
- Parcours : 050-F6, P020-F11 (déjà par l'audit), P020-F12, P070-03, P070-11, P100-03, P100-05, F-080-1, F-080-2 — corrigés, bancs repris sans .rouge, verts.
- n° 26 : écran derrière `read_from["verlauf:lohnsatz_maske"]` (AUS par défaut) ; serveur = migrations
  20261111304000 (H1 + masques), 304100 (H2), 304200 (H5 lecture directe event_log ; le « H4 » sante-prod/n° 32 est au lot H),
  304300 (greffe verlauf_seite / verlauf_richtigstellungen / verlauf_zu_refs). Inscrites `ausstehend`, `db-manifest vergleich` → 0.
  NON POSÉES. Runbook docs/schalter/verlauf-lohnsatz-maske.md.
- Dernier passage complet (avant les migrations numérotées) : 71 fichiers / 1108 tests → 0 ; eslint 0 ; build 133.
  Après : n26 PGlite + m02-manifest → 0.

## Reste
- Le passage des 26 bancs *pglite* qui touchent le journal, avec les 4 migrations désormais dans la chaîne, a été
  INTERROMPU par l'ordre d'arrêt : à jouer (grep -rlE "verlauf_seite|event_log_select|verlauf_med_verdeckt|
  event_log_partition_anlegen|verlauf_richtigstellungen|verlauf_zu_refs|verlauf_gezielt|verlauf_ohne_fixgehalt"
  src --include=*pglite*.test.js) avant de fondre la branche.
- Hors périmètre, décrit : P001-5 et verlaufListeGezielt (revue lib), H4/n° 32 (lot H), P100-09 (konsequenzen.js).
- Détails : src/modules/verlauf/__tests__/PASSATION-REVUE-47.md et REVUE-HORS-PERIMETRE-1111.md.

## Bancs (codes de sortie nus)
- `npx vitest run <71 fichiers du domaine> --maxWorkers=4` → 0 (1108 tests) — dernier passage complet, AVANT que les 4 migrations n° 26 entrent dans la chaîne.
- `npx vitest run src/modules/verlauf/__tests__/n26-lohnsatz-maske-entwurf-pglite.test.js src/__tests__/w2/m02-manifest-rekonstruktion-pglite.test.js` → 0 (10 tests), migrations dans la chaîne.
- `npx eslint` (fichiers touchés) → 0 ; `npx vite build` → 0 (133 fichiers) ; `node scripts/db-manifest.mjs vergleich` → 0 écart.
- `src/__tests__/sante-prod/s1-waechter-uhr-ticken-t23-pglite.test.js` → 1 à 00:40 Berlin (H4 / n° 32, `current_date` UTC — lot H ; ni sauté ni ralenti).
- NON JOUÉ (interrompu par l'ordre d'arrêt) : les 26 bancs *pglite* du journal avec les 4 migrations dans la chaîne.

## Migrations 20261111304000–304300
- Écrites, dans supabase/migrations, inscrites `ausstehend`. NON POSÉES nulle part. Interrupteur `verlauf:lohnsatz_maske` absent = AUS = comportement d'aujourd'hui (parité prouvée en PGlite).
- 304000 H1 + masques n° 26 · 304100 H2 · 304200 H5 (lecture directe event_log ; à la place de H4, qui est au lot H) · 304300 greffe verlauf_seite / verlauf_richtigstellungen / verlauf_zu_refs.
- Ordre : code (AUS) → migrations staging → interrupteur staging → prod (migrations, puis interrupteur avec l'OK du propriétaire). Retour : retirer la clé de read_from.

## Décisions tranchées
- Formule CSV et KW 53 : règle de l'audit gardée (plus stricte) à la fusion.
- `plan` et `planung` = un seul Bereich « Einsatzplanung » (P100-05 l'emporte sur le « Wochenplan » de P070-03).
- P070-11 : « 0 Einträge · Archiv nicht durchsucht » ; la tuile garde son étiquette seule (banc de forme).
- n° 26 : taux horaires par personne masqués derrière l'interrupteur (décision du coordinateur) ; règles sans personne restent lisibles.
- Bancs existants réécrits aussi strict (jamais assouplis) : agenten-e42, agenten-e41, agenten-bau-app-ronde6, verdienst-nur-lohn-je-person, n192 non touché, mod-verlauf-1111/{sicht, csv-keine-formel, richtigstellung-erbt-die-vertraulichkeit}, lauf4/gs0-d2 et n136 (par l'audit).

## Hors périmètre (décrit, non corrigé)
- P001-5 : src/lib/verlauf.js:525 (retirer `frischGelesen(EVENTLOG_KEY) &&`) + src/lib/verlaufTabelle.js:51-58 (`kvJournalOffen` ne garde pas « ouvert » sur erreur réseau) — revue lib.
- R1 : src/lib/verlauf.js:1723-1736 `verlaufListeGezielt` ne lit que 14 jours en mode tables — revue lib.
- H3 : src/lib/konsequenzen.js:232 et :238, filtre « Wer » sur un auteur objet — propriétaire de konsequenzen.js.
- H4 / n° 32 : supabase/migrations/20261108120000_sante_prod_s1_dokument_ablauf_ohne_zwilling.sql:60 `current_date` → jour de Berlin — lot H.
- P100-09 : src/lib/konsequenzen.js `bezugText` montre l'UUID entier d'une Richtigstellung.

Tête : voir `git log -1` de la branche (mise à jour à chaque push).

---
# Reprise M1.c-durch (11.11.2026, 04:45Z–05:15Z)

## Fait
- a/mod-verlauf-1111 @205c789f98 déjà contenue. Train ac82d59cc9 fusionné (merge). Un conflit : supabase/baseline/manifest-abweichungen.json —
  résolu : version du train (112000, 120000, 121000 retirées de l'attente, posées au train 29) + les 4 entrées 304000–304300 de la branche (non posées).
- Le « Reste » ci-dessus (26 bancs *pglite* du journal avec les 4 migrations dans la chaîne) est JOUÉ.

## Bancs (codes nus), tête après fusion
- npx vitest run src/modules/verlauf src/__tests__/mod-verlauf-1111 src/__tests__/w2/m02-manifest-rekonstruktion-pglite.test.js src/__tests__/verdienst-nur-lohn-je-person.test.js src/lib/__tests__/n136-bezug-nennt-son-sujet.test.js → 0 (23 fichiers, 360 tests)
- npx eslint src/modules/verlauf → 0 (0 erreur, 3 avertissements exhaustive-deps VerlaufView.jsx:288, fichier du lot J)
- 26 bancs *pglite* du journal (grep du « Reste ») --maxWorkers=3 → 1 : 23 fichiers verts (289 tests), 3 ROUGES :
  src/__tests__/h2/verlauf-lese-index-perf-pglite.test.js, src/__tests__/h2/verlauf-tueren-domaenen-perf-pglite.test.js,
  src/__tests__/w4/w4-reihenfolge-31-32-pglite.test.js — même cause : « 20261111304200 … function public.verlauf_med_verdeckt(text, text, jsonb, text) does not exist ».
  Les deux harnais rejouent B2 (20261106120500) à part : h2Welt la retire, w4-reihenfolge la rejoue après la 3.2 ; 304100/304200/304300 greffent sur B2 et doivent suivre le même sort.

## Correction des 3 rouges (HORS de mes fichiers ; w4-reihenfolge est dans le lot L → non touché ; proposée à A dans le RENDU)
- src/__tests__/w4/w4-reihenfolge-31-32-pglite.test.js:32, NACH_32 : ajouter "202611113040", "202611113041", "202611113042", "202611113043".
- src/__tests__/h2/_h2-welt.js:25, liste `ohne` de r32Base : ajouter "20261111304100_rev_verlauf_h2_korrektur_medizin.sql", "20261111304200_rev_verlauf_h5_direkt_lesen.sql", "20261111304300_rev_verlauf_seite_maske.sql".
- Essayé localement (non commité) : les 3 bancs → 0 (3 fichiers, 13 tests).

## LOT prioritaire
- a/lot-j-geld-sicht-1111 touche bereiche.js, VerlaufView.jsx, csv.js, lohnMaske.js, repository.js, sicht.js, zeitraum.js et 4 bancs : non touchés avant le VERDICT du lot J.

## POINT D'ARRÊT
- Wagon rendu à A avec la correction de harnais à poser à la fonte. Suite : revue en profondeur de verlauf en relecture seule tant que le lot J n'a pas son VERDICT (zaehler.js et les bancs hors lot restent ouverts).

## P100-05 rouverte par M2.v18 — corrigée (11.11 ~11:05Z, reprise M2 de M1.c-durch)
- Cause : la reprise précédente avait réécrit l'import du banc vers `bereiche.js` au lieu de poser la porte que le banc appelle.
- Correction : module pur neuf `src/modules/verlauf/domaenen.js` (`verlaufDomaeneLabel`, `verlaufDomaeneIcon`, `verlaufDomaeneKanon`) qui délègue à `bereiche.js` ; plan/planung → « Einsatzplanung ». Banc du parcours committé tel quel (@c76cecc127).
- Bancs : src/modules/verlauf + parcours-100 : 20 fichiers / 232 verts ; 40 voisins de src/__tests__ : 660/660 ; eslint 0. Tête 03ecb615cd. Fusion de coord/train-ecrans-5 non faite (conflit supabase/baseline/manifest-abweichungen.json, hors module).

## POINT D'ARRÊT (M2, 11.11 ~11:15Z)
P100-05 rendue à A. Rien en cours non poussé. Suite : 12 messages sans accusé de inbox/M1.c-durch (P051, P052-2, PR-gf-c-08, audit-knopf, PR-tl-c-01/02, P058-1, F22b eslint, P055-F3, P068-D3/D4), et le VERDICT A « TRAIN 32 avec le lot L ».
