# État C2-PS-KONZEPT-ENTSCHEIDUNG-2 — 22.12.2026 04:33Z

## 1 · Identité et mission
Fenêtre fille de COORD2 (compte 2). Remise compte2/REMISE-PS-KONZEPT-ENTSCHEIDUNG.md : P3 = concept ch. 15 (apprentissage,
clé planspiel:konzept_lernen_1221), P4 = ch. 13 (temps et qualité, clé planspiel:konzept_zeit_1221), paquets séparés, clés AUS,
fiches docs/schalter (Empfehlung: an). Ordre du Chef en cours de route : « Tous les rouges doivent être corrigés ».

## 2 · Statut et heure
EN COURS (pas encore de PRÊT) — 22.12.2026 04:33Z.

## 3 · Passé (fait, poussé)
| branche | tête | contenu |
|---|---|---|
| c2/ps-konzept-lernen-p3-h82-1221 | 1ea05a4603 | P3 : 6 niveaux de preuve, semaines alignées par Bahnhof (Gedächtnis V2 wochen.js), fiche de leçon 15.2, « Warum? » 15.3 (Einsatzzusage, Bahnhof), boutons vers Gedächtnis / Stimme. Rouges corrigés : referenzen20, nachweis-1219, team-unterkunft-1219, selbst-lesen-ecran-1219, sperre-1218 et registre-1217 (délai 60 s), heute-zuerst-host-1219-chromium (?worker&url), wochenplan-v2-unten-1220-browser (lecture avant calcul), 4 bancs copies d'avant hors de src/ (_basisDatei.js : ENOENT de c2-cles-2bis). Prod h86 a638160e5b FUSIONNÉE (pas de rebase). |
| c2/ps-konzept-zeit-p4-1221 | 6a7a423fc5 | P4, EMPILÉ sur P3 : date de référence + 6 horizons, Einsatzzusagen qui suivent le Zeitregler, 4 dates (nuit, changement d'heure), fiabilité des sources (quelleBewerten), prévision contre 3 Ist + référence Vorwoche (fehlerMasse), semaine suivante (naechsteWoche). P3 + h86 fusionnés. |
Unitaires UTC + Berlin verts. App montée (prod h82) : P3 et P4 verts en AN (5 sessions, 0 écriture), AUS = prod OUI (0/1 280).
Base h80 abandonnée (h80 et h82 entraient en conflit sur la ligne unique de spaet.js).

## 4 · En ce moment
Suites finales P3 (tête 1ea05a4603) : 0 rouge en UTC et en Berlin (11 123 verts chacun). Chaîne en cours : build prod h86 → banc app montée P3 (5 sessions + AUS = prod) → banc P4 → suites sur la tête P4.

## 5 · Prochaines étapes
1. Suites finies sans rouge → builds prod h86, P3, P4 ; banc echt.mjs (scripts/planspiel-konzept-1221, --pruefung pruefung-lernen.mjs / pruefung-zeit.mjs, --dazu planspiel:konzept_engagement_1221[,planspiel:v2_gedaechtnis_ort_1221 | ,planspiel:zeit_1218]).
2. lot_fini.py P3 → CONTROLE-OK, ligne PRÊT, message COORD2. 3. Suites sur la tête P4, lot_fini P4, PRÊT, message.

## 6 · Reste
Rien d'autre que les étapes ci-dessus. Remarque pour la pose : P4 contient P3 ; poser P3 puis P4 (ou P4 seul).
Non fait (aucun rouge observé) : kr3-quellen-zeit-voll-1219 et kr3-quellen-lesung-1219 modifient un vrai fichier de src/ le temps d'une contre-épreuve.

## 7 · Comment reprendre
git fetch origin c2/ps-konzept-lernen-p3-h82-1221 c2/ps-konzept-zeit-p4-1221 ; bancs : TZ=UTC et TZ=Europe/Berlin npx vitest run src/modules/planspiel1215 src/modules/v2 ;
unitaires du paquet : lesen/__tests__/lernen1221.test.js, zeit1221.test.js, host/__tests__/lernen1221-host.test.js, zeitKonzept1221-host.test.js ;
app montée : node scripts/planspiel-konzept-1221/echt.mjs --cles CLES-AN-PROD.txt --schalter <clé> --pruefung <pruefung> --dist <dir> --neu-bauen --basis-dist <build prod> --bruit ;
puis python3 -I docs/plan-1217/controle/lot_fini.py <branche> <sha11> COORD2 C2 depuis un checkout du bus.
