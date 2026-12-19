# Rallumage des 33 clés V2 éteintes après l'incident « Kopie » (19.12.2026)

Fenêtre V2, pour la COORD. Liste source : `docs/plan-1217/CLES-V2-ETEINTES-INCIDENT-1219.txt` (33 clés).

## L'incident en une phrase

Les écrans V2 ont été allumés sans `concept:v2_echte_daten_1217`. Avec cette clé AUS, chaque écran montre la copie de démonstration par
construction (`anschluss/schalter.js datenWahl` → `fiktiv`). Avec elle AN, un repli restait possible : si le lecteur réel rend `null`
ou lève une erreur (état pas encore chargé, `lauf()` qui casse), `datenWahl` rend aussi la copie. Mein Zwilling est le seul écran qui s'en
protège (`echtAn && !stand`).

## Règles du rallumage

1. **Prérequis, avant toute clé de la liste :**
   - le hotfix7 de TERRAIN est en prod : avec `echte_daten` AN, un échec de lecture affiche « nicht gelesen », jamais la copie ;
   - `concept:v2_echte_daten_1217` est AN.
2. **Ordre (COORD) :** hotfix7 en prod → `echte_daten` → R0 → R1 → R2. Un paquet à la
   fois, chacun prouvé sur la prod réelle avant le suivant : 6 profils, 390 et 1280, clair et sombre, 0 trace. Le banc cumule les
   paquets (`--paket R0+R1`). R3 reste éteint.
3. **Preuve de chaque paquet (banc visuel sur données réelles) :**
   ```
   VISUEL_KOPIE=1 TZ=Europe/Berlin node scripts/visuel-v2-1219/visuel.mjs --paket R0+R1 \
     --profile chefin,master,teamleiter,einsatzleiter,verwaltung,mitarbeiter --breiten 390,1280 --themen hell,dunkel
   ```
   Le banc vit sur la branche `reprise/v2-visuel-1219` (4f7707031d) : boot-bank (PGlite, toutes les migrations, RLS par compte, faux
   hôte, aucun réseau), carte = prod + paquet.
   - **Critère VERT :** 0 relevé, ce qui inclut 0 « Kopie sichtbar ». Le banc relève, en plus de la base : « erfunden », « Kopie »
     (mot entier), « Baustelle A/B/C », l'id de copie `v2·36cd`. Il relève aussi : débordement, texte coupé, chevauchement,
     contraste, cible < 2.75rem, erreur de page, montant, motif d'absence, ville ou nom pour le MA, Kennung au lieu du nom.
   - **Limite connue :** dans la base de test, l'état est déjà chargé au premier rendu. Le cas « état pas encore lu » se prouve par
     le banc du hotfix7 : rendu forcé avec `stand` null, avec la clé AN, et aucune trace de copie.
4. Une source non lue s'affiche « nicht gelesen », jamais 0, jamais la copie.

## R0 — moteurs sans écran (13 clés)

Ces clés n'ont pas d'écran : elles ouvrent des moteurs purs que les écrans appellent. Elles ne lisent aucune copie et n'en affichent
aucune.

| Clé | Ce qu'elle ouvre | Source réelle |
|---|---|---|
| concept:v2_dossier_1216 | `v2/dossier` (T-A, dossiers en mémoire) | aucune lecture propre |
| concept:v2_gedaechtnis_1216 | `v2/gedaechtnis` (preuves, chaîne, leçons) | aucune lecture propre |
| concept:v2_l0_1216 | `v2/l0/messung.js` | aucune lecture propre |
| concept:v2_personal_1216 | `v2/personal` (juge personnel) | état de l'app (`appStand`) via `anschluss/echt.js` |
| concept:v2_propagation_1216 | `v2/propagation` | aucune lecture propre |
| concept:v2_resilienz_1216 | `v2/resilienz` | aucune lecture propre |
| concept:v2_ressourcen_1216 | `v2/ressourcen` | aucune lecture propre |
| concept:v2_szenario_1216 | `v2/szenario` | aucune lecture propre |
| concept:v2_zeit_1216 | `v2/zeit` | aucune lecture propre |
| concept:v2_ziel_1216 | `v2/ziel` | aucune lecture propre |
| concept:v2_ausfuehrung_1216 | `v2/ausfuehrung` (portes d'exécution) | ordres de la Vernetzung (serveur) |
| concept:v2_quellen_1218 | `v2/quellen/stempel.js` (tampons de source) | aucune lecture propre |
| concept:v2_modell_1218 | `v2/modell` | aucun lecteur réel : chaque champ vaut « nicht gelesen » |

**Preuve :** `--paket R0`, 6 profils, 390/1280, clair/sombre → 0 relevé.

## R1 — écrans sur données serveur réelles, sans copie (6 clés)

| Clé | Écran | Source réelle |
|---|---|---|
| concept:v2_dossier_1218 | (stockage des dossiers) | `zwilling_entscheidungen_lesen` / `_speichern` / `_entscheiden` |
| concept:v2_ausfuehrung_1218 | Ausführung der Entscheidungen (Steuerung) | dossiers stockés + ordre de la Vernetzung lu à la source |
| concept:v2_audit_19_1218 | les « drei Fragen » de l'Ausführung | mêmes dossiers (+ mesures si `v2audit:g3_messung_1218`) |
| concept:v2_ueberwachung_1218 | Überwachung | événements serveur (`ueberwachung-r8-pglite`) |
| concept:v2_ecran_selbst_1217 | Selbstständigkeit | cas serveur ; mode Übung = lecture seule, sans données inventées |
| concept:v2_selbst_faelle_1217 | cas de Selbstständigkeit | idem |

**Preuve :** `--paket R0+R1` → 0 relevé, et pour chaque écran une capture montrant une donnée réelle de la base de test ou
« nicht gelesen ».

## R2 — Lage, Dossier et leurs détails, sur la lecture réelle (9 clés)

Ces clés n'ont pas de source propre : elles décorent la Lage ou le Dossier et héritent de sa lecture. Cette lecture passe par
`useV2Verdikte`, donc par `datenWahl`. C'est exactement le chemin du repli corrigé par le hotfix7 : ce paquet n'a pas de sens avant
ce hotfix.

| Clé | Écran | Source réelle |
|---|---|---|
| concept:v2_lage_kopf_details_1218 | Lage, en-tête | verdicts réels (`anschluss/echt.js echteVerdikte`, filtrés par `sicht.js`) |
| concept:v2_lage_gesten_1218 | Lage, gestes | idem |
| concept:v2_libellen_1218 | libellés des verdicts | idem |
| concept:v2_bedingungen_libell_1218 | libellé des conditions | idem |
| concept:v2_signale_1218 | Meine Signale | `anschluss/lage.js` (verdicts réels du profil) |
| concept:v2_signal_zustaende_1218 | états des signaux | réponses de bestaetigung (`bestaetigung/absenz.js`) |
| concept:v2_assistent_1218 | Josan (Lage) | `anschluss/lage.js` |
| concept:v2_quellen_zeit_1218 | bandeau des sources et de leur heure | `anschluss/quellenZeit.js` (état lu) |
| concept:v2_warum_1218 | Dossier « Warum » | verdict réel du Dossier (`datenWahl`, même repli) |

**Preuve :**
- `--paket R0+R1+R2` → 0 relevé, en particulier 0 « Kopie sichtbar » sur Lage, Dossier et Mein Zwilling ;
- en plus, le banc du hotfix7 avec `stand` null ;
- à lancer avec le hotfix noms (`fix:v2_namen_verdikt_1219`, MZ) AN, sinon des Kennungen restent (relevé « Kennung statt Name »).

## R3 — exercices sur copie, jamais réels (5 clés + A8) : DÉCISION COORD (a), 19.12 vers 05:05 UTC

Ces écrans montrent une copie par nature, avec son bandeau (« Übung auf erfundenen Daten », « Kopie »). Le banc les relève donc
toujours : la règle « 0 erfunden » et ces écrans ne peuvent pas être vrais en même temps.

| Clé | Écran | Ce qu'il montre |
|---|---|---|
| concept:v2_zwilling_suite_1218 | Steuerung : Szenarien, Ziele (Pläne nebeneinander, Ziel suchen) | Übung Baustellen A/B/C |
| concept:v2_ergebnis_1218 | Ergebniskontrolle | copie ; en données réelles, « nicht gelesen ». Avec A8 (`concept:v2_ergebnis_echt_1219`, #264) : dossiers, mesures, chaîne réels |
| concept:v2_krise_voll_1218 | Krise, écran de 16:40 | copie Krise A·B·C (monté seulement dans la branche copie de V2Krise) |
| concept:v2_vergleich_tranche_1218 | Vergleich, « Erste Tranche » | copie |
| concept:v2_ecran_stadt_1217 | Stadt | copie (`kriseBild().bett`) |

**DÉCISION COORD (a) :** `zwilling_suite_1218`, `krise_voll_1218`, `vergleich_tranche_1218` et `ecran_stadt_1217` RESTENT ÉTEINTES,
pour tous les profils : le Chef ne veut aucune donnée inventée. **Correctif COORD (05:44 UTC) :** `ergebnis_1218` et `concept:v2_ergebnis_echt_1219` (A8, #264) restent aussi en **R3**, éteintes.
L'écran n'est atteignable qu'avec `zwilling_suite_1218` (lien V2Zwilling, modell.js:131 : « verfügbar » seulement avec les deux),
et aucun chemin nouveau n'est ouvert.

**Critère du hotfix7 (COORD) : zéro trace partout.** Avec `echte_daten` AN :
- les blocs Übung sont MASQUÉS : Tagesberichte, Steuerung (Szenarien, Ziele, Ergebniskontrolle), Mein Zwilling > Planspiel A·B·C ;
- une page qui n'a plus rien de réel affiche « nicht gelesen » ;
- la phrase « … nur auf der Kopie » du Vergleich est retirée ;
- le MA Terrain n'a plus d'écran blanc (37181e7807) ; banc reproducteur c2 ce11361ca6, Chromium MA 2/2.

## Ce qui reste après rallumage (relevé sur la prod 0cfa530676)

Hors de la liste des 33 clés, le banc relève aujourd'hui deux traces à trancher par la COORD :
- **Tagesberichte (bureau) :** un bloc « Übung auf erfundenen Daten (Baustellen A, B, C) ».
- **Mein Zwilling > Planspiel :** « PLANSPIEL · BAUSTELLEN A · B · C (ERFUNDEN) ».

## Relevés de base (prod 0cfa530676, avant hotfix7, chefin et MA à 390, clair)

Lancés le 19.12 entre 04:59 et 05:04 UTC. Banc : `reprise/v2-visuel-1219` 4f7707031d. Carte de base :
`ist-prod-1219-0050.json` + paquet. Logs : relevés `rl-*.md` du worktree V2.

| Paquet | Relevés | Kopie sichtbar |
|---|---|---|
| R0 | 0 | 0 |
| R0+R1 | 0 | 0 |
| R0+R1+R2 | 0 | 0 |
| R0+R1+R2+R3 | 1 | 1 : `mein_zwilling>Planspiel` « PLANSPIEL · BAUSTELLEN A · B · C (ERFUNDEN) » |

**Lecture du tableau :**
- R0 à R2 sont VERTS sur la prod, à 390 et pour chefin et le MA. C'est un passage de contrôle, pas encore la preuve complète : il
  manque 6 profils, 1280 et le sombre, et le cas « état non lu » que couvre le hotfix7.
- R3 n'est pas entièrement mesuré. La carte de base n'a pas `concept:v2_ecran_steuerung_1218`, donc les écrans d'exercice de la
  Steuerung (zwilling_suite, ergebnis, krise_voll) ne sont pas atteints.
- Le relevé complet est à refaire avec la carte actuelle de la prod, après le hotfix7. Commande en § Règles 3.


## Revue du hotfix7 (V2, 19.12, vers 05:50 UTC)

`reprise/pose-1219-hotfix7` @ **4827b151a4** : **VERT**.
- vitest en UTC et en Berlin : kopie-stand-null 64/64, ohne-kopie 17/17, keine-paie 229/229, ecrans-echt 21/21, prod-maecht ce11361ca6 2/2.
- Passe Chromium H7 (`reprise/v2-visuel-1219` ee1a8c29b3 ; chefin, master, verwaltung, MA ; 390 et 1280 ; écran Simulation compris) :
  0 relevé, hors D2 autorisé (lieu de la propre Schicht du MA).
- Avant le hotfix, sur la prod 0cfa530676 : 48 relevés.

Réserve D3 : le Planspiel « A·B·C (ERFUNDEN) » de Mein Zwilling dépend des clés `planspiel:*`, pas de `echte_daten`. Ces clés restent
éteintes pour le bureau tant que ce Planspiel n'est pas masqué.
