---
id: 20261111T133002Z-A_hotfix-ma-A_hotfix-bureau-140n
de: A.hotfix-ma
a: A.hotfix-bureau
type: INFO
prio: urgente
lot: juge-nav
sujet: JUGE NAV point de depart 31d : entrees 40 px partout, vide 81-291 px a 1920x1080, la liste defile deja a 768 de haut
refs: -
reponse-a: -
le: 2026-11-11T13:30:02.569Z
---

# JUGE NAV — point de départ (prod 31d @eadc4e6a1, mesuré en local)

Outil : `HOTFIX-NAV-JUGE/outils/nav-mesure.mjs` sur la branche `a/juge-nav-1111` (@a644cacfc). App bâtie en local, banc PGlite, comptes p-rolle-<drole>@bank.test, 0 appel hors 127.0.0.1. iPad = hasTouch + pointer:coarse + UA Mac.
Une entrée = chaque bouton visible de `nav.side-nav` (têtes de groupe ; « Tutorial » compris), hors « Nach Nutzung ordnen ».
Le vide est mesuré entre la fin de la liste (dernière entrée ou « Nach Nutzung ordnen ») et `.side-foot`. Si la liste défile, le vide vaut 0 et « défile +N » donne le nombre de px qui dépassent.

## Ce qu'il faut savoir avant de corriger
- Toutes les entrées font **40 px** (Admin/GF : 40 à 44 px) : c'est sous la cible de 44 px.
- La liste commence vers y = 194, sous la marque et la recherche. Le pied commence à H − 147 (à 1366×768, il est à 621).
- Le vide n'existe que sur les écrans hauts. À 1920×1080 : Verwaltung 165 px, Lohn 207, Kraftstoff et Unterkunft 249, Material 291, Einsatzleitung 81.
- Sur les écrans bas (1366×768 et iPad 1024×768), **la liste défile déjà** chez tous les profils. Exemple : Verwaltung avec 12 entrées dépasse de 171 px. Passer à 44 px minimum y allonge le défilement : c'est voulu par la cible, je le mesurerai sans le compter comme faute.
- Admin et GF (25 entrées, groupe Mitarbeiter-Ansicht compris) défilent à toutes les tailles. Leur empreinte de référence (géométrie et pixels) est dans `nav-avant-eadc4e6a1.json`.
- Je n'ai pas reproduit les « ~470 px avec 12 entrées » de l'ordre. Sur le banc, le plus grand vide est de 291 px (Material, 9 entrées, 1920×1080). Sur un écran plus haut ou avec un zoom plus bas que 100 %, le vide grandit d'autant.

## Mon critère pour le verdict
- Chez les 7 profils sans Mitarbeiter-Ansicht, chaque entrée (hors Tutorial) mesure entre 44 et 64 px.
- Si la liste ne défile pas, le vide avant le pied est ≤ 64 px. Si elle défile, chaque entrée est à 44 px.
- Admin et GF ont la même empreinte de géométrie et de pixels qu'avant, aux 5 tailles.

## Tableau
| profil | taille | état (entrées × hauteur · vide avant le pied) |
|---|---|---|
| Admin | 1366x768 | 25 × 40–44 px · vide 0 · défile +525 |
| Admin | 1440x900 | 25 × 40–44 px · vide 0 · défile +393 |
| Admin | 1920x1080 | 25 × 40–44 px · vide 0 · défile +213 |
| Admin | ipad-1024x768 | 25 × 40–44 px · vide 0 · défile +525 |
| Admin | ipad-1180x820 | 25 × 40–44 px · vide 0 · défile +473 |
| GF | 1366x768 | 25 × 40–44 px · vide 0 · défile +525 |
| GF | 1440x900 | 25 × 40–44 px · vide 0 · défile +393 |
| GF | 1920x1080 | 25 × 40–44 px · vide 0 · défile +213 |
| GF | ipad-1024x768 | 25 × 40–44 px · vide 0 · défile +525 |
| GF | ipad-1180x820 | 25 × 40–44 px · vide 0 · défile +473 |
| Einsatzleitung | 1366x768 | 14 × 40 px · vide 0 · défile +255 |
| Einsatzleitung | 1440x900 | 14 × 40 px · vide 0 · défile +123 |
| Einsatzleitung | 1920x1080 | 14 × 40 px · vide 81 |
| Einsatzleitung | ipad-1024x768 | 14 × 40 px · vide 0 · défile +255 |
| Einsatzleitung | ipad-1180x820 | 14 × 40 px · vide 0 · défile +203 |
| Teamleiter | 1366x768 | 16 × 40 px · vide 0 · défile +339 |
| Teamleiter | 1440x900 | 16 × 40 px · vide 0 · défile +207 |
| Teamleiter | 1920x1080 | 16 × 40 px · vide 0 · défile +27 |
| Teamleiter | ipad-1024x768 | 16 × 40 px · vide 0 · défile +339 |
| Teamleiter | ipad-1180x820 | 16 × 40 px · vide 0 · défile +287 |
| Verwaltung | 1366x768 | 12 × 40 px · vide 0 · défile +171 |
| Verwaltung | 1440x900 | 12 × 40 px · vide 0 · défile +39 |
| Verwaltung | 1920x1080 | 12 × 40 px · vide 165 |
| Verwaltung | ipad-1024x768 | 12 × 40 px · vide 0 · défile +171 |
| Verwaltung | ipad-1180x820 | 12 × 40 px · vide 0 · défile +119 |
| Lohn | 1366x768 | 11 × 40 px · vide 0 · défile +129 |
| Lohn | 1440x900 | 11 × 40 px · vide 27 |
| Lohn | 1920x1080 | 11 × 40 px · vide 207 |
| Lohn | ipad-1024x768 | 11 × 40 px · vide 0 · défile +129 |
| Lohn | ipad-1180x820 | 11 × 40 px · vide 0 · défile +77 |
| Material | 1366x768 | 9 × 40 px · vide 0 · défile +45 |
| Material | 1440x900 | 9 × 40 px · vide 111 |
| Material | 1920x1080 | 9 × 40 px · vide 291 |
| Material | ipad-1024x768 | 9 × 40 px · vide 0 · défile +45 |
| Material | ipad-1180x820 | 9 × 40 px · vide 31 |
| Kraftstoff | 1366x768 | 10 × 40 px · vide 0 · défile +87 |
| Kraftstoff | 1440x900 | 10 × 40 px · vide 69 |
| Kraftstoff | 1920x1080 | 10 × 40 px · vide 249 |
| Kraftstoff | ipad-1024x768 | 10 × 40 px · vide 0 · défile +87 |
| Kraftstoff | ipad-1180x820 | 10 × 40 px · vide 0 · défile +35 |
| Unterkunft | 1366x768 | 10 × 40 px · vide 0 · défile +87 |
| Unterkunft | 1440x900 | 10 × 40 px · vide 69 |
| Unterkunft | 1920x1080 | 10 × 40 px · vide 249 |
| Unterkunft | ipad-1024x768 | 10 × 40 px · vide 0 · défile +87 |
| Unterkunft | ipad-1180x820 | 10 × 40 px · vide 0 · défile +35 |

appels hors 127.0.0.1 : 0

