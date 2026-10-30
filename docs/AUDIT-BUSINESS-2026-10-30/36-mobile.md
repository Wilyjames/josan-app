# 36 · Mobile-Bedienung (390 px, Daumen, Lesbarkeit)

- **Bereich:** MA-Oberfläche (`MaSchlank`, `MaAnschlaege`, `MaAbweichungMelden`, `MaSonstigeAntraege`, `MaChatSchichten`, `MaDokument`, MA-Reiter in `legacy/App.jsx`), Teamleiter und Einsatzleiter am Telefon, `src/styles.js`.
- **Betroffene Rollen:** Mitarbeiter, Teamleiter, Einsatzleiter.
- **Basis:** `ad11ace5f` (`ext/train-r363`), gebauter `dist` aus `/home/user/wt/audit-basis`.
- **Methode:** Code gelesen (styles.js, ui-schrift.js, mobbar.js, dispoReihenfolge.js, MA-Komponenten). Dazu ein Playwright-Lauf bei 390 × 844 (isMobile, hasTouch) gegen den gebauten `dist`. Die Supabase-Anfragen gingen an die erfundene Welt der Boot-Bank (`scripts/r33/boot-bank`, PGlite im Speicher), es gab keine Anfrage nach außen (gezählt: 0). Insgesamt 27 Ansichten: 7 MA-Reiter, MA-Dialoge, je 8 Dispo-Ansichten für Teamleiter und Einsatzleiter. Gemessen wurden zu kleine Ziele, Schriftgrößen je Textknoten, Breite der Seite und feste oder klebende Elemente.
- **Nur lesend.** Screenshots liegen nur im Scratchpad und sind nicht im Repo.

## Urteil

**Mit Einschränkungen.** Mit einer Hand geht die Arbeit: Es gibt keinen horizontalen Seiten-Scroll, fast alle Ziele haben ≥ 44 px, die Dialoge sind Bottom-Sheets mit „Senden“ in Daumenhöhe. Zwei Dinge bremsen aber Mitarbeiter und Teamleiter jeden Tag:
- Die Schrift ist am Telefon kleiner als auf dem Tablet, weil die Telefon-Schriftstufe wirkungslos ist. MA-Reiter haben 9 px, bis zu 65 % der Texte liegen unter 12 px.
- Feste und klebende Leisten belegen bis zu 36 % der Höhe, und vor dem eigentlichen Inhalt stehen Vorschaltkarten.

## Befunde

| Nr | Schwere | Datei:Zeile | Beleg (1 Satz) | Vorschlag | Aufwand |
|---|---|---|---|---|---|
| 1 | hoch | `src/legacy/App.jsx:930-935` → `src/lib/ui-schrift.js:130`, `src/styles/tokens.js:42`, gegen `src/styles.js:4585-4589` | `applyUi` setzt `--fs-3xs … --fs-md` **inline** auf `<html>` (9/10/11/12/13 px). Die Telefonregel `@media(max-width:640px){:root{--fs-3xs:11px;…}}` verliert deshalb immer. Gemessen bei 390 px: MA-Reiterbeschriftung und „Guten Morgen“ 9 px. Anteil der Textknoten < 12 px: MA-Chat 60 %, MA-Profil 55 %, MA-Anträge 49 %, TL-Bestätigungen 65 %, TL-Durchführung 62 %, TL-Wochenplan 51 %. Das Tablet (621–1024 px) bekommt über `.maapp` (styles.js:21108) 11 px und mehr, das Telefon nicht. | Die Telefonstufe in `fsVariablen` einrechnen: bei `matchMedia("(max-width:640px)")` Basis 11/11.5/12/13/14 × Prozent, Listener auf Änderung. Alternativ die Inline-Variablen unter eigenem Namen (`--fs-basis-*`) führen, auf die die Media-Regel zurückfällt. Bank: Text < 12 px je Ansicht bei 390 px. | S, 2–3 h |
| 2 | mittel | `src/legacy/App.jsx:19936` | Die Karte „Josan denkt mit“ (ca. 170 px) steht oben auf **jedem** MA-Reiter (Heute, Plan, Stunden, Chat, Material, Anträge, Profil). Auf „Heute“ liegt die eigene Schicht des Tages deshalb unter dem ersten Bildschirm (Kopf, Josan, „Deine Lage“, Unterwegs davor). Auf „Chat“ beginnt die Fadenliste erst bei y ≈ 370. | Die Karte nur auf „Heute“ voll zeigen und auf den anderen Reitern zu einer Zeile falten (wie bei Material-QR, `bandFalten` in dispoReihenfolge.js). Auf „Heute“ die Tagesschicht vor „Deine Lage“ setzen. | S–M, 3–5 h |
| 3 | mittel | `src/styles.js:21064` (`.maapp .cbar` sticky) + `src/styles.js:21064` (`.maapp .jd-knopf` 48 px, fixed) | MA-Plan: Die klebende Bestätigungsleiste ist 135 px hoch (y 645–779) und liegt über dem Inhalt. Der J-Knopf (x 331–379, y 724–772) sitzt auf dem rechten Rand ihrer unteren Schaltfläche. Kopf (61 px + Geburtstagsband 39), Leiste und Tabbar belegen zusammen 300 von 844 px (36 %). | Den J-Knopf ausblenden, solange `.cbar` sichtbar ist (`body:has(.cbar) .jd-knopf`), oder ihn über die Leiste heben. Die Leiste auf eine Zeile mit Zusammenfassung plus Aufklapp falten. | S, 2 h |
| 4 | mittel | `src/lib/planung/dispoReihenfolge.js:65` (TELEFON-Reihenfolge), `src/styles.js:289` (`.mainbar` sticky) | TL- und EL-Wochenplan am Telefon: Vor der Wochenrasterung stehen „Nur Lesen“, Druck/PDF, Bestätigungs-Chip und bis zu 13 Planer-Dépliants (Optimierbar, Reihenfolge der Vorschläge, Entfernungs-Matrix …). Das Raster (`wm-tage-leiste`) beginnt erst bei y ≈ 1141 (TL) bzw. 1367 (EL). Der klebende Kopf mit KW-Wahl ist 161 px hoch (19 %). | Für Leserollen (`DISPO_PLAN_SCHREIBT` enthält teamleiter nicht) die Planer-Dépliants ausblenden oder hinter das Raster setzen. Den Kopf beim Scrollen auf die Titelzeile reduzieren. | M, 4–6 h |
| 5 | mittel | `src/legacy/App.jsx:4258` (`anzahl:mobbarSchmal?2:3`), `src/modules/schale/mobbar.js:48` | Bis 430 px trägt die Dispo-Fußleiste nur **2** Einträge plus „Mehr“ (gemessen beim TL: „Wochenplan/Bestätigungen“ und „Datencenter“). Die Tagesschirme des TL (Bestätigungen, Anträge, Abwesenheiten, Durchführung) liegen meist hinter „Mehr“. Das ist ein Tiroir mit 36 Einträgen in 13 Gruppen, „Anträge“ steht dort an 25. Stelle. | Die Favoriten (`nav.favorit`, Stern im Faden) in die Fußleiste übernehmen. Oder 4 Plätze nur mit Symbol und Kurzwort. | M, 3–5 h |
| 6 | mittel | `src/styles.js:19613` (setzt `.aktionen-unten` in `.maapp` auf `background:none`) gegen `src/styles.js:9836-9839` (sticky, `background:var(--grund)`), Quelle `src/components/SakraMappe.jsx:383` | Die klebende Leiste „Jetzt übertragen“ (Unterwegs, MA-Heute) ist durchsichtig (`rgba(0,0,0,0)`, sticky, bottom 64 px). Im ersten Bildschirm liegt ihr Text direkt über „Mit Netz · Vom Server gelesen.“, Text auf Text, im Screenshot belegt. | `.aktionen-unten` aus der `background:none`-Liste nehmen oder `background:var(--flaeche)` für die sticky-Variante zurücksetzen. | S, 1 h |
| 7 | klein | `src/styles.js:5557` | Bei ≤ 640 px sitzen die Toasts bei `bottom:10px`. Die Ausnahme gilt nur für `.maapp>.tabbar`, nicht für die Dispo-`.mobbar`. Beim TL-Start deckte der Toast „Aus dem Wochenplan abgeleitet …“ die ganze Fußleiste ab (Taps gehen wegen `pointer-events:none` durch, die Beschriftung ist verdeckt). | `.app-bg:has(.mobbar)>.toasts{bottom:calc(72px + env(safe-area-inset-bottom))}`. | S, 0,5 h |
| 8 | klein | EL-Wochenplan (`PlanEdit`, Knöpfe „Zeile nach oben/unten“) | Die einzigen Zielverstöße in 27 Ansichten: 36 × 44 px (EL-Wochenplan, je 2 pro Zeile). | `min-width:var(--tap)`. | S, 0,5 h |
| 9 | klein | `src/legacy/App.jsx:3911-3917` | „Abmelden“ liegt im klebenden Kopf direkt neben Suche und Glocke (Dispo) bzw. oben rechts (MA). Eine Rückfrage kommt nur, wenn Änderungen warten. Ein Fehltipp heißt neu anmelden. | Die Abmeldung in den Tiroir bzw. das Profil verlegen, oder immer kurz bestätigen lassen. | S, 1 h |
| 10 | klein | `src/ma/MaSchlank.jsx:38-40` | Nur Staging (Prod: Schalter `ma_schlank` AUS). Die Schalen-Reiter haben inline `flex:0 0 auto`, nur Text, `padding:10px 12px`, fs-lg. Geschätzt (nicht gemessen) passen 7 Wörter nicht in 390 px: Die Leiste scrollt waagrecht, „Profil“ ist abgeschnitten, und Höhe ≈ 40 px < 44. Wenn die App lädt, springt die Leiste auf die Symbol-Reiter. | Vor dem Einschalten in Prod: dieselben Maße und Symbole wie `.tabbar button`. | S, 1–2 h |
| 11 | klein | `src/modules/audit/components/MaAbweichungMelden.jsx:221` | Der Leerzustand für den Mitarbeiter lautet „nicht gemessen“, ein Fachwort, das für ihn nichts heißt. | „Noch nicht geladen“ / „Wird geladen …“. | S, 0,5 h |

Zählung: blockierend 0 · hoch 1 · mittel 5 · klein 5.

## Was gut ist (gemessen)

- **Kein horizontaler Seiten-Scroll** in allen 27 Ansichten (`scrollWidth ≤ innerWidth`). Das 2292 px breite Wochenraster scrollt in seinem eigenen Behälter.
- **Ziele ≥ 44 px** in 25 von 27 Ansichten, auch bei ✎/🗑 im Chat, „Melden“ (162 × 44) und „Senden“ im Chat (47 × 44).
- **Dialoge:** `.modal` mit `max-height:min(90dvh,calc(100svh - 16px))` (styles.js:7159). Der Urlaubsantrag öffnet als Bottom-Sheet (y 111–836, scrollH 725 = h, kein Innen-Scroll nötig). „Abbrechen“ und „Senden“ kleben unten in Daumenhöhe (y 708–836).
- Die MA-Tabbar hat 7 Reiter à 55 px Breite, min-height 52 px, und sitzt unten im Daumenbereich.

## Fehlende Schirme (Bereich Mobil)

1. **Keine Telefon-Schriftstufe in Kraft** (Befund 1): Die Regel gibt es, aber sie greift nicht. Am Telefon fehlt damit faktisch die lesbare Stufe.
2. **Kein schneller Weg zu den TL-Tagesschirmen am Telefon** (Befund 5): Anträge, Abwesenheiten und Durchführung gehen nur über „Mehr“ und einen Tiroir mit 36 Einträgen. Favoriten gibt es, sie kommen aber nicht in die Fußleiste.
3. **Keine Leseansicht des Wochenplans für Leserollen am Telefon** (Befund 4): TL und EL sehen zuerst die Werkzeuge des Planers.
4. **Keine Tastatur-Behandlung:** kein `visualViewport`, kein `interactive-widget` im Viewport-Meta (`index.html:5`). Ob Felder hinter der Tastatur verschwinden, hängt allein vom Browser ab (siehe „Unsicher“).
5. `MaSchlank` hat in Prod keine Wirkung (Schalter AUS). Nicht fehlend, aber am Telefon nicht abnahmebereit (Befund 10).

## Messungen (lokal gemessen, kein Prod-Wert)

Methode: Playwright Chromium, 390 × 844, DPR 2, isMobile/hasTouch, `dist` von `ad11ace5f` lokal ausgeliefert. Daten: erfundene Boot-Bank-Welt. Gezählt sind sichtbare Textknoten nach berechneter `font-size`, je Ansicht im ganzen DOM.

| Rolle | Ansicht | Textknoten | 9 px | 10 px | 11–11,5 px | Anteil < 12 px | Ziele < 44 px | Fest/klebend (Höhe) |
|---|---|---|---|---|---|---|---|---|
| MA | Heute | 59 | 8 | 1 | 6 | 25 % | 0 | Kopf 61, Tabbar 65, Unterwegs-Leiste 65, J 48 |
| MA | Plan | 156 | 11 | 1 | 36 | 31 % | 0 | Kopf 61, `.cbar` 135, Tabbar 65 |
| MA | Stunden | 192 | 8 | 3 | 9 | 10 % | 0 | Kopf 61, Tabbar 65 |
| MA | Chat | 351 | 8 | 1 | 203 | 60 % | 0 | Kopf 61, Tabbar 65 |
| MA | Material | 48 | 12 | 1 | 9 | 46 % | 0 | dto. |
| MA | Anträge | 51 | 8 | 1 | 16 | 49 % | 0 | dto. |
| MA | Profil | 241 | 8 | 1 | 123 | 55 % | 0 | dto. |
| TL | Lage (Start) | 145 | 1 | 61 | 0 | 43 % | 0 | Kopf 111, Mobbar 58 |
| TL | Wochenplan | 187 | 10 | 40 | 46 | 51 % | 0 | Kopf 161, Mobbar 58 |
| TL | Bestätigungen | 194 | 1 | 61 | 65 | 65 % | 0 | Kopf 161, Mobbar 58 |
| TL | Anträge | 96 | 1 | 9 | 7 | 18 % | 0 | Kopf 111, Mobbar 58 |
| TL | Durchführung | 313 | 1 | 40 | 153 | 62 % | 0 | Kopf 161, Mobbar 58 |
| EL | Wochenplan | 249 | 9 | 43 | 80 | 53 % | 6 (36 × 44) | Kopf 161, Mobbar 58 |
| EL | Bestätigungen | 196 | 1 | 61 | 65 | 65 % | 0 | Kopf 161, Mobbar 58 |

Weitere Werte:
- Beginn des Wochenrasters: TL y ≈ 1141, EL y ≈ 1367.
- MA-Urlaubsdialog: Höhe 725 px bei Fensterhöhe 844, ohne Innen-Scroll.
- Chat-Eingabe (Faden offen, 844 px): Textfeld bei y 508–588, darunter Senden 47 × 44.
- Tastatur-Näherung (Fensterhöhe nach Fokus 844 → 544): Das Abweichungs-Textfeld lag bei y 566–654, „Melden“ bei 666–710, Chat-Senden bei 596–640, alle außerhalb der 544 px. Die Tabbar (y 479–544) blieb über der Näherung stehen. Siehe „Unsicher“.

## Nicht geprüft / unsicher

- **Echte Tastatur:** Headless lässt sich das nur annähern (Viewport verkleinert). Chrome Android (`resizes-visual`) und iOS Safari scrollen das fokussierte Feld selbst ins Bild und legen die Tastatur über feste Leisten. Die gemessene Verdeckung ist daher **nicht belegt**, nur das Fehlen einer eigenen Behandlung.
- **`MaDokument` / Unterschrift am Telefon:** nicht im Browser geöffnet, nur der Code gelesen (der Mitarbeiter schreibt nicht, `darfSchreiben={false}`). Die Größe der Unterschriftsfläche ist nicht gemessen.
- **`MaAnschlaege`, `MaSonstigeAntraege`:** Nur der Urlaubsdialog wurde geöffnet. „Sonstige Anträge“ und Aushänge sind nur über die Reiter-Messung erfasst (0 Ziele < 44 px).
- **Dunkelmodus, Schriftgröße ≠ 100 %, 360 px und kleinere Geräte:** nicht gemessen.
- **Prod-Daten:** nicht gelesen. Die Längen von Listen (Chat, Durchführung) in Prod können die Anteile verschieben.
- **Tempo am Telefon** (Boot, erste Interaktion): nicht Teil dieses Laufs, dafür gibt es `scripts/k4/boot-messung.mjs` (andere Audits).
- Befund 10 (`MaSchlank`-Leiste) ist **geschätzt**, nicht gemessen.
