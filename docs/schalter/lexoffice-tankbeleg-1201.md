# Schalter `kraftstoff:lexoffice_1201` (Server) und `kraftstoff:lexoffice_status_1201` (Client) — Tankbeleg an Lexware Office

01.12.2026, M9, Los „lexoffice-tankbeleg“ (Wunsch der Inhaberin über M3). **Beide Schlüssel Standard AUS** (fehlen in
`read_from`).

> **STAND 01.12 (Phase 1): nur der Kern der Edge Function und sein Banc sind geliefert.** Der Auslöser („Tankbeleg
> angenommen“), die Warteschlange, der Takt (pg_cron + pg_net) und die Anzeige folgen erst nach der Entscheidung der
> Koordination, WELCHES Ereignis „vom Lohnmanager angenommen“ ist (siehe „Offene Entscheidung“ unten).

## Was geschieht (Ziel)
1. Ein Tankbeleg wird **angenommen** (nur dann; nichts bei Ablehnung, offen, Korrektur).
2. Nur wenn `kraftstoff:lexoffice_1201` in diesem Moment **AN** ist, entsteht **eine** Zeile in der Warteschlange
   (eindeutig je Tankbeleg). Kein Nachholen: was vor dem Einschalten angenommen wurde, wird nie gesendet.
3. Die Edge Function `lexoffice-tankbeleg` legt in Lexware Office einen Beleg (Ausgabe, `purchaseinvoice`) an und lädt
   Foto/PDF des Tankbelegs hoch.

## Modus TROCKEN (Testlauf)
- Ohne Secret `LEXOFFICE_API_KEY` (fehlt oder leer) **oder** mit `LEXOFFICE_MODUS=trocken`: **kein einziger Netzaufruf**.
  Das Protokoll zeigt nur die Form des Belegs (der Name ist durch `<name>` ersetzt, der Schlüssel erscheint nie); die
  Zeile wird als `trocken` markiert, **nie** als gesendet. Der Staging hat kein Secret → spricht nie mit Lexware.

## Secrets / Einstellungen (nur die Inhaberin)
- `LEXOFFICE_API_KEY` (geheim): Supabase-Dashboard → Projekt → **Edge Functions → Secrets** → „Add new secret“. Nie im
  Repo, nie im Browser, nie im Bus.
- `LEXOFFICE_CATEGORY_ID` (nicht geheim, optional): Buchungskategorie. Standard **„Fahrtkosten MA“
  `3620798f-ae06-4492-b775-1c87eb99247c`** (von der Inhaberin bestätigt, 01.12). Nur eine UUID wird übernommen.
- `LEXOFFICE_MODUS=trocken` (optional): erzwingt den Testlauf auch mit Schlüssel.

## Deploy (nur der Befehl — vom Los NICHT ausgeführt)
    npx supabase functions deploy lexoffice-tankbeleg --project-ref <ref> --use-api

## Lexware-API: genau diese Endpunkte und Felder
Doku: https://developers.lexware.io/docs/ (developers.lexoffice.io leitet dorthin um).

| Zweck | Aufruf | Doku-Anker |
|---|---|---|
| Basis-URL `https://api.lexware.io` (neues Gateway seit 26.05.2025) | — | `#lexware-api-documentation-introduction` |
| Authentifizierung `Authorization: Bearer <key>`, `Accept: application/json`, `Content-Type: application/json` (sonst 415) | alle | `#lexware-api-documentation-introduction` |
| Beleg anlegen | `POST /v1/vouchers` | `#vouchers-endpoint-create-a-voucher` |
| Datei anhängen | `POST /v1/vouchers/{id}/files` (multipart/form-data, Feld `file`; pdf/jpg/png) | `#vouchers-endpoint-upload-a-file-to-a-voucher` |
| Max. Dateigröße 5 MB für Belege | — | `#files-endpoint` |
| Suche nach Belegnummer (vor jedem unsicheren Wiederholen) | `GET /v1/voucherlist?voucherType=purchaseinvoice&voucherStatus=any&voucherNumber=<n>` | `#voucherlist-endpoint-retrieve-and-filter-voucherlist` |
| Buchungskategorie „Fahrtkosten MA“ | — | `#vouchers-endpoint-list-of-categoryids` |
| Rate-Limit „up to 2 requests per second“ | — | `#api-rate-limits` |
| Fehlercodes (401, 403, 406, 409, 415, 429, 500/503/504), altes Format `{"IssueList":[…]}` | — | `#error-codes`, `#error-codes-legacy-error-response` |

Gesendete Felder (`POST /v1/vouchers`), sonst nichts:
`type: "purchaseinvoice"`, `voucherStatus: "open"`, `voucherNumber`, `voucherDate` (`yyyy-MM-dd`), `totalGrossAmount`,
`totalTaxAmount`, `taxType: "gross"`, `useCollectiveContact: true`, `contactName`, `remark`,
`voucherItems: [{ amount, taxAmount, taxRatePercent: 19, categoryId }]`.
Nicht gesendet: `version` (laut Doku optional bei POST), `shippingDate` (nur Verkaufsbelege), `contactId` (verlangt einen
bestehenden Kontakt), `dueDate` (Lexware nimmt dann `voucherDate`).

Beträge: Brutto = angenommener Betrag; MwSt 19 % enthalten: `taxAmount = round(brutto − brutto/1,19; 2)`
(50.00 → 7.98; 119.00 → 19.00; 33.33 → 5.32; 0.01 → 0.00); `totalGrossAmount` = Summe der `amount`,
`totalTaxAmount` = Summe der `taxAmount`; immer mit 2 Nachkommastellen geschrieben.

### Name / Zahlungsabgleich
`contactName` mit `useCollectiveContact: true` trägt den Namen der Person, die die Tankanfrage gestellt hat. **Die
Lexware-Doku beschreibt keine Regel, nach der Zahlungen (Banküberweisungen) einem Beleg zugeordnet werden.** Gewählt
wurde `contactName` mit Sammelkontakt, weil es das einzige dokumentierte Feld ist, das den Namen des Zahlungsempfängers
trägt, ohne Kontakte in Lexware anzulegen („Name of the recipient or invoicing party if the collective contact is used“).

### Belegnummer und Idempotenz
`voucherNumber = "TB-" + Kurzzeichen` (kein UUID einer Person, kein Name). Die Doku beschreibt **keine Idempotenz** für
`POST /v1/vouchers`. Unsere Idempotenz: eine Zeile je Tankbeleg; ist eine Lexware-ID gespeichert, wird nie wieder ein
Beleg angelegt (nur der Upload wird wiederholt; Lexware dedupliziert gleiche Dateien per Prüfsumme). War der Ausgang
eines POST unbekannt (Zeitüberschreitung/5xx), sucht der nächste Lauf zuerst per `voucherNumber` in der Voucherlist und
übernimmt einen Treffer, statt erneut anzulegen.

### Fehler
401/403 → Schlüssel prüfen (keine schnelle Wiederholung); 429, 5xx, Netz → Wiederholung mit wachsendem Abstand;
406/409/415/sonstige 4xx → dauerhaft (für diesen Inhalt keine Wiederholung). Gespeichert wird nur `Schritt:Status:Code`
(z. B. `voucher:406:missing_entity`) — nie der Schlüssel, nie ein Name, nie der Inhalt.

## Offene Entscheidung (Koordination)
Siehe Bericht von M9 (01.12): Im Code nimmt **nicht die Lohnbuchhaltung**, sondern der Kraftstoff-Manager / die
Geschäftsführung / der Administrator einen Tankbeleg an (Prüfung, Status `geprueft`, Wahrheit = KV `state:fuelreq`).
Bis zur Antwort: kein Auslöser, keine Warteschlange, keine Migration.
