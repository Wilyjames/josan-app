# LAUF 4 · lot F1 : le plan de conduite de la phase F — le jeu réel des 21 jours à l'écran

Écrit le 12.10.2026 sur l'ordre de Wilfrid (12.10 : « le maximum d'agents, très vite »), branche `lauf4-f1-dirigent`, partie de `origin/v2-socle` à `9ca2f1ef2`. Concept : `docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-4-2026-10-11.md`, §8 (phase F) et §8 bis.

Ce document et `F-DIRIGENT-PLAN.json` appartiennent au lot F1 seul. F1 n'écrit **aucun code** : `scripts/v10/lauf4/ecran/` appartient à K9 (lu, jamais touché), le Drehbuch aux lots K4 à K8 et K10, l'oracle à K3, le banc et le comparateur à K2, le bilan et la table profil × jour à K13. Ce que F1 demande à un autre lot est nommé comme une demande, jamais fait à sa place.

Ce que la phase F joue : chaque geste du Drehbuch structuré, à l'écran, pour de bon, sous les seize profils (`PROFILE` de `scripts/v10/lauf4/geste-schema.mjs`), avec Playwright sur la machine de Wilfrid, contre la base du staging, sur la copie figée du paquet en ligne (concept §12, décisions 2 et 8). Au 12.10, le Drehbuch du socle porte **3 835 gestes sur 28 jours** (mesuré par `liesDrehbuch`, 0 faute de schéma) ; la cible de l'ordre est **7 228 gestes** — l'écart est le travail des lots du Drehbuch encore en route, et la porte 2 du §4 ne devient verte que sur le jeu complet.

Sources lues par F1, intégralement : le concept (§8, §8 bis) ; `scripts/v10/lauf4/ecran/README.md` (K9) ; `RAPPORTS/M3-PHASE-D.md` et `RAPPORTS/M3-HARMONIE.md` (ce dernier sur `origin/claude/lauf4-m3-phase-d-d97f3c`, commit `1c36d8749`, pas encore au socle) ; `geste-schema.mjs` (FENSTER, WINTERTAGE, PROFILE) ; `J0-PLAN.json` et `J0-WELT.json` (M5) ; `PROFIL-TAGE.json` (K13, `origin/lauf4-k13-bilan`, commit `d3bbb37c0`, pas encore au socle) ; `vergleich.mjs` (K2) ; `VERLAUF-SOL-2026-11-26.json` (M3) ; `P5-A-OUVRIR.json` (M3) ; les rapports K2, K3, K9, K13, M5.

## 1. L'ordre de conduite

### 1.1 La suite des jours

| Rang | Jours | Source |
|---|---|---|
| 0 | **J0, le 25.11.2026** : les 10 gestes de Rückweg de `J0-PLAN.json` (M5), puis l'instantané de référence | `geste-schema.mjs` (`FENSTER.j0`), `RAPPORTS/M5-J0.md` |
| 1 à 21 | **Les 21 jours**, du jeudi 26.11 au mercredi 16.12.2026, dans l'ordre du calendrier, sans saut | `FENSTER` ; concept §12, décision 1 |
| 22 à 28 | **Les 7 jours d'hiver ciblés** : 24.12, 25.12, 26.12, 31.12, 04.01, 06.01, 07.01 ; les jours entre deux ne sont pas joués | `WINTERTAGE`, `geste-schema.mjs:38` (décision de Wilfrid du 11.10 au soir) |

**Un jour ne s'ouvre que quand le précédent est fermé** : « comparateur sans écart ouvert pour le jour, avant d'ouvrir le suivant » (concept §8, porte de la phase F). Ce que « écart ouvert » veut dire est défini au §5.4 — un écart classé avec sa suite écrite n'est plus ouvert.

Les jours de test sont découplés des jours réels : l'horloge est injectée geste par geste (`uhr.mjs` par `addInitScript`, jamais `page.clock` — README K9 ; prouvée tenante par M3-PHASE-D §4). Une séance réelle joue un ou plusieurs jours de test **entiers** ; un jour peut se couper en cours (§3.1), mais la fermeture d'un jour (preuves, instantané, comparaison) se fait avant d'ouvrir le suivant, jamais en lot différé.

### 1.2 Le J0 (25.11.2026)

1. **L'état des lieux d'abord** : la phase E a prouvé que le staging égale l'instantané du banc au J0 (concept §8, porte E) ; la copie figée est vérifiée (`kopie.mjs pruefen`, sortie 0 — README K9 §1) et son empreinte d'entrée (`index-B5qs7fIN.js` ou celle du paquet livré au J0) est lue égale sur staging et production (concept §12, décision 2).
2. **Les 10 gestes de Rückweg de M5**, dans l'ordre de `J0-PLAN.json` : 4 retraits de lignes hors Drehbuch par la corbeille de la cellule (`delP`, `src/legacy/App.jsx:9566`, profil einsatzleiter), 5 retraits de Bestätigungen (`bestaetigungRepository.zuruecknehmen`, `repository.js:349`, motif obligatoire), 1 Ablehnen du Vorschuss de M01 (`antragBearbeiten`, `repository.js:447`, profil gf ou teamleiter). Chacun porte `banc.spielbar: false` (le monde du banc part vierge) et `ecran.spielbar: true` : le J0 est un jour d'écran pur.
3. **Le chemin d'exécution est une demande à K9, nommée ici** : `J0-PLAN.json` vit hors de `drehbuch/` et `pruefeGeste` refuse son `tag` (« tag hors de la fenêtre », la seule faute, par construction — M5-J0.md, « La fenêtre du schéma »). Demande : que `spielen.mjs` accepte `--tag 2026-11-25` (= `FENSTER.j0`) pour un dossier donné par `--drehbuch`, sans que cette faute n'arrête. Mesurable : `spielen.mjs --tag 2026-11-25 --drehbuch <dossier J0> --trocken` sort 0. Repli si K9 ne l'a pas au J0 : la coordination joue les 10 gestes avec les primitives de K9, comme M3 l'a fait en phase D pour ses dix gestes de lecture (M3-PHASE-D §8), garde réseau posée, et verse la preuve au format de `beweis.mjs`.
4. **Les deux faits de monde à trancher avant le premier jour**, nommés par les lots et portés ici comme préalables : la valeur d'avant des **Lohnkosten de la Statistik** (réécrites le 10.10 par la session de Wilfrid — M5, « à instruire par la coordination avant le J0 ») et les **Grundlöhne du staging** (classe M de K3, défaut 1 : sans les quinze taux du sol, l'écran rendra la variante B+ et rien ne fermera sur le cahier).
5. **L'instantané de référence à la fin du J0** : `node scripts/v10/lauf4/schnappschuss.mjs --welt staging` (K15, lecture seule, la production refusée par l'outil). C'est l'état que l'oracle du jour 1 attend : « l'état d'après le Rückweg des quatre en trop » (K3, fait 4). Le Verlauf-Sol (§5.3) est relu dans la foulée : les huit actes de `VERLAUF-SOL-2026-11-26.json` doivent y être — s'ils ont été rectifiés entre-temps (choix laissé à Wilfrid, M3-PHASE-D « Le retour des trois écritures »), la référence devient la décision écrite, jamais une surprise du jour 1.

### 1.3 La séquence d'un jour, du premier au dernier

Chaque jour des 28 suit ces dix pas, dans cet ordre. Les commandes se tapent depuis la racine du dépôt, PowerShell, `$env:TZ = "Europe/Berlin"` (README K9).

| Pas | Quoi | Commande ou mesure | Source |
|---|---|---|---|
| 1 | **La machine respire** : mémoire libre ≥ 600 Mo, aucun autre Chrome ouvert (aucun profil de l'œil sur les comptes du jeu), aucune suite vitest en cours | relevé mémoire ; clause 285, clause 387, README K9 §2 (un compte jamais dans deux navigateurs) | concept §8 bis et §9 point 10 |
| 2 | **La copie figée se revérifie** ; si un correctif a été livré depuis le dernier jour : nouvelle copie figée AVANT le jour, jamais en cours de jour | `node scripts/v10/lauf4/ecran/kopie.mjs pruefen --kopie …` → sortie 0 | README K9 §1 ; concept §9 point 4 |
| 3 | **Le serveur de la copie** tourne dans sa fenêtre, port fixe 4609 (un état de session vaut pour UNE origine) | `kopie.mjs servieren --kopie … --port 4609` | README K9 §1 |
| 4 | **Les états de session du jour** : présents et vivants pour chaque compte que le jour nomme (la liste vient de `PROFIL-TAGE.json`, §2) ; reconnexion des morts seulement | `anmelden.mjs --pruefen`, puis `anmelden.mjs --konten <les morts>` (14 à 30 s par compte, M3) | README K9 §2 ; M3-PHASE-D §5 |
| 5 | **L'horloge** : rien à poser à la main — le joueur la pose geste par geste (`uhr.mjs`, `addInitScript`) ; la fenêtre porte `TZ=Europe/Berlin` | — | README K9 ; M3-PHASE-D §4 |
| 6 | **Le jeu** | `node scripts/v10/lauf4/ecran/spielen.mjs --tag <jour>` — l'ordre du jour est `uhr`, puis `nach`, puis l'histoire avant les essais (`tagesplan.mjs`) | README K9 §4 |
| 7 | **Les preuves** : une ligne par geste dans `BEWEIS-<jour>.jsonl` (format LAUF 2 — c'est le « BEWEIS-ECRAN-<jour> » de l'ordre, sous le nom que K9 écrit) ; les traces des rouges hors du dépôt (elles portent le jeton), jamais commitées | lu dans `docs/AUTOPILOT/VT2609/LAUF-4/` | README K9 §4 ; K9 décision 7 |
| 8 | **L'instantané du jour**, en lecture seule | `node scripts/v10/lauf4/schnappschuss.mjs --welt staging` | schnappschuss.mjs (K15), gardes 1 à 3 |
| 9 | **La comparaison à l'oracle** : classes A/B/C/I/M, OFFEN à part | `node scripts/v10/lauf4/vergleich.mjs --tag <jour>` → `VERGLEICH-<jour>.json`, sortie 0 si rien en A, B, C, I ou M ; puis `node scripts/v10/lauf4/bilan.mjs` (K13) | vergleich.mjs (K2) ; concept §4.3 |
| 10 | **L'arrêt propre** : le joueur a refermé ses contextes et réécrit l'état de chaque compte après chaque geste (rien à sauver de plus) ; commit et push des seules preuves du jour (BEWEIS, TROCKEN s'il y en a, VERGLEICH, SCHNAPPSCHUSS, BILAN) ; états et traces restent hors du dépôt | `git add` ciblé, commit, push | README K9 §2 et §4 |

### 1.4 Les jours d'hiver

Même séquence. Deux particularités : le saut d'horloge (16.12 → 24.12, puis 26.12 → 31.12, etc.) ne coûte rien, le versatz est posé par geste ; et au 12.10 ces sept jours ne portent que 1 à 3 gestes chacun (mesuré) — ils ne se jouent que quand le Drehbuch complet les porte (porte 2 du §4) et que l'oracle les couvre (porte 5 du §4). La clôture de décembre au troisième jour ouvré et la correction d'après-clôture y vivent (commentaire de `WINTERTAGE`, `geste-schema.mjs:30-37`).
