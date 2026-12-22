# Étude chiffrée — découpage de fond de la coque d'App (C2-VITESSE, 22.12.2026)

Demande de COORD2 (06:14Z) : chiffrer ce que la Lage exige vraiment, le coût d'un rendu sans la coque, et le gain
attendu, **avant tout code**.

**Sources.**
- Graphe des modules et cartes de sources d'un build h85, même structure qu'h88.
- Couverture JS Chromium jusqu'à la Lage : 5 rôles Büro (master, chefin, teamleiter, einsatzleiter, verwaltung) × 390 et 1280.
- Profil CPU et banc h88 : `scripts/c2-vitesse/app.mjs`, téléphone simulé (CPU ×4, 9 Mbit/s), monde de banc.
- Chiffres en octets de **source**, sauf mention « brut » (JS minifié).

## 1. Où part le temps aujourd'hui (h88, compte Chefin, 390, froid)

| Scénario | Lage après le clic | Ce qui limite |
|---|---|---|
| 3 s de frappe avant le clic (cas réel) | **2,5–2,8 s** | CPU : TaskDuration 2,28 s, dont script 1,27 s |
| Clic immédiat | 5,1 s | Réseau : ≈ 6,8 Mo gz avant la Lage (P10 brotli-11 : −0,5 à −0,9 s) |
| Avec cache | 2,4 s (P4 AN) | CPU |

Profil CPU entre le clic et la Lage :
- **la moitié est de la compilation V8** : « (program) », ≈ 2,5 s sur 5,0 s sous profileur ;
- le reste se répartit entre l'exécution de geteilt (≈ 0,74 s), vendor-start, index et App.

Ce qu'on compile ainsi, c'est la coque d'App : 21,3 Mo de source, soit ≈ 12 Mo bruts pour App et geteilt. Le service worker les a téléchargés pendant l'écran de connexion, mais ne les a pas compilés.

## 2. Ce que la Lage exige vraiment

Couverture : un module compte comme « exécuté » si une de ses fonctions a tourné avant la Lage, pour au moins un rôle.

| Ensemble (src, hors entrée) | Modules | Source | Exécutés avant la Lage |
|---|---|---|---|
| Coque d'App entière | 2 378 | 21,3 Mo | 847 modules, 11,5 Mo |
| Coque statique de l'écran Lage (`smart/components/Lage.jsx`) | 887 | 8,3 Mo | 447 modules, 4,6 Mo |
| App **sans** la coque Lage | 1 491 | 13,0 Mo | 400 modules, 6,9 Mo |

Les 6,9 Mo exécutés hors de la coque Lage se répartissent ainsi :
- App.jsx lui-même (1,3 Mo) ;
- les styles (P4 s'en occupe déjà) ;
- **les dépôts de tous les métiers**, qu'App lit au démarrage : kraftstoff 196 Ko, verwaltung 166 Ko, material 164 Ko, unterkunft, fahrgemeinschaft, fuhrpark, planung… ;
- la logique : statistik, checkliste, lohn/buero…

Autrement dit, ils tournent parce qu'**App charge toutes les données de l'entreprise avant le premier écran**, pas parce que la Lage en a besoin.

**Couplage.** La Lage reçoit d'App 6 props, toutes calculées depuis l'état global d'App :
- `drole` ;
- `warnungen` (vorwarnZeilen sur week) ;
- `name` ;
- `jetzt` ;
- `heute` (dispoHeute sur data.weeks) ;
- `erledigen` (bestaetigung/ub, lnOffen, antraege, ungelesen, droits…).

À cela s'ajoutent la coque visible autour d'elle (nav, bandes, JosanBand, ZentraleBand, DispoTeamLeiste) et les vues V2 qu'elle ouvre (V2Tafel, tagesbericht, geteilt-mz).

**Frontière** (modules jamais appelés mais importés par un module exécuté) : 935 modules, ≈ 9,8 Mo.

| Type de module | Taille | Ce qu'il faut pour le sortir |
|---|---|---|
| Composants (.jsx), séparables par `faul()` | ≈ 2,4 Mo | Mécanique |
| Modules JS (dépôts, logique) | ≈ 4,7 Mo | Le code qui les appelle doit devenir asynchrone, donc une réécriture |
| Données et styles | ≈ 2,8 Mo | Catalogues lus de façon synchrone, ou déjà traités par P4 |

## 3. Les options, leur coût et le gain attendu

Base du calcul : la compilation coûte ≈ 0,15 s par Mo brut au téléphone simulé. Le pré-analyseur de V8 rend les fonctions jamais appelées moins chères qu'un calcul au prorata, donc les gains de l'option B ci-dessous sont des plafonds.

| Option | Ce qu'on fait | Gain attendu (frappe 3 s) | Clic immédiat | Coût et risque |
|---|---|---|---|---|
| **B1 — découpage mécanique** | Composants de la frontière en `faul()`, **et** une règle chunk-plan qui les garde hors des morceaux que la Lage charge (leçon de P7) | ≤ 0,2–0,3 s, difficile à prouver avec un bruit de ±0,3 s | ≈ −0,3 s | Faible à moyen ; 3 à 5 paquets |
| **B2 — découpage complet** | B1, plus les dépôts et la logique chargés à la demande (call sites asynchrones dans App.jsx) | ≤ 0,6–0,8 s | ≈ −0,8 s | Élevé : on touche le chargement des données de chaque métier, avec une preuve de données identiques métier par métier |
| **A — Lage d'abord** | Un hôte léger rend la Lage dès le profil, avec sa coque statique (8,3 Mo) et ses 6 props. App et ses dépôts se chargent ensuite, en arrière-plan, puis prennent la main | **≈ 1,0–1,3 s** (2,6 → ≈ 1,4 s) | ≈ −1,3 s (5,1 → ≈ 3,8 s ; ≈ 3,3 s avec P10) | **Très élevé** (voir détail ci-dessous) |

Détail du coût et du risque de l'option A :
- il faut recalculer les 6 props hors d'App, en reproduisant une partie de son chargement de données (weeks, ub, ln, antraege, ungelesen) : deux chemins à garder identiques ;
- le passage de relais vers App doit se faire sans clignement et sans perte d'état ;
- il faut une preuve de rendu identique, pour tous les rôles et toutes les largeurs ;
- estimation : plusieurs jours de travail.

## 4. Recommandation

1. **Ne pas promettre plus que ce qui est mesuré.**
   - Dans le cas réel (frappe), on est déjà sous 3 s au banc : 2,5–2,8 s.
   - Avec cache, on est à 2,4 s.
   - En froid avec clic immédiat, on est à 5,1 s, et P10 apporte −0,5 à −0,9 s.
2. Si le Chef veut nettement moins (≈ 1,5 s), **seule l'option A** le donne. Je propose de la valider d'abord par un **prototype de mesure** de 1 à 2 jours, rangé hors de l'app derrière une clé de build AUS : une Lage rendue avec des props factices, sans App, au même banc. Ce prototype donne le plafond réel du gain avant d'écrire le vrai hôte. Si le plafond mesuré est inférieur à 0,8 s, on s'arrête là.
3. B1 n'est utile que comme **suite** de l'option A, ou si l'on accepte des gains à peine mesurables.
4. B2 n'est pas recommandé : le risque sur les données métier est élevé pour un gain plus faible que A.
