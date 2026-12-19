# `css:v2_feinschliff_1219` — Feinschliff der neuen V2-Bildschirme (ein Rahmen, Abstand, Quellen als Liste, J-Knopf, Rand unten, Kontrast, Grund sichtbar, Trennlinie, Titel)

**Clé** : `read_from["css:v2_feinschliff_1219"] = "an"` — AUS par défaut (absente). Client seulement, CSS seulement : aucune
migration, aucune écriture, aucune lecture, aucun texte calculé, aucun nœud ajouté. Lecteur pur :
`src/modules/v2/ansicht/feinschliff1219.js` (`feinschliffAn`, `FEIN_CSS`, `feinDazu`), posé par `V2Stil` (`ansicht/Teile.jsx`),
donc sur chaque écran qui porte une carte V2. Ordre n°36 du COORD2 (« Corrige le CSS de chaque nouvel écran », ordre du Chef),
lot K-CSS-INVENTAIRE, 19.12.2026, base prod a40fa78ada. Inventaire : `docs/c3/CSS-INVENTAIRE.md`.

**Profil** : alle Profile mit neuen V2-Karten — Administrator / Geschäftsführung (Lage, Zahlen-Cockpit, Digitaler Zwilling,
Mein digitaler Zwilling mit Planspiel-Reiter, Wochenplan, Kraftstoff), Disposition / Einsatzleitung (Mein digitaler Zwilling,
Planspiel-Reiter), Mitarbeiter (Heute : « Was sich für dich ändert », Terrain). Rechte unverändert, kein Lohn, kein Betrag,
kein Abwesenheitsgrund.

**Empfehlung: an**

## Was die Clé AN ändert (nur Aussehen und Anordnung)

| # | Fehler (Chef, prod a40fa78ada, ~390) | AN |
|---|---|---|
| 1 | « neu · V2 » sitzt auf dem Rand und überdeckt die nächste Karte (kein Abstand zwischen zwei gestrichelten Rahmen) | Abstand `.875rem` über jeder « neu »-Karte ; Marke auf dem eigenen Rand |
| 2 | Doppelter Rahmen : gestrichelter Gold-Umriss + Rand/Schatten der Karte (Breite geht verloren) | ein einziger Rahmen : der gestrichelte Gold-Rand IST der Kartenrand ; kein Umriss, kein Schatten (10 Pixel Breite zurück bei 390) |
| 3 | Quellen-Pillen über 2 Zeilen, Text bricht schlecht | Radius `.5rem`, sauberer Umbruch ; in schmaler Spalte (≤ 30rem) als Listenzeilen untereinander |
| 4 | J-Knopf (und « 99+ ») überdeckt Knöpfe (« Ursache prüfen ») und Pillen | Lage und Mein digitaler Zwilling : am Telefon sitzt J IN der unteren Leiste, rechts, auf einem reservierten Platz (auch im Telefon-Premium-Modus), und liegt ÜBER der Leiste (z-index 41 > 40, Hotfix 19.12 : im Premium-Modus lag J sonst unter der Leiste und war unsichtbar ; Dialoge, Menüs, Toasts bleiben darüber) ; ab Tablet-Breite bekommt J rechts eine eigene Spalte |
| 5 | Inhalt läuft unter die untere Leiste | Lage und Mein digitaler Zwilling : Rand unten = Leiste + J + `env(safe-area-inset-bottom)` |
| 6 | Titel blassgrau, Kontrast zu schwach | Titel dunkel (`--tinte`, ≥ 4,5:1) ; der Zustand bleibt in der Nebenzeile (Zweitfarbe) |
| 7 | « Ursache prüfen » wirkt ohne Erklärung deaktiviert | der Grund (schon im `title`) steht sichtbar unter der Beschriftung, voller Kontrast |
| 8 | Trennlinie unter « Stand … KW 51 » kürzer als die Karte | die Linie geht von Kartenrand zu Kartenrand |
| 9 | Mein digitaler Zwilling : obere Leiste ohne Titel | « Mein digitaler Zwilling » in der oberen Leiste (nur wenn der Titel leer ist ; die eigentliche Ursache liegt in `App.jsx`, gesperrt) |

**Reichweite** (K-REVUE-2 D-1, D-2) : Regeln innerhalb einer V2-Karte (`.v2e…`) gelten überall, wo eine V2-Karte steht.
Regeln für die ganze Seite (Punkte 4, 5, 9) gelten NUR auf den V2-Bildschirmen der geschlossenen Liste, erkannt an einem Knoten,
den nur dieser Bildschirm zeigt (nie am Menü oder an der unteren Leiste) : Lage V2 = `[data-anker="lage.tor"]` mit V2-Karte ;
Mein digitaler Zwilling V2 = `.v2mz-kopf` (auch für den Titel, Punkt 9). Ausgenommen : Josan-Assistent und Entscheidungen
(gleiche Zentrale wie die Lage), Lage ohne V2-Karte, Mein Zwilling V1, die Mitarbeiter-App (`.maapp`), das Planspiel
(`[data-ps-tor=planspiel]`) und alle V1-Bildschirme mit einer V2-Karte (Wochenplan, Kraftstoff, Zahlen-Cockpit, Digitaler
Zwilling, MaHeute …).

**Rückweg** : Clé absent ou ≠ « an » (« aus », « AN », `true`, leer, carte illisible) → `feinDazu()` rend "" et `V2Stil` rend
exactement le texte d'avant (octet). Rien n'est écrit : après l'arrêt de la clé, rien ne reste. Banc :
`src/modules/v2/ansicht/__tests__/feinschliff-1219.test.jsx` (avant calculé au runtime : Teile.jsx rechargé avec
`feinDazu` identité ; AUS × echte_daten × cibles ; AN ; contre-épreuve).

**Standardwerte** : aucune valeur à poser (seule la clé compte). Größen nur über die Tokens der App (`var(--fs-*)`, rem) ;
keine Pixelwerte außer 1px ; kein `<select>`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie, les projets, Aufträge
ou Nachträge.

**Bancs** (UTC + Europe/Berlin, sous la wache stricte `scripts/css-feinschliff-1219/wache.mjs`) :
`src/modules/v2/ansicht/__tests__/feinschliff-1219.test.jsx` ; relevé navigateur avant/après :
`scripts/css-feinschliff-1219/befund.mjs` (app locale, données démo), captures `scripts/css-feinschliff-1219/aufnahme.mjs`.
