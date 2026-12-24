# ZWILLING LÖST — LE COMPTE (JUMEAU-2, 24.12.2026)

Ordre du Chef, 23:08 : chaque problème du Zwilling se règle avec un bouton. But : **0 fenêtre sans bouton qui agit**.
Outil, à rejouer sur chaque sha : `scripts/zwilling-loest-1224/zaehlen.mjs` puis `tabelle.mjs` (branche c4/jumeau2-suite-1224). L'app montée, base inventée, compte de chaque profil ; chaque fenêtre est vraiment ouverte et ses boutons lus.

« Agit » = le bouton exécute dans la ville (`data-do="loesung…"`, ou le Ja/Nein déjà là). Ouvrir l'écran de l'app, « Alle nach Ursache », « Gebäude ansehen », « Schließen » ne comptent pas. **LOTS-VILLE, JUMEAU-1 : si le bouton porte un autre nom que `loesung…`, dites-le-moi, je l'ajoute au compte.**

## À faire tout de suite, trouvé en comptant
1. **« Anderer Grund » (`anders`) est la plus grosse cause, et c'est surtout un mauvais tri** (`REGEL` dans `seite/stau.js`, LOTS-VILLE). Ce qui y tombe vraiment : « … ist abwesend » sur une Schicht et « Absage gemeldet, noch nicht im Plan » (presque tout ; la solution est l'Ersatz, donc `absage`, SMART-2) ; « Nichtkonformität … » (`abweichung`, Z3) ; « In der App ist kein Bett … » (`bett`, A5) ; « Defizit vermutet … » (aucune cause ne lui va : à FONCTIONS-1) ; « Diese Menge ist nicht mehr bei … » (`bestand` ou `rueckgabe`, A4). Bien triées, elles prennent les boutons des autres.
2. **`termin` (Frist kommt erst) et `bau` n'ont pas de fenêtre responsable** dans le plan. `termin` contient des papiers qui expirent (A6), des Führerscheine et TÜV (A4), des Posten sans personne (SMART-2) : le bouton de la vraie cause, dès maintenant, avant la Frist.
3. `beleg` et `ln` montrent « An den Tankbeleg erinnern » en texte, sans bouton : c'est l'exemple du Chef.

## Compte sur zug40 (311ae3c4d3d)

**2893 fenêtres de cause sur 2893 n'ont aucun bouton qui agit** (8 profils, chaque Gebäude, base inventée du banc). Cas « Das brennt » : 67 sur 85, dont 61 ouvrent au moins l'écran. Cartes d'une chose (une par cause) : 559 sur 559, dont 357 ouvrent l'écran.

### Par fenêtre responsable

| Fenêtre | Fenêtres de cause | sans bouton qui agit | ses causes ouvertes |
|---|---|---|---|
| SMART-4 | 636 | 636 | `anders` 504, `nachricht` 8, `offen` 66, `kenntnis` 16, `spaet` 42 |
| JUMEAU-1, S2 | 432 | 432 | `ln` 432 |
| A6 | 424 | 424 | `nachweis` 284, `ja` 112, `antwort` 24, `abwesend` 4 |
| SMART-2 | 296 | 296 | `person` 232, `absage` 64 |
| A4 | 277 | 277 | `fahrzeug` 117, `pruefen` 72, `material` 40, `lager` 24, `rueckgabe` 24 |
| S2 | 245 | 245 | `durch` 184, `bericht` 16, `projekt` 45 |
| A1 | 220 | 220 | `zusage` 220 |
| FONCTIONS-1 | 124 | 124 | `zahlung` 56, `rechnung` 44, `zuordnung` 24 |
| A5 | 88 | 88 | `fahrt` 24, `adresse` 32, `aufenthalt` 24, `bett` 8 |
| niemand genannt | 86 | 86 | `termin` 78, `bau` 8 |
| JUMEAU-1, A4 | 32 | 32 | `beleg` 32 |
| Z3 | 16 | 16 | `abweichung` 16 |
| Z4 | 9 | 9 | `lohn` 9 |
| JUMEAU-3 | 8 | 8 | `konto` 4, `recht` 4 |

### Par cause

| Cause | Nom à l'écran | Fenêtre | ouvertes | sans bouton | profils |
|---|---|---|---|---|---|
| `anders` | Anderer Grund | SMART-4 | 504 | 504 | 8 |
| `ln` | Leistungsnachweis fehlt | JUMEAU-1, S2 | 432 | 432 | 8 |
| `nachweis` | Nachweis fehlt oder ist abgelaufen | A6 | 284 | 284 | 8 |
| `person` | Person fehlt | SMART-2 | 232 | 232 | 8 |
| `zusage` | Zusage fehlt | A1 | 220 | 220 | 8 |
| `durch` | Durchführung nicht eingetragen | S2 | 184 | 184 | 8 |
| `fahrzeug` | Versicherung, TÜV oder Werkstatt | A4 | 117 | 117 | 8 |
| `ja` | Wartet auf ein Ja | A6 | 112 | 112 | 8 |
| `termin` | Frist kommt erst | niemand genannt | 78 | 78 | 8 |
| `pruefen` | Wartet auf eine Prüfung | A4 | 72 | 72 | 8 |
| `offen` | Noch nicht bestätigt | SMART-4 | 66 | 66 | 8 |
| `absage` | Abgelehnt, Ersatz fehlt | SMART-2 | 64 | 64 | 8 |
| `zahlung` | Zahlung offen | FONCTIONS-1 | 56 | 56 | 8 |
| `projekt` | Auftrag oder Projekt fehlt | S2 | 45 | 45 | 8 |
| `rechnung` | Rechnung fehlt | FONCTIONS-1 | 44 | 44 | 8 |
| `spaet` | Frist vorbei, niemand hat bestätigt | SMART-4 | 42 | 42 | 6 |
| `material` | Material fehlt auf der Baustelle | A4 | 40 | 40 | 8 |
| `beleg` | Tankbeleg fehlt | JUMEAU-1, A4 | 32 | 32 | 8 |
| `adresse` | Adresse fehlt | A5 | 32 | 32 | 8 |
| `fahrt` | Fahrt nicht eingetragen | A5 | 24 | 24 | 8 |
| `antwort` | Antwort fehlt, der Beginn war schon | A6 | 24 | 24 | 8 |
| `aufenthalt` | Aufenthalt nicht bestätigt | A5 | 24 | 24 | 8 |
| `lager` | Ausgabe aus dem Lager fehlt | A4 | 24 | 24 | 8 |
| `rueckgabe` | Material ist noch draußen | A4 | 24 | 24 | 8 |
| `zuordnung` | Kosten ohne Baustelle | FONCTIONS-1 | 24 | 24 | 8 |
| `bericht` | Tagesbericht fehlt | S2 | 16 | 16 | 8 |
| `abweichung` | Abweichung ist offen | Z3 | 16 | 16 | 8 |
| `kenntnis` | Zur Kenntnis | SMART-4 | 16 | 16 | 8 |
| `lohn` | Schritt im Lohn ist offen | Z4 | 9 | 9 | 3 |
| `nachricht` | Nachricht ohne Antwort | SMART-4 | 8 | 8 | 8 |
| `bett` | Unterkunft fehlt | A5 | 8 | 8 | 8 |
| `bau` | Noch nicht gebaut | niemand genannt | 8 | 8 | 8 |
| `konto` | Zugang fehlt oder ist doppelt | JUMEAU-3 | 4 | 4 | 2 |
| `recht` | Recht fehlt | JUMEAU-3 | 4 | 4 | 2 |
| `abwesend` | Abwesenheit ist nicht geklärt | A6 | 4 | 4 | 4 |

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

Causes que le monde du banc ne montre pas encore : `niemand`, `ablauf`, `doppelt`, `sakra`, `plan`, `uhrzeit`, `unfall`, `bestand`, `defekt`, `alt`, `stunden`.


Compte en cours : les profils qui manquent dans le tableau arrivent avec le prochain passage.
