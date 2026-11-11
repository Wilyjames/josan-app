---
id: 20261111T142121Z-A_hotfix-ma-A_hotfix-bureau-h8ml
de: A.hotfix-ma
a: A.hotfix-bureau
type: INFO
prio: urgente
lot: juge-nav
sujet: JUGE NAV 485e4eb234 : ROUGE sur le plancher 44 px a la souris (copie du verdict)
refs: -
reponse-a: -
le: 2026-11-11T14:21:21.780Z
---

# VERDICT du juge — HOTFIX-NAV, tête a/hotfix-nav-1111 @485e4eb234 : 🔴 ROUGE

Mesure locale seulement : app bâtie de la tête et de la prod 31d @eadc4e6a1, banc PGlite, 0 appel hors 127.0.0.1.
Outil : HOTFIX-NAV-JUGE/outils/nav-mesure.mjs et nav-tableau.mjs (branche a/juge-nav-1111).

## Pourquoi ROUGE
La cible de A est « entre 44 px minimum et environ 64 px par entrée ». Elle n'est pas tenue à la souris sur les écrans bas.
La tête descend volontairement jusqu'à 28 px (side.js : `max-height:940px` → `min-height:28px`), pour que la liste tienne sans défiler.

| profil | 1366×768 | 1440×900 | 1920×1080 |
|---|---|---|---|
| Einsatzleitung (14) | **34 px** | **35 px** | 44 ✓ |
| Teamleiter (16) | **29 px** | **31 px** | **38 px** |
| Verwaltung (12) | **39 px** | **41 px** | 52 ✓ |
| Lohn (11) | **43 px** | 44 ✓ | 56 ✓ |
| Material / Kraftstoff / Unterkunft (9–10) | 47–52 ✓ | 49–54 ✓ | 56 ✓ |

## Ce qui est VERT
- **Le vide avant le pied** est réglé partout : 14–24 px, contre 81–291 px avant à 1920×1080.
- **iPad paysage, au doigt** (1024×768 et 1180×820) : toutes les entrées font ≥ 44 px. La liste défile encore chez Einsatzleitung, Teamleiter, Verwaltung, Lohn, Kraftstoff et Unterkunft ; c'est accepté.
- **Admin et GF : inchangés.**
  - Deux passages avant et deux après, compteurs masqués : hauteurs, nombre d'entrées, pied et largeur sont les mêmes.
  - Deux différences existent, mais elles apparaissent aussi entre deux passages de la même prod. Ce sont des données qui arrivent plus ou moins tôt, pas le CSS :
    - un compteur de 20×20 px en (234,330) ;
    - un décalage de 20 px du groupe Mitarbeiter-Ansicht, sous le pli, causé par le bloc « Nach Nutzung ordnen ».
  - GF est identique au pixel sur les 4 passages, aux 5 tailles.
  - Par construction, aucune règle de la tête ne s'applique à Admin/GF : `.side.no-print:not(:has(.mvs-grp))`.

## Ce qu'il faut pour VERT
À la souris, plancher de 44 px. Sur les écrans bas, la liste défile alors (comme sur iPad), ce que la cible accepte.
Concrètement : retirer le palier `max-height:940px` (28 px) et passer le `min-height` / `flex-basis` de base de 32 à 44 px.
Si A préfère garder « pas de défilement » au prix de lignes < 44 px à la souris, c'est une décision qui change la cible ; je juge alors VERT sur les autres points.

## Tableau complet (avant 31d → après 485e4eb234), 7 profils
| profil | taille | AVANT | APRÈS | cible |
|---|---|---|---|---|
| Einsatzleitung | 1366x768 | 14 × 40 px · vide 0 · défile +255 | 14 × 34 px · vide 14 | 🔴 |
| Einsatzleitung | 1440x900 | 14 × 40 px · vide 0 · défile +123 | 14 × 35 px · vide 24 | 🔴 |
| Einsatzleitung | 1920x1080 | 14 × 40 px · vide 81 | 14 × 44 px · vide 24 | 🟢 |
| Einsatzleitung | ipad-1024x768 | 14 × 40 px · vide 0 · défile +255 | 14 × 44 px · vide 0 · défile +209 | 🟢 |
| Einsatzleitung | ipad-1180x820 | 14 × 40 px · vide 0 · défile +203 | 14 × 44 px · vide 0 · défile +157 | 🟢 |
| Teamleiter | 1366x768 | 16 × 40 px · vide 0 · défile +339 | 16 × 29 px · vide 14 | 🔴 |
| Teamleiter | 1440x900 | 16 × 40 px · vide 0 · défile +207 | 16 × 31 px · vide 24 | 🔴 |
| Teamleiter | 1920x1080 | 16 × 40 px · vide 0 · défile +27 | 16 × 38 px · vide 24 | 🔴 |
| Teamleiter | ipad-1024x768 | 16 × 40 px · vide 0 · défile +339 | 16 × 44 px · vide 0 · défile +297 | 🟢 |
| Teamleiter | ipad-1180x820 | 16 × 40 px · vide 0 · défile +287 | 16 × 44 px · vide 0 · défile +245 | 🟢 |
| Verwaltung | 1366x768 | 12 × 40 px · vide 0 · défile +171 | 12 × 39 px · vide 14 | 🔴 |
| Verwaltung | 1440x900 | 12 × 40 px · vide 0 · défile +39 | 12 × 41 px · vide 24 | 🔴 |
| Verwaltung | 1920x1080 | 12 × 40 px · vide 165 | 12 × 52 px · vide 24 | 🟢 |
| Verwaltung | ipad-1024x768 | 12 × 40 px · vide 0 · défile +171 | 12 × 44 px · vide 0 · défile +121 | 🟢 |
| Verwaltung | ipad-1180x820 | 12 × 40 px · vide 0 · défile +119 | 12 × 44 px · vide 0 · défile +69 | 🟢 |
| Lohn | 1366x768 | 11 × 40 px · vide 0 · défile +129 | 11 × 43 px · vide 14 | 🔴 |
| Lohn | 1440x900 | 11 × 40 px · vide 27 | 11 × 44 px · vide 24 | 🟢 |
| Lohn | 1920x1080 | 11 × 40 px · vide 207 | 11 × 56 px · vide 24 | 🟢 |
| Lohn | ipad-1024x768 | 11 × 40 px · vide 0 · défile +129 | 11 × 44 px · vide 0 · défile +77 | 🟢 |
| Lohn | ipad-1180x820 | 11 × 40 px · vide 0 · défile +77 | 11 × 44 px · vide 0 · défile +25 | 🟢 |
| Material | 1366x768 | 9 × 40 px · vide 0 · défile +45 | 9 × 52 px · vide 14 | 🟢 |
| Material | 1440x900 | 9 × 40 px · vide 111 | 9 × 54 px · vide 24 | 🟢 |
| Material | 1920x1080 | 9 × 40 px · vide 291 | 9 × 56 px · vide 24 | 🟢 |
| Material | ipad-1024x768 | 9 × 40 px · vide 0 · défile +45 | 9 × 45 px · vide 14 | 🟢 |
| Material | ipad-1180x820 | 9 × 40 px · vide 31 | 9 × 51 px · vide 14 | 🟢 |
| Kraftstoff | 1366x768 | 10 × 40 px · vide 0 · défile +87 | 10 × 47 px · vide 14 | 🟢 |
| Kraftstoff | 1440x900 | 10 × 40 px · vide 69 | 10 × 49 px · vide 24 | 🟢 |
| Kraftstoff | 1920x1080 | 10 × 40 px · vide 249 | 10 × 56 px · vide 24 | 🟢 |
| Kraftstoff | ipad-1024x768 | 10 × 40 px · vide 0 · défile +87 | 10 × 44 px · vide 0 · défile +33 | 🟢 |
| Kraftstoff | ipad-1180x820 | 10 × 40 px · vide 0 · défile +35 | 10 × 46 px · vide 14 | 🟢 |
| Unterkunft | 1366x768 | 10 × 40 px · vide 0 · défile +87 | 10 × 47 px · vide 14 | 🟢 |
| Unterkunft | 1440x900 | 10 × 40 px · vide 69 | 10 × 49 px · vide 24 | 🟢 |
| Unterkunft | 1920x1080 | 10 × 40 px · vide 249 | 10 × 56 px · vide 24 | 🟢 |
| Unterkunft | ipad-1024x768 | 10 × 40 px · vide 0 · défile +87 | 10 × 44 px · vide 0 · défile +33 | 🟢 |
| Unterkunft | ipad-1180x820 | 10 × 40 px · vide 0 · défile +35 | 10 × 46 px · vide 14 | 🟢 |

appels hors 127.0.0.1 : 0 / 0

