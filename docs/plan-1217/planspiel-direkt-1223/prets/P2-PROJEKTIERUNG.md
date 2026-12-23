# P2-PROJEKTIERUNG · lots prêts

Branche `c4/app-projektierung-1223`, base c8df5beecde (`reprise/c2-h96-tete-1223`). Rien posé, aucune clé touchée.

## Lot 1 · 5c02f0e15b1 · R1 à R7
Joués : base avant, module et bancs voisins 103 fichiers, 1954 verts ; banc neuf `app-1223-rechnen` 7 rouges sans la correction, 7 verts avec.
Non joués : suite entière du module après ce lot, lint, images « après ».

## Lot 2 · 8bb09402573 · P1 à P11, P13, P14 (PDF, Lageplan, protocoles)
Joués : banc neuf `app-1223-plan` 19 rouges sur l'ancien code, 20 verts après ; module entier 1932 essais, 8 rouges, corrigés et rejoués sur les bancs touchés (178 verts) ; lint propre. Une attente changée dans `blatt.test.js` : « ≥ » s'imprime « >= » et non plus « ? ». Trois feuilles PDF regardées après correction (HFE avec Lageplan, TD avec Lageplan, Streckenband).

## Lot 3 · 67fa7d25c86 · L1 à L15 (lecture du Sicherungsplan et de la Betra)
Joués : banc neuf `app-1223-lesung` 17 rouges sur l'ancien code, 19 verts après ; module entier 1951 essais, 1 rouge dans le banc neuf lui-même, corrigé et rejoué ; lint propre.
Non joués après les lots 2 et 3 : bancs voisins hors du module, images de l'app montée.

## Lot 4 · 76cb8437748 · D1 à D15, B1 (dossier, quatre yeux, export)
Joués : bancs neufs `app-1223-dossier` et `app-1223-dossier-schirm`, 17 rouges sur l'ancien code, 21 verts après ; `app-1223-vier-augen-pglite` 5 verts (contournement accepté sans la migration, refusé avec, retour identique) ; module entier 1972 verts ; 64 bancs voisins et gardes ; lint propre.
Attentes changées : `unterschrift.test.js` (le signataire est la deuxième personne), `verbindung.test.js` (à numéro égal, la lecture la plus récente).
**Migration `20261223410000_projektierung_vier_augen_einstellungen.sql`, avec son retour, NON POSÉE : à poser par COORD2 seul.** Sans elle, D13 reste ouvert en production.
Change pour l'utilisateur : le Planprüfer ne signe plus sa ligne depuis le compte de qui a planifié.

## Lot 5 · 1608e4489b7 · B2 à B15 (Wochenplan, matériel, Lager, calculation)
Joués : banc neuf `app-1223-bezug` 16 rouges sur 17 sur l'ancien code, 17 verts après ; module entier sans PGlite 1989 verts ; 64 bancs voisins 1591 verts, 2 fichiers rouges : `regex-ohne-lookbehind` (cherchait le motif du numéro à son ancienne place, adapté, rejoué 16 verts) et `tagesbericht/app-kopplung` (délai dépassé dans la grande série, 22 verts rejoué seul) ; lint propre.
Reste à décider : Handschalter à un seul sens, le personnel reste à 2 et l'écart se dit ; Bahnübergangsposten sans fonction propre au Wochenplan ; jours fériés non jugés pour « werktags » ; samedi compté Werktag.
Non joués après les lots 4 et 5 : images de l'app montée.

## Lot 6 · 01cbbaa8fd8 et b84813d972c · P12, P15, M2 à M6, N1 à N3
Joués : bancs neufs `app-1223-rest` et suite de `app-1223-dossier-schirm`, 15 rouges sur 27 sur l'ancien code, tous verts après ; M5 rouge sur la version d'avant le lot 4 ; zone courte 1 rouge puis vert ; module entier sans PGlite 2007 verts avant la dernière ligne (zone courte), puis 178 verts sur les bancs de la feuille et les bancs neufs ; voisins, gardes et PGlite 1607 verts, 1 rouge par délai dépassé (`tagesbericht/app-kopplung`), vert rejoué ensuite ; lint du module propre.
Attente changée : `modul-verhalten-f5b-1213` (l'endroit du panneau du Zwilling).
Images avant et après, app montée et PDF, données inventées : `bilder-P2-PROJEKTIERUNG/`. Tous les écrans du module parcourus à 1440 ou à 390 sur l'app rebâtie, sans erreur d'écran ; les images datent d'avant la correction de la zone courte.
Non joués : la suite entière de l'app hors du module et de ses voisins ; un vrai Sicherungsplan ; un vrai téléphone.
