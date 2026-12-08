# Schalter `kraftstoff:lexoffice_status_frisch_1208` (nur Client) — Lexoffice-Status nach der Freigabe aktuell halten

08.12.2026, M3-Hotfix (2. Durchgang), Branche `m3/tankbeleg-flex-1208` (ab Prod `aa6e8f8918`). Rückmeldung der Inhaberin
(wörtlich): « l'envoi à Lexoffice écrit "wird gesendet" mais ça ne marche pas ? »

## Befund
In Prod geprüft (M3): der Server sendet. Zeile TB-643216ba24 freigegeben 11:28Z, `gesendet` 11:30:06Z,
`lexoffice_voucher_id` gesetzt, Datei hochgeladen, Beleg in Lexware vorhanden (purchaseinvoice, 35 €). Der Cron läuft alle
5 Minuten. Fehler im **Bildschirm**: ohne `kraftstoff:lexoffice_status_frisch_1206` (AUS) liest die Karte den Cache beim
Einhängen und nie wieder; nach der Freigabe bleibt „Lexoffice: wird gesendet“ stehen, bis die Seite neu geladen wird.

## Was der Schalter tut
Aktiv, wenn **dieser Schlüssel ODER `kraftstoff:beleg_zuschneiden_1208`** auf `"an"` steht (der Zuschnitt-Ablauf endet in
der Freigabe; er ist in Prod AN, der Fix wirkt damit sofort). Beide AUS: Abfrage und Bildschirm von gestern, Byte für Byte.

- Abfrage von `kraftstoff_lexoffice_belege` zusätzlich mit `freigegeben_am, gesendet_am, naechster_versuch, versuche`
  (bestehende RLS; keine Migration).
- Nach der Freigabe: „Freigegeben — wartet auf Versand (alle 5 Min.), ca. HH:MM“ (nächster Cron-Lauf, Uhrzeit Berlin);
  während der Worker die Zeile hält: „Wird gerade an Lexoffice gesendet …“; danach „an Lexoffice gesendet ✓ (HH:MM)“.
- `fehler`: „Fehler, wird wiederholt — nächster Versuch ca. HH:MM“ + Chip „Grund: <Klartext> (<Code>)“;
  `aufgegeben`: „Fehler — bitte prüfen“ + „Grund: …“ (z. B. `datei:typ` → „Dateityp wird von Lexoffice nicht angenommen“,
  `voucher:401:…` → „Lexoffice lehnt den Zugang ab — API-Schlüssel prüfen“).
- Neu lesen: sofort nach Freigabe / Korrektur; alle 20 s, solange eine Einheit unterwegs ist (`wartet` außer Testlauf,
  `fehler`, Lease) — **ein** Timer für die ganze Seite, nichts bei verstecktem Tab; beim Zurückkehren auf den Tab
  (`focus` / `visibilitychange`, höchstens einmal je 4 s); beim Einhängen der Karte.
- Testlauf, „In Lexoffice vorgefunden“, „Wartet auf Freigabe“: Texte unverändert.

Gelesen von `src/modules/kraftstoff/lexofficeStatus.js` (`lexofficeVersandAn`), benutzt von
`components/LexofficeStatus.jsx`. Keine Edge-Änderung, keine Migration, keine Verbindung zur Lohnabrechnung.

## Bänke (DATEN ERFUNDEN)
- `src/modules/kraftstoff/__tests__/beleg-flex-1208.test.jsx` ③: Spalten AUS = gestern; Texte; Klartext; ein Timer;
  geteiltes Neu-Lesen; Rendering gesendet ✓ / Grund.
- `src/modules/kraftstoff/__tests__/beleg-flex-1208-browser.test.js` ⑤ ⑥: Chromium — Freigabe → „wartet auf Versand“, die
  Zeile wird serverseitig `gesendet` → nach Fokus bzw. nach ≤ 20 s „an Lexoffice gesendet ✓ (HH:MM)“ ohne Neuladen; Grund
  bei `aufgegeben`; AUS: weder Grund noch Uhrzeit.

## Einschalten / Zurück
Wirkt bereits, solange `kraftstoff:beleg_zuschneiden_1208` AN ist. Unabhängig davon einschalten:

```sql
update public.app_config set value = value || '{"kraftstoff:lexoffice_status_frisch_1208":"an"}'::jsonb where key = 'read_from';
```

Zurück (wirkt nur, wenn auch der Zuschnitt-Schlüssel AUS ist):

```sql
update public.app_config set value = value - 'kraftstoff:lexoffice_status_frisch_1208' where key = 'read_from';
```

Zählung (nur lesen) — Einheiten, deren Anzeige sich ändert:

```sql
select status, count(*) from public.kraftstoff_lexoffice_belege
 where status in ('wartet', 'gesendet', 'fehler', 'aufgegeben') group by status order by status;
```
