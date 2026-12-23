# CSS de toute l'app (partie D) : mesures, causes, corrections

Tenu par CSS-SOCLE, avec CSS-TELEFON (360, 390) et CSS-BUERO (768 et plus). Script : `scripts/css-messung-1223/` sur `c4/app-css-socle-1223`. Monde inventé, clés de prod H96, build local.
Première mesure (base 3ad4ba9ac80) : 1 152 vues, 80 écrans, 145 causes à examiner. Une cause = un même contrôle sur un même élément. Ce n'est pas encore 145 défauts prouvés : chaque ligne se confirme à l'œil.

## Causes communes (CSS-SOCLE)

| Défaut | Preuve avant | Correction | Preuve après | État |
|---|---|---|---|---|
| La page saute au chargement : la bande Zwilling s'affiche en haut, puis est repoussée | 53 écrans au-dessus de 0,1 ; Fuhrpark 0,78 (390) et 0,45 (1440) | `src/styles.js` : le squelette garde la hauteur d'une page | Fuhrpark 0,01 et 0,00 ; sur 10 écrans repris, 7 sautaient, il en reste 2 | FAIT ; « Alle Aufgaben » repris seul : 0,01 ; reste « Schulungen » (0,08 et 0,10) |
| « Warum? » haut de 19 : trop petit pour un doigt | 31 écrans | `verhalten/stil.js` : zone de touche de 44, rien de visible ne change | 29 constats, puis 0, sur 10 écrans | FAIT |
| Nombre de la cloche écrit en 10 | 68 écrans | `styles.js`, `styles/mobilFein.js` : 12 | plus signalé sur les écrans repris | FAIT |
| Feuille critique incomplète sur les premières pages | jusqu'à 31 éléments différents dans la première image | 157 règles ajoutées à la liste | 0 différence sur 30 pages (15 profils, 390 et 1440) | FAIT, interrupteur éteint |
| Petits textes à 11 au téléphone (titres de colonnes, repères du plan…) | 15 écrans repris : 287 constats, 23 causes | `lib/ui-schrift.js` et `styles.js` : l'échelle du téléphone commence à 12 | 46 constats, 7 causes (4 écrans) ; aucun nouveau texte coupé | FAIT, reste 7 causes propres aux écrans |
| Nombre qui dépasse sa case (`zvh-zahl`) | 5 écrans | `verhalten/stil.js` | repris à 360 sur « Monat » et « Wochen-Übersicht » : plus signalé | FAIT, 3 écrans pas repris |
| Semaine coupée, « Archiv » hors écran, « Lohnabrechnungen » trop large, boutons d'en-tête en escalier | à 360, `css-1223/entetes-360-avant-apres-lot4.jpg` | `mobilFein.js`, `zentraleV2.js`, `refonte/kopf.js`, `styles.js` | même image ; texte coupé 109 → 104 sur 16 écrans | FAIT, lot 4 |
| Le bouton « J » cache du texte à droite pendant le défilement | tous les écrans Büro au téléphone (posé à 732, la barre commence à 785) | à faire dans `modules/telPremium/t3-zentrale.css` l.23 et l.36 : elle écrase la règle de `styles.js` l.17979 (« Inhaber », 28.10. : le bouton DANS la barre, à droite). Le 19.12. le même défaut est le D4 de `docs/c3/CSS-INVENTAIRE.md`, corrigé alors sur deux écrans seulement (`feinschliff1219.js`) | — | OUVERT, CSS-TELEFON |

## Fausses alertes écartées
- « La barre du bas ou le bouton Josan cache la fin de page » : faux. Le script mesurait avant la fin du défilement, et comptait des lignes d'une liste qui défile elle-même. Images regardées à 390 et 1440 : rien n'est caché. Le contrôle est corrigé ; il n'est pas repris dans le tableau.
- Contraste au bord d'un dégradé (tableaux au téléphone, mot d'accueil) : désormais classé « à regarder ».

## Question pour le Chef
Le gris des petits textes (#5F6672) vient de la palette validée le 05.11. Il n'a pas été changé.
Même chose pour l'app Mitarbeiter : ses plus petits textes (11 et 11,5) suivent l'image de design. Les porter à 12, oui ou non ? À 390, une case de chiffres (« Resturlaub ») n'a pas la place.

## Tableau par écran et par largeur, avant toute correction (23.12., base 3ad4ba9ac80)

Nombre de causes différentes, clair et sombre ensemble. « · » : rien trouvé. Un écran sans constat à aucune largeur n'est pas listé.

| Écran | Profil | 360 | 390 | 768 | 1024 | 1440 | 1906 |
|---|---|---|---|---|---|---|---|
| abweichungen | chefin | contraste 1, petit texte 1, saut 1 | contraste 1, petit texte 1 | saut 1 | · | · | · |
| abwesenheiten | chefin | petit texte 2, saut 1, doigt 1 | petit texte 2, doigt 1 | saut 1 | · | · | · |
| antr | chefin | contraste 1, petit texte 3, saut 1, doigt 1 | contraste 1, petit texte 3, doigt 1 | contraste 1, saut 1 | contraste 1, dépasse 1 | contraste 1, dépasse 1 | contraste 1, dépasse 1 |
| assistent | chefin | petit texte 1, saut 1 | petit texte 1 | saut 1 | · | · | · |
| auditmappe | chefin | petit texte 2, saut 1 | petit texte 2 | saut 1 | coupé 1, dehors 2 | · | · |
| berichte | chefin | petit texte 1 | petit texte 1 | · | · | · | · |
| bestaetigungen | chefin | petit texte 1, saut 1 | petit texte 1 | saut 1 | · | · | · |
| bilanz | chefin | petit texte 2, saut 1, tableau 1, coupé 2 | contraste 1, petit texte 2, tableau 1, coupé 1 | · | · | · | · |
| cockpit | einsatzleiter | petit texte 1, coupé 1, doigt 1 | petit texte 1, coupé 1, doigt 1 | dépasse 1 | dépasse 1 | dépasse 1 | dépasse 1 |
| datencenter | chefin | petit texte 1, saut 1, doigt 1 | petit texte 1, doigt 1 | saut 1 | · | · | · |
| defizit | chefin | contraste 2, petit texte 3, dépasse 1, doigt 1 | contraste 2, petit texte 3, dépasse 1, doigt 1 | contraste 2 | contraste 2 | contraste 2 | contraste 2 |
| diagnose | master | petit texte 1, saut 1, tableau 1 | petit texte 1, tableau 1 | saut 1 | · | · | · |
| dokumentation | chefin | petit texte 1, saut 1 | petit texte 1 | saut 1 | · | · | · |
| dokumente | verwaltung | petit texte 2, saut 1, tableau 1, doigt 1 | petit texte 2, tableau 1, doigt 1 | saut 1 | · | · | · |
| durchfuehrung | chefin | petit texte 2, saut 1, coupé 1 | petit texte 2 | saut 1 | · | · | · |
| entscheidungen | chefin | contraste 1, petit texte 1, saut 1 | contraste 1, petit texte 1 | contraste 1, saut 1 | contraste 1 | contraste 1 | contraste 1 |
| fahrgemeinschaft | fahrgemeinschaft | petit texte 1, saut 1 | petit texte 1 | saut 1 | · | · | · |
| finanzen | chefin | petit texte 1, saut 1, dépasse 1, doigt 1 | petit texte 1, dépasse 1, doigt 1 | saut 1 | · | · | · |
| fuel | kraftstoff | contraste 1, petit texte 6, saut 1, coupé 1 | contraste 1, petit texte 6 | saut 1 | · | · | · |
| fzadac | chefin | petit texte 1 | petit texte 1 | · | · | · | · |
| fzereignis | chefin | petit texte 1, saut 1 | petit texte 1 | saut 1 | · | · | · |
| fzfahrten | chefin | petit texte 1, saut 1, doigt 1 | petit texte 1, doigt 1 | saut 1 | · | · | · |
| fzfuehrerschein | chefin | petit texte 1, doigt 1 | petit texte 1, doigt 1 | · | · | · | · |
| fzkosten | chefin | petit texte 1, doigt 1 | petit texte 1, doigt 1 | · | · | · | · |
| fzliste | fuhrpark | petit texte 1, saut 1, doigt 1 | petit texte 1, doigt 1 | saut 1 | · | · | · |
| fzpostfach | chefin | petit texte 1, doigt 1 | petit texte 1, doigt 1 | · | · | · | · |
| fzprotokoll | chefin | contraste 2, petit texte 1 | contraste 2, petit texte 1 | contraste 3 | contraste 3 | contraste 3 | contraste 3 |
| fzversicherung | chefin | petit texte 1, saut 1 | petit texte 1 | saut 1 | · | · | · |
| fzwartung | chefin | petit texte 1, doigt 1 | petit texte 1, doigt 1 | · | · | · | · |
| fzzuord | chefin | petit texte 2, saut 1, doigt 1 | petit texte 2, doigt 1 | saut 1 | · | · | · |
| gfcockpit | chefin | petit texte 1, saut 1 | petit texte 1 | saut 1 | · | · | · |
| konto | chefin | contraste 1, petit texte 2, tableau 1 | contraste 1, petit texte 2, tableau 1 | contraste 1 | contraste 1 | contraste 1 | contraste 1 |
| koord | teamleiter | saut 1, doigt 1 | doigt 1 | saut 1 | · | · | · |
| kosten | chefin | petit texte 1, saut 1, doigt 1 | petit texte 1, doigt 1 | saut 1 | · | · | · |
| lage | chefin | contraste 1, petit texte 1 | contraste 1, petit texte 1 | contraste 1 | contraste 1 | contraste 1 | contraste 1 |
| ln | lnb | petit texte 1, saut 1, coupé 2 | petit texte 1 | saut 1 | · | · | · |
| loehne | chefin | petit texte 3, tableau 1 | petit texte 3, tableau 1 | · | · | · | · |
| lohn | chefin | petit texte 1, coupé 1 | petit texte 1 | saut 1 | · | · | · |
| lohnauto | lohn | contraste 2, petit texte 3, saut 1, tableau 1 | contraste 2, petit texte 3, tableau 1 | saut 1 | · | · | · |
| lohnmonat | chefin | petit texte 3, saut 1, tableau 1, doigt 1 | petit texte 3, tableau 1, doigt 1 | saut 1 | · | · | · |
| ma/chat | mitarbeiter | contraste 7, coupé 2 | contraste 8, coupé 1 | contraste 7 | contraste 7 | contraste 7 | contraste 7 |
| ma/heute | mitarbeiter | petit texte 2, saut 1, coupé 4 | petit texte 2, coupé 3 | saut 1, coupé 3 | · | coupé 3 | · |
| ma/material | mitarbeiter | petit texte 1 | petit texte 1 | · | · | · | · |
| ma/plan | mitarbeiter | contraste 1, petit texte 1, coupé 1 | contraste 1, petit texte 1, coupé 1 | contraste 1 | contraste 1 | contraste 2, coupé 2 | contraste 2, coupé 1 |
| ma/profil | mitarbeiter | petit texte 1 | petit texte 1 | · | · | · | · |
| ma/stunden | mitarbeiter | petit texte 3, coupé 1, dépasse 1 | petit texte 3, coupé 1 | · | · | · | · |
| ma/tank | mitarbeiter | contraste 1, saut 1 | contraste 1 | · | · | · | · |
| material | material | contraste 1, petit texte 2, saut 1, tableau 1, coupé 1, doigt 1 | contraste 1, petit texte 2, tableau 1, doigt 1 | saut 1 | · | · | · |
| matverfolgung | chefin | contraste 1, petit texte 1, saut 1 | contraste 1, petit texte 1 | saut 1 | · | · | · |
| medizinisch | chefin | petit texte 1 | petit texte 1 | · | · | · | · |
| mein_zwilling | chefin | contraste 1, petit texte 1, saut 1 | contraste 1, petit texte 1 | contraste 1 | contraste 1 | contraste 1 | contraste 1 |
| monat | chefin | petit texte 1, tableau 1, dépasse 1 | petit texte 1 | · | · | · | · |
| msgs | chefin | contraste 3, petit texte 3, saut 1 | contraste 3, petit texte 3 | contraste 3, saut 1 | contraste 3 | contraste 3 | contraste 3 |
| notation | chefin | petit texte 1, saut 1 | petit texte 1 | saut 1 | · | · | · |
| plan | chefin | petit texte 5, saut 1, coupé 1 | petit texte 5 | contraste 1, coupé 5 | contraste 1, coupé 6 | contraste 1, coupé 5 | contraste 1 |
| postfach | chefin | petit texte 3, saut 1, doigt 1 | clavier 1, petit texte 3, doigt 1 | saut 1 | · | · | · |
| projekte | projektmanager | petit texte 1, saut 1, doigt 1 | petit texte 1, doigt 1 | saut 1 | · | · | · |
| projektierung | chefin | contraste 1, petit texte 3, saut 1, tableau 1, dépasse 1 | contraste 1, petit texte 3, tableau 1 | dépasse 1 | · | · | · |
| psakleidung | chefin | petit texte 1 | petit texte 1 | · | · | · | · |
| qmcockpit | qm | petit texte 1, saut 1, doigt 1 | petit texte 1, doigt 1 | saut 1 | · | · | · |
| quartal | chefin | petit texte 3, saut 1, tableau 1, coupé 1, dépasse 1 | petit texte 3, tableau 1 | · | · | · | · |
| rentab | statistiker | petit texte 2, saut 1, tableau 1, dépasse 1, doigt 1 | petit texte 2, tableau 1, dépasse 1, doigt 1 | saut 1 | · | · | · |
| schulungen | chefin | petit texte 1, saut 1, doigt 1 | petit texte 1, doigt 1 | saut 1 | · | · | · |
| schulungen | verwaltung | petit texte 1, saut 1, doigt 1 | petit texte 1, doigt 1 | saut 1 | · | · | · |
| showroom | chefin | contraste 3, petit texte 3, saut 1, coupé 2 | contraste 3, petit texte 3, coupé 2 | contraste 3, saut 1, coupé 3 | contraste 3, coupé 2 | contraste 3, coupé 1 | contraste 3, coupé 1 |
| speicher | chefin | petit texte 1, doigt 1 | petit texte 1, doigt 1 | · | · | · | · |
| stamm | chefin | petit texte 1, tableau 1, coupé 2, doigt 1 | petit texte 1, tableau 1, doigt 1 | · | · | · | · |
| start | chefin | contraste 1, petit texte 1 | contraste 1, petit texte 1 | contraste 1 | contraste 1 | contraste 1 | contraste 1 |
| start | einsatzleiter | contraste 1, petit texte 1 | contraste 1, petit texte 1 | contraste 1 | contraste 1 | contraste 1 | contraste 1 |
| start | fahrgemeinschaft | contraste 1, petit texte 1 | contraste 1, petit texte 1 | contraste 1 | contraste 1 | contraste 1 | contraste 1 |
| start | fuhrpark | contraste 1, petit texte 1, coupé 1 | contraste 1, petit texte 1, coupé 1 | contraste 1 | contraste 1 | contraste 1 | contraste 1 |
| start | kraftstoff | contraste 1, petit texte 1 | contraste 1, petit texte 1 | contraste 1 | contraste 1 | contraste 1 | contraste 1 |
| start | lnb | contraste 1, petit texte 1 | contraste 1, petit texte 1 | contraste 1 | contraste 1 | contraste 1 | contraste 1 |
| start | lohn | contraste 1, petit texte 1 | contraste 1, petit texte 1 | contraste 1 | contraste 1 | contraste 1 | contraste 1 |
| start | master | contraste 1 | contraste 1 | contraste 1 | contraste 1 | contraste 1 | contraste 1 |
| start | material | contraste 1, petit texte 1, coupé 1 | contraste 1, petit texte 1, coupé 1 | contraste 1 | contraste 1 | contraste 1 | contraste 1 |
| start | projektmanager | contraste 1, petit texte 1 | contraste 1, petit texte 1 | contraste 1 | contraste 1 | contraste 1 | contraste 1 |
| start | qm | contraste 1, petit texte 1 | contraste 1, petit texte 1 | contraste 1 | contraste 1 | contraste 1 | contraste 1 |
| start | statistiker | contraste 1, petit texte 1 | contraste 1, petit texte 1 | contraste 1 | contraste 1 | contraste 1 | contraste 1 |
| start | teamleiter | contraste 1 | contraste 1 | contraste 1 | contraste 1 | contraste 1 | contraste 1 |
| start | unterkunft | contraste 1, petit texte 1, coupé 2 | contraste 1, petit texte 1, coupé 2 | contraste 1 | contraste 1 | contraste 1 | contraste 1 |
| start | verwaltung | contraste 1, petit texte 1, coupé 1 | contraste 1, petit texte 1, coupé 1 | contraste 1 | contraste 1 | contraste 1 | contraste 1 |
| statkosten | chefin | petit texte 1, doigt 1 | petit texte 1, doigt 1 | coupé 1 | coupé 1 | coupé 1 | coupé 1 |
| statzuord | chefin | petit texte 1, saut 1, doigt 1 | petit texte 1, doigt 1 | saut 1 | coupé 1 | coupé 1 | · |
| tagesberichte_team | chefin | contraste 2, petit texte 1, saut 1 | contraste 2, petit texte 1 | contraste 2, saut 1 | contraste 2 | contraste 2 | contraste 2 |
| todos | chefin | petit texte 1, saut 1, coupé 1 | petit texte 1 | saut 1 | coupé 1 | coupé 1 | coupé 1 |
| todosall | chefin | petit texte 1, saut 1 | petit texte 1 | saut 1 | · | · | · |
| ueberwachung | chefin | petit texte 2, saut 1, doigt 1 | petit texte 2, doigt 1 | saut 1 | · | · | · |
| unbest | chefin | petit texte 2, coupé 1 | petit texte 2 | · | · | · | · |
| unterkunft | unterkunft | petit texte 1, saut 1, doigt 1 | petit texte 1, doigt 1 | saut 1 | · | · | · |
| urlaubverw | chefin | petit texte 1, saut 1, doigt 1 | petit texte 1, doigt 1 | saut 1 | · | · | · |
| urlaubverw | verwaltung | petit texte 1, saut 1, doigt 1 | petit texte 1, doigt 1 | saut 1 | · | · | · |
| verlauf | chefin | petit texte 2, saut 1, coupé 1, doigt 1 | petit texte 2, coupé 1, doigt 1 | saut 1 | dépasse 1 | · | · |
| wa | chefin | petit texte 2, saut 1, coupé 1 | petit texte 2 | saut 1 | · | · | · |
| ziele | chefin | petit texte 1, doigt 1 | petit texte 1, doigt 1 | · | · | · | · |

1 écrans sans constat.