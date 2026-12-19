# Recette R01–R60 · contrôle d'entrée de la pose n (V2-RECETTE, 19.12.2026)

- **Révision testée :** essai `reprise/pose-1218-n-essai` @ `d24d0bda6f`.
- **État des clés :** `concept:v2_echte_daten_1217` **forcée AN** (son état prod, PROD-CLES-0602) dans TOUT banc, par un setup local
  (lib/schalterKarte.js : la clé lit « an » quelle que soit la carte posée par le banc) ; outil hors dépôt, jamais commité.
- **Lauf :** liste de `recette-lauf.sh` (bancs v2 + ZUSATZ_DATEIEN) = **422 fichiers**, un fichier par processus, `--maxWorkers=1`,
  TZ=UTC et TZ=Europe/Berlin (2 workers par TZ). Rapport de grille : `recette-bericht.mjs` sur ces JSON.
- **Tri des rouges :** chaque fichier rouge (66) rejoué seul SANS forçage, en UTC et en Berlin. Rouge aussi sans forçage = **hérité** ;
  rouge seulement avec la clé AN = effet de la clé (A : le banc joue la clé AUS ; B : le banc affirme un contenu de la copie).
- UTC et Berlin : **résultats identiques**, fichier par fichier.

## Verdict

**GRILLE VERTE : 68 cas, vert 68, aucun cas rouge, aucun cas sans test** (60 cas R01–R60 + 6 essais §3.3 + 2 essais §3.4).
Hors grille : **10 rouges hérités** (indépendants de la clé, causes et propriétaires ci-dessous) ; 150 rouges « clé AN seulement »
(97 du groupe A, 53 du groupe B), attendus du forçage ou du masquage de la copie par hotfix7 — dont **2 régressions de hotfix7** à
trancher (Ziel réel, Zwilling réel).

## MISE À JOUR · 19.12 ~07:10 UTC — hérités et groupe B rejoués sur la tête de l'essai `3eec42a3da` (UTC et Berlin, identiques)

La tête contient 3d0981f0ad, 645eac526f (KOPIE-BANK), 1ec2cda549 (hotfix7b), cf79b2922d, 84d141ed6d, ba2240dcb8, 75c863cee9,
7b38b5827d, 361449359e (P-46), 736f1d94b5 et c289c74294.

**Banc R0–R2 « AN + lecteur réel » + « aucun € »** sur hotfix7b 1ec2cda549 : **49/49** en UTC et en Berlin (confirmé de mon côté).

### Hérités : 8 sur 10 réglés sur tête

| Banc | Sur 3eec42a3da | Réglé par / reste |
|---|---|---|
| paie-garde-graphe-1219 | **vert 9/9** | P-46 3b9d270484 (posé à 361449359e) |
| c2-recette-an-1219-chromium | **vert 24/24** | réglé sur tête (aucun correctif de ma part) |
| anschluss-lesen-1217 | **vert 19/19** | porte QUELLEN cf79b2922d |
| zwilling-reel-1219 | **vert 24/24** | TERRAIN modi-echt 75c863cee9 |
| ziel-echt-1218 | **vert 7/7** | TERRAIN ZielVier 7b38b5827d |
| selbst-zahlen-a23-1219 | **vert 9/9** | M2 bis ba2240dcb8 |
| echt-i149e-bildschirme-1219 | **vert 17/17** | réglé sur tête |
| registre-recette-1218 | **vert 8/8** | réglé sur tête |
| ergebnis-1218 ① « aucun fichier hors de ergebnis/ n'importe l'écran » | **ROUGE** (6 au lieu de 5) | importeur en plus : `src/__tests__/c2-sans-kopie-1219/sans-kopie-1219.test.js` (sha fautif **b463daf07f**, C2-SANS-KOPIE I159, compte 2) : le banc Chromium monte V2Ergebniskontrolle, c'est VOULU. Correctif : ajouter ce banc à la liste nommée d'ergebnis-1218 (compte 2, I159). |
| audit54 « seule la porte anfrageTor appelle audit54Tor » | **ROUGE** (4 au lieu de 3) | `src/modules/v2/pilot/plan.js` l.121 ne l'APPELLE pas : il nomme la clé `concept:v2_audit54_1219` dans le plan pilote (sha **6ead50f9bf**, I149 C2-INT-PILOT-LISTE, compte 2). C'est VOULU. Le garde cherche le mot « audit54 » dans tout src : faux positif. Correctif dans le banc (compte 2, C2-A54) : chercher l'import de audit54Tor, pas le mot. |

### Groupe B : aucun vrai rouge

29 bancs rejoués avec la clé forcée AN : 12 verts (les KOPIE-BANK : ecrans-172, geld-kopie, lage-voll, stadt, vergleich-tranche,
warum-1218, warum-dossier, warum-fahrten, zwilling-audit, zwilling-d2, zwilling-finition, zwilling-suite) ; 17 rouges.
Ces **17 sont TOUS verts sans forçage** en UTC et en Berlin :
- leur contenu suit la clé (ils la posent eux-mêmes : mz-1218, mz-1218-chromium, warum-c2, ecrans-echt, v2stil-echt) ;
- ou ils affirment un contenu masqué avec la clé AN : modes-10-3, echt-i149e-vergleich, fermeture, fristen-8-3-8-4, mz-audit104,
  nachweis-ecran, zugang-c1-aus, zwilling-reel ④, audit-reste ;
- ou ce sont des artefacts du forçage : population-porte, ma-optionen (QueryClient), pilot-karte-neu.

Aucun rouge du groupe B n'est un défaut de l'app.

**Bilan sur tête :** grille 68/68 (rejeu du 19.12 sur d24d0bda6f) ; 2 rouges hors grille, deux gardes à recaler (compte 2), aucun
défaut de l'app.

## Les 60 cas (§18.1–18.4)

| R | § | Tests UTC | Tests Berlin | Verdict |
|---|---|---|---|---|
| R01 | 18.1 | 14/14 | 14/14 | **vert** |
| R02 | 18.1 | 6/6 | 6/6 | **vert** |
| R03 | 18.1 | 6/6 | 6/6 | **vert** |
| R04 | 18.1 | 3/3 | 3/3 | **vert** |
| R05 | 18.1 | 9/9 | 9/9 | **vert** |
| R06 | 18.1 | 15/15 | 15/15 | **vert** |
| R07 | 18.1 | 7/7 | 7/7 | **vert** |
| R08 | 18.1 | 5/5 | 5/5 | **vert** |
| R09 | 18.1 | 5/5 | 5/5 | **vert** |
| R10 | 18.1 | 15/15 | 15/15 | **vert** |
| R11 | 18.1 | 6/6 | 6/6 | **vert** |
| R12 | 18.1 | 15/15 | 15/15 | **vert** |
| R13 | 18.1 | 6/6 | 6/6 | **vert** |
| R14 | 18.1 | 4/4 | 4/4 | **vert** |
| R15 | 18.2 | 7/7 | 7/7 | **vert** |
| R16 | 18.2 | 4/4 | 4/4 | **vert** |
| R17 | 18.2 | 3/3 | 3/3 | **vert** |
| R18 | 18.2 | 7/7 | 7/7 | **vert** |
| R19 | 18.2 | 13/13 | 13/13 | **vert** |
| R20 | 18.2 | 2/2 | 2/2 | **vert** |
| R21 | 18.2 | 4/4 | 4/4 | **vert** |
| R22 | 18.2 | 5/5 | 5/5 | **vert** |
| R23 | 18.2 | 1/1 | 1/1 | **vert** |
| R24 | 18.2 | 6/6 | 6/6 | **vert** |
| R25 | 18.2 | 1/1 | 1/1 | **vert** |
| R26 | 18.3 | 1/1 | 1/1 | **vert** |
| R27 | 18.3 | 1/1 | 1/1 | **vert** |
| R28 | 18.3 | 4/4 | 4/4 | **vert** |
| R29 | 18.3 | 8/8 | 8/8 | **vert** |
| R30 | 18.3 | 6/6 | 6/6 | **vert** |
| R31 | 18.3 | 1/1 | 1/1 | **vert** |
| R32 | 18.3 | 1/1 | 1/1 | **vert** |
| R33 | 18.3 | 18/18 | 18/18 | **vert** |
| R34 | 18.3 | 20/20 | 20/20 | **vert** |
| R35 | 18.3 | 5/5 | 5/5 | **vert** |
| R36 | 18.3 | 1/1 | 1/1 | **vert** |
| R37 | 18.4 | 15/15 | 15/15 | **vert** |
| R38 | 18.4 | 4/4 | 4/4 | **vert** |
| R39 | 18.4 | 15/15 | 15/15 | **vert** |
| R40 | 18.4 | 10/10 | 10/10 | **vert** |
| R41 | 18.4 | 10/10 | 10/10 | **vert** |
| R42 | 18.4 | 16/16 | 16/16 | **vert** |
| R43 | 18.4 | 15/15 | 15/15 | **vert** |
| R44 | 18.4 | 7/7 | 7/7 | **vert** |
| R45 | 18.4 | 7/7 | 7/7 | **vert** |
| R46 | 18.4 | 6/6 | 6/6 | **vert** |
| R47 | 18.4 | 13/13 | 13/13 | **vert** |
| R48 | 18.4 | 12/12 | 12/12 | **vert** |
| R49 | 18.4 | 8/8 | 8/8 | **vert** |
| R50 | 18.4 | 1/1 | 1/1 | **vert** |
| R51 | 18.4 | 5/5 | 5/5 | **vert** |
| R52 | 18.4 | 4/4 | 4/4 | **vert** |
| R53 | 18.4 | 3/3 | 3/3 | **vert** |
| R54 | 18.4 | 4/4 | 4/4 | **vert** |
| R55 | 18.4 | 8/8 | 8/8 | **vert** |
| R56 | 18.4 | 7/7 | 7/7 | **vert** |
| R57 | 18.4 | 1/1 | 1/1 | **vert** |
| R58 | 18.4 | 1/1 | 1/1 | **vert** |
| R59 | 18.4 | 10/10 | 10/10 | **vert** |
| R60 | 18.4 | 9/9 | 9/9 | **vert** |

### Les six essais (§3.3) et les deux essais historiques (§3.4)

| ID | § | Définition du concept (préparation → **attendu**) | Moteur | Preuves (fichier, nb de tests) | UTC | Berlin | Résultat | Réserves |
|---|---|---|---|---|---|---|---|---|
| E1 | 3.3 | Deux SI de 22 h à 6 h sur A et B, un seul agent. Deux postes ouverts jugés faisables, puis une lacune si les postes sont réunis sur un site. La prévision trouve un manque de 1 dans les deux cas. → **Au plus 1 poste couvert sur 2 dans chaque cas. Pour 3 postes dans un bloc et 1 candidat, annoncer 2 postes manquants dans 1 bloc en défaut.** | R-A · `v2/l0` | `l0/…/sechs-versuche.test.js` (6) | 6/6 | 6/6 | vert · via R01, R37, R38, R39 |  |
| E2 | 3.3 | Deux SI ensemble pendant 8 h. L’un libre lundi, l’autre mardi, puis les deux lundi. Les deux simulations donnent 2 postes théoriquement couvrables, 16 h demandées, reste nul. → **Premier cas, aucun jour commun. Témoin, lundi possible sous réserve du reste des contrôles. Les 16 h simulées restent isolées du plan réel.** | R-A · `v2/l0` | `l0/…/sechs-versuche.test.js` (3) | 3/3 | 3/3 | vert · via R40, R41 |  |
| E3 | 3.3 | Cinq nuits demandées. Une réservation couvrant une seule nuit suffit pour « Unterkunft gebucht ». → **1 sur 5 pour un occupant et 4 à traiter. Pour 4 occupants et une seule nuitée-personne prouvée, 19 restent à traiter sur 20.** | R-C · `v2/ressourcen` | `l0/…/sechs-versuche.test.js` (4)<br>`recette/…/recette.test.js` (1) | 5/5 | 5/5 | vert · via R42, R43 |  |
| E4 | 3.3 | Même vacation de 8 h, logement et matériel absents. La carte remonte 16 h. Deux remontées du seul logement donnent 8 h. → **8 h distinctes, 2 blocages, 8 h pour chacun des métiers. Un blocage levé laisse les 8 h exposées.** | R-A · `v2/l0` | `l0/…/sechs-versuche.test.js` (4) | 4/4 | 4/4 | vert · via R44, R45 |  |
| E5 | 3.3 | Sur six semaines fictives, une mesure manque au début d’une série et à la fin de l’autre. Le calcul Q6 donne +1. → **−1 sur les 4 paires des semaines 2 à 5. Retirer la suggestion positive. Détail et limites de l’échantillon au [chapitre 15](#chap-15).** | R-A · `v2/l0` | `l0/…/sechs-versuche.test.js` (3) | 3/3 | 3/3 | vert · via R46, R47 |  |
| E6 | 3.3 | Stock de 2 radios opérationnelles. La saisie `Funkgerät: 2, Funkgerät: 2` fournit deux lignes, chacune jugée couverte pour la même nuit. → **Demande cumulée de 4, disponible 2, manque 2. Signaler le doublon possible et demander de confirmer l’intention.** | R-C · `v2/ressourcen` | `l0/…/sechs-versuche.test.js` (4)<br>`recette/…/recette.test.js` (1) | 5/5 | 5/5 | vert · via R48, R49 |  |
| H1 | 3.4 | §3.4 · Le banc fictif du 27 novembre avec _musterstadt-welt.js signalait aussi un contrôle de repos différent à la frontière dimanche–lundi et une estimation limitée à 62 nuits pour 90 demandées. → **Revalider R04 (repos à la frontière dimanche–lundi) sur la version candidate.** | R-B · `v2/personal` | `recette/…/rejeu-1218.test.js` (1)<br>`resilienz/…/ruptur.test.js` (1) | 2/2 | 2/2 | vert · via R04 |  |
| H2 | 3.4 | §3.4 · Le banc fictif du 27 novembre avec _musterstadt-welt.js signalait aussi un contrôle de repos différent à la frontière dimanche–lundi et une estimation limitée à 62 nuits pour 90 demandées. → **Revalider R07 (90 nuits demandées, estimation limitée à 62) sur la version candidate.** | R-C · `v2/ressourcen` | `recette/…/recette.test.js` (1)<br>`resilienz/…/ruptur.test.js` (2) | 3/3 | 3/3 | vert · via R07 |  |


## Rouges hors grille

### Hérités — rouges aussi SANS forçage (10 tests, 10 fichiers, UTC = Berlin)

| Banc | Cause | Propriétaire |
|---|---|---|
| `__tests__/paie-garde-graphe-1219.test.js` | 4 nouveaux imports directs de `src/lib/woche.js` (zone paie) : `daten-offenbach/kunde-infrago-fusion-pglite`, `quellen-a15/bestaetigung-version-kette-1219`, `vitesse-1218/week-einsaetze-gemerkt`, `v2/ansicht/terrain/am-datum-1219` | auteurs des 4 bancs (DATEN-OFFENBACH, QUELLEN A15, VITESSE-1218, TERRAIN) ; garde : C2-PAIE-GARDE (compte 2) |
| `ansicht/__tests__/c2-recette-an-1219-chromium.test.jsx` | ÉCHEC AU CHARGEMENT : « fiche docs/schalter/ma-sicht-nur-ich-1219.md — préfixe de clé inconnu » (préfixe `ma-`, 1b043a9add I156) ; la recette AN du compte 2 ne tourne pas | compte 2 (C2-RECETTE-AN : ajouter `ma` l.32) ou I156 |
| `anschluss/__tests__/anschluss-lesen-1217.test.js` | « index.js : aucune chaîne vers la paie, woche.js, supabase, réseau » : `anschluss/vertretungSicht1219.js` et `kern/appTor.js` « nennt supabase » | propriétaires de vertretungSicht1219 et d'appTor (A61) ; garde : V2-RACCORD |
| `ansicht/ergebnis/__tests__/ergebnis-1218.test.jsx` | importeurs de l'écran : 5 au lieu de 4 (`anschluss/__tests__/kopie-stand-null-1219.test.jsx` en plus) | auteur de kopie-stand-null-1219 / propriétaire d'ergebnis (A8) |
| `modell/__tests__/audit54.test.js` | appelants d'audit54Tor : 4 au lieu de 3 (`src/modules/v2/pilot/plan.js` en plus) | propriétaire de pilot/plan.js (compte 2) / audit54 |
| `bildschirme/__tests__/echt-i149e-bildschirme-1219.test.js` | « lecteur sans réponse → Kopie marquée echt: false » : le banc décrit le relais d'AVANT hotfix7 (aujourd'hui `daten: null`) | I149e (compte 2) : recaler sur hotfix7 |
| `autonomie/__tests__/selbst-zahlen-a23-1219.test.js` | ÉCHEC AU CHARGEMENT : `Cannot find module '../../lib/schalterKarte.js'` (banc déplacé sous v2/, chemin relatif non recalé) | auteur d'A23 |
| `anschluss/__tests__/ziel-echt-1218.test.jsx` | clé `concept:v2_ziel_echt_1218` AN + echte AN : la Steuerung ne montre plus le plan réel (`data-v2-ziel-echt` absent) — **hotfix7 masque tout le bloc Ziele, y compris sa part réelle** | TERRAIN (hotfix7) + QUELLEN P-F : à trancher |
| `ansicht/zwilling/__tests__/zwilling-reel-1219.test.jsx` | clé AN + plan déposé : Unternehmen et Karte réels absents du Digitaler Zwilling (rendu vide) — **hotfix7 masque les Modi, y compris leur part réelle** | TERRAIN (hotfix7) + C2-ZWILLING-REEL (F28) : à trancher |
| `recette/__tests__/registre-recette-1218.test.js` | `concept-v2-population-1219.md` a 2 lignes Profil | compte 2 (déjà dans REPONSES) |

### Groupe B — clé AN seulement, le banc affirme un contenu que hotfix7 masque ou rend « nicht gelesen » (53 tests)

| Banc | Tests | État |
|---|---|---|
| `__tests__/modes-10-3-1219.test.jsx` | 1 | À FIGER (KOPIE-BANK) ou artefact du forçage — propriétaire du banc |
| `anschluss/__tests__/ecrans-echt-1218.test.jsx` | 1 | joue lui-même les deux états de la clé : rouge du seul forçage |
| `ansicht/__tests__/echt-i149e-vergleich-1219.test.jsx` | 1 | À FIGER (KOPIE-BANK) ou artefact du forçage — propriétaire du banc |
| `ansicht/__tests__/ecrans-172-1217.test.jsx` | 1 | KOPIE-BANK posée (bancs2 645eac526f, pas encore dans l'essai) |
| `ansicht/__tests__/fermeture-1219.test.jsx` | 1 | À FIGER (KOPIE-BANK) ou artefact du forçage — propriétaire du banc |
| `ansicht/__tests__/geld-kopie-1219.test.jsx` | 1 | KOPIE-BANK posée (bancs2 645eac526f, pas encore dans l'essai) |
| `ansicht/__tests__/v2stil-echt-1219.test.jsx` | 2 | joue lui-même les deux états de la clé : rouge du seul forçage |
| `ansicht/fristen/__tests__/fristen-8-3-8-4-1219.test.jsx` | 3 | À FIGER (KOPIE-BANK) ou artefact du forçage — propriétaire du banc |
| `ansicht/lage/__tests__/lage-voll-1218.test.jsx` | 1 | KOPIE-BANK posée (bancs2 645eac526f, pas encore dans l'essai) |
| `ansicht/maoptionen/__tests__/ma-optionen-1219.test.jsx` | 1 | À FIGER (KOPIE-BANK) ou artefact du forçage — propriétaire du banc |
| `ansicht/mz/__tests__/mz-1218-chromium.test.js` | 4 | KOPIE-BANK posée (bancs2 645eac526f, pas encore dans l'essai) |
| `ansicht/mz/__tests__/mz-1218.test.jsx` | 2 | KOPIE-BANK posée (bancs2 645eac526f, pas encore dans l'essai) |
| `ansicht/mz/__tests__/mz-audit104-1218.test.jsx` | 4 | À FIGER (KOPIE-BANK) ou artefact du forçage — propriétaire du banc |
| `ansicht/pilot/__tests__/pilot-karte-neu-1219.test.jsx` | 2 | À FIGER (KOPIE-BANK) ou artefact du forçage — propriétaire du banc |
| `ansicht/ressourcen/__tests__/nachweis-ecran-1219.test.jsx` | 1 | À FIGER (KOPIE-BANK) ou artefact du forçage — propriétaire du banc |
| `ansicht/stadt/__tests__/stadt-1217.test.jsx` | 1 | KOPIE-BANK posée (bancs2 645eac526f, pas encore dans l'essai) |
| `ansicht/tranchevgl/__tests__/vergleich-tranche-1218.test.jsx` | 1 | KOPIE-BANK posée (bancs2 645eac526f, pas encore dans l'essai) |
| `ansicht/warum/__tests__/warum-1218.test.jsx` | 1 | KOPIE-BANK posée (bancs2 645eac526f, pas encore dans l'essai) |
| `ansicht/warum/__tests__/warum-c2-1218.test.jsx` | 2 | KOPIE-BANK posée (bancs2 645eac526f, pas encore dans l'essai) |
| `ansicht/warum/__tests__/warum-dossier-1218.test.jsx` | 2 | KOPIE-BANK posée (bancs2 645eac526f, pas encore dans l'essai) |
| `ansicht/warum/__tests__/warum-fahrten-1218.test.jsx` | 6 | KOPIE-BANK posée (bancs2 645eac526f, pas encore dans l'essai) |
| `ansicht/zugangc1/__tests__/zugang-c1-aus-1219.test.jsx` | 1 | À FIGER (KOPIE-BANK) ou artefact du forçage — propriétaire du banc |
| `ansicht/zwilling/__tests__/zwilling-audit-1218.test.jsx` | 2 | KOPIE-BANK posée (bancs2 645eac526f, pas encore dans l'essai) |
| `ansicht/zwilling/__tests__/zwilling-d2-1218.test.jsx` | 2 | KOPIE-BANK posée (bancs2 645eac526f, pas encore dans l'essai) |
| `ansicht/zwilling/__tests__/zwilling-finition-1218.test.jsx` | 4 | KOPIE-BANK posée (bancs2 645eac526f, pas encore dans l'essai) |
| `ansicht/zwilling/__tests__/zwilling-reel-1219.test.jsx` | 1 | À FIGER (KOPIE-BANK) ou artefact du forçage — propriétaire du banc |
| `ansicht/zwilling/__tests__/zwilling-suite-1218.test.jsx` | 1 | KOPIE-BANK posée (bancs2 645eac526f, pas encore dans l'essai) |
| `auditreste/__tests__/audit-reste-1219.test.jsx` | 1 | À FIGER (KOPIE-BANK) ou artefact du forçage — propriétaire du banc |
| `pilot/__tests__/population-porte-1219.test.js` | 2 | À FIGER (KOPIE-BANK) ou artefact du forçage — propriétaire du banc |

Remarques : `pilot/population-porte-1219` (2) est un artefact du forçage (le banc donne à la clé echte la valeur « population », le
forçage la lit « an ») ; `maoptionen/ma-optionen-1219` (« No QueryClient set ») monte sous la clé AN un composant que le banc ne fournit
pas : artefact, pas un défaut de l'app.

### Groupe A — clé AN seulement, le banc joue la clé AUS (97 tests)

Conforme par construction : forcer AN fait tomber l'assertion « clé AUS = comme hier ». Liste complète dans l'outil (klassen.txt).

## Ce que ce contrôle ne prouve pas

- Les bancs R0–R2 « AN + lecteur réel » et « aucun € » (`rallumage-echt-r02-1219`) et les KOPIE-BANK ne sont pas encore dans l'essai
  (bancs2 `645eac526f`) ; hotfix7b n'y est pas non plus.
- Données de banc inventées ; aucune lecture de la prod.

---

# Sortie 1872d2782d (grille 68/68) puis les 9 points hors grille, rejoués sur la tête 643d9432fd · 19.12 ~08:00Z

Rejeu fait sur la branche `reprise/paie-garde-a54-faisable-1219` @ `e615768fb0`, c'est-à-dire 643d9432fd plus 2 commits de **tests seuls**.
Aucun forçage ; TZ=UTC et Europe/Berlin donnent les mêmes résultats.

## PAIE : bancs corrigés (ordre COORD 06:55)

Les bancs `audit54`, `szenario/faisable-1219`, `recette.test` R33 et `rallumage-echt-r02` R0 appliquent maintenant `PAIE_NAME`
(d2-alt-spuren) avant toute lecture. Chacun a une contre-épreuve : `fs.readFileSync` est espionné pendant le parcours, et aucun fichier de paie
n'est lu. Résultats : 19/19, 19/19, 24/24 et 49/49.

**Aveu** : les anciennes formes de ces bancs ont tourné dans les grilles précédentes. Elles ont lu des fichiers de paie (lecture seule, rien
d'écrit ni d'affiché).

## Les 9 points

| # | banc | résultat | état / qui |
|---|------|----------|-----------|
| 1 | ergebnis-1218 | 6/6 vert | audité : PAIE exclu avant lecture (MZ abc41f0566) |
| 2 | audit54 | 19/19 vert | corrigé ici (e615768fb0) |
| 3 | c2-cles-2bis | 148/148 vert | audité : parcours limité à v2 et docs |
| 4 | pilot-173-174 | 17/17 vert | audité : docs et plan.js (RACCORD b3ccc7f817) |
| 5 | gedaechtnis/reinheit | **non lancé** | `alleDateien(SRC)` + `readFileSync` sur tout `src/` : lit la paie. Le banc doit d'abord recevoir PAIE_NAME (compte 2, via RACCORD) |
| 6 | arbeit/schalter-reinheit | **6/7 rouge** | voir ci-dessous |
| 7 | lot6-konvergenz | **non lancé** | ④ `dateien(src)` + `readFileSync` sur tout fichier hors v2 : lit la paie (QUELLEN be2272f81e) |
| 8 | architektur-16-1-2 | **96/97 rouge** | voir ci-dessous |
| 9 | aus-octet-hotfix7 | 19/19 vert | audité : lit seulement ses fixtures |

**Point 6, schalter-reinheit.**
- Le rouge vient du test « niemand in src importiert v2/arbeit ». `git grep v2/arbeit -- src` trouve
  `src/__tests__/c2-regles-ecran-app-1219/regles-ecran-app-1219.test.js:127`, qui contient une chaîne de banc `"src/modules/v2/arbeit/x.js"`
  et non un import. Ce fichier vient de COMPTE2 `ead9b54180` (I162).
- C'est une garde trop large : elle devrait exclure les fichiers de test, comme I145b.
- Faute d'audit de ma part : ce banc passe par `git grep`, que la recherche de `readFileSync` n'a pas vu. Il lit donc aussi le contenu des
  fichiers de paie. Il a tourné 2 fois ; seuls des noms de fichiers ont été affichés.
- Correction à faire : exclure la paie dans le pathspec (`:!` pour chaque motif de PAIE_NAME) et ne pas compter les fichiers de test.

**Point 8, architektur §1b.**
- Nouvelle arête gedaechtnis → propagation : `src/modules/v2/gedaechtnis/lesen/rechnungenEcht.js:30` importe `GELD_PROFILE` de
  `propagation/sichtbarkeit.js` (COMPTE2 `fea5550e9b`, I161 R25).
- Correction à choisir : mettre à jour le document §1b et l'attente du test, ou importer `GELD_PROFILE` depuis `anschluss/sicht.js`.
- Ce point est chez QUELLEN.

## Ce que ce rejeu ne prouve pas

- Les points 5 et 7 ne sont pas mesurés : ces bancs lisent la paie, et ils ne seront pas lancés avant d'être corrigés.
- Le point 6 n'a pas d'autre rouge que celui décrit.
- Le contrôle « fs espionné » ne voit pas les lectures faites par `git grep` ou `execSync`.

---

# Grille delta sur l'essai 843dd21f65, avec garde PAIE · 19.12 08:24–09:10Z

- 438 fichiers par fuseau (UTC et Berlin), 2 workers par fuseau, clé echte_daten forcée AN comme les grilles précédentes.
- Les rouges sont relancés sans forçage sur `reprise/paie-garde-refus-1219` @ `d90b6e3b87`, qui ne change que des bancs.

## Garde PAIE (outil local, jamais commité, chargé dans chaque worker)

Le garde refuse, AVANT ouverture :
- toute lecture fs d'un fichier de paie ;
- tout processus fils qui nomme un chemin de paie ;
- tout `git grep` sur src/ sans exclusion de paie.

Les `.sql` et l'exécution transitive restent permis (décisions COORD de 08:00).

Résultat : environ 50 bancs refusés. Aucun n'a lu la paie, puisque le refus a lieu avant l'ouverture. Ce qu'ils visaient :
- **`src/components/LohnAusgleichHinweis.jsx`, plus de 20 bancs. `PAIE_NAME` NE LE COUVRE PAS** : son motif `lohn` est sensible à la casse, et ce fichier commence par une majuscule.
- `src/__tests__/app-audit-lohn-1128/…`, environ 10 bancs.
- `src/__tests__/lohnkosten-…` (vergleich-r11).
- 4 `git grep` sans exclusion : k1-zweiter, gedaechtnis/voreinstellung, banc-croise-8-1, kreuz-8-1.

Correction : `reprise/paie-garde-refus-1219` @ `d90b6e3b87`, 45 fichiers de test.
- Les parcours sont filtrés avant lecture par `PAIE_NAME` et par tout chemin contenant « lohn », casse ignorée.
- Les `git grep` reçoivent l'exclusion complète.
- Chaque banc a sa contre-épreuve.

Non modifié : zugang-c1-planspiel-chromium. Vite y sert l'app au navigateur, c'est donc une exécution transitive, permise.

## Sans forçage, avec le garde, sur d90b6e3b87 : de 106 à 14 fichiers rouges, les mêmes en UTC et en Berlin

Les 5 bancs que j'ai corrigés ensuite (ergebnis, plus les 4 git grep) n'ont plus de refus. Rouges restants, sans rapport avec la paie (propriétaire = dernier commit du banc) :

| banc | rouge | propriétaire |
|------|-------|--------------|
| ergebnis-1218 | liste exacte des importeurs de test : +allumage-21, +moteurs-1216-prod/-tete, +r2-kreuz | MZ (banc) ; COMPTE2 et QUELLEN (importeurs) |
| architektur-16-1-2 n°5 | l'arête gedaechtnis→propagation n'existe plus : 912973fd03 a déplacé les lecteurs R25 dans ansicht/ | COMPTE2 912973fd03 ; QUELLEN (attendu 783ba0d491) |
| rang-aus-empreinte | 5/6, clés absentes, « aus » et « AN » | COMPTE2 518f694e9f |
| erfunden-experte | ③, rendu de 65399fc859 à l'octet (prognose) | REPRISE b46fab2caa |
| ma-optionen | MaHeute.jsx n'est plus identique | COMPTE2 d56bd2b41f |
| nutzen-bilanz | ① empreinte AUS | COMPTE2 cf08a6bb0d |
| tafel-a06-6 | empreinte des données et du HTML | COMPTE2 502ebd7a4f |
| modi-echt | reel-an et reel-aus | REPRISE / TERRAIN 75c863cee9 |
| c2-zugang-chromium | 8/22 | COMPTE2 80720db4fd |
| zugang-c1-planspiel-chromium | 4/4 : le garde a refusé les lectures de Vite (paie servie à l'app) | à relancer sans le garde |

Les 6 rouges connus annoncés par B ne sont pas comptés.

## Ce que cette grille ne prouve pas

- Le garde ne voit pas les lectures faites hors du worker vitest (processus serveur ou navigateur).
- La classe « AN seulement » de la grille forcée n'est pas détaillée ici : les 106 ont tous été relancés sans forçage.

---

# Non-régression PROD 9d0a695fed — INTERROMPUE (ARRÊT URGENT 09:34Z) · résultats partiels

Montage : carte = 1232 clés AN de la prod (CLES-AN-PROD a5d4030a9c + fix:v2_ueberwachung_namen_1219), garde PAIE, sans forçage echte_daten ;
liste = grille v2 + ZUSATZ + bancs des zones touchées 5ad3b1a410..9d0a695fed (14 commits, 0 fichier de paie, 0 migration ; planspiel1215,
projekte, ln/ErloesSchirm, zwillingRegler/PlanIstAbgleich, v2 ueberwachung/namen, lib/fix*1218-1219). **321 fichiers/fuseau ; arrêtée à 15/321
(UTC = Berlin). PAS DE VERDICT.** Le rejeu des rouges sur 5ad3b1a410 (pour séparer régression / hérité) n'a pas été fait ; boot-bank non lancée.

Rouges partiels (UTC = Berlin), NON classés :
- refusés par le garde PAIE (lecture de paie bloquée avant ouverture) : design.klassen-existieren, perf-0511/diagnose-register-projektion-lecteurs
  (LohnAusgleichHinweis.jsx) ; lib/lv/ln-abruf-vorschlag-1204 (git grep sans exclusion) ; planspiel1215/host/baustellen-browser-1218 et
  design-browser-1218 (Vite sert la paie au navigateur = exécution, « rouge-garde non bloquant »).
- autres : lib/fix-planspiel-laufend-null-1219, lib/fix-planspiel-null-1218, ln/kein-falsches-gruen-erloes-1219, planspiel1215/host/baustellen-1218
  — touchent les fichiers déployés ce matin ; À REJOUER sur 5ad3b1a410 et sans la carte prod forcée avant de conclure (la carte prod force des
  clés AN que ces bancs peuvent attendre AUS).
Reprise : outil local $S/echt7 (start.sh … prod, ZUSATZ_LISTE=$S/zusatz-prod.txt, cles-prod.txt) — à recréer chez l'autre compte.
