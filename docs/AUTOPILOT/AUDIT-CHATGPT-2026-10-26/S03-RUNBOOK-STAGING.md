# S03 · Schreib-Quittung: Staging-Test und Aktivierung (Runbook)

K3-GPT-S03, 30.10.2026 (Koordinator #20 6517875601, Punkt 2). Zweig `prep/s03-schreib-quittung`, Basis `ad11ace5f`.

**Wer was tut:**
- Den Staging-Test fährt der **Deploy**.
- Prod schaltet **nur der Deploy**, mit eigenem OK des Inhabers.
- K3-GPT-S03 hat keinen Schalter umgelegt, weder auf Staging noch auf Prod.

## 1. Wie der Schalter wirkt

| Teil | Ort | Wirkung |
|---|---|---|
| Schalter | `src/lib/storage.js` `schreibQuittungAn()` | AN, wenn localStorage `v2:schreib_quittung` = `"1"` ist **oder** app_config `schreib_quittung` = `"an"` (und das Gerät nicht lokal `"0"` hat). `"aus"` in app_config bremst **alle**, auch ein lokales `"1"`. Ohne Zeile gilt nur der lokale Schalter. **Standard: AUS.** |
| Team-Lesung | `src/data/backendFlag.js` | Eine Lesung von app_config (`read_from`, `kv_spiegel`, `kollision_spur`, `schreib_quittung`) beim Start und danach alle 5 min. |
| Intention | `storage.js` `ausstandMerken` | Bei Schalter AN bekommt jede Saisie in der Warteschlange eine UUID. Dieselbe Saisie behält dieselbe UUID. |
| Kopf | `src/supabase.js` `intentKlient` | `x-schreib-intent: <uuid>` geht an `insert`, `update` und `upsert` auf `app_state`, **und** an `rpc app_state_eigen_schreiben` (Schreibung in Part). |
| Quittung | Migration `20261030400100`, `trg_97_schreib_quittung` | AFTER INSERT/UPDATE auf `app_state`. Die Quittung entsteht in **derselben Transaktion**: Sie existiert genau dann, wenn die Schreibung gilt. Ohne Kopf, mit kaputtem Kopf oder ohne `auth.uid()` passiert nichts, und die Schreibung scheitert nie daran. |
| Frage | `rpc schreib_quittung(p_intent)` | Antwortet nur dem eigenen Konto (RLS). anon darf sie nicht aufrufen. Quittungen werden nach einem Tag gelöscht. |
| Rejeu | `storage.js` `quittungErledigt` | Vor dem Rejeu fragt der Client: „angekommen?“ Bei Ja übernimmt er die Version und es gibt **keinen** Rejeu gegen die eigene Schreibung. Bei Nein oder ohne Antwort läuft der Rejeu wie bisher. |
| CORS | Supabase-API-Gateway (PostgREST) | Der Kopf geht an `/rest/v1/app_state` und `/rest/v1/rpc/…`, **nicht** an eine Edge-Funktion. Die festen Listen in `supabase/functions/*/index.ts` (`authorization, x-client-info, apikey, content-type`) spielen keine Rolle. Entscheidend ist der Preflight des Gateways. |
| Wachen | `app_state_schreibrechte_garde_trg`, `trg_10_dokumentregel_wache`, RLS `app_state_schreibbar` | BEFORE- und RLS-Wachen weisen ab, bevor trg_97 läuft: abgewiesen heißt keine Quittung. Bei einem CAS mit veralteter Version (0 Zeilen) läuft kein Trigger, also gibt es keine Quittung. |

**Zwei Lücken, auf diesem Zweig geschlossen** (Bank vorher rot, nachher grün):
1. **Kein Team-Schalter.** Die Migration nennt app_config `schreib_quittung`, der Client las aber nur localStorage. Der Deploy konnte also weder für alle einschalten noch für alle zurückschalten. Jetzt liest der Client `"an"` und `"aus"` aus app_config. Ohne Zeile verhält er sich wie bisher.
2. **Schreibung in Part ohne Kopf.** Ein Beispiel ist der Mitarbeiter auf `state:fuelreq` über `app_state_eigen_schreiben`. Für diese Schreibungen gab es nie eine Quittung. Jetzt trägt auch dieser rpc den Kopf.

Rechte: **kein** neues Recht. Es wird kein `role_permissions` berührt und kein Recht im Code festgelegt. Der Schalter in app_config wird mit dem bestehenden Recht `config.write` gesetzt.

## 2. Vorbedingungen (alles lesend)

1. Auf Staging ist die Migration `20261030400100` eingespielt:
   `select to_regclass('public.schreib_quittungen'), (select count(*) from pg_trigger where tgname = 'trg_97_schreib_quittung');` liefert `schreib_quittungen | 1`.
2. Für die Browser-Proben (Schritte 4 bis 6) läuft auf Staging ein Build mit diesem Zweig, also nach dem Train. Das Skript in Schritt 2 braucht keinen Build.
3. Der Ist-Stand ist notiert: `select value from public.app_config where key = 'schreib_quittung';`. Erwartet: keine Zeile.
4. Es gibt 16 Staging-Testkonten, eine je Rolle (master, chefin, teamleiter, einsatzleiter, unterkunft, fahrgemeinschaft, statistiker, kraftstoff, fuhrpark, verwaltung, lohn, material, lnb, projektmanager, qm, mitarbeiter), dazu den Staging-anon-Schlüssel. Beides nur aus der Umgebung, nie in eine Datei oder ein Log.
5. `state:lohnsaetze` existiert auf Staging, für den Wache-Test W2. Fehlt er, überspringt das Skript W2 und legt nichts an.

## 3. Ablauf

**Schritt 1: Plan (ohne Flag)**

```
node scripts/s03/schreib-quittung-staging.mjs
```

Ohne `--schreiben` (oder mit `--trocken`) zeigt das Skript **nur den Plan**, ohne Netz, auch wenn alle Variablen gesetzt sind. Mit `S03_ZIEL_REF=<Prod-Ref>` gibt es Ausgang 2 und ruft nichts auf.

**Schritt 2: Server-Ebene, unabhängig vom Schalter**

```
S03_ZIEL_REF=sbiwnyrmfroabvnbjslj SUPABASE_ANON_KEY=… \
S03_MASTER_EMAIL=… S03_MASTER_PASSWORT=… …   (16 Rollen) \
  node scripts/s03/schreib-quittung-staging.mjs --schreiben
```

Geschrieben wird **nur mit `--schreiben`**. Das Skript spricht PostgREST so, wie der Client es bei Schalter AN tut (mit Kopf) und bei Schalter AUS (ohne Kopf). Erwartet wird Ausgang **0** mit 115 grünen Zeilen bei 16 Rollen. Je Rolle:

| Stufe | Schreibweg | Erwartete Quittung |
|---|---|---|
| R | INSERT `file:s03probe-<lauf>-<rolle>` v1, mit Kopf | `angekommen: true`, Schlüssel, Version 1 |
| R | PATCH mit CAS v1→v2, mit Kopf | `angekommen: true`, Version 2 |
| W1 | PATCH mit veralteter Version, mit Kopf | 0 Zeilen, **keine** Quittung (CAS-Wache) |
| W2 | INSERT auf den bestehenden `state:lohnsaetze`, mit Kopf | **nie** geschrieben: 403 (RLS, ohne Recht) oder 409 (besteht, mit Recht), **keine** Quittung. Auf der Bank: 409 bei master, chefin und lohn, 403 bei den 13 anderen. Auf Staging zählen die dort eingestellten Rechte; das Skript legt keine Rolle fest. |
| W3 | Die vorige Rolle fragt nach der Intention dieser Rolle | `angekommen: false` (RLS). Am Ende: anon wird abgewiesen. |
| W4 | PATCH mit `x-schreib-intent: kaputt` | Die Schreibung gilt (1 Zeile), die Zahl der Quittungen bleibt gleich. |
| A | PATCH v3→v4 **ohne** Kopf (Rückweg) | Die Schreibung gilt wie heute (v4), die Zahl der eigenen Quittungen bleibt gleich: **Parität**. |
| C | OPTIONS `/rest/v1/app_state` mit Origin der Staging-App und `Access-Control-Request-Headers` inklusive `x-schreib-intent` | 2xx, allow-origin `*` oder die Origin, allow-headers enthält `x-schreib-intent` (oder `*`) |

Ausgänge:
- **0**: grün.
- **1**: Angaben fehlen. Ohne `S03_ZIEL_REF` greift zuerst Ausgang 2.
- **2**: Ziel ist nicht Staging.
- **3**: Der CORS-Preflight lässt den Kopf nicht zu. **STOPP, nicht einschalten.** Mit Schalter AN fiele jede Schreibung im Browser aus und bliebe in der Warteschlange. Das Skript schreibt in diesem Fall nichts.
- **4**: Quittung oder Wache falsch.
- **5**: Der Rückweg weicht ab.
- **6**: Die Migration fehlt oder die Anmeldung scheitert.

Spuren: Jeder Lauf hinterlässt 16 Datei-Zeilen `file:s03probe-<lauf>-<rolle>` ohne Verweis. Das ist die einzige frische Schlüsselart, die auch das Mitarbeiterkonto anlegen darf. Das Skript löscht nichts. Die Quittungen verfallen nach einem Tag. Zählung und Aufräumen: Schritt 8.

**Schritt 3: Schalter AN auf Staging (Deploy)**, nur nach Ausgang 0:

```sql
insert into public.app_config (key, value) values ('schreib_quittung', '"an"'::jsonb)
  on conflict (key) do update set value = excluded.value;
```

Die Clients übernehmen den Schalter beim nächsten Start oder spätestens nach 5 min.

**Schritt 4: Browser-Probe, mindestens master und mitarbeiter**
1. Staging-App neu laden, eine Saisie speichern.
2. In DevTools › Netzwerk trägt der PATCH oder POST auf `app_state` den Kopf `x-schreib-intent`. Die Konsole zeigt **keinen** CORS-Fehler. Die Warteschlange ist leer (Band ohne „ausstehend“).
3. Mitarbeiter: eine Schreibung in Part, zum Beispiel einen Tankbeleg einreichen. `rpc/app_state_eigen_schreiben` trägt den Kopf.
4. Lesend: `select key, version, am from public.schreib_quittungen where profil = '<uid>' order by am desc limit 5;` zeigt die Schreibungen der Probe.

**Schritt 5 (optional): Antwort verloren**
1. In DevTools den Netzwerk-Modus „Offline“ einschalten, **sobald** der PATCH abgeschickt ist.
2. Wieder online gehen.
3. Erwartet: Der Rejeu fragt `rpc/schreib_quittung`, die Antwort ist `angekommen: true`, es folgt kein zweiter PATCH und keine „Kollision“.

**Schritt 6: Rückweg (Schalter AUS)**

```sql
update public.app_config set value = '"aus"'::jsonb where key = 'schreib_quittung';
```

1. App neu laden. Eine Saisie trägt **keinen** Kopf und es kommt keine Frage an `schreib_quittung`. Die Schreibung gilt wie vorher. Die Quittungen des Kontos bleiben in der Zahl gleich.
2. Saisies, die schon eine Intention in der Warteschlange tragen, laufen ohne Kopf und ohne Frage weiter: der Weg von heute.
3. `"aus"` bremst auch Geräte mit lokalem `"1"`.

**Schritt 7: Endstand.** Den in Abschnitt 2, Punkt 3 notierten Ist-Stand wiederherstellen. Gab es keine Zeile, dann `delete from public.app_config where key = 'schreib_quittung';`, das ist Sache des Deploy. Danach `node scripts/s03/schreib-quittung-staging.mjs --schreiben` noch einmal: Ausgang 0.

**Schritt 8: Spuren zählen und aufräumen (Deploy, nur Staging)**

Zählen (lesend). Erwartet: 16 je Lauf.

```sql
select count(*) from public.app_state where key like 'file:s03probe-%';
```

Aufräumen, Sache des Deploy und nur auf Staging. Das löscht ausschließlich die Prüfzeilen der Läufe:

```sql
delete from public.app_state where key like 'file:s03probe-%';
```

Danach ergibt die Zählung 0. Andere Schlüssel sind nicht betroffen.

## 4. Prod (nur der Deploy, mit eigenem OK des Inhabers)

- Vorher (nur lesend): Migration vorhanden, siehe Abschnitt 2, Punkt 1. Dazu der CORS-Preflight gegen die Prod-REST-URL mit der Prod-Origin, der Befehl steht unten.
- **Lässt der Prod-Preflight `x-schreib-intent` nicht zu** (allow-headers ohne den Kopf und ohne `*`): **STOPP, nicht einschalten.**
- Das Skript verweigert die Prod-Ref (Ausgang 2). Auf Prod wird nichts zum Test geschrieben.
- Einschalten: dasselbe SQL wie in Schritt 3.
- Not-Aus: das SQL aus Schritt 6 (`"aus"`). Es wirkt spätestens nach 5 min oder beim nächsten Neuladen, für alle Geräte.

```
curl -si -X OPTIONS "https://<ref>.supabase.co/rest/v1/app_state?key=eq.x" \
  -H "Origin: <App-Origin>" -H "Access-Control-Request-Method: PATCH" \
  -H "Access-Control-Request-Headers: accept-profile,apikey,authorization,content-profile,content-type,prefer,x-client-info,x-schreib-intent" \
  | grep -i '^access-control-allow'
```

## 5. Rollback

1. **Schalter:** `"aus"` (Schritt 6). Das reicht immer: Ohne Kopf passiert in trg_97 nichts.
2. **Code:** Ohne app_config-Zeile und ohne lokales `"1"` verhält sich der Client wie vor diesem Zweig.
3. **Datenbank:** Nur falls ausdrücklich gewollt, steht das Rollback-SQL im Kopf der Migration `20261030400100` (drop trigger, drop functions, drop table). Eine eingespielte Migration wird nicht geändert.

## 6. Bänke

| Bank | Inhalt | ohne Fix | mit Fix |
|---|---|---|---|
| `src/__tests__/s03/s03-schreib-quittung-aktivierung.test.js` | Team-Schalter, Part-Schreibung, AUS | 5 rot / 6 | 6/6 |
| `src/__tests__/s03/s03-schreib-quittung-16-rollen-pglite.test.js` | Das Staging-Skript gegen PGlite mit allen Migrationen: Sperren, ohne `--schreiben` kein Aufruf, CORS-Urteil, 16 Rollen, Wachen, Rückweg, ohne Migration (Ausgang 6), Part-Schreibung des Mitarbeiters | rot (das Skript fehlt) | 9/9 |
| `src/lib/__tests__/ext33-s03-schreib-quittung.test.js` | Vorhandene Bank | 4/4 | 4/4 |
