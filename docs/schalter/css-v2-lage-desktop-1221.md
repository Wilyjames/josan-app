# `css:v2_lage_desktop_1221` — Lage (Startseite Leitung / GF) am Desktop : ein ruhiges Raster, jede Information einmal, eine Titel-Hierarchie

**Clé** : `read_from["css:v2_lage_desktop_1221"] = "an"` — **livrée AUS** (absente). Client seulement : aucune migration,
aucune écriture, aucune lecture, aucun chiffre calculé. Lecteur pur : `src/modules/v2/ansicht/lage/desktop1221.jsx`
(`lageDesktopAn`, `DESKTOP_CSS`, `lageDesktopStilDazu`), posé par `src/modules/v2/ansicht/heuteBuero/HeuteBuero.jsx`
(`heuteBueroDazu`, une ligne complétée — l'hôte Lage.jsx n'est pas touché, liste V2_HOSTS inchangée). Hotfix C2-LAGE-DESKTOP
(compte 2, COORD2, 21.12.2026, base prod 7ddc0be2d0) : « Tu as oublié de changer la version desktop. La version desktop est
toujours cacophonique. »

**Profil** : Geschäftsführung, Master, Einsatzleitung — les profils dont l'accueil Lage porte la ligne « Josan: … »
(`concept:v2_heute_buero_1219` AN). Rechte unverändert. Kein Lohn, kein Betrag, kein Abwesenheitsgrund.

**Empfehlung: an**

## Was die Clé AN ändert (nur Aussehen und Anordnung ; nichts wird gelesen oder geschrieben)

Relevé complet (vraie app, coque, menu, toutes les clés AN de la prod, 1280 / 1440 / 1920 / 390) :
`docs/plan-1217/compte2/LAGE-DESKTOP-1221.md`.

| # | Fehler (prod 7ddc0be2d0, Desktop) | AN |
|---|---|---|
| 0 | Seite beginnt mit Josan-Zeile, Lage V2, Kennzahlen, Stammdaten, Leitstand-Kopf ; die Kette der Stunde erst nach ~3 200 px (Chef : « là doit commencer la page, comme avant ») | ab `64rem` : Gruß, dann die Kette der Stunde des Leitstands, Kacheln, Bilanz, Regelkreis … ; Leitstand-Kopf am Ende des Leitstands ; Josan, Lage V2, Zähler und Nenner, Stammdaten unten (vor « Mehr ») — nur `order`, DOM unverändert |
| 1 | Bei 1920 laufen alle Karten und Textzeilen über 1452 Pixel Breite | Seite höchstens `78rem` breit, mittig ; ab `64rem` Fensterbreite |
| 2 | Alle Blöcke untereinander, kleine Zwilling-Karten (Ablauf-Kontrolle, Engpass, Ereignis, Prognose, Vergleichsbasen, Ketten, Fristen, Radar) je über die volle Breite, halb leer | ab `90rem` : Raster mit zwei Spalten ; große Blöcke über beide Spalten, kleine Karten paarweise nebeneinander, gleiche Höhe |
| 3 | Kartentitel in 7 Größen (13, 15, 16, 17, 18, 22, 26 px) für dieselbe Ebene | Kartentitel `var(--fs-xl)`, Abschnittstitel in einer Karte `var(--fs-md)` ; Seitentitel (Gruß) und die Kennzahl des Leitstands bleiben |
| 4 | « Josan: … » als lose Zeile zwischen Gruß und Lage | Band im Raster : gleiche Breite, gleicher Rand wie die Karten |
| 5 | « Signale » als halbe Karte, rechts leer | allein in seiner Reihe : volle Breite, Liste in zwei Spalten |
| 6 | « Umfang: alle Baustellen » zweimal im Kopf der Lage (Stand-Zeile und Auswahl darunter) | einmal : die Auswahl « Umfang: … » (ein Klick ändert ihn) — **auch am Telefon** (derselbe Fehler) |
| 7 | « Kette der Stunde » zweimal auf derselben Seite (7 Kacheln « nicht gemessen » in der Lage-Karte, die gemessene Kette im Leitstand darunter) | einmal : die Kette des Leitstands ; die Kacheln der Lage-Karte nur, wenn der Leitstand auf der Seite fehlt — **auch am Telefon** |

Jede Regel ist auf den Anker der Seite gezielt (`[data-anker="lage.schirm"]`) : ein Stil eines anderen Bildschirms
überschreibt sie nicht, und sie wirkt nirgends sonst. Titel : Anker doppelt (Spezifität), kein `!important`.

Nicht in dieser Clé : der Kopf « Bestätigung nicht gemessen » in schmaler Spalte (COORD2, eigener Korrektur-Lot) ; das
Lesen des Wochenplans durch die V2 (C2-LAGE-WOCHE-SELBST) ; das Quellen-Band unten (`css:v2_quellen_unten_1221`).

**Rückweg** : Clé absent ou ≠ « an » (« aus », « AN », `true`, « an␠ », leer, lecteur qui lève) → `lageDesktopStilDazu()`
rend null et `heuteBueroDazu` rend l'arbre de la prod 7ddc0be2d0 : HTML identique à l'octet (banc ①, comparé au fichier de
la prod lu par git). Rien n'est écrit : après l'arrêt de la clé, rien ne reste.

**Standardwerte** : aucune valeur à poser. Größen nur über die Tokens der App (`var(--fs-*)`, rem, %) ; keine Pixelwerte
außer 1px ; keine Auswahlliste.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie, les projets,
Aufträge ou Nachträge.

**Bancs** :
- `src/modules/v2/ansicht/lage/__tests__/lage-desktop-1221.test.jsx` (AUS à l'octet de la prod, AN, feuille ciblée, jetons,
  contre-épreuves) ;
- `src/modules/v2/ansicht/lage/__tests__/lage-desktop-1221-app.mjs` (la vraie app : build local, monde de banc PGlite,
  toutes les clés AN de la prod, GF et Einsatzleitung, 1280 / 1440 / 1920 / 390 ; mesures et captures).
- Captures avant (prod) / après (AN) : `docs/captures/lage-desktop-1221/`.
