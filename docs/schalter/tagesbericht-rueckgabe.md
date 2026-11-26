# tagesbericht:rueckgabe

**Schlüssel:** `app_config.read_from["tagesbericht:rueckgabe"]` — nur der Wert `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert = **AUS**. Wirkt nur zusammen mit `tagesbericht:modul` **und** `tagesbericht:vertretung` (D1: ohne sie gibt es kein Fenster). Getrennt von `tagesbericht:uebergabe_quittung` („Gelesen“) und unabhängig von `tagesbericht:uebergabe`.
**Leser:**
- Server: `public.tagesbericht_rueckgabe_an()` (Migration `supabase/migrations/20261126230000_tagesbericht_uebergabe_quittung.sql`), über `public.tagesbericht_rueckgabe_konto()` (nach `tagesbericht_vertretung_konto()` von D1) gelesen von `tagesbericht_rueckgabe_lesen` und `tagesbericht_rueckgabe_schreiben`.
- Client: `src/modules/tagesbericht/schalter.js` (`tagesberichtRueckgabeAn()`) → `components/MeinTagesbericht.jsx` hängt `UebergabeNotiz` auch ohne `tagesbericht:uebergabe` ein (dann ohne die Notiz von D4), mit „Rückgabe schreiben“ (Vertretung) und „Rückgabe — zurück in deiner Funktion“ (Inhaberin / Inhaber).
**Eintrag:** `docs/schalter/ETAT-CIBLE.json`.
**Rückweg komplett (nie von selbst gespielt):** `supabase/rollback/20261126230000_tagesbericht_uebergabe_quittung_inverse.sql`.

## Stand bei der Lieferung

- Der Schlüssel steht in keiner Migration und in keinem Seed → jede frische Datenbank ist **AUS**. `ETAT-CIBLE.json`: `null`.
- **Einschaltwert `"an"`** nach `tagesbericht:vertretung` = an, der Durchsicht k97p und der Bildprobe TB.2.

## Warum

Konzept TB.2 v7 §4 D (D4), Achse T3 §2.3: „Rückgabe (fin de fenêtre) : le remplaçant écrit une Rückgabe-Notiz explicite … Le titulaire de retour lit l'Übergabe, la Rückgabe“. Die Design-Entscheidung n° 7 hatte die Rückgabe verschoben; die Eigentümerin verlangt jetzt das ganze Konzept: eigener Schlüssel.

## AUS

- `tagesbericht_rueckgabe_lesen` und `tagesbericht_rueckgabe_schreiben` lehnen ab (`42501` „Rückgabe-Notizen sind ausgeschaltet“, oder vorher die Absage von D1 / des Moduls); nichts wird gelesen oder geschrieben.
- Client: „Mein Tagesbericht“ von gestern, dieselben Bytes; keine Anfrage (Bank `uebergabe-quittung-ansicht.test.jsx` ①).

## AN

- **Schreiben:** wer die Funktion im Fenster der Inhaberin / des Inhabers **vertreten hat** (`tagesbericht_traeger_am` von D1, an einem Tag in [heute − 28 ; heute]), bis 7 Tage nach dem Ende des Fensters: je (Fenster, Funktion) **eine** Rückgabe-Notiz, höchstens **500 Zeichen**, reiner Text (Regel der Übergabe-Notiz). Der Client nennt das Fenster nie: er schickt Funktion und einen vertretenen Tag. Ändern: Version + 1, Spur ohne alten Text; veraltet: `PT409`. Archivieren, Schwärzen (Art. 17: Text auf null, archiviert) durch die Verfasserin / den Verfasser. Nie gelöscht (außer Aufbewahrung).
- **Lesen:** die Inhaberin / der Inhaber des Fensters liest die aktiven Rückgaben bis 28 Tage nach dem Ende des Fensters — **ohne** Kennung oder Namen der Verfasserin. Weder Leitung noch Dritte lesen den Text.
- **Nicht-Weitergabe:** die Vertretung bekommt Funktion, ihre vertretenen Tage und ihre eigene Rückgabe — nie das Fenster (Kennung, von/bis), die Inhaberin / den Inhaber oder einen Status.
- **Auskunft (Art. 15):** `tagesbericht_auskunft()` bringt `rueckgaben` (archivierte und Korrekturen inbegriffen, ohne das Fenster der Inhaberin) — nur wenn es eine gibt.
- **Aufbewahrung (Q5):** `tagesbericht_rueckgaben` steht in der geschlossenen Liste; fällig nach der Regel der Übergabe-Notiz (letzter Tag des Fensters), gelöscht **vor** `tagesbericht_fenster` (Fremdschlüssel).
- Kein neues Recht, keine Zeile in `event_log` oder `app_state`, kein Bezug zu Lohn, Urlaub, Abwesenheit (HR), Zeitbefund oder Stundenzettel.
- **Art. 13:** der Text des Datenschutzhinweises wird hier NICHT geändert; ob er die Rückgabe-Notiz nennen muss, ist eine eigene Entscheidung (offener Punkt).

## Beweise

- `src/modules/tagesbericht/__tests__/uebergabe-quittung-pglite.test.js` — ① AUS, ② Absagen, ④ Schreiben / Lesen / Refus / Archivieren / Schwärzen / Nicht-Weitergabe, ⑤ Auskunft, ⑥ Aufbewahrung, ⑦ Hin / Rück / Wieder-hin.
- `src/modules/tagesbericht/__tests__/uebergabe-quittung-ansicht.test.jsx` — AUS = Bytes von gestern, Rückgabe ohne die Notiz von D4, Tür.

## Einschalten (M8 allein, nach der Setzung)

```sql
update public.app_config set value = value || '{"tagesbericht:rueckgabe":"an"}'::jsonb where key = 'read_from';
```

## Rückweg

`read_from["tagesbericht:rueckgabe"] = "aus"` (UPDATE ||, nie ein Entfernen): sofort AUS; die Rückgabe-Notizen bleiben in der Tabelle.
