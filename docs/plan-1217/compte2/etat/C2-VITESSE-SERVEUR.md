# État C2-VITESSE-SERVEUR — 22.12.2026 (UTC)

## 1. Identité et mission
- C2-VITESSE-SERVEUR, fenêtre fille de COORD2 (session_013TyqLHrk3FbtwnUwvU93ET), compte 2, Wilyjames/josan-app. Base : h87 88d03b4bd2.
- Mission : accélérer, dans l'ordre, netz_automatik_heute (≈ 371 ms prod), zwilling_regler_lesen (≈ 329 ms), puis toute RPC lue
  par la Lage au démarrage > 150 ms (mesurer et lister). Un paquet par RPC : clé `perf:<nom>_1222` AUS, fiche, migration
  2026122212xxxx + inverse, preuve PGlite AN = AUS à l'octet en UTC et Berlin. Aucune écriture en vraie base.

## 2. Statut et heure
- en cours : P1 netz_automatik_heute — mesure de base (PGlite, monde grossi, 1 505 clés prod AN).

## 3. Passé
- Lecture EXIGENCES, VITESSE-1221, état C2-VITESSE (piste P6 non poussée : `offset 0` dans netz_autopilot_heute).

## 4. En ce moment
- Branche `c2/vitesse-serveur-p1-1222` (base h87). Mesure AVANT de netz_automatik_heute et zwilling_regler_lesen.

## 5. Prochaines étapes
1. P1 : migration + inverse + banc PGlite + fiche ; PRÊT.
2. P2 zwilling_regler_lesen. 3. Relevé des RPC de la Lage > 150 ms.

## 6. Reste
- P1, P2, P3+ (liste à établir).

## 7. Comment reprendre
- `git fetch origin c2/vitesse-serveur-p1-1222 && git checkout c2/vitesse-serveur-p1-1222`
- Clés prod : `awk -F'\t' '$2=="an"{print $1}' docs/plan-1217/controle/CLES-PROD-1330.tsv > cles.txt` (bus)
- Mesure : `TZ=UTC node scripts/c2-vitesse/zeit.mjs --cles cles.txt --gross 1 --n 5 --rpc netz_automatik_heute,zwilling_regler_lesen [--sql <migration> --nach-an <clé>]`
