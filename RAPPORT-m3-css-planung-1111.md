# RAPPORT m3/css-planung-1111 — M3.css-planung (wagon W2-planung)

Branche depuis origin/coord/train-ecrans-5 @f2390e145f. Écrans : Wochenplan (plan), Wochen-Übersicht (quartal),
Wochenbilanz (bilanz) ; profils dispo / gf / admin / buero ; clair et sombre.

## Où vit le correctif
Tout le CSS de ces écrans est dans `src/styles.js` / `src/styles/**` (compte A). Une feuille de module peut le porter :
`src/modules/einsatzsteuerung/planungLesbar.css`, importée par `PlanKonflikte.jsx` (import statique d'App.jsx → chargée avec l'app).
La feuille de l'app (#josan-app-stil) est posée APRÈS : chaque règle est plus spécifique que celle qu'elle corrige.
Aucune ligne d'App.jsx / styles.js / roles.js / src/lib / src/styles : **pas de patch FAUTE, pas de jeton**.
Aucun `:has()` neuf. Aucune classe neuve. Pas d'interrupteur (couleurs/retours à la ligne pour un seuil, pas de comportement).
Rien sous `src/modules/**/responsive-planung*`.

## Défauts (17 du balayage + 1 vu en route) — avant → après (banc navigateur)
| # | défaut | avant | après | correction |
|---|---|---|---|---|
| 1 | carte storniert : HELFER / LN RE LO / 0/1 / « fehlt » / 🏠 | 2,62 / 2,62 / 2,64 / 4,16 / 4,41 | 5,78 / 5,78 / 5,87 / 8,35 / 14,26 | opacité .62 → 1 ; statut dit par l'heure barrée, le rail gris, bord tireté |
| 2 | « n fehlt » coupé (320, 1280) | +15 / +9 px | 0 | pastille sans rétrécissement, en-tête qui passe à la ligne |
| 3 | « 1/2 » (768), « ✓ 2/2 » (820) coupés | +19 / +11 px | 0 | pied de carte en flex-wrap |
| 4 | « Heute » | 4,31 | 6,09 | --tx-gold |
| 5 | « 0 / 200 » Entfernungs-Matrix | 3,24 | 6,37 | GeoLauf.jsx : `var(--st-warn, #B0893C)` (le hex reste en repli : le banc harmonie-m3 l'exige) |
| 6 | nombre de la liste des contenus (sombre) | 2,96 | 6,78 | --tx-muted |
| 7 | KW futures « ＋ KW48 » clair / sombre | 2,23 / 2,71 | 5,29 / 5,91 | opacité en ligne .55/.7 neutralisée (`!important`, seul moyen sans App.jsx) ; bord tireté |
| 8 | heures de la case chargée (sombre, buero) | 2,61 | 4,79 | --tinte (case et heures) |
| 9 | total collant Wochenbilanz td.r.b / td.r.pet (clair, sombre) | fond alpha 0,024 | alpha 1 | --grund / --flaeche-hoch |
| 10 | ⚠ du pied de carte (sombre) — PRÉEXISTANT, non compté par la sonde | 2,51 | 6,95 | --st-warn ; vu à la sonde « après » quand le pied passe à la ligne, mesuré aussi sur la tête prod |

Sonde complète (4 profils × 2 thèmes × 3 écrans × 10 largeurs) : avant 1420 occurrences des 17 signatures du wagon, après 0 ;
**aucune signature nouvelle** (ciblePetite / varNonDefinie inchangés, hors wagon).
Faux positifs : aucun (chaque défaut vu à la photo).

## Bancs
- `src/__tests__/css-planung-1111/planung-lesbar.test.js` (vite + Chromium, réseau bloqué hors 127.0.0.1) :
  ROUGE 4/4 (19 mesures sur 19) sur f2390e145f, VERT 4/4 sur la branche.
- npm run build 0 ; eslint 0 ; kontrollen.mjs 0 ; gate-sweep (ERZEUGEN=1) 40/40, aucun fichier régénéré.
- diagnose + wortlaut-* + v10.loi + design.klassen-existieren + hotfix-* + src/modules/einsatzsteuerung : 226 fichiers, 2166/2166 verts
  (dont harmonie-m3-jeton-au-lieu-du-hex, mod-1111-geolauf-abbau, w2-plan-konflikte-und-praesenz-schirm).

## Merge du train
origin/coord/train-ecrans-5 @a6d314d568 (express 32p, contient a2556406b4 / 32o) fusionné (merge 73c409f478). Rejoué sur l'arbre fusionné : banc css-planung-1111 4/4 vert (mêmes chiffres), build 0, eslint 0, kontrollen 0, gate-sweep 40/40 (drehbuch régénérés NON pris, remis), diagnose+wortlaut-*+v10.loi+klassen+hotfix-*+einsatzsteuerung 2166/2166.

## POINT D'ARRÊT
Correctif, banc, contrôles faits et poussés ; RENDU envoyé à M3.chef-css. Rien d'autre en cours.
