# Schalter `read_from["lesen:fehler_gnade"]` — ein vorübergehender Leseausfall wird erst einmal neu gelesen

TRAIN 37 (M2.s-chat37), 13.11.2026. Keine Migration, kein Edge, nur Client.
Aufnahme : Prod a5949920d9 (Train 35), Telefon Android, Chats, 13.11 03:01Z — Band « Quelle fehlt — Chat (6) — die Daten konnten nicht gelesen werden », während der Server gesund war (02:55–03:05Z : alle `rpc/kv_tabellen_lesen` und `kv_tabellen_lesen_versioniert` in 200, 0 Postgres-Fehler).
Ursache : eine Lesung des CLIENTS fällt beim Aufwachen (Abbruch, « Failed to fetch » Status 0, Leseborne 408 des Clients `storage.js#mitLeseFrist`) ; `navigator.onLine` bleibt wahr ; das Band blieb bis « Erneut laden ».
Schicht : `src/lib/leseFehler.js` (Regel), `src/lib/leseFehlerGnade.js` (Schalter und Wecker, geladen von `components/OfflineLeiste.jsx`).
Bank : `src/__tests__/s-chat37-1113/quelle-fehlt-gnade.test.jsx`.

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard: AUS**) | wie bisher : jeder Leseausfall (online, mit Profil) geht sofort ans Band. Bank ① grün vorher wie nachher. |
| `"an"` | ein **vorübergehender** Ausfall (kein HTTP-Status, `AbortError`, Client-408 mit `frist`) geht nicht sofort ans Band : nach 3 s (`GNADE_MS`) einmal neu gelesen — sofort, wenn die Seite sichtbar wird (`visibilitychange`, `pageshow`) oder das Netz zurückkommt (`online`). Versteckt oder offline : es wird gewartet. Gelingt die Neulesung : kein Band. Fällt sie wieder : das Band, sofort. |

Nie versteckt : 5xx, 4xx, Server-408, Ablehnung → sofort ans Band, auch mit `"an"` (Bank ④ ⑤). Die Schirme (`leseFehlerFuer`, `components/LeseFehler.jsx`) sehen den Ausfall in beiden Fällen sofort (K4-L-FEHLERTEXTE : ein Lesefehler ist keine leere Liste) ; nur das Band wartet. Der Hotfix 10.11 (vor dem Profil) bleibt vorrangig.

## Umlegen (zuerst Staging, dann Prod)

```sql
update public.app_config set value = value || '{"lesen:fehler_gnade":"an"}'::jsonb where key = 'read_from';
```

Der Client liest `read_from` alle 5 Minuten neu ; kein Deploy nötig. Wert, den der Code liest : `"an"` (`git grep "lesen:fehler_gnade"`).

## Sonde

`select value->>'lesen:fehler_gnade' as v from public.app_config where key='read_from';` → vorher `null`, nachher `an`.

## Zurück

```sql
update public.app_config set value = value - 'lesen:fehler_gnade' where key = 'read_from';
```
