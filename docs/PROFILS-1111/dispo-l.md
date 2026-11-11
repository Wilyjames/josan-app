# Einsatzleitung / Dispo — axe L (lenteur mesurée)

<!-- TABLEAUX:début (écrit par scripts/profils-1111/dispo-l-tableau.mjs — ne pas éditer à la main) -->

## Relevé « avant-train30-gonfle »

Tête mesurée : `0bb0728906` · 3 passages · médiane / pire · ms sauf mention · requêtes étrangères : 0.

### Démarrage et connexion

| mesure | 1440x900 |
|---|---:|
| FROID : navigation → formulaire de connexion | 321 / 342 |
| FROID : first-contentful-paint | 132 / 144 |
| JS + CSS avant le formulaire, brut / gzip (Ko) | 7656 / 2096 (12 fichiers) |
| connexion → menu debout | 1192 / 1250 |
| connexion → calme (dernière requête finie) | 2930 / 2954 |
| JS + CSS de plus à la connexion, brut / gzip (Ko) | 1381 / 406 |
| requêtes à la connexion (nombre) | 98 / 98 |
| poids des réponses (Ko) | 9977.7 / 9977.7 |
| requêtes en double | 2 / 2 |
| vagues (requêtes en cascade) | 26 / 28 |
| commits React | 24 / 24 |
| tâches longues : la plus longue | 230 / 277 |
| tâches longues : somme | 970 / 985 |
| CHAUD : rechargement → menu (cache HTTP plein) | 1029 / 1029 |
| CHAUD : rechargement → calme | 2613 / 2613 |
| CHAUD : requêtes / Ko / doubles | 96 / 96 · 9977.2 / 9977.2 · 2 / 2 |

### Écrans (clic dans le menu → écran utilisable)

froid = 1re ouverture de la session (le chunk vient du réseau) · chaud = 2e ouverture. Colonnes ms : médiane / pire.

| écran | 1440x900 froid | 1440x900 chaud | req froid (n · Ko · doubles · vagues) | commits froid | tâche longue max froid (1440) | chunk brut / gzip Ko |
|---|---:|---:|---|---:|---|---:|
| Assistenz | 0 / 0 | 20 / 24 | 3 · 1.4 · 0 · 3 | 0 | 0 | 0 / 0 |
| Josan-Assistent | 339 / 354 | 77 / 113 | 1 · 0.1 · 0 · 1 | 8 | 50 | 304 / 70 |
| Koordination | 323 / 327 | 29 / 40 | 1 · 0 · 0 · 1 | 5 | 0 | 51 / 13 |
| Cockpit | 519 / 762 | 706 / 755 | 3 · 1.3 · 0 · 2 | 5 | 385 | 350 / 108 |
| Controlling | 199 / 202 | 34 / 35 | 2 · 0 · 0 · 2 | 3 | 0 | 0 / 0 |
| Disposition | 528 / 544 | 122 / 155 | 4 · 1.4 · 0 · 2 | 11 | 88 | 52 / 15 |
| Wochen-Übersicht | 35 / 47 | 38 / 44 | 0 · 0 · 0 · 0 | 3 | 0 | 0 / 0 |
| Wochenbilanz | 25 / 33 | 15 / 15 | 2 · 0 · 0 · 2 | 3 | 0 | 0 / 0 |
| Baustellen-Postfach | 89 / 129 | 94 / 97 | 1 · 0 · 0 · 1 | 4 | 129 | 0 / 0 |
| Datencenter | 384 / 396 | 51 / 53 | 3 · 3 · 0 · 2 | 7 | 0 | 100 / 28 |
| Notation & Stellungnahme | 304 / 305 | 21 / 22 | 0 · 0 · 0 · 0 | 6 | 0 | 29 / 7 |
| Material | 59 / 62 | 25 / 25 | 2 · 0 · 0 · 2 | 6 | 0 | 31 / 9 |
| Material-QR | 441 / 573 | 28 / 28 | 0 · 0 · 0 · 0 | 6 | 217 | 112 / 30 |
| Kommunikation | 48 / 54 | 31 / 36 | 0 · 0 · 0 · 0 | 4 | 54 | 0 / 0 |
| WhatsApp | 207 / 223 | 194 / 215 | 0 · 0 · 0 · 0 | 3 | 0 | 0 / 0 |
| Bestätigungen | 27 / 31 | 30 / 35 | 0 · 0 · 0 · 0 | 5 | 0 | 0 / 0 |
| Durchführung | 531 / 559 | 40 / 55 | 2 · 0 · 0 · 2 | 8 | 197 | 0 / 0 |
| Anträge | 462 / 521 | 470 / 506 | 5 · 1 · 0 · 4 | 10 | 154 | 20 / 6 |
| Abwesenheiten | 317 / 317 | 32 / 33 | 0 · 0 · 0 · 0 | 6 | 0 | 17 / 6 |
| Meine Aufgaben | 341 / 352 | 30 / 33 | 2 · 0 · 1 · 2 | 8 | 0 | 17 / 5 |
| Unterkunft | 587 / 618 | 116 / 126 | 2 · 0 · 0 · 2 | 9 | 60 | 154 / 39 |
| Fahrgemeinschaften | 341 / 342 | 63 / 71 | 2 · 0 · 0 · 2 | 5 | 60 | 65 / 17 |
| Fuhrpark | 308 / 309 | 16 / 17 | 0 · 0 · 0 · 0 | 6 | 0 | 102 / 25 |
| Auto ↔ Mitarbeiter | 50 / 52 | 30 / 33 | 0 · 0 · 0 · 0 | 3 | 52 | 0 / 0 |
| Übergabe-Protokolle | 22 / 28 | 19 / 26 | 0 · 0 · 0 · 0 | 3 | 0 | 0 / 0 |
| Fahrzeugpostfach | 16 / 18 | 12 / 13 | 0 · 0 · 0 · 0 | 4 | 0 | 0 / 0 |
| Führerscheine | 85 / 102 | 37 / 39 | 0 · 0 · 0 · 0 | 3 | 103 | 0 / 0 |
| ADAC | 16 / 17 | 16 / 18 | 0 · 0 · 0 · 0 | 4 | 0 | 0 / 0 |
| TÜV & Wartung | 37 / 56 | 18 / 18 | 0 · 0 · 0 · 0 | 3 | 58 | 0 / 0 |
| Ereignisse | 21 / 22 | 12 / 12 | 0 · 0 · 0 · 0 | 4 | 0 | 0 / 0 |
| Fahrten je Fahrzeug | 38 / 41 | 54 / 54 | 1 · 0 · 0 · 1 | 3 | 0 | 0 / 0 |
| Verwaltung & System | 717 / 837 | 408 / 408 | 2 · 0 · 0 · 2 | 5 | 221 | 22 / 7 |
| Qualitätsmanagement | 319 / 321 | 24 / 24 | 2 · 0 · 0 · 2 | 3 | 0 | 25 / 6 |
| Protokoll & Archiv | 307 / 308 | 11 / 11 | 2 · 0 · 0 · 2 | 5 | 0 | 0 / 0 |
| Mein Konto | 33 / 40 | 29 / 29 | 1 · 0 · 0 · 1 | 4 | 0 | 0 / 0 |

## Relevé « avant-train30 »

Tête mesurée : `2a8b95bc09` · 5 passages · médiane / pire · ms sauf mention · requêtes étrangères : 0.

### Démarrage et connexion

| mesure | 1440x900 | 820x1180 | 390x844 (CPU ×4) |
|---|---:|---:|---:|
| FROID : navigation → formulaire de connexion | 330 / 425 | 266 / 458 | 665 / 772 |
| FROID : first-contentful-paint | 128 / 192 | 116 / 136 | 440 / 508 |
| JS + CSS avant le formulaire, brut / gzip (Ko) | 7656 / 2096 (12 fichiers) | 7656 / 2096 (12 fichiers) | 7659 / 2097 (13 fichiers) |
| connexion → menu debout | 996 / 1088 | 838 / 1080 | 1565 / 1680 |
| connexion → calme (dernière requête finie) | 1785 / 2034 | 1445 / 1795 | 3644 / 3951 |
| JS + CSS de plus à la connexion, brut / gzip (Ko) | 1381 / 406 | 1381 / 406 | 1381 / 406 |
| requêtes à la connexion (nombre) | 31 / 33 | 31 / 31 | 31 / 31 |
| poids des réponses (Ko) | 8400.8 / 8400.8 | 8400.8 / 8400.8 | 8400.8 / 8400.8 |
| requêtes en double | 2 / 2 | 2 / 2 | 2 / 2 |
| vagues (requêtes en cascade) | 19 / 21 | 16 / 18 | 23 / 24 |
| commits React | 17 / 19 | 15 / 15 | 16 / 17 |
| tâches longues : la plus longue | 89 / 135 | 67 / 77 | 391 / 435 |
| tâches longues : somme | 447 / 612 | 175 / 447 | 2174 / 2371 |
| CHAUD : rechargement → menu (cache HTTP plein) | 766 / 910 | 804 / 912 | 1825 / 2281 |
| CHAUD : rechargement → calme | 1237 / 1382 | 1097 / 1265 | 2572 / 3197 |
| CHAUD : requêtes / Ko / doubles | 28 / 30 · 376.3 / 376.3 · 1 / 1 | 28 / 28 · 376.3 / 376.3 · 1 / 1 | 28 / 28 · 376.3 / 376.3 · 1 / 1 |

### Écrans (clic dans le menu → écran utilisable)

froid = 1re ouverture de la session (le chunk vient du réseau) · chaud = 2e ouverture. Colonnes ms : médiane / pire.

| écran | 1440x900 froid | 1440x900 chaud | 820x1180 froid | 820x1180 chaud | 390x844 froid | 390x844 chaud | req froid (n · Ko · doubles · vagues) | commits froid | tâche longue max froid (1440 · 820 · 390) | chunk brut / gzip Ko |
|---|---:|---:|---:|---:|---:|---:|---|---:|---|---:|
| Assistenz | 67 / 125 | 18 / 38 | 245 / 280 | 18 / 29 | 0 / 0 | 87 / 106 | 0 · 0 · 0 · 0 | 2 | 0 · 0 · 0 | 0 / 0 |
| Josan-Assistent | 337 / 342 | 43 / 51 | 341 / 544 | 40 / 49 | 500 / 504 | 197 / 572 | 0 · 0 · 0 · 0 | 5 | 0 · 186 · 172 | 304 / 70 |
| Koordination | 317 / 336 | 24 / 28 | 322 / 328 | 20 / 36 | 480 / 570 | 98 / 185 | 1 · 0 · 0 · 1 | 7 | 0 · 0 · 139 | 51 / 13 |
| Cockpit | 109 / 142 | 142 / 318 | 205 / 214 | 222 / 292 | 831 / 897 | 462 / 545 | 3 · 1.3 · 0 · 2 | 5 | 0 · 0 · 162 | 0 / 0 |
| Controlling | 130 / 135 | 9 / 13 | 56 / 72 | 11 / 13 | 203 / 224 | 96 / 154 | 2 · 0 · 0 · 2 | 3 | 0 · 0 · 83 | 350 / 108 |
| Disposition | 412 / 453 | 53 / 62 | 401 / 452 | 61 / 66 | 943 / 953 | 249 / 262 | 4 · 1.4 · 0 · 2 | 10 | 0 · 0 · 177 | 52 / 15 |
| Wochen-Übersicht | 31 / 34 | 20 / 30 | 26 / 37 | 23 / 27 | 123 / 130 | 104 / 115 | 0 · 0 · 0 · 0 | 3 | 0 · 0 · 132 | 0 / 0 |
| Wochenbilanz | 22 / 28 | 16 / 19 | 28 / 30 | 20 / 32 | 119 / 136 | 75 / 107 | 2 · 0 · 0 · 2 | 5 | 0 · 0 · 137 | 0 / 0 |
| Baustellen-Postfach | 46 / 51 | 36 / 57 | 40 / 59 | 36 / 43 | 210 / 219 | 189 / 263 | 1 · 0 · 0 · 1 | 4 | 52 · 59 · 219 | 0 / 0 |
| Datencenter | 352 / 378 | 23 / 28 | 355 / 372 | 29 / 34 | 539 / 553 | 117 / 378 | 3 · 3 · 0 · 2 | 7 | 0 · 0 · 103 | 100 / 28 |
| Notation & Stellungnahme | 304 / 304 | 17 / 22 | 305 / 319 | 17 / 18 | 317 / 384 | 75 / 94 | 0 · 0 · 0 · 0 | 4 | 0 · 0 · 66 | 29 / 7 |
| Material | 53 / 76 | 21 / 29 | 54 / 78 | 22 / 26 | 320 / 419 | 91 / 108 | 2 · 0 · 0 · 2 | 6 | 0 · 0 · 186 | 31 / 9 |
| Material-QR | 305 / 306 | 23 / 27 | 304 / 305 | 28 / 33 | 439 / 486 | 139 / 161 | 0 · 0 · 0 · 0 | 7 | 0 · 0 · 158 | 112 / 30 |
| Kommunikation | 39 / 41 | 24 / 28 | 41 / 56 | 31 / 34 | 157 / 182 | 134 / 149 | 0 · 0 · 0 · 0 | 3 | 0 · 56 · 185 | 0 / 0 |
| WhatsApp | 169 / 187 | 170 / 190 | 65 / 80 | 70 / 140 | 307 / 385 | 269 / 336 | 0 · 0 · 0 · 0 | 3 | 56 · 0 · 264 | 0 / 0 |
| Bestätigungen | 19 / 25 | 22 / 25 | 20 / 32 | 23 / 26 | 105 / 154 | 108 / 121 | 0 · 0 · 0 · 0 | 4 | 0 · 0 · 156 | 0 / 0 |
| Durchführung | 484 / 486 | 25 / 31 | 422 / 440 | 25 / 36 | 605 / 698 | 131 / 212 | 2 · 0.1 · 0 · 2 | 8 | 139 · 86 · 142 | 0 / 0 |
| Anträge | 595 / 765 | 250 / 270 | 345 / 364 | 79 / 233 | 527 / 623 | 312 / 333 | 5 · 1.2 · 0 · 4 | 10 | 229 · 53 · 189 | 20 / 6 |
| Abwesenheiten | 304 / 306 | 19 / 21 | 305 / 307 | 20 / 24 | 385 / 393 | 104 / 162 | 0 · 0 · 0 · 0 | 5 | 0 · 0 · 76 | 17 / 6 |
| Meine Aufgaben | 322 / 344 | 29 / 32 | 314 / 321 | 36 / 49 | 468 / 487 | 114 / 216 | 2 · 0 · 1 · 2 | 6 | 0 · 0 · 80 | 17 / 5 |
| Unterkunft | 354 / 361 | 43 / 48 | 362 / 372 | 38 / 53 | 655 / 662 | 189 / 280 | 2 · 0 · 0 · 2 | 9 | 0 · 0 · 106 | 154 / 39 |
| Fahrgemeinschaften | 333 / 335 | 25 / 29 | 328 / 345 | 25 / 38 | 453 / 472 | 161 / 232 | 2 · 0.1 · 0 · 2 | 6 | 0 · 0 · 94 | 65 / 17 |
| Fuhrpark | 305 / 306 | 15 / 20 | 305 / 306 | 15 / 18 | 327 / 412 | 71 / 87 | 0 · 0 · 0 · 0 | 5 | 0 · 0 · 75 | 102 / 25 |
| Auto ↔ Mitarbeiter | 16 / 20 | 14 / 16 | 18 / 21 | 17 / 17 | 96 / 131 | 93 / 129 | 0 · 0 · 0 · 0 | 3 | 0 · 0 · 132 | 0 / 0 |
| Übergabe-Protokolle | 12 / 17 | 12 / 12 | 14 / 15 | 12 / 12 | 63 / 133 | 57 / 79 | 0 · 0 · 0 · 0 | 4 | 0 · 0 · 137 | 0 / 0 |
| Fahrzeugpostfach | 11 / 16 | 11 / 12 | 14 / 16 | 12 / 15 | 59 / 75 | 83 / 95 | 0 · 0 · 0 · 0 | 3 | 0 · 0 · 76 | 0 / 0 |
| Führerscheine | 12 / 19 | 13 / 23 | 18 / 19 | 14 / 21 | 66 / 95 | 67 / 110 | 0 · 0 · 0 · 0 | 6 | 0 · 0 · 97 | 0 / 0 |
| ADAC | 15 / 19 | 11 / 12 | 12 / 16 | 12 / 14 | 57 / 79 | 74 / 89 | 0 · 0 · 0 · 0 | 3 | 0 · 0 · 80 | 0 / 0 |
| TÜV & Wartung | 15 / 18 | 11 / 16 | 13 / 15 | 14 / 15 | 68 / 69 | 62 / 96 | 0 · 0 · 0 · 0 | 3 | 0 · 0 · 70 | 0 / 0 |
| Ereignisse | 16 / 24 | 15 / 17 | 17 / 18 | 15 / 19 | 68 / 117 | 65 / 108 | 0 · 0 · 0 · 0 | 4 | 0 · 0 · 118 | 0 / 0 |
| Fahrten je Fahrzeug | 21 / 26 | 23 / 26 | 21 / 24 | 16 / 19 | 86 / 107 | 84 / 109 | 1 · 0.1 · 0 · 1 | 3 | 0 · 0 · 109 | 0 / 0 |
| Verwaltung & System | 136 / 256 | 21 / 71 | 119 / 173 | 26 / 84 | 659 / 835 | 296 / 380 | 2 · 0.1 · 0 · 2 | 5 | 72 · 0 · 262 | 22 / 7 |
| Qualitätsmanagement | 306 / 314 | 10 / 10 | 306 / 307 | 11 / 19 | 330 / 346 | 53 / 118 | 2 · 0 · 0 · 2 | 4 | 0 · 0 · 88 | 25 / 6 |
| Protokoll & Archiv | 305 / 307 | 5 / 12 | 305 / 310 | 6 / 8 | 385 / 418 | 85 / 100 | 2 · 0 · 0 · 2 | 4 | 0 · 0 · 82 | 0 / 0 |
| Mein Konto | 27 / 54 | 22 / 25 | 23 / 27 | 23 / 26 | 111 / 119 | 98 / 141 | 1 · 0 · 0 · 1 | 2 | 0 · 0 · 88 | 0 / 0 |

### Wochenplan / Einsatzsteuerung, geste par geste

Tête : `2a8b95bc09` · 5 passages · médiane / pire.

| geste | 1440x900 ms | 820x1180 ms | 390x844 ms | commits | composants rendus | tâche longue max (1440 · 820 · 390) | req (n · Ko · doubles) |
|---|---:|---:|---:|---:|---:|---|---|
| ouverture froid | 795 / 840 | 391 / 404 | 748 / 922 | 10 / 11 | 1066 / 1177 | 206 · 104 · 408 | 9 · 0.6 · 0 |
| ouverture chaud | 40 / 65 | 44 / 53 | 224 / 246 | 5 / 5 | 571 / 581 | 65 · 53 · 183 | 8 · 0 · 3 |
| semaine suivante › | 23 / 28 | 20 / 31 | 131 / 294 | 5 / 6 | 566 / 675 | 0 · 0 · 136 | 9 · 0.1 · 1 |
| semaine précédente ‹ | 20 / 34 | 19 / 21 | 115 / 155 | 4 / 4 | 461 / 469 | 0 · 0 · 156 | 7 · 1.1 · 0 |
| vue Übersicht | 2 / 5 | 2 / 3 | 11 / 19 | 2 / 2 | 215 / 221 | 0 · 0 · 0 | 0 · 0 · 0 |
| vue Normal | 2 / 2 | 3 / 3 | 10 / 18 | 3 / 3 | 321 / 333 | 0 · 0 · 0 | 0 · 0 · 0 |
| vue Detail | 2 / 3 | 2 / 2 | 12 / 16 | 1 / 2 | 110 / 213 | 0 · 0 · 0 | 0 · 0 · 0 |
| clic jour (2e) | 2 / 3 | 2 / 3 | 10 / 15 | 1 / 2 | 109 / 222 | 0 · 0 · 0 | 0 · 0 · 0 |
| clic jour (1er) | 3 / 4 | 2 / 4 | 10 / 14 | 1 / 1 | 109 / 111 | 0 · 0 · 0 | 0 · 0 · 0 |
| frappe recherche du plan (par frappe : frappe → image suivante) | 9 / 26 | 8 / 23 | 31 / 104 | 1 / 4 | 107 / 428 | 0 · 0 · 95 | 0 · 0 · 0 |
| frappe Planungsassistent (par frappe : frappe → image suivante) | 6 / 8 | 5 / 6 | 30 / 101 | 1 / 2 | 96 / 196 | 0 · 0 · 85 | 0 · 0 · 0 |
| frappe Frage an Josan (par frappe : frappe → image suivante) | 5 / 19 | 4 / 7 | 29 / 44 | 1 / 2 | 95 / 192 | 0 · 0 · 0 | 0 · 0 · 0 |
| ouvrir une Schicht | 636 / 684 | 229 / 239 | – | 11 / 11 | 1477 / 1510 | 262 · 0 · – | 6 · 1.1 · 1 |
| planifier (＋ jour) | 37 / 45 | 38 / 38 | – | 4 / 5 | 582 / 732 | 0 · 0 · – | 5 · 15.8 · 0 |
| publier (Plan an alle senden) | 42 / 72 | 42 / 46 | – | 1 / 2 | 143 / 282 | 0 · 0 · – | 5 · 1.3 · 0 |
| publier : confirmer | 173 / 236 | 169 / 207 | – | 7 / 7 | 978 / 985 | 0 · 0 · – | 6 · 16.1 · 0 |

### Serveur derrière l'écran (PGlite du banc)

Tête : `2a8b95bc09` · 102 requêtes HTTP, 101 requêtes SQL captées, 26 formes.

| lecture REST (forme) | fois | octets max | index utilisé (parcours séquentiel interdit) | reste séquentiel |
|---|---:|---:|---|---|
| rechte_katalog · filtres:  · tri: "recht" · limit | 1 | 10259 | rechte_katalog_pkey | non |
| role_permissions · filtres:  · tri: "rolle", "permission" · limit | 2 | 61492 | role_permissions_pkey | non |
| profiles · filtres: id.eq | 1 | 137 | profiles_pkey | non |
| app_state · filtres: key.in | 17 | 94067 | app_state_key_prefix_idx | non |
| plan_wochen · filtres: kopf.not, deleted_at.is · tri: "monday" | 1 | 1526 | plan_wochen_monday_idx | non |
| app_config · filtres: key.in | 1 | 406 | app_config_pkey | non |
| app_state · filtres: key.eq | 22 | 8325758 | app_state_key_prefix_idx | non |
| app_state · filtres: key.eq, value.not | 5 | 56 | app_state_key_prefix_idx | non |
| app_state · filtres: key.eq, version.neq | 1 | 2 | app_state_key_prefix_idx | non |

| RPC | appels | lecture ? | médiane ms | pire ms | octets max |
|---|---:|---|---:|---:|---:|
| plan_wochen_lesen | 1 | oui (rejouée 5×) | 199.8 | 271.5 | 71834 |
| dokument_setzen | 4 | écrit (ms captées) | 208 | 215.4 | – |
| dokumente_offene_pflicht_zaehlen | 2 | oui (rejouée 5×) | 79.1 | 92.8 | 65 |
| dokumente_koepfe_stand_seit | 1 | écrit (ms captées) | 50.3 | 50.3 | – |
| ma_status_lesen | 1 | oui (rejouée 5×) | 1.9 | 16.4 | 10 |
| app_state_eigen_viele_lesen | 12 | oui (rejouée 5×) | 8.2 | 14.2 | 2751 |
| dokumente_kopf_stand_fiche | 4 | écrit (ms captées) | 6 | 9.2 | – |
| dispo_gruppe_seit_lesen | 1 | oui (rejouée 5×) | 4.5 | 6.4 | 1959 |
| verlauf_anhaengen | 7 | écrit (ms captées) | 2.8 | 6.4 | – |
| kv_tabellen_lesen | 2 | oui (rejouée 5×) | 4.4 | 5.3 | 191 |
| app_state_eigen_lesen | 7 | oui (rejouée 5×) | 3.2 | 4.5 | 12 |
| push_abdeckung | 1 | écrit (ms captées) | 4.2 | 4.2 | – |
| app_state_schreibbar | 1 | écrit (ms captées) | 3.9 | 3.9 | – |
| app_state_praefix_lesen | 1 | oui (rejouée 5×) | 1.8 | 2.2 | 2 |
| push_kette_bereit | 1 | oui (rejouée 5×) | 1.7 | 1.9 | 156 |

select * : aucun · même SQL ≥ 3 fois dans un geste : 10× (connexion), 10× (connexion), 7× (connexion), 7× (connexion), 4× (connexion), 4× (connexion), 4× (connexion), 3× (connexion).

<!-- TABLEAUX:fin -->
