# Charte design Tagesbericht : le Cockpit validé par la propriétaire (27.11.2026)

La propriétaire a validé la logique du Cockpit de référence (m3/tb-design3c, capture n-cockpit-1440, données de démo) : « je valide, tous les écrans doivent suivre cette logique ».
TOUS les écrans du module Tagesbericht suivent ces règles, Mein et Team, saisie, lecture et calendriers compris.

## Grille et rythme
- Le contenu se pose sur `.tb-d3-raster` : 12 colonnes `minmax(0,1fr)`, gap `--tbd-grille-gap` (24), `max-width:--tbd-breite` (1200), centré.
- Tout bloc tombe sur les verticales de la grille (span 3, 4, 6, 8 ou 12). Aucune carte orpheline : les rangées sont complètes ou centrées sur la grille.
- 64 px entre les sections (`--tbd-sektion`), 24 px entre le titre de section et sa carte, 24 px entre les cartes. Rythme de 8 px.
- Au téléphone (≤640) : 40 / 16 / 12 px, et une colonne.

## Titres et typographie
- Titre de section : 20 px, 600. Le sous-titre est en muted 13 px, à droite, sur la même ligne de base.
- Chiffres clés : 40 px, 600, tabulaires, letter-spacing -0.02em. L'unité en 15 px muted ; le surtitre en 12 px, 600, letter-spacing .06em, muted.
- Corps du texte : 15 px, interligne 1.6. Lecture longue (Lesen, Rückmeldung) : 16 px, 1.7, max ~72 caractères.
- Tailles sur l'échelle de la maison (--fs-*), aucune taille brute (banc design.schrift-einheitlich).

## Cartes
- Fond carte, filet `--tbd-line-weich`, rayon 16, une seule ombre très douce (jetons). Padding 28 à 32.
- Aucune carte dans une carte : les sous-éléments sont des cellules séparées par des filets fins.
- Les cartes d'une même rangée ont la même hauteur.
- Pas de bordure colorée, pas d'aplat or ou beige. L'or (`--tbd-or*`) sert uniquement à l'action principale et à un filet de 2 px (Josan denkt mit, Heute).

## Contrôles
- Période Jahr / Monat / KW : contrôle segmenté plat (piste line-weich, segment actif blanc avec ombre douce), environ 320 px, sur une ligne avec « ‹ Mois › Heute ».
- Boutons : une seule action principale par bloc (pleine), les autres secondaires (contour) ou en texte. Hauteur ≥ 40 (44 au téléphone). Focus doux.
- Champs de saisie : hauteur 44, rayon 10, filet line, focus en anneau doux. Labels de 13 px en 600 au-dessus. 24 px entre les champs.

## Tableaux
- `table-layout:fixed`, 100 %. La colonne Person fait environ 18 à 28 % ; les colonnes numériques ont des largeurs ÉGALES.
- Lignes de 56 px (`--tbd-zeile`), padding horizontal de 20 (`--tbd-zelle-x`), filet line-weich, aucun aplat de chaleur.
- Chiffres tabulaires, alignés à droite (ou centrés pour les compteurs). L'en-tête est aligné exactement comme ses chiffres.
- En-têtes en 12 px, 600, .06em, muted ; un groupe d'en-têtes est centré sur ses colonnes.
- Zéros en muted. La couleur sert uniquement à un vrai écart, en texte, sans pastille. Pas de mini-barres sous les chiffres.
- La ligne de total est en 600, avec un filet supérieur et un fond line-weich très léger. Survol de ligne doux.
- Le tableau tient dans 1200 px, sans défilement à 1440 ni à 1280 (scrollWidth ≤ clientWidth). Au téléphone : une liste de cartes.

## Calendriers
- Colonnes de jours en `minmax(0,1fr)` : le mois entier tient sans défilement à 1440 et à 1280.
- Grille sur fond blanc, week-ends à peine teintés ; « Heute » marqué par un filet de 2 px en haut, sans aplat.
- Pastilles de 8 px, légende en 13 px avec 24 px entre les items. Pas de grand vide sous la grille.

## États vides
- Une ligne compacte en muted, et non une carte haute vide.

## Contrôle avant de rendre
- Mesures Playwright à 1440 et à 1280 : bords gauche et droit identiques au pixel entre les rangées alignées ; en-têtes contre cellules (même bord droit) ; 64 entre les sections ; scrollWidth ≤ clientWidth pour chaque tableau et chaque calendrier.
- Captures avant/après en 1440, 1280 et 390, prises la souris hors de l'écran (aucune infobulle).
- Règles de banc : aucun hex, `--tbd-or*` et jamais « gold », pas de `position:sticky` (sauf `.tb-schnell-leiste`). Clé `tagesbericht:design` AUS = l'octet d'hier.

droits : document de règles ; aucune donnée personnelle

## RÉVISION 2 (27.11, ~01:35Z) : retour de la propriétaire sur la prod
Verbatim : « il y a trop d'espace, ce n'est plus harmonieux… c'est aussi trop fade, il faut des couleurs… le Tagesbericht du jour doit être rapidement disponible ; le Mitarbeiter ne doit pas souffrir pour écrire son Tagesbericht du jour ; la GF ne doit pas souffrir pour lire le Bericht du jour. Arrange les espaces, rends plus premium, ajoute des couleurs. »

Elle REMPLACE les valeurs ci-dessus :
- Rythme : 40 px entre les sections (et non plus 64) ; 16 px entre un titre de section et sa carte ; 16 à 20 px entre les cartes. Téléphone : 24 / 12 / 12.
- Cartes : padding de 20 à 24 ; hauteur au contenu, sans vide en bas ; KPI compacts (chiffre en 36, et non 42).
- Aucun élément orphelin flottant : « Nur lesen » se pose sur la ligne de la barre de période ; un état vide (Offene Punkte vide) tient en une ligne fine sur toute la largeur, et non dans une pastille isolée suivie d'un grand vide.
- Cartes répétées (Schnellzugriff) : structure interne en grille fixe, pour que les barres, les % et « Zuletzt erfasst » tombent sur les MÊMES lignes d'une carte à l'autre, même quand un nom passe sur deux lignes (nom sur une ligne avec ellipsis + title, ou zone nom de hauteur fixe).
- COULEURS, avec goût, par les jetons de la maison seulement (--st-*, --tbd-ok, warn, gefahr, info et leurs -fl, palette Atelier ; aucun hex) :
  - chaque KPI porte une petite pastille d'icône teintée (Quote = ok/vert, Offene Tage = warn/ambre, Stunden = info/bleu, Ø = nacht/ardoise) et un fin liseré supérieur de la même teinte ;
  - la jauge de quota est colorée selon le niveau (≥ 90 vert, 70 à 89 ambre, < 70 rouge doux) ;
  - les avatars sont teintés par personne (palette douce stable, dérivée de l'id, jamais de la performance) ;
  - les pastilles de statut sont en couleurs douces (fond -fl, texte foncé) ;
  - titres de section : une icône teintée à gauche ;
  - l'or reste l'action principale et l'actif.
- Le « Bericht du jour » passe en premier : voir le lot m3/tb-heute.
