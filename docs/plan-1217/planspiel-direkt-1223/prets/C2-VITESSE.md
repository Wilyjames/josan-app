# C2-VITESSE · FINI · écrans du menu et demandes à l'ouverture

Branche à prendre : `c2/schirm-tempo-h98-1223` @ `33d72c2fc66cbe839525d6d236be4ae4db42b2d6` (h98 d585120c16f + mes lots 4 et 5, quatre conflits déjà réglés).
La même chose sur base h97 : `c2/schirm-tempo-1223` @ `a660481fdfb46cd564e0ec9c0bb2e02cc18b75c2`.
Clé `perf:app_tempo_1223`. Aucune migration. Lots 1 à 3 (92b09535e10 · 2c5bc4192a7 · 9cb1600c14a) déjà dans h98 ; il manque ced7e610bbe (demandes) et a660481fdfb (Lohn & Gehalt, Lohn-Monat, Kosten & Erlöse par étapes).

## Demandes à l'ouverture (banc, bureau, Chefin, 2ᵉ lancement)
| | avant | maintenant | but |
|---|---|---|---|
| jusqu'aux chiffres de la Lage | 84 | 68 | 60 : pas encore |
| 15 premières secondes | 144 | 101 | |
| avec les deux minutes suivantes | 180 | 136 | |
| dont lectures du plan | 45 | 7 | |

Qui appelait :
- `verlauf_seite_brut` : l'exercice « Übung mit der Vorwoche » (`uebung/VorwocheUebung.jsx`), tout en bas de la Lage, lit à chaque ouverture le journal entier de la semaine passée, par pages de 500. Il attend maintenant qu'on s'en approche. Que les 528 demandes de la prod viennent de là est une déduction : à vérifier sur le vrai hôte.
- semaines et index : Lage, Wochenplan, chaîne des heures, Tafel et Nachweis lisaient chacun les mêmes. Une seule demande sert à tous, 15 s au plus, oubliée par le temps réel et par toute écriture qui touche le plan.
- la Tafel relisait les Nachweise à chaque morceau de Lage (jusqu'à 7 fois) : une fois, quand la Lage est posée.
- `zwilling_glocke_ziele` : 4 demandes en 12 ms, maintenant une.

## Tous les écrans du menu, du pire au meilleur
Banc local, monde inventé, une seule mesure par écran, machine partagée avec d'autres travaux : ± 30 %, davantage sur les petits chiffres. Avant = début de journée, après = lot 9cb1600c14a. Rien n'est mesuré sur un vrai hôte.
Colonnes : ms jusqu'à l'image · plus long blocage · somme des blocages · demandes.

### Téléphone 360×780, processeur ×4
| Écran | image | blocage | somme | demandes |
|---|---|---|---|---|
| Lohn & Gehalt | 288 → 409 | 5597 → 3001 | 16099 → 8091 | 16 → 15 |
| Lohn-Monat | 2655 → 3634 | 2353 → 2896 | 4379 → 5786 | 13 → 13 |
| Tagesübersicht | 2148 → 2162 | 1765 → 1515 | 4414 → 5938 | 13 → 5 |
| Verwaltung & System | 1484 → 1443 | 1321 → 1284 | 2567 → 2413 | 4 → 4 |
| Disposition | 1331 → 1634 | 1015 → 1271 | 2284 → 3313 | 11 → 16 |
| Controlling | 420 → 275 | 5806 → 1171 | 6783 → 2365 | 12 → 8 |
| Kosten & Erlöse | 1921 → 1431 | 1556 → 918 | 2923 → 2121 | 9 → 9 |
| Kommunikation | 342 → 228 | 1073 → 864 | 1617 → 1312 | 13 → 14 |
| ADAC | 1281 → 1981 | 4812 → 809 | 6970 → 2883 | 19 → 17 |
| Wochenbilanz | 1430 → 2149 | 578 → 741 | 2230 → 1892 | 15 → 22 |
| Überwachung | 1635 → 1338 | 5395 → 739 | 7750 → 2773 | 22 → 22 |
| Monat & Statistik | 667 → 973 | 464 → 737 | 638 → 963 | 2 → 2 |
| Zahlen-Cockpit | 10567 → 2795 | 9101 → 735 | 13633 → 4285 | 21 → 7 |
| Baustellen-Postfach | 208 → 304 | 486 → 726 | 1519 → 2057 | 5 → 4 |
| Leistungsnachweise | 240 → 269 | 648 → 703 | 1500 → 1594 | 6 → 6 |
| Fuhrpark | 577 → 825 | 4347 → 677 | 6223 → 3065 | 9 → 9 |
| Personal | 230 → 333 | 611 → 615 | 1472 → 1503 | 18 → 16 |
| Josan-Assistent | 271 → 354 | 523 → 590 | 1165 → 1154 | 46 → 44 |
| Entscheidungen | 202 → 267 | 527 → 574 | 1963 → 2221 | 6 → 6 |
| WhatsApp | 805 → 670 | 464 → 507 | 859 → 974 | 4 → 5 |
| Bestätigungen | 503 → 775 | 283 → 445 | 489 → 795 | 2 → 3 |
| Wochen-Übersicht | 602 → 700 | 362 → 408 | 690 → 916 | 21 → 17 |
| Material-QR | 206 → 208 | 1163 → 403 | 2218 → 879 | 0 → 0 |
| Cockpit | 338 → 254 | 630 → 382 | 4651 → 1934 | 32 → 27 |
| Durchführung | 865 → 650 | 1593 → 381 | 4744 → 1262 | 22 → 24 |
| Stundenlöhne | 341 → 322 | 199 → 366 | 407 → 701 | 1 → 1 |
| Fahrten je Fahrzeug | 1101 → 668 | 566 → 358 | 1098 → 663 | 0 → 0 |
| Fahrzeugpostfach | 430 → 619 | 283 → 350 | 422 → 611 | 0 → 1 |
| Zwilling-Steuerung | 172 → 273 | 186 → 348 | 899 → 1614 | 36 → 36 |
| Projekte | 210 → 190 | 303 → 338 | 1338 → 1277 | 15 → 16 |
| Kosten-Zuordnung | 649 → 547 | 417 → 328 | 641 → 539 | 0 → 1 |
| Anträge | 613 → 465 | 376 → 314 | 1306 → 1203 | 7 → 7 |
| Projektierung | 462 → 960 | 794 → 312 | 1600 → 1481 | 21 → 22 |
| Digitaler Zwilling | 187 → 155 | 2547 → 311 | 7157 → 1548 | 11 → 10 |
| Abwesenheiten | 452 → 457 | 290 → 297 | 883 → 1219 | 10 → 9 |
| Schulungen | 414 → 461 | 206 → 297 | 411 → 455 | 0 → 0 |
| Material | 526 → 487 | 245 → 296 | 1002 → 1049 | 3 → 3 |
| Übergabe-Protokolle | 476 → 562 | 291 → 295 | 630 → 557 | 0 → 0 |
| Berichte | 434 → 679 | 213 → 291 | 398 → 626 | 0 → 8 |
| Auto ↔ Mitarbeiter | 756 → 541 | 413 → 288 | 724 → 724 | 0 → 0 |
| Wirtschaft | 541 → 490 | 297 → 285 | 530 → 474 | 2 → 2 |
| Lohnabrechnungen | 254 → 439 | 237 → 279 | 739 → 602 | 0 → 0 |
| Urlaub | 671 → 533 | 379 → 275 | 914 → 870 | 5 → 5 |
| Unterkunft | 234 → 334 | 414 → 265 | 1667 → 1341 | 6 → 4 |
| Kosten | 469 → 374 | 249 → 247 | 456 → 368 | 0 → 1 |
| Alle Aufgaben | 491 → 408 | 273 → 225 | 484 → 404 | 0 → 0 |
| PSA & Kleidung | 377 → 422 | 247 → 223 | 504 → 419 | 1 → 1 |
| Kraftstoff | 399 → 274 | 357 → 220 | 1374 → 751 | 8 → 7 |
| Fahrgemeinschaften | 240 → 240 | 235 → 213 | 529 → 500 | 8 → 9 |
| Mein Konto | 344 → 349 | 186 → 208 | 403 → 409 | 1 → 1 |
| Qualitätsmanagement | 363 → 259 | 236 → 196 | 843 → 682 | 1 → 1 |
| Kostenmodell | 491 → 338 | 272 → 195 | 479 → 336 | 0 → 0 |
| Speicher | 329 → 455 | 146 → 193 | 325 → 448 | 0 → 0 |
| Führerscheine | 495 → 363 | 251 → 192 | 983 → 360 | 0 → 0 |
| Kfz-Kosten | 474 → 287 | 277 → 188 | 471 → 284 | 1 → 0 |
| Notation & Stellungnahme | 545 → 353 | 242 → 185 | 1557 → 661 | 18 → 4 |
| Medizin. Unterlagen | 329 → 581 | 489 → 183 | 1698 → 815 | 29 → 22 |
| Audit-Probe | 492 → 917 | 369 → 177 | 1093 → 1060 | 24 → 25 |
| Datencenter | 261 → 311 | 99105 → 167 | 103868 → 309 | 6 → 0 |
| Ziele | 324 → 318 | 170 → 165 | 319 → 590 | 0 → 0 |
| Ereignisse | 340 → 287 | 185 → 165 | 332 → 282 | 0 → 0 |
| Mein digitaler Zwilling | 262 → 136 | 177 → 162 | 778 → 779 | 6 → 8 |
| TÜV & Wartung | 372 → 297 | 189 → 160 | 365 → 294 | 0 → 0 |
| Versicherung | 305 → 269 | 166 → 155 | 302 → 262 | 0 → 0 |
| Koordination | 287 → 236 | 243 → 144 | 667 → 562 | 1 → 4 |
| Verlauf | 235 → 385 | 104 → 140 | 231 → 377 | 2 → 2 |
| Abweichungen & Maßnahmen | 253 → 229 | 153 → 126 | 246 → 336 | 0 → 0 |
| Protokoll & Archiv | 648 → 342 | 407 → 114 | 1863 → 451 | 29 → 14 |
| Meine Aufgaben | 365 → 267 | 213 → 101 | 749 → 432 | 2 → 1 |

69 unter 200: 19 Bild<1000: 60

### Bureau 1440×900
| Écran | image | blocage | somme | demandes |
|---|---|---|---|---|
| Tagesübersicht | 717 → 1408 | 481 → 676 | 1146 → 2144 | 3 → 4 |
| Lohn & Gehalt | 121 → 104 | 2243 → 665 | 4630 → 1450 | 15 → 15 |
| Kosten & Erlöse | 752 → 374 | 785 → 473 | 1996 → 1454 | 9 → 11 |
| Baustellen-Postfach | 85 → 110 | 175 → 405 | 474 → 827 | 5 → 5 |
| Controlling | 161 → 100 | 947 → 404 | 1922 → 721 | 8 → 6 |
| ADAC | 334 → 342 | 1052 → 402 | 1346 → 1110 | 14 → 14 |
| Verwaltung & System | 316 → 450 | 286 → 378 | 459 → 998 | 4 → 4 |
| Josan-Assistent | 58 → 139 | 109 → 362 | 109 → 469 | 42 → 42 |
| Wochenbilanz | 399 → 696 | 208 → 342 | 533 → 480 | 14 → 17 |
| Datencenter | 95 → 59 | 29951 → 342 | 31455 → 1268 | 1 → 7 |
| Disposition | 383 → 569 | 218 → 287 | 449 → 1117 | 22 → 20 |
| Leistungsnachweise | 114 → 101 | 291 → 287 | 434 → 411 | 6 → 6 |
| Zahlen-Cockpit | 2048 → 952 | 1694 → 264 | 2228 → 1691 | 21 → 21 |
| Personal | 106 → 151 | 147 → 255 | 273 → 634 | 20 → 18 |
| Fuhrpark | 247 → 288 | 1585 → 239 | 2315 → 1131 | 9 → 9 |
| Lohn-Monat | 601 → 265 | 510 → 220 | 1034 → 451 | 9 → 8 |
| Medizin. Unterlagen | 274 → 363 | 166 → 215 | 708 → 708 | 20 → 27 |
| Entscheidungen | 36 → 40 | 86 → 198 | 281 → 476 | 4 → 4 |
| Digitaler Zwilling | 38 → 45 | 630 → 188 | 2112 → 599 | 10 → 10 |
| Audit-Probe | 586 → 463 | 152 → 188 | 340 → 518 | 21 → 28 |
| Kommunikation | 103 → 55 | 219 → 185 | 377 → 267 | 13 → 7 |
| Unterkunft | 82 → 79 | 152 → 166 | 274 → 274 | 3 → 3 |
| Monat & Statistik | 338 → 215 | 277 → 160 | 277 → 160 | 2 → 2 |
| Schulungen | 105 → 261 | 66 → 158 | 66 → 260 | 0 → 0 |
| Durchführung | 261 → 540 | 278 → 157 | 804 → 506 | 15 → 15 |
| Wochen-Übersicht | 109 → 214 | 69 → 154 | 119 → 575 | 16 → 21 |
| Zwilling-Steuerung | 52 → 43 | 53 → 153 | 53 → 289 | 35 → 35 |
| Wirtschaft | 239 → 261 | 160 → 151 | 225 → 253 | 2 → 2 |
| WhatsApp | 576 → 241 | 331 → 135 | 559 → 186 | 3 → 4 |
| Abwesenheiten | 131 → 158 | 111 → 133 | 266 → 256 | 8 → 8 |
| PSA & Kleidung | 136 → 209 | 94 → 129 | 94 → 207 | 2 → 2 |
| Material-QR | 91 → 67 | 302 → 127 | 457 → 206 | 0 → 0 |
| Cockpit | 14 → 234 | 0 → 124 | 0 → 539 | 5 → 18 |
| Überwachung | 252 → 508 | 1173 → 124 | 1529 → 510 | 14 → 19 |
| Urlaub | 117 → 194 | 74 → 124 | 137 → 306 | 5 → 5 |
| Kosten-Zuordnung | 178 → 198 | 100 → 123 | 176 → 196 | 0 → 0 |
| Fahrten je Fahrzeug | 214 → 186 | 141 → 121 | 211 → 183 | 0 → 0 |
| Stundenlöhne | 235 → 110 | 108 → 115 | 512 → 174 | 1 → 1 |
| Kostenmodell | 92 → 170 | 57 → 115 | 57 → 115 | 0 → 0 |
| Projekte | 171 → 71 | 140 → 110 | 450 → 173 | 15 → 16 |
| Kosten | 133 → 175 | 88 → 110 | 88 → 172 | 0 → 0 |
| Qualitätsmanagement | 95 → 140 | 63 → 98 | 113 → 305 | 1 → 1 |
| Berichte | 88 → 154 | 0 → 91 | 0 → 142 | 0 → 0 |
| Anträge | 162 → 128 | 106 → 89 | 371 → 149 | 7 → 7 |
| Abweichungen & Maßnahmen | 82 → 122 | 0 → 87 | 0 → 87 | 0 → 0 |
| Material | 169 → 147 | 82 → 87 | 308 → 173 | 3 → 3 |
| Auto ↔ Mitarbeiter | 282 → 131 | 211 → 83 | 275 → 211 | 0 → 0 |
| Bestätigungen | 238 → 126 | 140 → 81 | 211 → 81 | 4 → 3 |
| Fahrgemeinschaften | 107 → 87 | 81 → 77 | 140 → 139 | 7 → 7 |
| Projektierung | 184 → 258 | 204 → 74 | 463 → 188 | 13 → 10 |
| Mein digitaler Zwilling | 38 → 37 | 61 → 73 | 61 → 140 | 7 → 8 |
| Mein Konto | 102 → 125 | 52 → 68 | 52 → 68 | 2 → 2 |
| Versicherung | 72 → 91 | 50 → 67 | 50 → 67 | 0 → 0 |
| Lohnabrechnungen | 72 → 90 | 52 → 62 | 52 → 62 | 0 → 0 |
| Fahrzeugpostfach | 140 → 91 | 93 → 62 | 93 → 62 | 1 → 0 |
| Kraftstoff | 132 → 92 | 132 → 61 | 495 → 61 | 8 → 6 |
| Meine Aufgaben | 81 → 107 | 0 → 60 | 0 → 115 | 1 → 1 |
| Notation & Stellungnahme | 1074 → 96 | 356 → 57 | 1044 → 57 | 24 → 5 |
| Übergabe-Protokolle | 110 → 97 | 64 → 57 | 64 → 57 | 0 → 0 |
| Ereignisse | 87 → 88 | 59 → 57 | 59 → 57 | 0 → 0 |
| Alle Aufgaben | 94 → 123 | 50 → 54 | 50 → 106 | 0 → 1 |
| TÜV & Wartung | 113 → 88 | 71 → 52 | 71 → 52 | 0 → 0 |
| Koordination | 44 → 72 | 0 → 0 | 0 → 0 | 0 → 0 |
| Ziele | 57 → 102 | 0 → 0 | 0 → 0 | 1 → 0 |
| Führerscheine | 153 → 75 | 107 → 0 | 107 → 0 | 0 → 1 |
| Kfz-Kosten | 95 → 74 | 63 → 0 | 63 → 0 | 0 → 0 |
| Protokoll & Archiv | 124 → 94 | 144 → 0 | 202 → 0 | 25 → 7 |
| Verlauf | 62 → 55 | 61 → 0 | 61 → 0 | 2 → 2 |
| Speicher | 71 → 99 | 0 → 0 | 0 → 0 | 0 → 0 |

69 unter 200: 52 Bild<1000: 68

## Lot 5, après le tableau (téléphone ×4, mesures uniques, ± 30 %)
Lohn & Gehalt : 1,7 → 0,55 s de blocage · Lohn-Monat : 1,6 → 0,9 s (comparés le même jour, l'un après l'autre). Montants identiques, comparés texte à texte et par essai.

## Ce qui reste, pour le compte 4 (téléphone ×4, plus long blocage)
| Quoi | Blocage | Cause connue |
|---|---|---|
| **Barre de gauche depuis la ville : « Mein digitaler Zwilling » ne fait rien** | défaut, pas fait | `planspielFassung/einstieg/Direkt.jsx` : la ville est l'état `offen` de cet écran. Un clic vers la même adresse ne démonte rien et n'envoie pas de `popstate`, donc `offen` reste vrai. À faire : quand `offen`, un clic sur une entrée de navigation (`NAV_ZIELE` de `src/lib/navSofort1223.js`) appelle `schliessen`. Lu dans le code, pas rejoué. La branche `c2/leiste-stadt-1223` n'existe pas : rien n'a été écrit. |
| Koordination depuis la ville | 2,9 s (mesure COORD2, production) | pas cherchée ; au banc, sans la ville, 0,14 s |
| Kraftstoff depuis la ville | 0,54 s, 1,6 s jusqu'à l'écran (COORD2, production) | listes longues déjà réglées ; reste pas cherché |
| Tagesübersicht | 1,0 à 1,5 s | `allEinsaetze` appelé deux fois dans le Cockpit ; dedans, la porte de confirmation (`torBestaetigt`, `gleicherFingerprint`, `wochenEintragFusion`) et `netMinutes` |
| Disposition | 1,3 s | même calcul, plus `statusMapAlle` ; et son menu dans App.jsx, redessiné environ 25 fois avant les chiffres |
| Lohn-Monat | 0,9 s | `statusMapAlle` : la liste des clés est refaite à chaque semaine, car `ficheLauf` n'entoure que `weekEinsaetze`. L'entourer aussi autour de `statusMapAlle` et `allEinsaetze` |
| Verwaltung & System | 1,3 s | pas cherchée |
| Controlling | 1,2 s | pas cherchée |
| Kommunikation 0,86 · Kosten & Erlöse 0,84 · ADAC 0,81 | | pas cherchées |
| Wochenbilanz · Überwachung · Monat & Statistik · Baustellen-Postfach · Leistungsnachweise (1,0 sur h98) | 0,7 | pas cherchées |
| Fuhrpark 0,68 · Personal 0,62 · Josan-Assistent 0,59 · Entscheidungen 0,57 | | pas cherchées |
| Lage, à chaque minute | 0,7 à 0,8 s | tout l'écran se redessine pour l'heure |
| Demandes jusqu'aux chiffres | 68, but 60 | `chat:konv` en 4 lots, `zwilling_fakten_melden` 5 fois, `state:ln` 3 à 4 fois, des `app_state` lus un par un |
| 52 ordres envoyés un par un à la première ouverture (`zwilling_auftrag_anlegen`) | | à grouper, ou par paquets de 20 après le premier dessin ; pas commencé |
| `sw.js` ne garde pas les fichiers du Leitwerk | | pas commencé ; page et fichiers toujours de la même version |
| Première ouverture de la ville sans lecture gardée | 11 à 12 s (COORD2) | pas commencé |

À savoir : les lignes de `lib/geld.js`, `lohn.js`, `woche.js`, `nachweis.js`, `planung.js`, `supabase.js`, `LohnBereich.jsx`, `GfCockpit.jsx` sont citées par numéro : ne jamais en changer le nombre.

## Essais
Sur la réunion avec h98 : 8 726 essais voisins verts (UTC), 9 rouges : 5 sont déjà rouges sur h98 sans moi (vérifié sur les mêmes fichiers), 4 venaient de ce lot (banc du rendu), corrigés et verts en UTC et à Berlin. Modules Lohn, Statistik, data et mes essais : 6 109 verts à Berlin après la correction. Les 23 essais avec navigateur et la suite entière ne sont pas lancés.
Banc, téléphone ×4, clé allumée : l'app démarre sans erreur, app visible 1,5 s, Lage avec chiffres 3,8 s (milieu de 3). Ouverts sans erreur, plus long blocage : Lohn & Gehalt 0,55 · Lohn-Monat 0,92 · Controlling 1,17 · Leistungsnachweise 1,02 s. Rien n'est mesuré sur un vrai hôte.
Une seule chose à vérifier en production : que les 528 `verlauf_seite_brut` viennent bien de « Übung mit der Vorwoche » (déduction).
