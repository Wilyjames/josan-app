# Schalter `kraftstoff:beleg_zuschneiden_1208` (Client + Edge `lexoffice-tankbeleg`) — Tankbeleg zuschneiden, bevor er an Lexoffice geht

08.12.2026, M3-Hotfix. Branche `m3/tankbeleg-rognage-1208` (ab Prod `4068f9bf5b`). Auftrag der Inhaberin (wörtlich):
« avant d'envoyer les Beleg dans Lexoffice, le Kraftstoff doit avoir la possibilité de bien rogner le PDF... la photo doit
être transformée en PDF au niveau du Tankbeleg... et tout doit être rogné avant d'aller sur Lexoffice ».

Ausgeliefert zum **Einschalten (AN)**; der Schlüssel bleibt der Rückweg. Wirkt im Leitstand nur zusammen mit
`kraftstoff:lexoffice_status_1201` (die Lexoffice-Zeile). Keine Migration, keine neue Abhängigkeit (pdf-lib und pdf.js
sind schon im Paket), kein neuer Lazy-Chunk, keine neue CSS-Regel. **Keine Verbindung zur Lohnabrechnung.**

## Was der Schalter tut
- **AUS** (fehlt oder `"aus"`): der Leitstand von gestern, Byte für Byte; „An Lexoffice freigeben“ öffnet das Formular wie
  gestern; die Edge sendet die Originaldateien wie gestern.
- **AN:**
  - **Tankbeleg (Leitstand · Belege · Prüfung):** neben jeder Datei „✂ Zuschneiden“ und „Noch nicht zugeschnitten“.
    Der Dialog: Rahmen mit vier Griffen (Touch-Ziel 44 px), ganze Fläche verschiebbar, „⟳ 90°“, „Automatisch“ (Rand des
    Belegs erkannt), „Ganze Seite“; bei PDFs jede Seite (höchstens 8), Seite für Seite. „Als PDF speichern“ legt **ein PDF**
    (eine Seite je zugeschnittener Seite, im Format des Belegs, höchstens A4, 150 dpi, JPEG 0,85) unter der **neuen** Id
    `<id>-zuschnitt` ab (`file:<id>-zuschnitt`, mit `quelle: <id>`, `zugeschnittenAm`, `seiten`). Fotos (JPG/PNG; HEIC nur,
    wenn der Browser es öffnet) werden so zum PDF. Danach: „Beleg n · zugeschnitten (PDF)“ (öffnet das PDF) und „✂ Neu
    zuschneiden“ (überschreibt nur den Zuschnitt, nie das Original).
  - **Original:** wird nie verändert oder gelöscht; der Beleg zeigt weiter darauf (`dateiId` / `dateien`), die
    Lexoffice-Zeile behält `datei_ids` (Original-Ids). Beide sind referenziert: Original → `<id>-zuschnitt`, Zuschnitt → `quelle`.
  - **Vor dem Senden:** „An Lexoffice freigeben“ / „Erneut an Lexoffice freigeben“ prüft jede Datei der Einheit
    (`datei_ids`). Fehlt ein Zuschnitt, öffnet sich zuerst der Zuschnitt-Dialog (Datei für Datei, „1 / 2“ …); erst danach das
    Formular. „Freigabe bestätigen“ prüft noch einmal; ohne Zuschnitt: keine RPC, Hinweis „Zuerst den Beleg zuschneiden“.
    Eine Lesung, die fehlschlägt, zählt als **nicht zugeschnitten**. „Angaben korrigieren“ (kein Senden) bleibt frei.
  - **Edge `lexoffice-tankbeleg`:** liest `read_from` einmal je Lauf; AN → für jede Datei zuerst `file:<id>-zuschnitt`
    (app_state, sonst Bucket `kv-dateien`), sonst das Original. Ein Lesefehler beim Zuschnitt (nicht „nicht gefunden“) wirft
    → `datei:nicht_lesbar`, Wiederholung — nie das Original an seiner Stelle wegen eines Netzfehlers.

Gelesen von: `src/modules/kraftstoff/belegZuschnitt.js` (`belegZuschnittAn`), benutzt von
`components/LeitstandBelege.jsx` (Dateizeile der Prüfung), `components/LexofficeStatus.jsx` (Freigabe),
`components/BelegZuschnitt.jsx` (Dialog, Knopf); Edge: `supabase/functions/lexoffice-tankbeleg/index.ts` +
`kern.js` (`zuschnittAn`, `mitZuschnitt`).

## 2. Durchgang (08.12, Rückmeldung der Inhaberin) — Branche `m3/tankbeleg-flex-1208`
« la fonction crop n'est pas flexible.. le Bereich de l'Auswahl doit être flexible et lorsqu'on a fini on ne doit pas refaire
une Prüfung déjà faite.. »
- **Rahmen frei:** 8 Griffe (4 Ecken + 4 Kantenmitten), jeder einzeln; innen ziehen = verschieben; außerhalb ziehen = neuer
  Rahmen; kein festes Seitenverhältnis; Minimum 2 % (statt 5 %); bis genau an den Bildrand; Pointer Events (Finger, Stift,
  Maus), `touch-action: none` auf der ganzen Zone; Ziele 44 px, Marken leicht (Punkt / kurzer Strich); Pfeiltasten
  (Shift = 5×). „Automatisch“ / „Ganze Seite“ sind nur Startpunkte.
- **Modus „4 Ecken (schräg)“:** vier freie Ecken (nur konvex), beim Speichern perspektivisch gerade gerückt (Homographie,
  Canvas, keine Abhängigkeit). Drehen dreht die Ecken mit.
- **Eine Passe:** der Zuschnitt-Dialog zeigt die ganze Datei → zählt in der Prüfung als „geöffnet“ (ebenso das Öffnen des
  zugeschnittenen PDFs); was die Prüfung schon hat (gesehene Dateien, offene Korrektur, Betrag) bleibt beim Neu-Einhängen
  der Karte erhalten. Freigabe: bereits zugeschnittene Dateien öffnen keinen Zuschnitt; fehlt bei „Freigabe bestätigen“
  doch ein Zuschnitt, geht die Freigabe nach dem letzten „Als PDF speichern“ **ohne erneute Bestätigung** los (Bezeichnung /
  Betrag bleiben); sonst zurück ins Formular, unverändert.
- **Status:** siehe `kraftstoff-lexoffice-status-frisch-1208.md` (mit diesem Schlüssel aktiv).
- AUS: unverändert gestern, Byte für Byte.

## 3. Durchgang (24.12.) — ohne Zuschnitt geht nichts mehr hinaus
Wort des Chefs: « au préalable le ticket doit être rogné et il doit y avoir une vérification que le Beleg n'est pas déjà dans
Lexoffice ; s'il n'y est pas, l'envoi doit se faire ». Der Schutz sitzt jetzt auch im Server (`lexoffice-tankbeleg`):
- **Kein Original mehr:** fehlt `file:<id>-zuschnitt`, sendet die Edge nichts, ruft Lexoffice gar nicht erst an und meldet
  `datei:nicht_zugeschnitten` („Beleg ist noch nicht zugeschnitten, nicht gesendet“); nach dem Zuschneiden kann der
  Beleg neu freigegeben werden. (Der Satz oben „sonst das Original“ gilt nicht mehr.)
- **Beide Prüfungen müssen an sein:** echtes Senden nur mit diesem Schlüssel UND `kraftstoff:lexoffice_schon_da_1208`;
  sonst antwortet die Edge `wartet_auf_pruefung` und nimmt keine Zeile in Arbeit.
- **Der Chef oder ein Mensch mit Recht klickt weiter selbst** auf „An Lexoffice freigeben“; nichts geht von allein.

## Grenzen
- Bereits freigegebene Zeilen (`wartet`, `gesendet`) werden nicht erneut gesendet; ein späterer Zuschnitt ändert in
  Lexoffice nichts.
- (2. Durchgang 08.12) Perspektivische Entzerrung nur im Modus „4 Ecken“ (Canvas, bilinear; Quelle auf 2400 px
  begrenzt). Kein Zoom / Pinch.

## Bänke (DATEN ERFUNDEN)
- `src/modules/kraftstoff/__tests__/beleg-zuschnitt-1208.test.jsx` (Node): AUS byte-gleich; AN = AUS + nur die ✂-Gruppen;
  Geometrie, Erkennung, „schon zugeschnitten?“, Ablage (neue Id, Original unberührt), PDF (pdf-lib), Edge `mitZuschnitt`.
- `src/modules/kraftstoff/__tests__/beleg-zuschnitt-1208-browser.test.js` (Chromium, Bühne
  `__tests__/buehne-zuschnitt/`): Foto → PDF; PDF 2 Seiten (Seite 2 gedreht); Freigabe öffnet zuerst den Zuschnitt;
  Abbrechen = keine RPC; danach Freigabe; die an Lexware hochgeladenen Bytes = das zugeschnittene PDF; AUS = Formular wie
  gestern. `BANC_BILDER=<dir>`: Aufnahmen 440 / 1280 px, hell / dunkel.

## Einschalten / Zurück
Einschalten (nach Deploy von Client **und** Edge `lexoffice-tankbeleg`):

```sql
update public.app_config set value = value || '{"kraftstoff:beleg_zuschneiden_1208":"an"}'::jsonb where key = 'read_from';
```

Zurück:

```sql
update public.app_config set value = value - 'kraftstoff:beleg_zuschneiden_1208' where key = 'read_from';
```

Zählung vorher (nur lesen): wie viele Einheiten warten auf Freigabe (sie bekommen beim Klick zuerst den Zuschnitt):

```sql
select count(*) as einheiten, coalesce(sum(cardinality(datei_ids)), 0) as dateien
  from public.kraftstoff_lexoffice_belege where status = 'wartet_freigabe' and zurueckgezogen_am is null;
```

Edge-Deploy (die Edge-Änderung ist nötig, damit der Zuschnitt gesendet wird):
`npx supabase functions deploy lexoffice-tankbeleg --project-ref <ref> --no-verify-jwt --use-api`.
