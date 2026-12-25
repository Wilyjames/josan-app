# ZWILLING LÖST — LE COMPTE (JUMEAU-2, 24.12.2026)

Ordre du Chef, 23:08 : chaque problème du Zwilling se règle avec un bouton. But : **0 fenêtre sans bouton qui agit**.
Outil, à rejouer sur chaque sha : `scripts/zwilling-loest-1224/zaehlen.mjs` puis `tabelle.mjs` (branche c4/jumeau2-suite-1224). L'app montée, base inventée, compte de chaque profil ; chaque fenêtre est vraiment ouverte et ses boutons lus.

« Agit » = le bouton exécute dans la ville (`data-do="loesung…"`, ou le Ja/Nein déjà là). Ouvrir l'écran de l'app, « Alle nach Ursache », « Gebäude ansehen », « Schließen » ne comptent pas. **LOTS-VILLE, JUMEAU-1 : si le bouton porte un autre nom que `loesung…`, dites-le-moi, je l'ajoute au compte.**

## À faire tout de suite, trouvé en comptant
1. **« Anderer Grund » (`anders`) est la plus grosse cause, et c'est surtout un mauvais tri** (`REGEL` dans `seite/stau.js`, LOTS-VILLE). Ce qui y tombe vraiment : « … ist abwesend » sur une Schicht et « Absage gemeldet, noch nicht im Plan » (presque tout ; la solution est l'Ersatz, donc `absage`, SMART-2) ; « Nichtkonformität … » (`abweichung`, Z3) ; « In der App ist kein Bett … » (`bett`, A5) ; « Defizit vermutet … » (aucune cause ne lui va : à FONCTIONS-1) ; « Diese Menge ist nicht mehr bei … » (`bestand` ou `rueckgabe`, A4). Bien triées, elles prennent les boutons des autres.
2. **`termin` (Frist kommt erst) et `bau` n'ont pas de fenêtre responsable** dans le plan. `termin` contient des papiers qui expirent (A6), des Führerscheine et TÜV (A4), des Posten sans personne (SMART-2) : le bouton de la vraie cause, dès maintenant, avant la Frist.
3. `beleg` et `ln` montrent « An den Tankbeleg erinnern » en texte, sans bouton : c'est l'exemple du Chef.

## Recompte, les 15 profils, app 0e6cb811317 et page ee962523bc4, 01:10

**0 fenêtres de cause sur 5475 n'ont aucun bouton qui agit** (15 profils, chaque Gebäude, base inventée du banc). Cas « Das brennt » : 0 sur 102, dont 0 ouvrent au moins l'écran. Cartes d'une chose (une par cause) : 278 sur 1231, dont 157 ouvrent l'écran.

### Par fenêtre responsable

| Fenêtre | Fenêtres de cause | sans bouton qui agit | ses causes ouvertes |
|---|---|---|---|
| SMART-2 | 645 | 0 | — |
| A4 | 603 | 0 | — |
| JUMEAU-1, S2 | 841 | 0 | — |
| SMART-4 | 1019 | 0 | — |
| S2 | 457 | 0 | — |
| A1 | 546 | 0 | — |
| A6 | 657 | 0 | — |
| A6, A4, SMART-2 | 149 | 0 | — |
| A5 | 165 | 0 | — |
| JUMEAU-1, A4 | 60 | 0 | — |
| Z3 | 38 | 0 | — |
| FONCTIONS-1 | 231 | 0 | — |
| JUMEAU-3 | 42 | 0 | — |
| Z4 | 22 | 0 | — |

### Par cause

| Cause | Nom à l'écran | Fenêtre | ouvertes | sans bouton | seulement « Aufgabe an … » | dont Direktion | profils |
|---|---|---|---|---|---|---|---|
| `ln` | Leistungsnachweis fehlt | JUMEAU-1, S2 | 841 | 0 | 516 | 16 | 15 |
| `anders` | Anderer Grund | SMART-4 | 587 | 0 | 15 | 8 | 15 |
| `person` | Person fehlt | SMART-2 | 450 | 0 | 360 | 0 | 15 |
| `zusage` | Zusage fehlt | A1 | 426 | 0 | 81 | 12 | 15 |
| `nachweis` | Nachweis fehlt oder ist abgelaufen | A6 | 411 | 0 | 330 | 2 | 15 |
| `durch` | Durchführung nicht eingetragen | S2 | 330 | 0 | 225 | 2 | 15 |
| `fahrzeug` | Versicherung, TÜV oder Werkstatt | A4 | 218 | 0 | 200 | 16 | 15 |
| `ja` | Wartet auf ein Ja | A6 | 195 | 0 | 81 | 6 | 15 |
| `pruefen` | Wartet auf eine Prüfung | A4 | 160 | 0 | 152 | 20 | 15 |
| `termin` | Frist kommt erst | A6, A4, SMART-2 | 149 | 0 | 120 | 1 | 15 |
| `offen` | Noch nicht bestätigt | SMART-4 | 132 | 0 | 0 | 0 | 15 |
| `absage` | Abgelehnt, Ersatz fehlt | SMART-2 | 120 | 0 | 99 | 2 | 15 |
| `zahlung` | Zahlung offen | FONCTIONS-1 | 105 | 0 | 0 | 0 | 15 |
| `spaet` | Frist vorbei, niemand hat bestätigt | SMART-4 | 105 | 0 | 0 | 0 | 15 |
| `alt` | Veraltet: seit über 30 Tagen offen | SMART-4 | 90 | 0 | 0 | 0 | 15 |
| `projekt` | Auftrag oder Projekt fehlt | S2 | 82 | 0 | 67 | 2 | 15 |
| `rechnung` | Rechnung fehlt | FONCTIONS-1 | 81 | 0 | 66 | 2 | 15 |
| `doppelt` | Doppelt eingeteilt | SMART-2 | 75 | 0 | 60 | 0 | 15 |
| `plan` | Plan noch nicht gesendet | A1 | 75 | 0 | 66 | 4 | 15 |
| `material` | Material fehlt auf der Baustelle | A4 | 75 | 0 | 55 | 0 | 15 |
| `beleg` | Tankbeleg fehlt | JUMEAU-1, A4 | 60 | 0 | 48 | 2 | 15 |
| `adresse` | Adresse fehlt | A5 | 60 | 0 | 60 | 8 | 15 |
| `ablauf` | Ablauf ist über der Frist | SMART-4 | 60 | 0 | 2 | 0 | 15 |
| `fahrt` | Fahrt nicht eingetragen | A5 | 45 | 0 | 45 | 6 | 15 |
| `antwort` | Antwort fehlt, der Beginn war schon | A6 | 45 | 0 | 36 | 0 | 15 |
| `aufenthalt` | Aufenthalt nicht bestätigt | A5 | 45 | 0 | 45 | 6 | 15 |
| `rueckgabe` | Material ist noch draußen | A4 | 45 | 0 | 33 | 0 | 15 |
| `zuordnung` | Kosten ohne Baustelle | FONCTIONS-1 | 45 | 0 | 36 | 0 | 15 |
| `uhrzeit` | Uhrzeit fehlt | A1 | 30 | 0 | 24 | 0 | 15 |
| `bericht` | Tagesbericht fehlt | S2 | 30 | 0 | 24 | 0 | 15 |
| `uebernahme` | Übernahme nicht unterschrieben | A4 | 30 | 0 | 24 | 0 | 15 |
| `bestand` | Bestand ist zu klein | A4 | 30 | 0 | 22 | 0 | 15 |
| `abweichung` | Abweichung ist offen | Z3 | 30 | 0 | 30 | 4 | 15 |
| `niemand` | Niemand zuständig | JUMEAU-3 | 30 | 0 | 0 | 0 | 15 |
| `defekt` | Defekt oder verloren | A4 | 30 | 0 | 30 | 4 | 15 |
| `kenntnis` | Zur Kenntnis | SMART-4 | 30 | 0 | 17 | 2 | 15 |
| `sakra` | Sakra fehlt | A1 | 15 | 0 | 12 | 0 | 15 |
| `nachricht` | Nachricht ohne Antwort | SMART-4 | 15 | 0 | 15 | 2 | 15 |
| `lager` | Ausgabe aus dem Lager fehlt | A4 | 15 | 0 | 15 | 2 | 15 |
| `bett` | Unterkunft fehlt | A5 | 15 | 0 | 15 | 2 | 15 |
| `bau` | Noch nicht gebaut | S2 | 15 | 0 | 15 | 2 | 15 |
| `lohn` | Schritt im Lohn ist offen | Z4 | 12 | 0 | 3 | 0 | 4 |
| `stunden` | Mehr oder weniger Stunden als geplant | Z4 | 10 | 0 | 10 | 4 | 5 |
| `unfall` | Unfall ist noch offen | Z3 | 8 | 0 | 8 | 4 | 4 |
| `konto` | Zugang fehlt oder ist doppelt | JUMEAU-3 | 8 | 0 | 4 | 0 | 4 |
| `abwesend` | Abwesenheit ist nicht geklärt | A6 | 6 | 0 | 0 | 0 | 6 |
| `recht` | Recht fehlt | JUMEAU-3 | 4 | 0 | 4 | 4 | 2 |

### Par profil

| Profil | Gebäude | causes sans bouton | cas sans bouton | cartes sans bouton |
|---|---|---|---|---|
| chefin | 97 | 0 / 375 | 0 / 20 | 23 / 88 |
| master | 97 | 0 / 377 | 0 / 20 | 24 / 89 |
| teamleiter | 97 | 0 / 372 | 0 / 3 | 23 / 86 |
| einsatzleiter | 97 | 0 / 364 | 0 / 14 | 18 / 81 |
| unterkunft | 97 | 0 / 360 | 0 / 1 | 16 / 79 |
| fahrgemeinschaft | 97 | 0 / 360 | 0 / 3 | 16 / 79 |
| statistiker | 97 | 0 / 362 | 0 / 6 | 18 / 81 |
| projektmanager | 97 | 0 / 361 | 0 / 4 | 17 / 80 |
| lohn | 97 | 0 / 367 | 0 | 19 / 83 |
| kraftstoff | 97 | 0 / 358 | 0 / 3 | 15 / 78 |
| fuhrpark | 97 | 0 / 359 | 0 / 4 | 16 / 79 |
| verwaltung | 97 | 0 / 368 | 0 / 6 | 17 / 82 |
| material | 97 | 0 / 359 | 0 / 5 | 16 / 79 |
| lnb | 97 | 0 / 363 | 0 / 10 | 19 / 82 |
| qm | 97 | 0 / 370 | 0 / 3 | 21 / 85 |

Causes que le monde du banc ne montre pas encore : aucune.

**À lire avec ce tableau.** Les 278 cartes sans bouton sont corrigées dans la page d9fc6eb757c, pas encore recomptées. « Seulement Aufgabe an … » : chez un profil qui n'a pas le droit d'écrire, c'est voulu ; la colonne « dont Direktion » montre ce qui manque vraiment. `bett`, `aufenthalt`, `fahrt`, `adresse` ont leur vrai bouton depuis l'app ea1dc0e6014. Restent pour la Direktion, par nombre : `pruefen`, `ln`, `fahrzeug`, `zusage`, `anders`, puis les petites (`nachricht`, `bau`, `kenntnis`).

## Point de départ, les 15 profils, sur zug40 (311ae3c4d3d), 23:39

**5422 fenêtres de cause sur 5422 n'ont aucun bouton qui agit** (15 profils, chaque Gebäude, base inventée du banc). Cas « Das brennt » : 107 sur 125, dont 95 ouvrent au moins l'écran. Cartes d'une chose (une par cause) : 1039 sur 1039, dont 618 ouvrent l'écran.

### Par fenêtre responsable

| Fenêtre | Fenêtres de cause | sans bouton qui agit | ses causes ouvertes |
|---|---|---|---|
| SMART-4 | 1210 | 1210 | `anders` 945, `nachricht` 15, `offen` 129, `kenntnis` 30, `spaet` 91 |
| JUMEAU-1, S2 | 811 | 811 | `ln` 811 |
| A6 | 792 | 792 | `nachweis` 531, `ja` 210, `antwort` 45, `abwesend` 6 |
| SMART-2 | 555 | 555 | `person` 435, `absage` 120 |
| A4 | 513 | 513 | `fahrzeug` 218, `pruefen` 130, `material` 75, `lager` 45, `rueckgabe` 45 |
| S2 | 457 | 457 | `durch` 345, `bericht` 30, `projekt` 82 |
| A1 | 411 | 411 | `zusage` 411 |
| FONCTIONS-1 | 231 | 231 | `zahlung` 105, `rechnung` 81, `zuordnung` 45 |
| A5 | 165 | 165 | `fahrt` 45, `adresse` 60, `aufenthalt` 45, `bett` 15 |
| niemand genannt | 163 | 163 | `termin` 148, `bau` 15 |
| JUMEAU-1, A4 | 60 | 60 | `beleg` 60 |
| Z3 | 30 | 30 | `abweichung` 30 |
| JUMEAU-3 | 12 | 12 | `konto` 8, `recht` 4 |
| Z4 | 12 | 12 | `lohn` 12 |

### Par cause

| Cause | Nom à l'écran | Fenêtre | ouvertes | sans bouton | profils |
|---|---|---|---|---|---|
| `anders` | Anderer Grund | SMART-4 | 945 | 945 | 15 |
| `ln` | Leistungsnachweis fehlt | JUMEAU-1, S2 | 811 | 811 | 15 |
| `nachweis` | Nachweis fehlt oder ist abgelaufen | A6 | 531 | 531 | 15 |
| `person` | Person fehlt | SMART-2 | 435 | 435 | 15 |
| `zusage` | Zusage fehlt | A1 | 411 | 411 | 15 |
| `durch` | Durchführung nicht eingetragen | S2 | 345 | 345 | 15 |
| `fahrzeug` | Versicherung, TÜV oder Werkstatt | A4 | 218 | 218 | 15 |
| `ja` | Wartet auf ein Ja | A6 | 210 | 210 | 15 |
| `termin` | Frist kommt erst | niemand genannt | 148 | 148 | 15 |
| `pruefen` | Wartet auf eine Prüfung | A4 | 130 | 130 | 15 |
| `offen` | Noch nicht bestätigt | SMART-4 | 129 | 129 | 15 |
| `absage` | Abgelehnt, Ersatz fehlt | SMART-2 | 120 | 120 | 15 |
| `zahlung` | Zahlung offen | FONCTIONS-1 | 105 | 105 | 15 |
| `spaet` | Frist vorbei, niemand hat bestätigt | SMART-4 | 91 | 91 | 13 |
| `projekt` | Auftrag oder Projekt fehlt | S2 | 82 | 82 | 15 |
| `rechnung` | Rechnung fehlt | FONCTIONS-1 | 81 | 81 | 15 |
| `material` | Material fehlt auf der Baustelle | A4 | 75 | 75 | 15 |
| `beleg` | Tankbeleg fehlt | JUMEAU-1, A4 | 60 | 60 | 15 |
| `adresse` | Adresse fehlt | A5 | 60 | 60 | 15 |
| `fahrt` | Fahrt nicht eingetragen | A5 | 45 | 45 | 15 |
| `antwort` | Antwort fehlt, der Beginn war schon | A6 | 45 | 45 | 15 |
| `aufenthalt` | Aufenthalt nicht bestätigt | A5 | 45 | 45 | 15 |
| `lager` | Ausgabe aus dem Lager fehlt | A4 | 45 | 45 | 15 |
| `rueckgabe` | Material ist noch draußen | A4 | 45 | 45 | 15 |
| `zuordnung` | Kosten ohne Baustelle | FONCTIONS-1 | 45 | 45 | 15 |
| `bericht` | Tagesbericht fehlt | S2 | 30 | 30 | 15 |
| `abweichung` | Abweichung ist offen | Z3 | 30 | 30 | 15 |
| `kenntnis` | Zur Kenntnis | SMART-4 | 30 | 30 | 15 |
| `nachricht` | Nachricht ohne Antwort | SMART-4 | 15 | 15 | 15 |
| `bett` | Unterkunft fehlt | A5 | 15 | 15 | 15 |
| `bau` | Noch nicht gebaut | niemand genannt | 15 | 15 | 15 |
| `lohn` | Schritt im Lohn ist offen | Z4 | 12 | 12 | 4 |
| `konto` | Zugang fehlt oder ist doppelt | JUMEAU-3 | 8 | 8 | 4 |
| `abwesend` | Abwesenheit ist nicht geklärt | A6 | 6 | 6 | 6 |
| `recht` | Recht fehlt | JUMEAU-3 | 4 | 4 | 2 |

### Par profil

| Profil | Gebäude | causes sans bouton | cas sans bouton | cartes sans bouton |
|---|---|---|---|---|
| chefin | 97 | 361 / 361 | 23 / 23 | 73 / 73 |
| master | 97 | 361 / 361 | 23 / 23 | 73 / 73 |
| teamleiter | 97 | 369 / 369 | 3 / 3 | 73 / 73 |
| einsatzleiter | 97 | 363 / 363 | 0 / 18 | 69 / 69 |
| unterkunft | 97 | 359 / 359 | 2 / 2 | 67 / 67 |
| fahrgemeinschaft | 97 | 359 / 359 | 5 / 5 | 67 / 67 |
| statistiker | 97 | 361 / 361 | 7 / 7 | 69 / 69 |
| projektmanager | 97 | 360 / 360 | 4 / 4 | 68 / 68 |
| lohn | 97 | 362 / 362 | 0 | 69 / 69 |
| kraftstoff | 97 | 357 / 357 | 5 / 5 | 66 / 66 |
| fuhrpark | 97 | 358 / 358 | 5 / 5 | 67 / 67 |
| verwaltung | 97 | 365 / 365 | 7 / 7 | 69 / 69 |
| material | 97 | 358 / 358 | 6 / 6 | 67 / 67 |
| lnb | 97 | 362 / 362 | 14 / 14 | 70 / 70 |
| qm | 97 | 367 / 367 | 3 / 3 | 72 / 72 |

Causes que le monde du banc ne montre pas encore : `niemand`, `ablauf`, `doppelt`, `sakra`, `plan`, `uhrzeit`, `unfall`, `bestand`, `defekt`, `alt`, `stunden`.


## Compte sur ea1dc0e6014

**0 fenêtres de cause sur 5459 n'ont aucun bouton qui agit** (15 profils, chaque Gebäude, base inventée du banc). Cas « Das brennt » : 0 sur 103, dont 0 ouvrent au moins l'écran. Cartes d'une chose (une par cause) : 0 sur 1200, dont 0 ouvrent l'écran.

### Par fenêtre responsable

| Fenêtre | Fenêtres de cause | sans bouton qui agit | ses causes ouvertes |
|---|---|---|---|
| SMART-2 | 645 | 0 | — |
| A4 | 603 | 0 | — |
| JUMEAU-1, S2 | 841 | 0 | — |
| SMART-4 | 1005 | 0 | — |
| S2 | 457 | 0 | — |
| A1 | 546 | 0 | — |
| A6 | 657 | 0 | — |
| A6, A4, SMART-2 | 149 | 0 | — |
| A5 | 165 | 0 | — |
| JUMEAU-1, A4 | 60 | 0 | — |
| Z3 | 38 | 0 | — |
| FONCTIONS-1 | 231 | 0 | — |
| JUMEAU-3 | 42 | 0 | — |
| Z4 | 20 | 0 | — |

### Par cause

| Cause | Nom à l'écran | Fenêtre | ouvertes | sans bouton | seulement « Aufgabe an … » | dont Direktion | profils |
|---|---|---|---|---|---|---|---|
| `ln` | Leistungsnachweis fehlt | JUMEAU-1, S2 | 841 | 0 | 517 | 16 | 15 |
| `anders` | Anderer Grund | SMART-4 | 573 | 0 | 14 | 8 | 15 |
| `person` | Person fehlt | SMART-2 | 450 | 0 | 360 | 0 | 15 |
| `zusage` | Zusage fehlt | A1 | 426 | 0 | 81 | 12 | 15 |
| `nachweis` | Nachweis fehlt oder ist abgelaufen | A6 | 411 | 0 | 330 | 2 | 15 |
| `durch` | Durchführung nicht eingetragen | S2 | 330 | 0 | 225 | 2 | 15 |
| `fahrzeug` | Versicherung, TÜV oder Werkstatt | A4 | 218 | 0 | 200 | 16 | 15 |
| `ja` | Wartet auf ein Ja | A6 | 195 | 0 | 81 | 6 | 15 |
| `pruefen` | Wartet auf eine Prüfung | A4 | 160 | 0 | 152 | 20 | 15 |
| `termin` | Frist kommt erst | A6, A4, SMART-2 | 149 | 0 | 120 | 1 | 15 |
| `offen` | Noch nicht bestätigt | SMART-4 | 132 | 0 | 0 | 0 | 15 |
| `absage` | Abgelehnt, Ersatz fehlt | SMART-2 | 120 | 0 | 99 | 2 | 15 |
| `zahlung` | Zahlung offen | FONCTIONS-1 | 105 | 0 | 36 | 0 | 15 |
| `spaet` | Frist vorbei, niemand hat bestätigt | SMART-4 | 105 | 0 | 0 | 0 | 15 |
| `alt` | Veraltet: seit über 30 Tagen offen | SMART-4 | 90 | 0 | 0 | 0 | 15 |
| `projekt` | Auftrag oder Projekt fehlt | S2 | 82 | 0 | 67 | 2 | 15 |
| `rechnung` | Rechnung fehlt | FONCTIONS-1 | 81 | 0 | 63 | 0 | 15 |
| `doppelt` | Doppelt eingeteilt | SMART-2 | 75 | 0 | 60 | 0 | 15 |
| `plan` | Plan noch nicht gesendet | A1 | 75 | 0 | 66 | 4 | 15 |
| `adresse` | Adresse fehlt | A5 | 75 | 0 | 75 | 10 | 15 |
| `material` | Material fehlt auf der Baustelle | A4 | 75 | 0 | 55 | 0 | 15 |
| `beleg` | Tankbeleg fehlt | JUMEAU-1, A4 | 60 | 0 | 48 | 2 | 15 |
| `ablauf` | Ablauf ist über der Frist | SMART-4 | 60 | 0 | 2 | 0 | 15 |
| `fahrt` | Fahrt nicht eingetragen | A5 | 45 | 0 | 30 | 0 | 15 |
| `antwort` | Antwort fehlt, der Beginn war schon | A6 | 45 | 0 | 36 | 0 | 15 |
| `aufenthalt` | Aufenthalt nicht bestätigt | A5 | 45 | 0 | 30 | 0 | 15 |
| `rueckgabe` | Material ist noch draußen | A4 | 45 | 0 | 33 | 0 | 15 |
| `zuordnung` | Kosten ohne Baustelle | FONCTIONS-1 | 45 | 0 | 36 | 0 | 15 |
| `uhrzeit` | Uhrzeit fehlt | A1 | 30 | 0 | 24 | 0 | 15 |
| `bericht` | Tagesbericht fehlt | S2 | 30 | 0 | 24 | 0 | 15 |
| `uebernahme` | Übernahme nicht unterschrieben | A4 | 30 | 0 | 24 | 0 | 15 |
| `bestand` | Bestand ist zu klein | A4 | 30 | 0 | 22 | 0 | 15 |
| `abweichung` | Abweichung ist offen | Z3 | 30 | 0 | 20 | 0 | 15 |
| `niemand` | Niemand zuständig | JUMEAU-3 | 30 | 0 | 0 | 0 | 15 |
| `defekt` | Defekt oder verloren | A4 | 30 | 0 | 30 | 4 | 15 |
| `kenntnis` | Zur Kenntnis | SMART-4 | 30 | 0 | 17 | 2 | 15 |
| `sakra` | Sakra fehlt | A1 | 15 | 0 | 12 | 0 | 15 |
| `nachricht` | Nachricht ohne Antwort | SMART-4 | 15 | 0 | 0 | 0 | 15 |
| `lager` | Ausgabe aus dem Lager fehlt | A4 | 15 | 0 | 15 | 2 | 15 |
| `bau` | Noch nicht gebaut | S2 | 15 | 0 | 15 | 2 | 15 |
| `lohn` | Schritt im Lohn ist offen | Z4 | 12 | 0 | 3 | 0 | 4 |
| `unfall` | Unfall ist noch offen | Z3 | 8 | 0 | 2 | 0 | 4 |
| `konto` | Zugang fehlt oder ist doppelt | JUMEAU-3 | 8 | 0 | 2 | 0 | 4 |
| `stunden` | Mehr oder weniger Stunden als geplant | Z4 | 8 | 0 | 8 | 4 | 4 |
| `abwesend` | Abwesenheit ist nicht geklärt | A6 | 6 | 0 | 1 | 0 | 6 |
| `recht` | Recht fehlt | JUMEAU-3 | 4 | 0 | 0 | 0 | 2 |

### Par profil

| Profil | Gebäude | causes sans bouton | cas sans bouton | cartes sans bouton |
|---|---|---|---|---|
| chefin | 97 | 0 / 375 | 0 / 21 | 0 / 86 |
| master | 97 | 0 / 376 | 0 / 20 | 0 / 87 |
| teamleiter | 97 | 0 / 371 | 0 / 3 | 0 / 84 |
| einsatzleiter | 97 | 0 / 363 | 0 / 14 | 0 / 79 |
| unterkunft | 97 | 0 / 359 | 0 / 1 | 0 / 77 |
| fahrgemeinschaft | 97 | 0 / 359 | 0 / 3 | 0 / 77 |
| statistiker | 97 | 0 / 361 | 0 / 6 | 0 / 79 |
| projektmanager | 97 | 0 / 360 | 0 / 4 | 0 / 78 |
| lohn | 97 | 0 / 366 | 0 | 0 / 81 |
| kraftstoff | 97 | 0 / 357 | 0 / 3 | 0 / 76 |
| fuhrpark | 97 | 0 / 358 | 0 / 4 | 0 / 77 |
| verwaltung | 97 | 0 / 367 | 0 / 6 | 0 / 80 |
| material | 97 | 0 / 358 | 0 / 5 | 0 / 77 |
| lnb | 97 | 0 / 362 | 0 / 10 | 0 / 80 |
| qm | 97 | 0 / 367 | 0 / 3 | 0 / 82 |

Causes que le monde du banc ne montre pas encore : `bett`.

