# Wortlaut 444, lot ② et ③ : la Dispo et l uniformité, l inventaire

Ordre de le propriétaire (444, 08.10.2026) : « le compte  mitarbeiter et dispo doit etre egalement etre  redesigner ...version mobile comme dektop..tout doit etre premium chic et beau...les tailles , polices couleurs , beautée doivent etre uniforme dans tout l app...l application doit etre tres acceuillante..et vivante..et transporter la lumiere divine  de JESUS -CHRIST ( dans son kerne) ».

Précisions reçues pendant le lot : 447 (« Je trouve le menu mobile trop serrer..meme l app mitarbeiter sur mobile est trop touffu...c est a redesigner..mm version dektop..ca doit etre extrement et divinement beau..cote mitarbeiter comme cote disposition »), 453 (la charte des vingt principes, écrite dans docs/KONZEPT-ERLEBNIS-453.md), 457 (« Rien dans l app ne doit etre long a caise des donnés .il doit avoir un systeme de taille fixe et un systeme de scroll pour eviter les taille indefinie »).

Le bloc posé : « WORTLAUT 444 · LA DISPO ET L UNIFORMITE », en fin de src/styles.js, jetons seulement. Le banc : src/__tests__/wortlaut-444-dispo-uniformitaet.test.js. L instrument : scripts/handbuch/dispo-444-messen.mjs.

## 1. Par la source (src/styles.js et src/components/sitzungswache.css.txt)

Méthode : chaque règle de la feuille, hors définitions de jetons (propriétés qui commencent par deux traits), est rangée par écran selon le préfixe de ses classes. Sont comptées les couleurs écrites en dur (#…, rgb(…), ${C.…}), les font-weight:900, les font-size en px, les familles de police autres qu inherit ou var(--jf…), les liserés de 1,5 ou 2 px sur un geste.

| Écran | Règles | Couleurs en dur | 900 avant | 900 après | px | Polices | Liserés épais |
|:--|--:|--:|--:|--:|--:|--:|--:|
| Kasten ouvert (.k2-*) | 270 puis 371 | 158 | 7 | 2 | 0 | 0 | 0 |
| Panneaux Plan / Ist, Optimierbar, Unterkunft, Simulation | 55 | 37 | 0 | 0 | 0 | 0 | 0 |
| Entfernungs-Matrix | 13 | 10 | 0 | 0 | 0 | 0 | 0 |
| Import Excel (.iv-*) | 69 puis 71 | 16 | 2 | 2 | 0 | 0 | 0 |
| Checkliste Baustelle | 3 | 0 | 0 | 0 | 0 | 0 | 0 |
| Lage | 75 | 32 | 3 | 3 | 5 | 0 | 0 |
| Entscheidungen (.ef-*) | 37 | 9 | 0 | 0 | 0 | 0 | 0 |
| Stammdaten | 264 | 126 | 3 | 3 | 0 | 0 | 2 |
| Lohn | 108 puis 109 | 38 | 0 | 0 | 0 | 0 | 0 |
| Wochenplan (hors lot) | 581 | 390 | 10 | 10 | 0 | 0 | 1 |
| Assistent (hors lot) | 305 | 0 | 7 | 7 | 0 | 0 | 1 |
| Mitarbeiter (hors lot) | 171 puis 172 | 110 | 8 | 6 | 0 | 0 | 0 |
| Primitives et autres écrans | 6754 puis 6793 | 3099 | 108 | 102 | 4 | 12 | 15 |
| **Total** | | **4025** | **148** | **135** | **9** | **12** | **19** |

Dans la feuille rendue (css) : font-weight:900 passe de 148 à 135 ; couleurs hexadécimales 3843 et rgb 601, inchangées. Le bloc 444 n en ajoute aucune : il recouvre par les jetons, il ne réécrit pas les anciennes règles, à une exception près, voulue : les treize font-weight:900 de .lbl, .kl, .daychip, .k2-name, .k2-span, .k2-ic, .k2-dn, .k2-close, .mp-l, .sakra-chip, .psa-fn, .kf-chip et .ma-punkt sont ramenés EN PLACE à var(--fw-text) ou var(--fw-stark), pour que la digue du banc baisse vraiment. Le .wchip d origine reste tel quel : un banc de septembre (agenten-11-09-material-pastille-lettre-par-lettre) l épingle au caractère près ; le bloc 444 le recouvre.

La digue du banc : 135 graisses 900, 3843 couleurs hexadécimales, 601 rgb. Elle ne peut que baisser.

## 2. Au navigateur (une session, Vite 5229, Chrome sans tête, ?dev=dispo, Administrator)

Mesure dans le DOM, hors des zones tenues par d autres ce soir (menu de gauche, barre du bas, Assistent, grille et bande du Wochenplan, Planungsassistent). « Hors échelle » : une taille calculée qui n est aucun des paliers --t-* et --fs-*. « 900 » : graisse 900 sur un texte qui n est pas un chiffre. « 700 » : la graisse du navigateur, absente de la maison (600 et 800). Chiffres à 1280 x 900, clair ; le sombre rend les mêmes comptes. Le pouce se lit à 375 x 812.

| Écran | Hors échelle | 900 | 700 | Police autre qu Inter | Cibles sous 44 px à 375 |
|:--|:--|:--|:--|:--|:--|
| Kasten ouvert | 7 puis 0 | 20 puis 0 | 26 puis 0 | 0 | 5 puis 5 |
| Baustellen-Postfach | 0 puis 0 | 8 puis 2 | 44 puis 0 | 0 | 0 |
| Lage | 0 | 0 | 0 | 0 | 0 |
| Zahlen-Cockpit | 1 puis 1 | 52 puis 3 | 100 puis 0 | 0 | 0 |
| Stammdaten | 7 puis 7 | 762 puis 0 | 193 puis 34 | 0 | 0 |
| Entscheidungen | 0 | 0 | 324 puis 1 | 48 puis 0 | 0 |
| Berichte | 0 | 32 puis 0 | 21 puis 0 | 0 | 0 |
| Koordination | 0 | 61 puis 0 | 50 puis 0 | 0 | 0 |
| Lohn (automatisch) | 12 puis 12 | 9 puis 0 | 28 puis 4 | 0 | 0 |

Ce qui reste et pourquoi. Les 900 du Postfach (.kv) et du Zahlen-Cockpit (.gf-kachel-haupt) sont des chiffres de tuile accompagnés d une unité : --fw-zahl, voulu. Les 34 « 700 » des Stammdaten sont des <small> dans des en-têtes de tableau dont la graisse vient d une règle de classe plus précise ; les 7 tailles hors échelle sont des émojis à 16 px. Le Lohn garde 12 tailles hors échelle (.kf-spring en 1,1 em, .pa-punkt et .pa-satz qui héritent des 16 px du document) et 4 « 700 » (.chip-pick et des span sans classe). Les 5 cibles de 24 px du Kasten au téléphone sont des cases à cocher sans étiquette dans le tableau des personnes : il faut une étiquette de 44 px dans le JSX, pas un CSS. Aucune page ne défile en largeur ; les deux débordements comptés partout sont la cloche de l en-tête (.nbell-wrap), hors lot.

Les relevés : docs/AUTOPILOT/DISPO-444/avant/messung.json (cinq écrans ; les quatre autres ont été lus à la console du même instrument, chiffres ci-dessus) et docs/AUTOPILOT/DISPO-444/apres/messung.json (neuf écrans, deux largeurs, deux thèmes), avec un cliché par écran, largeur et thème. Les noms de la démo, même inventés, sont masqués dans les clichés.

## 3. Ce que le lot traite

1. Le Kasten ouvert : la tête (surface claire, filet d or de 3 px, nom en --t-titel 800, période en jeton à liseré, petits gestes en carrés à liseré), les bandes et les champs (liseré de 1 px, anneau de la maison, étiquette de champ en petite capitale 600), le sélecteur des sept jours (jetons fins, le jour choisi à l encre), le tableau des personnes (en-tête en petite capitale sur un filet de 1 px au lieu du trait d or de 2 px, couleurs d état aux jetons), l alerte des Schichten incomplètes (filet rouge sur fond pâle au lieu d un aplat bordeaux), la somme du carburant et les Tagesberichte (cartes fines), le pied (surface claire, cases et fermeture à liseré). Au téléphone, plus d air (447) et 44 px partout.
2. Les panneaux de la Dispo (.geld-banner.reihe : Planungsqualität, Optimierbar, Plan / Ist, Unterkunft-Fälle, Simulation, Entfernungs-Matrix, Barème) : carte claire à liseré fin au lieu d un dégradé, titre en petite capitale.
3. Les listes qui dépendent des données (442, 457) : la somme de l import Excel, ses sections et les Tagesberichte du Kasten, bornées en vh avec plafond en px, en-tête collé.
4. L uniformité : .wchip, .kf-chip, .sakra-chip, .ef-chip en 600 au coin de la maison ; .lbl et .kl en 600 ; <b>, <strong> et <th> à la graisse de la maison au lieu du 700 du navigateur ; les Entscheidungen en Inter avec chiffres tabulaires au lieu de la chasse fixe ; .chip-pick et .btn-addp à 1 px.
5. Les micro-interactions communes (453) : le geste pressé s enfonce d un rien, les menus et le Kasten entrent en fondu, la case qui se coche respire une fois ; tout s arrête sous prefers-reduced-motion.

## 4. Ce qui reste, par écran

| Écran | Reste |
|:--|:--|
| Kasten ouvert | Les cases à cocher du tableau des personnes ont besoin d une étiquette de 44 px au téléphone (JSX). Les couleurs ${C.…} des anciennes règles restent dans la source, recouvertes. |
| Baustellen-Postfach | Ses sections n ont pas de racine propre : les listes de lignes (.drow) ne sont pas bornées. À confier à l agent du défilement (442). |
| Import Excel | Les deux 900 d origine (.iv-*) restent dans la source. |
| Entscheidungen | La boîte « Betroffene Schichten » est un cadre beige dans la carte, les jetons sont encore des pilules pleines, les quatre gestes sont gris pleins : le dessin de la carte reste à refaire (et à accorder avec le dossier, 427 et 454). |
| Zahlen-Cockpit | Les boutons « sm » font 35 px au bureau (permis), les cartes portent un filet de 2 px à gauche (voix de la bande Josan). |
| Stammdaten | Les <small> en 700 des en-têtes ; 735 cases à cocher de 19 px au bureau dans la matrice des qualifications (permis au bureau, à vérifier au téléphone). |
| Lohn | .kf-spring en em, .pa-satz et .pa-punkt sans taille de l échelle. |
| Lage, Berichte, Koordination | Rien de mesurable dans ce lot. |
| Toute l app | 4025 couleurs en dur dans la source (dont 390 du Wochenplan), 12 familles de police écrites hors de --jf, 9 tailles en px : à ramener bloc par bloc, sous la digue du banc. |
