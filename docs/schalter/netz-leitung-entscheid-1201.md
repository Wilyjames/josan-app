# `netz:leitung_entscheid_1201` — Schalter `netz:leitung_entscheid_1201` (Server) und `netz:leitung_bildschirm_1201` (Client) — Entscheidungen des Motors

01.12.2026, M9, Los „netz-leitung-entscheid“ (Wunsch von M3). Migration `20261201004200_netz_leitung_entscheid.sql`
(nach `20261201004100`), Inverse `supabase/rollback/20261201004200_netz_leitung_entscheid_inverse.sql`. **Beide Schlüssel
Standard AUS** (fehlen in `read_from`).

## Warum
Der Netz-Motor (`netz:motor_1201`, Stufe 1) legt Aktionen als `vorgeschlagen` an — ein Mensch bestätigt. Am Server gab es die
Leitungs-RPC (`netz_motor_lesen`, `netz_motor_entscheiden`), aber **keinen Bildschirm**. Dieses Los bringt ihn: einen
zugeklappten Block „Entscheidungen des Motors“ in „Vorschläge des Netzes“, nur für die Leitung.

## Was die Schlüssel tun
- **Server `netz:leitung_entscheid_1201`** (Garde kanonisch: `coalesce((select value->>'netz:leitung_entscheid_1201' from
  public.app_config where key='read_from'),'') = 'an'`):
  - **AUS**: `netz_leitung_lesen()` und `netz_leitung_entscheiden(ref, wahl)` antworten **55000**, bevor irgendetwas anderes
    gelesen wird (keine Rollenprüfung, keine Tabelle des Motors), nichts wird geschrieben.
  - **AN**: zusätzlich die bestehenden Garden der Leitung (`netz_motor_leitung()`: Konto `leitung` UND `netz:motor_1201`,
    sonst **42501**).
- **Client `netz:leitung_bildschirm_1201`** (`netzLeitungAn()` in `src/modules/tagesbericht/schalter.js`, zusätzlich zu
  `tagesbericht:netz`): AUS = „Vorschläge des Netzes“ wie gestern, Byte für Byte, kein Aufruf. AN = der zugeklappte Block
  (nur Leitung; Büro nie); gelesen wird erst beim Aufklappen. Nur der Client liest ihn, daher **keine Zeile in
  `ETAT-CIBLE.json`** (Banc t12), sondern in `ETAT-CIBLE.md`.

## Was der Bildschirm zeigt und tut
- **Offene Vorschläge** (`vorgeschlagen` / `wartet`, nicht simuliert) — je Aktion: „Ausführen“ (`ja`; im Testmodus gesperrt,
  der Server verweigert ohnehin 55000) und „Ablehnen“ (`nein`).
- **Offene Schritte mit abgelehntem Schließen** (`netz_motor_vorgaenge` offen mit einer Schließ-Aktion `abgelehnt` /
  `eingespruch`; wann, von wem, `fakt_weg_am`) — „Nicht mehr verfolgen“ (`nicht_mehr_verfolgen`), erst nach Bestätigung.
- **Zähler** des letzten Laufs: `vorgeschlagen`, `wuerde_laeuten`, `glocken` (aus `letzte_zaehler`).
- **Zuletzt entschieden**: die 30 letzten menschlichen Entscheidungen, wer = „ich“ oder eine Rolle.

## Regeln
- **Jede Entscheidung ist eine Geste der Leitung** mit ihrem eigenen JWT: ein Klick, ein Aufruf, eine Aktion. Kein Cron,
  kein Auto-Ja, keine Sammelentscheidung („alle annehmen“ gibt es nicht). Das Journal (`erledigt_von`, `geschlossen_von`)
  schreibt `netz_motor_entscheiden` wie bisher (auth.uid() der Leitung); angezeigt wird „ich“ oder die Rolle.
- **Kein Grund**: `netz_motor_entscheiden` verlangt keinen (nur `stufe_setzen` / `einstellungen_setzen`, die dieser Bildschirm
  nicht aufruft).
- **Kein Echtbetrieb von hier**: kein `testmodus`, keine `netz:echtbetrieb_freigabe`, kein Einstellungs- oder Stufen-Setter —
  der Bildschirm ruft nur `netz_leitung_lesen` und `netz_leitung_entscheiden` (Bank prüft die Quelle).
- **Keine uuid**: die Leseantwort enthält keine uuid-Form — Personen als „ich“ / Rolle / „andere“, Empfänger als Anzahl,
  Aktionen und Schritte als **Jeton** `pt_` + 12 hex (`netz_zwilling_pseudo(id, Salz)`), `anlass` / `signal` /
  `ablauf_id` / `funktion_id` durch `netz_zwilling_pseudo` mit demselben Salz. Das Salz ist **je lesender Person stabil**
  (`'netz_leitung:' || auth.uid()`): der gelesene Jeton ist der, den die Entscheidung wiedererkennt; der Jeton einer anderen
  Person gilt nicht (22023). Der Client maskiert jede uuid-Form zusätzlich.

## Warum ein Wrapper statt `netz_motor_entscheiden` direkt
(a) Der neue Schlüssel muss alles abschalten können (AUS = 55000, nichts gelesen, nichts geschrieben), ohne die gesetzte RPC
anzufassen; (b) der Bildschirm sieht keine uuid, kann also nur über den Jeton entscheiden. `netz_leitung_entscheiden` findet
die eine nicht simulierte Aktion zum Jeton und ruft **`netz_motor_entscheiden(id, wahl)` unverändert** auf (001600).

## Objekte
Neu (keine Tabelle, keine Spalte, keine bestehende Funktion neu definiert; weiterhin **28** Funktionen `netz_motor_%`):
`netz_leitung_entscheid_an()`, `netz_leitung_wer()`, `netz_leitung_person(text, uuid)` (service_role),
`netz_leitung_lesen()`, `netz_leitung_entscheiden(text, text)` (authenticated, service_role; nie anon). Alle SECURITY
DEFINER, `search_path = ''`.

## Einschalten (M3, nach GO)
```sql
update public.app_config set value = value || '{"netz:leitung_entscheid_1201": "an", "netz:leitung_bildschirm_1201": "an"}'::jsonb where key = 'read_from';
```
## Rücksprung
`value - 'netz:leitung_bildschirm_1201' - 'netz:leitung_entscheid_1201'` (nie DELETE): sofort AUS. Vollständig (nie
automatisch): Inverse 004200 — verweigert (55000), solange ein Schlüssel `netz:*` an ist; entfernt die fünf neuen Funktionen;
das Journal der getroffenen Entscheidungen bleibt. Reihenfolge: 004200 vor 004100 → 004000 → 003900 → …

## Bänke
- `src/lib/zwilling/__tests__/netz-leitung-entscheid-1201-pglite.test.js` (Server; UTC und Berlin; rot ohne 004200).
- `src/modules/tagesbericht/__tests__/netz-leitung.test.jsx` (Bildschirm), `…/netz-leitung-aus.test.jsx` (Client-Schlüssel
  AUS = gestern, Byte für Byte; ETAT-CIBLE).
