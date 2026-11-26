# tagesbericht:uebergabe_quittung

**Schlüssel:** `app_config.read_from["tagesbericht:uebergabe_quittung"]` — nur der Wert `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert = **AUS**. Wirkt nur zusammen mit `tagesbericht:modul`, `tagesbericht:vertretung` **und** `tagesbericht:uebergabe` (`docs/schalter/tagesbericht-uebergabe.md`, D4): fehlt einer, ist alles AUS. Getrennt von `tagesbericht:rueckgabe` (`docs/schalter/tagesbericht-rueckgabe.md`).
**Leser:**
- Server: `public.tagesbericht_uebergabe_quittung_an()` (Migration `supabase/migrations/20261126230000_tagesbericht_uebergabe_quittung.sql`), über `public.tagesbericht_uebergabe_quittung_konto()` (nach `tagesbericht_uebergabe_konto()` von D4) gelesen von `tagesbericht_uebergabe_quittieren` und `tagesbericht_uebergabe_quittungen_lesen`.
- Client: `src/modules/tagesbericht/schalter.js` (`tagesberichtUebergabeQuittungAn()`) → `components/UebergabeNotiz.jsx` (Knopf „Gelesen und übernommen“, „Gelesen am …“, und bei der Leitung je Funktion, auch in Team › Vertretung).
**Eintrag:** `docs/schalter/ETAT-CIBLE.json`.
**Rückweg komplett (nie von selbst gespielt):** `supabase/rollback/20261126230000_tagesbericht_uebergabe_quittung_inverse.sql`.

## Stand bei der Lieferung

- Der Schlüssel steht in keiner Migration und in keinem Seed → jede frische Datenbank ist **AUS**. `ETAT-CIBLE.json`: `null`.
- Die Migration verlangt D4 (`20261125320000`) und D5 (`20261126120000`, Auskunft und Aufbewahrung): ohne sie bricht sie am Anfang ab (`P0001`, nichts gesetzt).
- **Einschaltwert `"an"`** nach `tagesbericht:uebergabe` = an, der Durchsicht k97p und der Bildprobe TB.2.

## Warum

Konzept TB.2 v7 §4 D (D4), Achse T3 §2.3: „Accusé : bouton „Gelesen und übernommen“ → quittiert_am, quittiert_von“. Die Verfasserin / der Verfasser der Übergabe-Notiz sieht „gelesen am …“, die Geschäftsführung sieht es **je Funktion**. Audit „nichts vergessen“ vom 26.11.: D4 teilweise.

## AUS

- `tagesbericht_uebergabe_quittieren` und `tagesbericht_uebergabe_quittungen_lesen` lehnen ab (`42501` „„Gelesen und übernommen“ ist ausgeschaltet“, oder vorher die Absage von D4 / D1 / des Moduls); nichts wird gelesen oder geschrieben.
- Client: die Übergabe von gestern, dieselben Bytes; keine Anfrage (Bank `uebergabe-quittung-ansicht.test.jsx` ①).

## AN

- **Quittieren:** nur wer die Funktion der Notiz an einem Tag **vertritt** (`tagesbericht_uebergabe_tage` von D4: dieselbe Regel wie das Lesen der Notiz) — nie die Verfasserin, nie Dritte (`42501`). Eine Zeile je (Notiz, Person, Fassung); unveränderlich; Wiederholung = dieselbe Quittung. Wird die Notiz danach geändert, gilt sie als ungelesen, bis die neue Fassung quittiert ist.
- **Lesen:** die Vertretung ihr eigenes „Gelesen und übernommen am …“; die Verfasserin „Gelesen am …“ (die erste Quittung der aktuellen Fassung) — **nie wer**; die Leitung (`sonder.vollzugriff`) je Funktion: Notiz und `gelesen_am`, **ohne Person**.
- **Nicht-Weitergabe:** die Vertretung bekommt weder Fenster (Kennung, von/bis) noch Inhaberin / Inhaber noch einen Status.
- **Auskunft (Art. 15):** `tagesbericht_auskunft()` bringt `uebergabe_quittungen` (Notiz, Funktion, Fassung, wann) — nur wenn es eine gibt; sonst das JSON von 120000 Byte für Byte.
- **Aufbewahrung (Q5):** `tagesbericht_uebergabe_quittungen` steht in der geschlossenen Liste; fällig mit ihrer Notiz (letzter Tag des Fensters), gelöscht **vor** `tagesbericht_uebergaben` (Fremdschlüssel).
- Kein neues Recht, keine Zeile in `event_log` oder `app_state`, kein Bezug zu Lohn, Urlaub, Abwesenheit (HR), Zeitbefund oder Stundenzettel.
- **Art. 13:** der Text des Datenschutzhinweises wird hier NICHT geändert; ob er die Lesebestätigung nennen muss, ist eine eigene Entscheidung (offener Punkt).

## Beweise

- `src/modules/tagesbericht/__tests__/uebergabe-quittung-pglite.test.js` — ⓪ Garden, ① AUS, ② anon / Mitarbeiter / inaktiv, ③ Quittieren, Lesen, Leitung je Funktion, neue Fassung, Nicht-Weitergabe, ⑤ Auskunft, ⑥ Aufbewahrung, ⑦ Hin / Rück (Byte für Byte) / Wieder-hin, ⑧ Hausregeln.
- `src/modules/tagesbericht/__tests__/uebergabe-quittung-ansicht.test.jsx` — AUS = Bytes von gestern, Bildschirm, Tür.

## Einschalten (M8 allein, nach der Setzung)

```sql
update public.app_config set value = value || '{"tagesbericht:uebergabe_quittung":"an"}'::jsonb where key = 'read_from';
```

## Rückweg

`read_from["tagesbericht:uebergabe_quittung"] = "aus"` (UPDATE ||, nie ein Entfernen): sofort AUS; die Quittungen bleiben in der Tabelle.
