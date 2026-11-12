# RAPPORT m3/perf-stamm-1111 — M3.perf-stamm (wagon Stammdaten Büro / GF)

Poste : ouverture des Stammdaten (`view:stamm`) pour Büro (verwaltung) et GF (chefin). Niveau SENSIBLE.
Base : origin/coord/train-ecrans-5 @a8a8357607 (prod 32l), fusionnée avec @a6d314d568. Mesures faites sur a8a8357607.

## Ce qui est fait
1. **`state:fuelreq` lu seulement au tiroir 🔗** (Büro et GF, sans interrupteur : rien ne change à l'ouverture de l'écran).
   Seul consommateur : le tiroir « Verbunden » d'un Mitarbeiter, fermé à l'ouverture. `useLohnabzuege` vit maintenant dans
   `src/modules/stammdaten/VerbundenTiroir.jsx` ; même règle qu'avant (liste en lecture → absente du monde, jamais un zéro non lu).
2. **Büro-Personal lu au début du rendu** (`src/modules/stammdaten/stammVorladen.js`, sans interrupteur) : mêmes clés TanStack,
   même fonction, même garde de profil que `BueroPersonal.jsx` → une lecture, partie au rendu (≈ 550 ms) au lieu d'après le
   premier rendu complet (850–1 450 ms).
3. **Interrupteur `read_from["stamm:faul"]` (AUS)** — `src/modules/stammdaten/StammFaulBlock.jsx`, fiche `docs/schalter/stamm-faul.md`.
   EIN : trois blocs à ≥ 4 500 px sous l'écran se posent quand la page les approche (SichtbarBlock, comme EXT-08b) :
   Verlauf propre (Büro : `verlauf_seite` + `state:eventlog_archiv_stand` + chunk VerlaufView 9 Ko gz), Abweichungen
   Stundensätze (GF : `state:lohnkonditionen`), « Mitarbeiter nach Funktion einordnen » (les deux : ≈ 320–410 nœuds, chunk FunktionsListe).
4. **App.jsx (compte A)** : rien d'écrit sur la branche. Patch `FAUTE-m3-perf-stamm-1111.patch` (9 lignes REMPLACÉES, wc -l 22520 tenu),
   envoyé en RENDU « FAUTE » à A. Aucune branche a/m1/m2/m3 ouverte ne touche ces 9 lignes (vérifié hunk par hunk).

## Points vérifiés
- `state:lohnkonditionen` à l'ouverture GF : VOULU (Inhaber 30.10, « Abweichungen alte Matrix ↔ Stundenlöhne, nur lesend »,
  garde `ansichtenVon(drole).includes("loehne")`). Pas une fuite ; simplement lu trop tôt (bloc en bas de page) → EIN le retarde.
- `admin-accounts` (fonction edge) à l'ouverture : la colonne « Konto » du tableau Mitarbeiter est dans le PREMIER écran
  (section à y≈200 px). La différer changerait ce qu'on voit à l'ouverture → gardée telle quelle.
- Matrices de droits : réservées à `rechte.write` (Administrator). Pour Büro et GF : **0 nœud de matrice** (mesuré) ; tous les
  nœuds comptés ici sont hors matrices — aucun gain de PR-gf-l-04 n'est compté.
- `dispoprofiles` : Büro le lit encore 3 fois (GET groupé, part seule, part buerokonfig+dispoprofiles), GF 1 GET + part buerokonfig.
  Cause commune (src/supabase.js getViele + lib/kvEigen + lib/eigenVorab), PRISE par M3.perf-double : pas touchée ici.

## Chiffres (boot-bank, CPU×4, RTT 250 ms, 6 connexions, 10 s avant le clic ; médiane de 3 ; même machine)
Clic → dernier octet de l'écran. « prod » = origin/coord/train-ecrans-5 ; « AUS » / « EIN » = prod + patch FAUTE + ce module
(arbre fusionné en local, un seul build), interrupteur `stamm:faul` éteint / allumé. Courses entrelacées prod/AUS/EIN.

| profil | mesure | prod | AUS | EIN |
|---|---|---|---|---|
| Büro | ms (3 courses) | 2192/2262/2243 → **2243** | 1586/1569/1622 → **1586** | 1070/1385/1261 → **1261** |
| Büro | requêtes écran | 7 | 6 | **4** |
| Büro | nœuds | 1764 | 1764 | **1389** |
| Büro | tâches longues Σ (méd.) | 1070 ms | 891 ms | **694 ms** |
| Büro | Ko gz tirés au clic | 15 | 15 | **3** |
| GF | ms (3 courses) | 2229/2003/2159 → **2159** | 1415/1387/1366 → **1387** | 1275/1411/1403 → **1403** |
| GF | requêtes écran | 5 | 4 | **3** |
| GF | nœuds | 2572 | 2572 | **2257** |
| GF | tâches longues Σ (méd.) | 1243 ms | 1355 ms | **993 ms** |
| GF | Ko gz tirés au clic | 7 | 7 | **3** |

Lectures par clé à l'ouverture (une course) :
| clé | Büro prod → EIN | GF prod → EIN |
|---|---|---|
| fn admin-accounts | 1 → 1 (colonne Konto visible) | 1 → 1 |
| state:fuelreq | 1 → **0** (1 à l'ouverture du tiroir 🔗) | 1 → **0** |
| verlauf_seite + eventlog_archiv_stand | 2 → **0** (lus en approchant du bas) | — |
| state:lohnkonditionen | — | 1 → **0** (lu en approchant des Stundensätze) |
| state:dispoprofiles | 3 → 3 (M3.perf-double) | 1 → 1 |
| state:buerokonfig | 2 → 2 (M3.perf-double) | 2 → 2 (M3.perf-double) |

Chemin critique restant (EIN, course 2) : GET groupé (buerokonfig, dispoprofiles) parti à 565 ms (Büro) / 698 ms (GF) — avant :
947 / 1478 ms — revenu à 827 / 956 ms ; puis la relecture « part » `app_state_eigen_viele_lesen` 1127–1385 / 1153–1411 ms,
qui est le dernier octet. **Objectif ≤ 1,0 s non atteint par ce wagon seul.** Sans cette relecture (cause commune, M3.perf-double),
le dernier octet serait le GET : ≈ 830 ms Büro, ≈ 960 ms GF — ESTIMATION, à mesurer sur l'arbre fusionné, pas publiée comme gain.
Tâche longue max GF ≈ 500–530 ms : rendu (M3.perf-rendu, `zeigeAktiv`).

## Bancs (codes nus)
- `src/modules/stammdaten/__tests__/perf-stamm-1111/stamm-oeffnen-browser.test.js` : prod a8a8357607 → **ROUGE 5 échecs / 9** (fuelreq ×2, EIN ×3) ;
  prod + patch + module → **VERT 9/9**. Sur la branche SEULE (sans le patch App.jsx) : rouge comme la prod — il attend la FAUTE.
- `src/modules/stammdaten/__tests__/perf-stamm-1111/module.test.js` : 5/5.
- Lecteurs touchés + gardes (avec le patch) : src/modules/stammdaten, src/modules/smart, src/modules/diagnose, src/__tests__/hotfix-*,
  src/__tests__/wortlaut-*, parcours-053-1111, i2-das-kabel, sim5-opt-01/02, agenten-bau-app-ronde6, audit-e2/aud-x-002, k1-uka,
  lohn k1-stundenlohn-vorrang + agenten-r03, kraftstoff agenten-bauD : **127 fichiers, 1124 tests, 0 échec**.
  (k1-uka ④ épingle `<Sec …BAUSTELLEN-ADRESSEN…><BaustellenAdressenPanel` : le report de ce bloc a été RETIRÉ du patch, pas le banc.)
- `node scripts/v10/lauf4/kontrollen.mjs` : EXIT 0. design.klassen-existieren + v10.loi : 12/12. gate-sweep (ERZEUGEN=1) : 40/40 (aucun fichier pris).
- `vite build` : 0 (build du banc). eslint src/modules/stammdaten : 0. eslint App.jsx avec patch : sur a8a8357607, 1 erreur DÉJÀ en prod
  (`no-dupe-keys` « gefahr », l. 13614) ; sur a6d314d568 (fusionnée) : 0.
- Après fusion de la prod a6d314d568 (merge) : `git apply --check` du patch OK ; lot-c-app-1111 (dont p079-stammdaten-nur-lesen), k1-uka,
  src/modules/stammdaten avec le patch : 26 fichiers, 118 tests, 0 échec.

## POINT D'ARRÊT
Wagon rendu à M3.chef-perf ; FAUTE App.jsx (9 lignes remplacées) rendue à A avec banc rouge.
Suite possible : (1) attendre la fonte de M3.perf-double puis remesurer Büro/GF sur l'arbre fusionné (cible ≤ 1,0 s) ;
(2) A pose le patch, allume `stamm:faul` en staging puis prod (fiche docs/schalter/stamm-faul.md).
Outil de mesure : bank.mjs de origin/m3/perf-mesure-1111 (copie locale non committée, + traçage des débuts/fins de requêtes).
