# Schalter `read_from["lesen:frische_15s"]` — eine Antwort darf 15 s lang wieder dienen

LOT FRAÎCHEUR (A.l-frische), 11.11.2026. Keine Migration, kein Edge, nur Client.
Fautes : PR-tl-l-02 (Kommunikation › Team, 18 `rpc/*` bei jedem Öffnen), PR-tl-l-03 (Kopf von `state:dokumente` bei der Anmeldung 3× in Folge gelesen).
Schicht : `src/lib/frische.js`. Bänke : `src/__tests__/l-frische-1111/`.

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard: AUS**) | wie bisher : jede Lesung geht zum Server ; der Kopf teilt nur die Lesung im Flug (a/l-storage). |
| `"an"` | die Regel unten gilt für die 20 Lese-Türen von `TEAM_LESER` (frische.js) und für den Kopf von `state:dokumente` (`sKopf`). |

Die Regel (Entscheidung von A) :
1. Eine Anfrage im Flug wird geteilt : gleicher Schlüssel, eine Anfrage.
2. Eine Antwort darf höchstens 15 s lang wieder dienen, in derselben Sitzung (Kontowechsel = alles vergessen ; der Schlüssel einer Tür trägt auch das Token).
3. Sie wird sofort vergessen :
   - bei einem Schreiben desselben Schlüssels (Kopf : Bus `aufSchreiben` und jede Schreibanfrage, die den Schlüssel nennt ; Türen : jede Schreibanfrage dieses Clients — RPC, Tabelle, Edge — vergisst alle Türen, beim Abgang und bei der Rückkehr) ;
   - bei einem Echtzeit-Ereignis dieses Schlüssels (`app_state_rt` mit Schlüssel → sein Kopf ; `tabellen_rt` und Broadcast → alle Türen) ;
   - bei der Rückkehr in den Vordergrund nach mehr als 15 s im Hintergrund.

Nur Antworten 2xx werden behalten ; ein Fehler, `null` beim Kopf (« weiß nicht ») wird nie behalten. Jeder Aufrufer bekommt seine eigene Kopie. Rechte ändern sich nicht : die Antwort gehört zum Token, das sie geholt hat.

## Gemessen (lokal, Build von Prod, Bankwelt, scripts/profils-1111/tl-l-rouges.rouge.mjs von M2.p-tl-l)

| | AUS | AN |
|---|---|---|
| PR-tl-l-03 Kopf `state:dokumente` bei der Anmeldung | 3 | 1 |
| PR-tl-l-02 Team wieder geöffnet (`rpc/*`) | 18 | 1 (`dispo_gruppe_seit_lesen` : neues Argument « seit », also neuer Schlüssel — richtig so) |

## Umlegen (zuerst Staging, dann Prod)

```sql
update public.app_config set value = value || '{"lesen:frische_15s":"an"}'::jsonb where key = 'read_from';
```

Der Client liest `read_from` alle 5 Minuten neu ; kein Deploy nötig.

## Zurück

```sql
update public.app_config set value = value - 'lesen:frische_15s' where key = 'read_from';
```

Was schon behalten ist, lebt höchstens 15 s weiter.

## Was man in Kauf nimmt

Eine Änderung eines ANDEREN Kontos, die weder Echtzeit noch eigenes Schreiben auslöst, erscheint höchstens 15 s später als heute.
