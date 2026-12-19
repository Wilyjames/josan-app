> **BESOIN COORD2 : décision d'application** — AUCUNE migration à appliquer dans ce lot (corrigé 14:55Z). Les 2 migrations récupérées (`20261219630000_selbst_recht_1219`, `20261219640000_selbst_eigene_1219`, + inverses) étaient des **doublons** : l'essai porte déjà les mêmes migrations sous `20261219650000_selbst_recht_1219` et `20261219660000_selbst_eigene_1219` (inverses compris ; l'inverse « eigene » est identique à l'octet, hors numéro ; « recht » : seule une ligne de commentaire d'ordre et les numéros de commentaire diffèrent, et l'essai a la version à jour). Numéro 640000 = déjà `v2_kein_40001` dans l'essai ; une renumérotation (libre : 695000) aurait appliqué deux fois la même règle. Les 4 fichiers sont donc retirés de la branche et gardés en `.txt` (`_retires/`). NACH de `vertretung-pglite.test.js` non touchée.

# C2-RECUP-1219 — les 55 lignes « RÉCUPÉRER » (A-C2-RECUP, compte 3, ordre n°25)

Branche `c3/c2-recup-1219`, depuis la tête de `origin/reprise/pose-1218-n-essai` (caf66bc093). Source des verdicts : `reprise/selbst-a6-c2-1219` @c78cfb7f0f.
Méthode : pour chaque branche, fichiers touchés depuis merge-base(branche, fce39f50ca), sous la pathspec 12:06Z ; fichier repris tel quel de la branche si l'essai n'a pas bougé (octet égal au point de départ), fusion à 3 points (`git merge-file`) sinon, divergence gardée en `.txt` (non exécutable) si la fusion échoue ou si les deux côtés ont ajouté le fichier différemment. Jamais de réécriture ; un commit par ligne avec la branche et le sha source. Aucun fichier src d'app repris (les fichiers src non-banc de ces branches sont listés « non repris » : SELBST les juge déjà dedans).
Bancs lancés un par un, `--maxWorkers=1`, TZ=UTC puis TZ=Europe/Berlin, sous une copie locale stricte de la wache (refus /lohn/i sur le chemin entier + 2 exceptions par chemin exact ; journal de refus écrit sur-le-champ par tous les processus, preuve : refus lu par un worker vitest, pid distinct). Aucune config attrape. Aucun banc qui lance un script interdit (git grep = 0). Aucun PGlite lancé.
Refus de la wache : 0 pour les bancs sans mention ; 150 refus pour les bancs qui chargent vite.config.js — la pile de CHACUN des 150 passe par `indexBauen` (avalé) ; 1 refus dans c2-garde-hotes et 1 dans lektion-libelle, venant du banc lui-même (NON PROUVÉ pour ces deux).

## Totaux
- 11 bancs PROUVÉS (UTC + Berlin) · 7 ROUGES (cause en 1 ligne, aucune correction) · 9 NON PROUVÉS.
- Hors tableau : 79 fichiers divergents gardés en `.txt` ; 4 fichiers de migration récupérés **non appliqués** (`20261219630000_selbst_recht_1219` et `20261219640000_selbst_eigene_1219`, avec leurs inverses, `supabase/migrations` et `supabase/rollback`) — NACH de `vertretung-pglite.test.js` non touchée (version divergente gardée en .txt) : à décider.
- Scripts récupérés mais NON lancés : tous (en particulier `scripts/c2-sicht-ma/pruefen.mjs`, `welt.mjs` : interdits) ; les PGlite sont NON PROUVÉS.

## Tableau
| n° | ligne (branche @ sha) | fichiers | résultat |
|---|---|---|---|
| 1 | `c2-rueckweg-fiches-1219` @ `642784811d` | 8 repris, 4 déjà dedans, 4 divergents gardés en .txt (docs/c3/c2-recup-1219-versions/) | `empfehlung.test.js` : ROUGE 2/3 UTC + 2/3 Berlin — cause : 2 fiches de l'essai non conformes à §2bis (« Empfehlung ohne Grund », « Standardwerte: Quelle ») |
| 2 | `c2-saut-m-vers-n-1219` @ `68b2b68a71` | 16 repris | docs/scripts/données seulement, aucun banc nouveau (scripts non lancés) |
| 3 | `c2-seul-403-relance-n2-1219b` @ `5c6445887d` | 5 repris (2 par fusion à 3 points), 1 divergents gardés en .txt (docs/c3/c2-recup-1219-versions/), 1 fichiers src d'app NON repris (règle : aucun src d'app) | `c2-403-erschoepft.test.mjs` : NON PROUVÉ — exige le monde PGlite (weltAufbauen), non lancé<br>`lektion-libelle-1219.test.js` : ROUGE 0/3 UTC + 0/3 Berlin — cause : libellé « Revision » absent des sources de l'essai (src de 403-relance-n2-1219c, ligne À TRANCHER) ; NON PROUVÉ en plus : le banc parcourt src et lit lui-même un chemin /lohn/i (1 refus de la wache, ligne 30 du banc)<br>`voreinstellung-1219.test.js` : ROUGE 12/13 UTC + 12/13 Berlin — cause : même libellé « Revision » absent des sources de l'essai (À TRANCHER) |
| 4 | `c2-seul-a61-final-1219` @ `90c1e68a62` | 1 repris | docs/scripts/données seulement, aucun banc nouveau (scripts non lancés) |
| 5 | `c2-seul-a61-reste-1219` @ `c7499e04a5` | 0 repris, 12 déjà dedans | rien à récupérer : fichiers déjà octet-égaux dans l'essai |
| 6 | `c2-seul-allumage-rejeu-2-1219` @ `ef2978dfca` | 21 repris, 2 divergents gardés en .txt (docs/c3/c2-recup-1219-versions/) | `simulation-n.chromium.test.mjs` : NON PROUVÉ — aucun résultat : délai 420 s dépassé en UTC (Berlin non lancé) ; 150 refus de la wache, tous via indexBauen (vite.config)<br>`simulation-profile.chromium.test.mjs` : NON PROUVÉ — aucun résultat : délai 240 s dépassé en UTC (Berlin non lancé) ; 150 refus, tous via indexBauen<br>`simulation.test.mjs` : PROUVÉ 9/9 UTC + 9/9 Berlin |
| 7 | `c2-seul-bancs-froids-1219` @ `c480842cd4` | 0 repris, 2 divergents gardés en .txt (docs/c3/c2-recup-1219-versions/) | aucun fichier repris (voir divergences) ; aucun banc nouveau |
| 8 | `c2-seul-bancs-sans-paie-1219-c` @ `6f82efcdf1` | 1 repris (1 par fusion à 3 points), 9 divergents gardés en .txt (docs/c3/c2-recup-1219-versions/) | `c2-garde-hotes-1219.test.js` : NON PROUVÉ — le banc lit lui-même un chemin /lohn/i (1 refus de la wache, ligne 58 du banc) : 8/9 verts UTC et Berlin, 1 test en erreur à cause du refus |
| 9 | `c2-seul-bancs-sans-paie-1219-d` @ `bc7b2e7c0c` | 0 repris, 9 divergents gardés en .txt (docs/c3/c2-recup-1219-versions/) | aucun fichier repris (voir divergences) ; aucun banc nouveau |
| 10 | `c2-seul-ecrans-echt-1218-1219` @ `7a9fbf22af` | 3 repris | docs/scripts/données seulement, aucun banc nouveau (scripts non lancés) |
| 11 | `c2-seul-einmal-1219` @ `d4a4da78dc` | 0 repris, 2 divergents gardés en .txt (docs/c3/c2-recup-1219-versions/) | aucun fichier repris (voir divergences) ; aucun banc nouveau |
| 12 | `c2-seul-empreintes-1219` @ `8103a0b46b` | 5 repris | `rang-aus-empreinte-1219.test.jsx` : PROUVÉ 6/6 UTC + 6/6 Berlin<br>`ma-optionen-1219.test.jsx` : ROUGE 10/11 UTC + 10/11 Berlin — cause : un fichier d'app (ma-design/MaHeute.jsx) n'est pas octet-égal à la référence du banc ; 0 refus (bouchons vi.mock du banc pour 3 modules de paie)<br>`nutzen-bilanz-1219.test.jsx` : PROUVÉ 4/4 UTC + 4/4 Berlin<br>`pilot-profil-1219.test.js` : PROUVÉ 27/27 UTC + 27/27 Berlin (bouchons vi.mock écrits dans le banc, 0 refus) |
| 13 | `c2-seul-epingles-1219` @ `63cd7c2ead` | 1 repris, 1 divergents gardés en .txt (docs/c3/c2-recup-1219-versions/) | docs/scripts/données seulement, aucun banc nouveau (scripts non lancés) |
| 14 | `c2-seul-faux-vert-a61-1219` @ `f3a846edb8` | 5 repris | docs/scripts/données seulement, aucun banc nouveau (scripts non lancés) |
| 15 | `c2-seul-filtre-pupitre-perf-1219` @ `a5b30e1e3b` | 2 repris | `diagnose-register-projektion-lecteurs.test.jsx` : NON PROUVÉ — exige la paie (76 lignes d'import/mock de modules de paie) et l'alias PGlite, non lancé |
| 16 | `c2-seul-i161b-1219` @ `5bf30f9f5b` | 0 repris, 2 déjà dedans, 4 divergents gardés en .txt (docs/c3/c2-recup-1219-versions/) | rien à récupérer : fichiers déjà octet-égaux dans l'essai |
| 17 | `c2-seul-liste-karte-1219` @ `cd916448cb` | 1 repris, 1 divergents gardés en .txt (docs/c3/c2-recup-1219-versions/) | docs/scripts/données seulement, aucun banc nouveau (scripts non lancés) |
| 18 | `c2-seul-migrations-aller-retour-1219` @ `7c628ec2f3` | 19 repris | `c2-migrations-aller-retour-1219-pglite.test.js` : NON PROUVÉ — banc PGlite (règle n°17 : pas de PGlite), non lancé |
| 19 | `c2-seul-planspiel-wache-1219` @ `4daf10b3a1` | 4 repris | docs/scripts/données seulement, aucun banc nouveau (scripts non lancés) |
| 20 | `c2-seul-prod-maecht-1219` @ `ce11361ca6` | 2 repris | `prod-maecht-1219-chromium.test.jsx` : PROUVÉ 2/2 UTC + 2/2 Berlin |
| 21 | `c2-seul-repli-22-1219` @ `aa23e93b63` | 0 repris, 5 déjà dedans, 2 divergents gardés en .txt (docs/c3/c2-recup-1219-versions/), 6 fichiers src d'app NON repris (règle : aucun src d'app) | rien à récupérer : fichiers déjà octet-égaux dans l'essai |
| 22 | `c2-seul-rouges-ecran-1219` @ `1e6c76750b` | 8 repris | `langsam-daumen-1219-chromium.test.js` : ROUGE 5/9 UTC + 5/9 Berlin — cause : cible du pouce « button.v2e-knopf » 2,25 rem < 2,75 rem (4 écrans : Lage, Wochenplan, Krise, Stadt) |
| 23 | `c2-seul-rouges-tete-3-1219` @ `755c39bcbb` | 1 repris (1 par fusion à 3 points), 2 divergents gardés en .txt (docs/c3/c2-recup-1219-versions/), 1 fichiers src d'app NON repris (règle : aucun src d'app) | `audit-18-20.test.js` : PROUVÉ 8/8 UTC + 8/8 Berlin |
| 24 | `c2-seul-sicht-ma-nur-ich-prod-1219` @ `cd0879dc71` | 0 repris, 16 déjà dedans, 4 divergents gardés en .txt (docs/c3/c2-recup-1219-versions/), 2 fichiers src d'app NON repris (règle : aucun src d'app) | rien à récupérer : fichiers déjà octet-égaux dans l'essai |
| 25 | `c2-seul-sicht-ma-nur-ich-prod-1219b` @ `93fc1e247c` | 0 repris, 14 déjà dedans, 6 divergents gardés en .txt (docs/c3/c2-recup-1219-versions/), 2 fichiers src d'app NON repris (règle : aucun src d'app) | rien à récupérer : fichiers déjà octet-égaux dans l'essai |
| 26 | `c2-seul-sicht-ma-nur-ich-prod-1219c` @ `0ef73dee69` | 0 repris, 14 déjà dedans, 6 divergents gardés en .txt (docs/c3/c2-recup-1219-versions/), 2 fichiers src d'app NON repris (règle : aucun src d'app) | rien à récupérer : fichiers déjà octet-égaux dans l'essai |
| 27 | `c2-seul-signale-anker-1219` @ `49f9aa4f70` | 3 repris | docs/scripts/données seulement, aucun banc nouveau (scripts non lancés) |
| 28 | `c2-seul-sur-tete-1219b` @ `1eb6792378` | 1 repris | docs/scripts/données seulement, aucun banc nouveau (scripts non lancés) |
| 29 | `c2-seul-wochen-ordnung-1219` @ `281ec5546c` | 0 repris, 2 déjà dedans, 1 divergents gardés en .txt (docs/c3/c2-recup-1219-versions/), 1 fichiers src d'app NON repris (règle : aucun src d'app) | rien à récupérer : fichiers déjà octet-égaux dans l'essai |
| 30 | `c2-seul-wochen-ordnung-1219b` @ `5d6a3e7612` | 0 repris, 2 déjà dedans, 1 divergents gardés en .txt (docs/c3/c2-recup-1219-versions/), 1 fichiers src d'app NON repris (règle : aucun src d'app) | rien à récupérer : fichiers déjà octet-égaux dans l'essai |
| 31 | `c2-seul-zeit-hotes-1219` @ `b9a65e5d69` | 0 repris, 1 divergents gardés en .txt (docs/c3/c2-recup-1219-versions/) | aucun fichier repris (voir divergences) ; aucun banc nouveau |
| 32 | `c2-seul-zeit-hotes-1219-tete` @ `9a4aa7a92e` | 0 repris, 1 divergents gardés en .txt (docs/c3/c2-recup-1219-versions/) | aucun fichier repris (voir divergences) ; aucun banc nouveau |
| 33 | `c2-seul-zugang-parse-1219` @ `8e8ca85ed3` | 1 repris (1 par fusion à 3 points) | `c2-zugang-1219-chromium.test.jsx` : PROUVÉ 21/21 UTC + 21/21 Berlin (+1 « expected fail » déclaré dans le banc) |
| 34 | `c2-sicht-ma-delta-1219` @ `35f811d2b2` | 5 repris (1 par fusion à 3 points) | `sicht-ma-delta.test.js` : ROUGE 7/8 UTC + 7/8 Berlin — cause : « profil du bureau sans le droit… la chefin, oui » attend true, reçoit false ; 150 refus, tous via indexBauen<br>`sicht-ma-n.test.js` : PROUVÉ 20/20 UTC + 20/20 Berlin ; 150 refus, tous via indexBauen<br>`sicht-ma-pglite.test.js` : NON PROUVÉ — banc PGlite, non lancé |
| 35 | `c2-zwei-tabs-c1-1219` @ `cf6c788c13` | 3 repris, 1 déjà dedans, 2 divergents gardés en .txt (docs/c3/c2-recup-1219-versions/) | `terrain-fuhrpark-material-zwei-tabs.test.js` : PROUVÉ 2/2 UTC + 2/2 Berlin (+1 « expected fail » déclaré) ; 150 refus, tous via indexBauen<br>`dossier-r6-zwei-tabs-pglite.test.js` : NON PROUVÉ — banc PGlite (serveur PGlite partagé), non lancé |
| 36 | `dossier-fv-banc-1219` @ `b87c752ed4` | 6 repris | docs/scripts/données seulement, aucun banc nouveau (scripts non lancés) |
| 37 | `mz-audit-noms-1219-v1` @ `78075cd048` | 1 repris | docs/scripts/données seulement, aucun banc nouveau (scripts non lancés) |
| 38 | `mz-faux-verts-1219` @ `1dab563b81` | 2 repris | docs/scripts/données seulement, aucun banc nouveau (scripts non lancés) |
| 39 | `mz-kette-bestaetigt-1219` @ `b4614f2e9c` | 2 repris | docs/scripts/données seulement, aucun banc nouveau (scripts non lancés) |
| 40 | `planspiel2-hotfix-final-1219` @ `0fb6eacd32` | 2 repris (1 par fusion à 3 points) | docs/scripts/données seulement, aucun banc nouveau (scripts non lancés) |
| 41 | `planspiel2-innen-visuel-1219` @ `f8c2e03643` | 2 repris | docs/scripts/données seulement, aucun banc nouveau (scripts non lancés) |
| 42 | `quellen-etat-1219` @ `72a1becc9f` | 1 repris | docs/scripts/données seulement, aucun banc nouveau (scripts non lancés) |
| 43 | `quellen-null-2-1218` @ `fcea52f8a2` | 3 repris | docs/scripts/données seulement, aucun banc nouveau (scripts non lancés) |
| 44 | `quellen-r35-cron-1219` @ `5c2e60654f` | 1 repris | `r35-ohne-browser-pglite.test.js` : NON PROUVÉ — banc PGlite, non lancé |
| 45 | `rouges-probe-fest-1219` @ `76c580d24f` | 0 repris, 2 divergents gardés en .txt (docs/c3/c2-recup-1219-versions/), 2 fichiers src d'app NON repris (règle : aucun src d'app) | aucun fichier repris (voir divergences) ; aucun banc nouveau |
| 46 | `selbst-d1-recht-1219` @ `a295d2a157` | 2 repris, 5 divergents gardés en .txt (docs/c3/c2-recup-1219-versions/) | docs/scripts/données seulement, aucun banc nouveau (scripts non lancés) |
| 47 | `selbst-d4-eigene-1219` @ `6dc5a6266f` | 2 repris, 5 divergents gardés en .txt (docs/c3/c2-recup-1219-versions/) | docs/scripts/données seulement, aucun banc nouveau (scripts non lancés) |
| 48 | `terrain-aus-octet-banc-f17-1219` @ `b6e9605869` | 1 repris | `aus-octet-hotfix7-1219.test.jsx` : PROUVÉ 19/19 UTC + 19/19 Berlin |
| 49 | `terrain-klick-r2-1219` @ `1821246d4b` | 2 repris | docs/scripts/données seulement, aucun banc nouveau (scripts non lancés) |
| 50 | `terrain-namen-1219` @ `fcff095a6b` | 11 repris | docs/scripts/données seulement, aucun banc nouveau (scripts non lancés) |
| 51 | `v2-mz-d1-1218` @ `04a67f68d9` | 2 repris | docs/scripts/données seulement, aucun banc nouveau (scripts non lancés) |
| 52 | `v2-nachprod-r2-1219` @ `a5c07f5e75` | 2 repris, 2 divergents gardés en .txt (docs/c3/c2-recup-1219-versions/) | `nachprod-r2.chromium.test.mjs` : PROUVÉ 6/6 UTC + 6/6 Berlin ; 150 refus, tous via indexBauen |
| 53 | `v2-raccord-ma-recette-1218` @ `70b925367d` | 3 repris, 1 divergents gardés en .txt (docs/c3/c2-recup-1219-versions/) | `ma-panel-staging-trocken.test.js` : ROUGE 12/13 UTC + 12/13 Berlin — cause : parcours à sec, 2 étapes ROT (fiche non créée « Test Recette », Geburtstag non écrit) ; 150 refus, tous via indexBauen |
| 54 | `v2-visuel-1219` @ `0d782d31c9` | 2 repris | docs/scripts/données seulement, aucun banc nouveau (scripts non lancés) |
| 55 | `vitesse4-1218` @ `0bf5ad77a2` | 18 repris, 1 déjà dedans, 3 divergents gardés en .txt (docs/c3/c2-recup-1219-versions/) | docs/scripts/données seulement, aucun banc nouveau (scripts non lancés) |

## Corrections COORD3 (14:34Z) — fichiers retirés de la suite, rangés en `.txt`
Rangés dans `docs/c3/c2-recup-1219-versions/_retires/` (nom = chemin avec `__`), fichier absent de la branche (ou remis à la version de l'essai quand il y existait déjà) :
- **Scripts qui appellent un interdit** (`welt.mjs`, `messung-schalter-manifest`, boot-bank/PGlite) : `faux-verts-1219/fv-bank-lib.mjs`, `fv-faelle.mjs`, `kette-bestaetigt-1219/prod.mjs`, `quellen-1218/null-statt-0.mjs` (remis à l'essai), `recette-an-c1-1218/klick-ma.mjs`, `klick-r2.mjs` (remis à l'essai), `terrain-namen-1219/namen.mjs`, `visuel-v2-1219/visuel.mjs` (remis à l'essai), `nachprod-r2/nachprod-r2.mjs`.
- **`c2-sicht-ma/pruefen.mjs`** : remis à la version de l'essai ; la version de la branche est en `.txt`. Ce qu'il lit : fermeture des imports de src par `git show`/`git ls-files` depuis les racines MA, avec un filtre de noms de paie (`/(^|\/)lohn/i` ancré au début de segment + liste de noms) — pas de /lohn/i sur le chemin entier, donc rangé.
- **Bancs PGlite** (NON PROUVÉS, hors train) : `c2-403-erschoepft`, `c2-migrations-aller-retour-1219-pglite`, `sicht-ma-pglite`, `r35-ohne-browser-pglite`, `dossier-r6-zwei-tabs-pglite`.
- **7 bancs ROUGES, hors train rouges** (la cause est dans le banc, pas affaiblie) : `empfehlung.test.js` (2 fiches §2bis non conformes), `lektion-libelle-1219` et `voreinstellung-1219` (libellé « Revision » : src de 403-relance-n2-1219c, À TRANCHER), `ma-optionen-1219` (MaHeute.jsx pas octet-égal), `langsam-daumen-1219-chromium` (cible pouce 2,25 rem < 2,75 : aucune preuve que l'essai l'ait voulu), `sicht-ma-delta`, `ma-panel-staging-trocken`.
- **`c2-garde-hotes-1219`** : lit lui-même des chemins /lohn/i (ligne 58) ; rangé.
Les 11 bancs PROUVÉS restent dans la branche.

## Corrections COORD3 (14:48Z)
- **Migrations** : voir en tête — doublons de 650000/660000 déjà dans l'essai, retirés (pas de renumérotation). Vérifié : numéros 20261219610000…693000 pris sur l'essai, toutes les branches distantes et `git log --all`.
- **`recette-1218/ma-panel-staging.mjs` et `ma-panel-pruefung.mjs`** (outil staging) : en `.txt` sous `_retires/`, absents de la branche.
- **`perf-0511/diagnose-register-projektion-lecteurs.test.jsx`** : remis à la version de l'essai ; ma version en `.txt`.
- **`rang-aus-empreinte-1219.test.jsx` + `.json`** (empreinte sha256 figée, réécrite par `RANG_AUS_SCHREIBEN=1` = BASE déguisée) : remis à l'essai, ma version en `.txt` ; **NON PROUVÉ** (non converti : pas de « avant » calculé fourni).
- Bancs PROUVÉS restants : 10 (rang-aus-empreinte en moins).
