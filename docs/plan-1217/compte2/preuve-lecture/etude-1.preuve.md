# Preuve de lecture : bus/docs/plan-1217/coord-compte1/controle/etude-1.md : 645 lignes lues sur 645 (wc -l = 645, 188 823 octets)

Lecture faite avec l'outil Read, en 13 morceaux consécutifs de 50 lignes (le dernier fait 45 lignes), sans trou ni chevauchement. Tous les morceaux ont été lus en entier. Aucun autre fichier n'a été ouvert.

## Tableau des plages lues

| plage lue | fait précis cité |
|---|---|
| 1–50 | l.14 : PROD = `reprise/pose-1217-j` @ `de7348af1b` ; l.25 : fait capital n° 1, aucun fichier hors `src/modules/v2` n'importe `modules/v2` en prod ; l.49 (E1-007) : `v2/szenario/nachweis.js` existe, mais aucun écran (grep `machbarkeitsNachweis` hors v2 : 0) |
| 51–100 | l.68 (E1-026) : décision type 320/465 €, +145 € ; K n'a aucun prix de renfort (`anschluss/echt.js:6`), donc « nicht gemessen » sur le réel ; l.87 (E1-040) : les cinq questions du premier écran sont PAS FAIT |
| 101–150 | l.119 (E1-065) : le libellé « 43 von 176 Berichtstagen erfasst » n'existe nulle part (grep PROD et K : 0) ; l.144 (E1-090) : test rouge `zeit.test.js:290` sur K (C26 T1), corrigé par ROUGES (`reprise/rouges-1218`), non vérifié |
| 151–200 | l.153 : sous-total §0–§02 = 97 exigences ; l.182 (E1-119) : les six essais sont à rejouer par l'écran sur la pose k, clés AN puis AUS ; l.192 (E1-129) : `UnterkunftEntscheidung.jsx:1178` `preisJeNacht` |
| 201–250 | l.218 (E1-150) : CONTREDIT, `anschluss/echt.js:51` appelle `anschlussLesen` sans `abdeckungAn` ni juges ; l.226 (E1-158) : clé par profil PAS FAIT (C26 T4) ; l.227 (E1-159) : C26 a été rejoué sur `539d7a079a`, alors que K est passé depuis à `0879ecaa5a` |
| 251–300 | l.263 (E1-190) : sans `sid`, un déplacement de bloc change l'identité ; l.269 (E1-196) : brouillons non enregistrés (état React, aucune table V2) ; l.276 : `kennzahl`, `angleichen`, `fristStand`, `stundenJeDienst`, `gewinnKombiniert` n'ont aucun appelant hors v2 |
| 301–350 | l.308 (E1-228) : `MeinZwillingD1.jsx` importe un `fristStand` V1 homonyme ; l.324 : `echt.js:55` `DOMAENEN = ["personal"]` ; l.336 (E1-249) : dette, trois solveurs (`personal/motor.js`, `ziel/suche.js`, `resilienz/ersatz.js`) + `ressourcen/zuteilung.js` |
| 351–400 | l.376 (E1-289) : convention de nuit différente, `betten.js` prend `bis` = dernière nuit ; l.393 (E1-301) : `ziel/schnittstelle.js:33-41` `HEBEL` (7 valeurs), il faut injecter `rbPruefer` |
| 401–450 | l.418 : l'écran Krise K n'a aucun prix (`kriseWelt.js:4-5`), seulement 55 € « Testdaten » pour le lit ; l.451 (E1-351) : le titre K « A und B schützen. Für C fehlt ein Bett. » (`ansicht/krise.js:86`) n'a aucune des 4 commandes de l'écran 16 h 40 |
| 451–500 | l.477 (E1-373) : « 661 … laut Einstellung » absent de `ansicht/` (grep : 0), ce qui contredit C26 l. 126 ; l.488 (E1-384) : six blocs MZ `modell.js:8-15`, branche `reprise/v2-mz-1218` @ `1096ab2eb3` non mergée |
| 501–550 | l.506 (E1-402) : CONTREDIT, les langues (l'app ne parle qu'allemand, décision du 26.10, non consignée dans ADAPTATION.md) ; l.543 (E1-429) : lignes de structure ; l.552 : union 1–877 sans trou |
| 551–600 | l.556 : 429 exigences ; l.560–565 : 30 EN PROD / 31 FAIT HORS PROD / 301 PARTIEL (dont 44 moteur prod invisible) / 36 PAS FAIT / 2 CONTREDIT / 29 NON VÉRIFIABLE ; l.579 (Lot 0) : migrations 20261217202200, 20261217202300, 20261218150000 |
| 601–645 | l.612 (Lot E) : table de dossiers de décision = décision Chefin ; l.632 : total estimé 106–138 h ; l.645 : 10ᵉ manque grave, le modèle d'engagement est incomplet (E1-041, 162, 276) |

## Ce qui reste à faire / décisions ouvertes

### Rouges et contradictions
- l.144, l.579 : test rouge `v2/zeit/__tests__/zeit.test.js:290` sur K (C26 T1). La correction est sur `reprise/rouges-1218` et n'a pas été vérifiée.
- l.218, l.637 (E1-150, CONTREDIT) : le chemin réel `anschluss/echt.js` ne passe pas `abdeckungAn` (`hotfix:abdeckung_1214`) et ne passe pas les juges. Banc AN/AUS × dossiers complets, incomplets et expirés à écrire (l.221, l.587).
- l.506 (E1-402, CONTREDIT) : langues. Il faut consigner dans ADAPTATION que l'app reste en allemand.
- l.477 (E1-373) : le libellé 661/104 et le bouton *Ausführung ansehen* sont absents, ce qui contredit C26 l. 126.
- l.227 (E1-159) : C26 a été rejoué sur un sha dépassé. Il faut le rejouer sur le sha final de la pose k.

### Lots non posés / branches non fusionnées
- l.15, l.23, l.570 : la pose k (6 écrans V2) est sous clés AUS : `concept:v2_ecran_lage/wochenplan/dossier/vergleich/krise/selbst_1217`, `v2_ecran_mz_1217`, `v2_ecran_terrain_1217`, `v2_selbst_faelle_1217`, `v2_echte_daten_1217`, `v2_signale_1218`, `v2_assistent_1218`.
- l.579 (Lot 0) : branches à fusionner : RAC-F `9c804ba8ac`, MZ `1096ab2eb3`, TER `bb6484d1a3`, ECR `18162ffef6`, `v2-recette2-1218`, `v2-selbst3-1218`. Migrations 20261217202200, 20261217202300 (puis la clé `vernetzung:wirkung_lohn_1217`) et 20261218150000. Ordre des clés : `concept:v2_echte_daten_1217` seulement après le lot A.
- l.205 (E1-137) : LOT 52 (`0df14c3fe1`) n'est que dans K.
- l.639 : sans RAC-F, aucun juge. Tout verdict réel resterait « zu bestätigen ».

### Lots à construire (l.583–632)
- Lot A, priorité 1 (l.583–588) : `echt.js` lit tous les domaines (fahrzeug, bett, material, buero) via `gesamtPruefen`, sur une fenêtre J−1/J+1, avec filtre `verdiktFuer`. Estimation 8–12 h.
- Lot B (l.590–595) : Lage V2 complète d'après la maquette et libellés §10.2. Estimation 14–18 h.
- Lot C (l.597–601) : Dossier, « Warum? », liens profonds et retour, Machbarkeitsnachweis. Estimation 12–14 h.
- Lot D (l.603–607) : 4 modes DZ, Szenarien en entrée unique, Steuerung à 4 choix, crise (stresstest, écran 16 h 40). À coordonner avec P (pupitre). Estimation 24–30 h.
- Lot E (l.609–613) : exécution et résultat (écritures), le lot le plus risqué. Estimation 16–20 h.
- Lot F (l.615–618) : modèle et moteurs, dont l'unification des solveurs (l.336). Estimation 18–24 h.
- Lot G (l.620–623) : recette, registre (colonne cas de recette, profil), R34 sur les écrans réels. Estimation 8–10 h.
- Ordre conseillé (l.632) : 0 → A → H → B → C → G → D → F → E. Total 106–138 h.

### Décisions demandées à la Chefin / au coordinateur (Lot H, l.625–630)
1. l.626 : source des prix de renfort, de location et de nuit (E1-026, 327, 333 ; l.68, 426, 432).
2. l.627 : langues, à consigner dans ADAPTATION (E1-402).
3. l.628 : clé par profil (E1-158 ; l.226).
4. l.629 : stockage des brouillons et des dossiers de décision, nouvelle table ou non (E1-196 ; l.269, 612).
5. l.630 : paie, fenêtre B, maillon 6 et profil Lohnbuchhaltung (E1-205, 412 ; l.285, 521).
- Autres arbitrages : l.581 et l.605, coordination avec P (pupitre) ; l.605, mémoire « dernière lecture » en app_state par profil ; l.234 (E1-161), objet Entreprise explicite, à trancher ; l.376 (E1-289), convention `bis` = dernière nuit à confirmer avec Unterkunft ; l.150 (E1-096), suppléances de 15 profils à renseigner ; l.118, ordre des clés (Lage au-dessus de l'ouverture actuelle).

### Points NON VÉRIFIÉS signalés
- l.120 (E1-066), l.147 (E1-093), l.178 (E1-115), l.210 (E1-142), l.211 (E1-143) : parcours d'écran non rejoués.
- l.130 (E1-076) : l'écran prod n'a pas été contrôlé (« 0 » dans Bilanz).
- l.136 (E1-082) : LN sur une Schicht non confirmée.
- l.505 (E1-401) : R34 n'est prouvé que sur la maquette.
