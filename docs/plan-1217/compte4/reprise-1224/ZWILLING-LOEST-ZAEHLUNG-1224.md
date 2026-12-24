# ZWILLING LÖST — LE COMPTE (JUMEAU-2, 24.12.2026)

Ordre du Chef, 23:08 : chaque problème du Zwilling se règle avec un bouton. But : **0 fenêtre sans bouton qui agit**.
Outil, à rejouer sur chaque sha : `scripts/zwilling-loest-1224/zaehlen.mjs` puis `tabelle.mjs` (branche c4/jumeau2-suite-1224). L'app montée, base inventée, compte de chaque profil ; chaque fenêtre est vraiment ouverte et ses boutons lus.

« Agit » = le bouton exécute dans la ville (`data-do="loesung…"`, ou le Ja/Nein déjà là). Ouvrir l'écran de l'app, « Alle nach Ursache », « Gebäude ansehen », « Schließen » ne comptent pas. **LOTS-VILLE, JUMEAU-1 : si le bouton porte un autre nom que `loesung…`, dites-le-moi, je l'ajoute au compte.**

## À faire tout de suite, trouvé en comptant
1. **« Anderer Grund » (`anders`) est la plus grosse cause, et c'est surtout un mauvais tri** (`REGEL` dans `seite/stau.js`, LOTS-VILLE). Ce qui y tombe vraiment : « … ist abwesend » sur une Schicht et « Absage gemeldet, noch nicht im Plan » (presque tout ; la solution est l'Ersatz, donc `absage`, SMART-2) ; « Nichtkonformität … » (`abweichung`, Z3) ; « In der App ist kein Bett … » (`bett`, A5) ; « Defizit vermutet … » (aucune cause ne lui va : à FONCTIONS-1) ; « Diese Menge ist nicht mehr bei … » (`bestand` ou `rueckgabe`, A4). Bien triées, elles prennent les boutons des autres.
2. **`termin` (Frist kommt erst) et `bau` n'ont pas de fenêtre responsable** dans le plan. `termin` contient des papiers qui expirent (A6), des Führerscheine et TÜV (A4), des Posten sans personne (SMART-2) : le bouton de la vraie cause, dès maintenant, avant la Frist.
3. `beleg` et `ln` montrent « An den Tankbeleg erinnern » en texte, sans bouton : c'est l'exemple du Chef.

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

