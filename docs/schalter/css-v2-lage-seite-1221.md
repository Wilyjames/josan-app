# `css:v2_lage_seite_1221` — Lage V2 : ganze Seite aufgeräumt (Einsätze-Liste, Entscheidungs-Spalte, Bildlaufleisten, nur das Wesentliche)

**Clé** : `read_from["css:v2_lage_seite_1221"] = "an"` — **livrée AUS** (absente). Client seulement : aucune migration, aucune
écriture, aucune lecture, aucun chiffre calculé. Lecteur pur : `src/modules/v2/ansicht/lage/seite1221.jsx` (`seiteAn`,
`SEITE_CSS`, `seiteStilDazu`, `quellenVolet`), monté par `V2LageVoll.jsx` (deux lignes existantes complétées). Hotfix K-LAGE-CSS
(compte 3, COORD3, 21.12.2026, base prod ffc286162c) : « la page Lage est horrible ».

**Profil** : Geschäftsführung, Disposition / Einsatzleitung — jedes Profil, das die vollständige Lage V2 sieht
(`concept:v2_ecran_lage_voll_1218`). Rechte unverändert. Kein Lohn, kein Betrag, kein Abwesenheitsgrund.

**Empfehlung: an**

## Was die Clé AN ändert (Aussehen und Anordnung ; nichts wird entfernt, alles bleibt in höchstens einem Klick)

| # | Fehler (Chef, prod ffc286162c, 1280 und 390) | AN |
|---|---|---|
| 1 | Kopf der Karte « Einsätze » : Titel, « Quellen prüfen · n », « n · Prognose » und Liste/Karte verstreut, nicht auf einer Linie | eine Zeile : Titel und Gesamtzahl links, Gesten rechts, mittig ausgerichtet ; am Telefon bricht nur die Gestengruppe um |
| 2 | Einsatz-Zeilen schwer : Pastille « nicht möglich » zu groß, Text gedrängt, Abstände ungleich | Pastille in Textgröße (`--fs-xs`), gleichmäßige Abstände, gleiche Zeilenhöhe ; am Telefon Titel + Pastille oben, Tag/Uhrzeit/Team in einer Zeile darunter |
| 3 | Zu viel auf den ersten Blick | je Zeile nur : Status, Baustelle, Tag und Uhrzeit, Team. « blockiert · Team … » und « Kette … ab 1 · Beauftragt » stehen in der rechten Spalte (Einordnung, Kette dieses Einsatzes) — ein Klick auf die Zeile |
| 4 | Rechte Spalte : 11 Pillen « … : gelesen » und der Block « Stand 14:09 · Wochenplan + Stammdaten + … » | eingeklappt in eine Zeile « Quellen: 11 gelesen » (ein Klick öffnet alle Quellen und den Stand) ; was **nicht** gelesen ist, bleibt immer sichtbar (« · 1 nicht gelesen » und die Pille) |
| 5 | Abschnittstitel (EINORDNUNG, KETTE DIESES EINSATZES) kleben am Inhalt | Luft über jedem Titel, Titel nah an seinem Inhalt ; eine Trennlinie vor dem Abschnitt |
| 6 | Zeilen der Kette ungleich hoch | gleiche Höhe für alle 7 Glieder |
| 7 | « Was du entscheiden kannst » eingerückt | bündig |
| 8 | Seite wird endlos lang | Bildlaufleisten (ab Desktop-Breite) : Liste und rechte Spalte höchstens `100dvh − 2rem` hoch, `overflow:auto`, dünne Leiste in den App-Farben (`scrollbar-width:thin`, `--linie` / `--flaeche`) ; die rechte Spalte bleibt beim Scrollen der Liste sichtbar ; der Kopf der Liste bleibt oben stehen. Am Telefon : nur die Seite scrollt (kein doppelter Bildlauf) |
| 9 | Gesten oben am Telefon in 5 ungleichen Zeilen | gleichmäßiges Raster mit zwei Spalten |
| 10 | « Rückkehr und Kapazität » als lose Textliste | Kacheln wie die Kennzahlen |
| 11 | kurze Linie mitten im Kopf (über « Quellen: 11 gelesen ») | entfernt |

Nicht in dieser Clé : der Seitenkopf (« Bestätigung nicht gemessen » in schmaler Spalte) — das ist
`fix:v2_lage_kopf_raster_1221` (COORD3). Die doppelte Quelle « fahrzeuge » ist ein Datenfehler mit eigener Clé :
`fix:v2_lage_quellen_doppelt_1221`.

**Rückweg** : Clé absent ou ≠ « an » (« aus », « AN », `true`, « an␠ », leer, lecteur qui lève) → `seiteStilDazu()` rend null et
`quellenVolet()` rend l'élément d'avant tel quel : l'écran à l'octet (comparé aussi à la base ffc286162c : 4 configurations,
`cmp` identique). Rien n'est écrit : après l'arrêt de la clé, rien ne reste.

**Standardwerte** : aucune valeur à poser. Größen nur über die Tokens der App (`var(--fs-*)`, rem, dvh) ; keine Pixelwerte außer
1px ; keine Auswahlliste.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie, les projets, Aufträge ou
Nachträge.

**Bancs** :
- `src/modules/v2/ansicht/lage/__tests__/lage-seite-1221.test.jsx` (AUS à l'octet, AN, preuve pure, jetons, contre-épreuves) ;
- `src/modules/v2/ansicht/lage/__tests__/lage-seite-1221-chromium.test.js` (Chromium, 390 et 1280, clair et sombre, 30 Einsätze
  inventés : aucun mot coupé, aucun texte écrasé, aucun débordement, tête alignée, écarts réguliers, Kette régulière, sources
  repliées, liste et volet défilables, aucun double défilement à 390 ; contre-épreuve AUS : les défauts reviennent).
- Captures avant (AUS) / après (AN) : `docs/captures/lage-seite-1221/` (`LS_CAPTURES=<dossier>`).
