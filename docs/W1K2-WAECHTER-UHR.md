# W1K.2 — Glocken ohne offenen Browser: die Uhr der Wächter

**Entscheid des Inhabers (QCM 30.10.2026, ID W1K.2):**
« Cloches automatiques sans navigateur ouvert » → **« a) Oui, tâche serveur
(1–2 jours de travail) »**.

Gebaut im QCM-Los **LOS-N2** (Zweig `feat/qcm-los-n2`), Migration
`supabase/migrations/20261031122000_w1k2_waechter_uhr.sql`.

## Der Befund

RENDU 6523029536 (Punkt 2, `fix/w1k-waechter-gate`) hält fest:

> Die Glocken der Prüfung (Freigabe an den MA, Leerstand, Bedarf) entstehen
> jetzt nur noch, wenn ein Profil mit `schreiben.unterkunft` online ist. […]
> *Empfehlung:* eine Instanz als Cron oder Edge Function […], damit nichts von
> offenen Browsern abhängt. Dasselbe gilt für die Tankbeleg-Mahnung (10-M5).

Niemand am Schirm, keine Glocke. Die Mahnung vom Freitag liegt am Montag nicht
vor, und die Unterkunft-Prüfung läuft nur, solange jemand die Seite offen hat.

Dazu kommt Arbeit, die es im Depot **gibt** und die nie lief. Drei Aufgaben vom
17. und 18.07 planen sich selbst — aber nur, wenn `pg_cron` da ist. `pg_cron`
kam erst am 25.09 mit `20260925090100_push_kette_die_uhr.sql`, und jene
Migration sagt es ausdrücklich:

> « Les trois taches dormantes des migrations du 17 et du 18.07
> (event-log-partitionen, erinnerungen-verarbeiten, dokumente-ablauf) ne sont
> PAS rattrapees : deux d entre elles creent des avis, donc des pushes. Les
> planifier est une decision a part. »

Diese Entscheidung ist jetzt getroffen — vom Inhaber.

## Was diese Migration legt

| Objekt | Zweck |
|---|---|
| `public.waechter_uhr` | Eine Zeile: der Schalter `aktiv` (**false**), die geführten Familien `uebernommen` (**leer**) und der Puls. |
| `public.waechter_uhr_ticken()` | Der Lauf, alle 5 Minuten durch `pg_cron`. Schalter unten → `aus`, keine Zeile. |
| `public.waechter_uhr_stand()` | Was Browser und System-Health lesen: Booleans, Alter, Gründe. Keine Glocken-Zeile. |
| `cron.schedule('waechter-uhr', '*/5 * * * *')` | Der Takt. Er tickt ab sofort und rendet `aus`. |

**Angewendet ändert sie nichts am Verhalten.** Dasselbe Muster wie die Uhr des
Push: der Takt läuft, der Schalter ist unten, nichts geht hinaus.

Die drei Aufgaben, die der Tick fährt, sind die drei schlafenden:

1. `dokumente_ablauf_pruefen()` — J-30/J-7 der Dokumente, legt die Erinnerungen an;
2. `erinnerungen_verarbeiten()` — die Eskalation der Erinnerungen (Tankbeleg,
   Dokument-Ablauf, Bestätigung, Leistungsnachweis), Stufe 1 → 2 → 3;
3. `event_log_partitionen_vorbereiten(3)` — ohne sie hört das Journal eines
   Tages auf zu schreiben, und mit ihm jede Spur.

In dieser Reihenfolge: ① legt die Erinnerungen an, die ② eskaliert. Jede in
ihrem eigenen Block — eine, die wirft, hält die anderen nicht auf, ihr Grund
steht in `letzte_zahlen`. Eine Aufgabe, die es in dieser Welt nicht gibt, wird
als `fehlt` vermerkt und ist kein Fehler.

## Die Naht zum Browser: eine Familie, ein Besitzer

Die vier Glocken-Familien der beiden Wächter tragen deterministische
Kennungen, und **beide Seiten bauen dieselbe**:

| Familie (`uebernommen`) | Wächter im Browser | Kennung |
|---|---|---|
| `ks-beleg-mahnung` | `KraftstoffWaechter` | `ks-beleg-mahnung:<beleg>:<stufe>` |
| `uk-bedarf` | `UnterkunftWaechter` | `uk-bedarf:<leser>:<baustelle>` |
| `uk-leerstand` | `UnterkunftWaechter` | `uk-leerstand:<leser>:<unterkunft>` |
| `uk-freigabe` | `UnterkunftWaechter` | `uk-freigabe:<ma>:…` |

Liefen beide Seiten, stünde nicht nur dieselbe Mahnung zweimal da: `raeumeAuf`
entfernt, was **nicht in seinem** `soll` steht — also gerade das, was die
andere Seite eben gelegt hat. Zwei Besitzer einer Familie sind schlimmer als
keiner.

`waechter_uhr.uebernommen` ist darum die einzige Quelle darüber, wer führt.
`src/modules/notifications/waechterUhr.js` liest sie (höchstens alle 5 Minuten,
und **gar nicht**, solange die Glocken im Magazin statt in der Tabelle leben);
`KraftstoffWaechter` und `UnterkunftWaechter` fragen vor jedem Lauf und
schweigen für eine Familie, die der Server führt. Eine Tür, die nicht
antwortet, heißt immer „der Browser führt alles“.

**Heute ist `uebernommen` leer.** Dieses Los liefert die Übergabe, nicht die
Übergabe selbst: jeder Wächter läutet Zeile für Zeile wie zuvor.

## Wer den Schalter umlegt, und wann

Die **Deploy-Sitzung**, und erst in einer Welt, in der die Glocken in der
TABELLE leben (`v2:read_from = tables` für `notifications`). Im KV-Modus
schreibt der Browser nach `state:notifv2`; ein Server-Lauf, der in die Tabelle
schreibt, wäre dort ein zweiter Satz, den niemand liest.

```sql
-- ① die Uhr anlassen (die drei Server-Aufgaben laufen, keine Glocken-Familie
--    wechselt den Besitzer)
update public.waechter_uhr set aktiv = true, geaendert_am = now() where id = 1;

-- ② den Puls lesen
select public.waechter_uhr_stand();

-- ③ später, Familie für Familie, wenn ihre Regel auf dem Server steht:
update public.waechter_uhr
   set uebernommen = uebernommen || array['ks-beleg-mahnung'], geaendert_am = now()
 where id = 1;

-- Rückweg, jederzeit und ohne Verlust: der Browser übernimmt wieder.
update public.waechter_uhr set aktiv = false, uebernommen = '{}'::text[] where id = 1;
```

`uebernommen` nimmt nur die vier Namen oben an (`waechter_uhr_familien`): ein
Tippfehler würde eine Familie stumm schalten, die niemand führt — oder, schlimmer,
doppelt läuten lassen.

## Was noch fehlt (offen, mit Besitzer)

Die vier Familien sind heute **nicht** übernommen, weil ihre Regel im Browser
über das Magazin (`state:kraftstoff`, `state:unterkunft`) rechnet. Sie auf den
Server zu holen heißt, ihre Quelle serverseitig zu lesen — der Weg ist der
Tabellen-Umschalter der jeweiligen Domäne, nicht eine zweite Abschrift der Regel
in SQL. Eine Kopie, die abweicht, bliebe grün und wäre falsch.

Reihenfolge, wenn der Tabellen-Modus steht:

1. `ks-beleg-mahnung` — Quelle `kraftstoff_anfragen` / `kraftstoff_transaktionen`
   / `tankbelege` (existieren), Regel `kraftstoff/logic.js#tankbelegMahnungen`,
   Stufen 3/7/14. Die `erinnerungen`-Kette (`typ = 'tankbeleg'`) deckt dieselbe
   Sache ab: beim Umzug wird **eine** von beiden behalten, nicht beide.
2. `uk-leerstand` — Quelle `unterkunft_belegungen` / `unterkunft_vertraege`,
   Regel `unterkunft/logic.js#verschwendung`.
3. `uk-bedarf` — braucht zusätzlich den Plan (`schichten` / `zuweisungen`).
4. `uk-freigabe` — Quelle `unterkunft_entscheidungen`.

## Prüfungen

- `src/__tests__/qcm-los-n2/w1k2-waechter-uhr-pglite.test.js` — spielt die
  Migration unter PGlite: Schalter unten, Lauf, Teil-Fehler, fehlende Aufgabe,
  Familienliste, Türen, zweimal angewendet.
- `src/__tests__/qcm-los-n2/w1k2-waechter-stehen-still.test.js` — die Naht:
  die Regel, das Gedächtnis der Tür, und dass beide Wächter fragen, bevor sie
  läuten.
