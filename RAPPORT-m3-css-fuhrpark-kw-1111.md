# RAPPORT m3/css-fuhrpark-kw-1111 — M3.css-fuhrpark-kw (wagon W6-fuhrpark-kw)

Branche neuve depuis origin/coord/train-ecrans-5 @a6d314d568 (express 32p, hotfix A Fuhrpark KW en prod).
Défauts : defauts.json wagon=exclu, porteur « hotfix A a/hotfix-fuhrpark-kw-1111 ».

## Remesure sur la prod 32p (sonde : 4 profils × 2 thèmes × todos, kosten, psakleidung, fzzuord, fzkosten, datencenter, lohnauto × 10 largeurs)
| défaut | balayage | prod 32p |
|---|---|---|
| span.lbl « Offen/bestellt » +20 px (kosten, psakleidung) | 18 | **0 : corrigé par le hotfix** |
| fzbedarf-uebersicht « 3/5 gedeckt · 2 offen » +82 px (fzzuord) | 48 | **0 : corrigé par le hotfix** |
| span.lbl « Versicherung » +6 px (fzkosten) | 6 | **0 : corrigé par le hotfix** |
| .kf-lt-b b « überfällig » 2,45:1 sombre (todos, buero) | 10 | 10 → corrigé ici |
| 🗑 linkbtn.del 12×44 (datencenter 768/820) | 96 | 96 → corrigé ici |
| input « Suche » .dz-leiste 34 px (datencenter 768/820) | 16 | 16 → corrigé ici |
| .mp button ‹ › 34×44 (lohnauto 768/820) | 8 | 8 → corrigé ici |

Hors de ce wagon, non touchés :
- `.fsearch.msuche` / `.fsearch.lfilter` (fzzuord…) sont au wagon W5-cibles.
- `.warn-gross > .linkbtn` est sur fuel (Kraftstoff, M1.zero-responsive).
- `.fsearch.modnav` est sur matverfolgung (material, exclu).
- « + Unteraufgabe » est sur todosall (non demandé par le chef).

## Correctif (modules seulement)
- `src/modules/todo/components/TodoEcke.jsx:871` : `var(--rot,#b3261e)` → `var(--st-gefahr)`. `--rot` n'est définie nulle part (même constat que GfCockpit 05.09) ; --st-gefahr = #8E2A2A clair / #E39A96 sombre.
- `src/modules/datencenter/datencenterZiele.css` (importée par DatencenterView.jsx, +1 ligne) : 🗑 min-width 44 ; « Suche » min-height 44.
- `src/modules/lohn/lohnAutoZiele.css` (importée par LohnBetragHinweis.jsx, +1 ligne : LohnBereich.jsx est pris par des postes vivants — m2/train33-candidat-2, m3/has-invalidation, a/lot-g-p002-5-verdict) : flèches du mois min-width 44 sous 820 px.
- Rien dans App.jsx / styles.js / roles.js / src/lib / src/styles (22520 / 21440 / 1901). Aucun patch FAUTE, aucun :has() neuf, aucune classe neuve, pas d'interrupteur. Kraftstoff non touché.

## Avant → après (banc navigateur)
« überfällig » sombre 2,45 → 7,10 (clair 6,54 → 8,35) ; 🗑 12×44 → 44×44 ; Suche 265×34 → 265×44 ; ‹ › 34×44 → 44×44.
Sonde : 130 occurrences → 0.
Seul autre écart : `jd-anderswo` (suggestion Josan, cible 28 → 40). Sa présence sur Datencenter dépend du moment du chargement (avant : dispo seul ; après : 4 profils). Aucune règle jd-* touchée : bruit de la sonde, pas une régression.

## Bancs
- `src/__tests__/css-fuhrpark-kw-1111/ziele-und-kontrast.test.js` (vite + Chromium, réseau bloqué hors 127.0.0.1) :
  ROUGE 3/4 (7 mesures sur 8, la 8ᵉ = témoin clair déjà bon) sur a6d314d568, VERT 4/4.
- build 0, eslint 0, kontrollen 0, gate-sweep 40/40 (drehbuch régénérés NON pris, remis),
  diagnose + wortlaut-* + v10.loi + design.klassen-existieren + hotfix-* + datencenter + lohn + todo : 491 fichiers, 4741/4741.

## POINT D'ARRÊT (07:58Z, 12.11) — passation à M2 (M3 …exzu), écrit par M3.chef-css

- Fait : W6 fondu par MERGE (jamais de rebase) sur la 33a @bcf6e6d236 ; merge-tree propre ; tête de cette passe : voir le commit qui porte ce texte (code vérifié à @2c883a5e2e).
- Bancs du wagon + LECTEURS (69) (grep) + v10.loi + wortlaut-*, par vitest sous lanceur-piège (env -u des VITE_SUPABASE_*, tentatives sortantes : 0) : Tests 1719 passed (1719), code 0. Build (adresses factices) code 0, dist/assets 135.
- Annoncé à A.chef-train (bus …57bo / …1qds). En attente : verdict au montage du 34.
- Prochaine étape : aucune côté M3 ; à un « TRAIN 34 en prod » : rien à faire si le wagon est monté, sinon merge de la nouvelle prod (jamais rebase) et rejeu.
- Rouges : aucun.

## POINT D'ARRÊT
Wagon fini, poussé, RENDU envoyé à M3.chef-css. Rien en cours.
