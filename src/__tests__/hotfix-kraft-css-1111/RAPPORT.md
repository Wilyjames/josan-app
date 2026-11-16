# HOTFIX-KRAFT-CSS — « Neu von Mitarbeitern » (Leitstand Kraftstoff)

Ordre du propriétaire, 11.11.2026 : « Hotfix css grossier dans le module Kraftstoff ».
Écran : Kraftstoff, téléphone ~412 px (Android), compte bureau ; panneau « Neu von Mitarbeitern :
2 Anfragen · 3 Belege (5) », rangé par Tag.

## Ce qui a changé
| fichier | quoi |
| --- | --- |
| `src/modules/kraftstoff/ma-eingang.css` | **neuf** — la feuille du panneau, bornée à `.kme` |
| `src/modules/kraftstoff/components/KraftstoffMaEingang.jsx` | les classes `.kme*`, l'import de la feuille, les styles en ligne qui empêchaient la feuille de ranger (`justify-content:space-between` du couple titre/pastille, `margin-top` de l'en-tête de jour), et le titre coupé en deux morceaux (`titelTeile` : nom · plaque) |
| `src/__tests__/design.klassen-existieren.test.js` | la feuille du panneau ajoutée aux feuilles LUES (comme `ma-b3.css`, `team-b1.css`), avec son motif et son TÉMOIN. Aucune borne montée, aucune assertion retirée |

Rien d'autre. `src/styles.js` (21440 lignes), `src/legacy/App.jsx` et `src/roles.js` : **intacts**.
Les classes `.lnp-*` sont celles de la maison (LN-Postfach, Dateien, Projekte, `gemeinsam/AusgabeRueckgabe`) :
aucune règle ne sort de `.kme`, donc aucun de ces écrans ne bouge.

## Mesures — app bâtie, données fictives (`outils/mess.mjs`, `browser/ma-eingang.jsx`)

### Téléphone 412×915
| point | avant | après |
| --- | --- | --- |
| ① place de la pastille | **2 dispositions** : x=34 (titre long) / x=271 et x=282 (titres courts) | **une seule** : x=34 sur les 5 cartes, toujours sous le titre |
| ① titre | repliable, 2 lignes sur le titre long | 1 ligne, `nowrap` + ellipsis (344 px vus pour 366 px de texte) |
| ② air avant un groupe | 4 px | **18 px** |
| ② air sous l'en-tête du jour | 0 px | **6 px** |
| ③ en-tête du jour | 16 px / 800 / encre pleine `rgb(28,32,39)` | **14 px / 600 / `rgb(95,102,114)`**, taille et ligne de base du compteur |
| ④ écart des cartes | 8 px, régulier — **déjà juste** | 8 px, régulier (gardé) |
| ⑤ puces Tag/KW/Monat | 44 px peints (≈ 56 px au cran de police de la capture) | **pilule 38 px**, boîte (cible au doigt) **44 px** |
| défilement interne | borné, `overflow-y:auto` | borné (503 px pour 536 px de contenu), `overflow-y:auto` — **gardé** |

### Bureau 1920×1080 — aucune régression
Mêmes corrections, mêmes bornes : pastille à x=340 sur les 5 cartes, 18 px entre groupes, 6 px sous
l'en-tête, en-tête 13 px / 600 (le cran de police du bureau ; même taille que son compteur), cartes à
8 px, pilule 38 px / boîte 44 px, liste bornée à 560 px et `overflow-y:auto`.

Captures : `captures/avant-412x915.png`, `captures/apres-412x915.png`, `captures/avant-1920x1080.png`,
`captures/apres-1920x1080.png` — en local, scène de banc, noms et plaques **fictifs** (Muster / Beispielsen /
Vorlagenberg, DA-AB 7010…). Aucune personne réelle, aucune donnée de staging ni de prod.

## Deuxième tour (demande de A, après le premier rendu)
1. **Express rouge sur `design.klassen-existieren.test.js`** : `.kme-ordnung n'existe pas`. Ce banc ne lit
   que `styles.js` et une liste de feuilles importées par leur composant ; `ma-eingang.css` n'y était pas.
   Geste (a) retenu : la feuille est ajoutée à la liste lue, avec le commentaire de motif des autres et un
   **témoin** (`.kme-ordnung` dans la feuille lue ; sans la feuille → introuvable ; règle retirée → rouge).
   Aucune assertion assouplie. Les 12 `design.*.test.js` : 104 verts.
2. **La plaque était coupée sur un nom long** (« … · DA-AB… »). La plaque compte plus que le nom de
   famille : le titre est séparé au DERNIER « · » (`titelTeile`), le **nom** se coupe par ellipsis et la
   **plaque reste entière**, sur la même ligne. Mesuré : nom 240 px vus pour 262 px de texte, plaque
   entière (`scrollWidth = clientWidth`), les deux dans la boîte du titre. Sans séparateur, rien ne change.

## Le banc
`ma-eingang-css.test.js` (vite + chromium, 412×915 au doigt et 1920×1080 à la souris) mesure la
géométrie rendue, il ne lit pas la feuille.
- **avant : 10 rouges / 12** — ①②③⑤ aux deux largeurs, la scène et le défilement ;
- **après : 12 verts / 12** (dont la plaque entière et le nom coupé, aux deux largeurs).
Les deux ④ passaient déjà avant : l'écart des cartes était juste, le banc le garde pour qu'il le reste.

## Un point de méthode, mesuré
L'ordre laissait deux voies pour la cible au doigt des puces : « le padding ou la zone cliquable ».
La zone cliquable (un `::after` qui dépasse le bord) a été essayée **et mesurée au clic réel** : elle
prend le clic à la souris (1920×1080) mais **pas au doigt** (412×915, `isMobile` + `hasTouch`) — donc
elle ne tenait pas la règle là où la plainte a été faite. Retenu : la **boîte** garde les 44 px de
`--tap` (c'est elle qui reçoit le doigt) et seule la **pilule peinte** descend à 38 px, par un
`::before` qui reprend le dessin de `.chip-pick` (`--linie`, `--hd-verlauf-prim`, reprise sombre).
