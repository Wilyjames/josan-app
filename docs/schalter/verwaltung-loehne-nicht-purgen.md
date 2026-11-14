# Schalter `read_from["verwaltung:loehne_nicht_purgen"]` — die Verwaltung entfernt die Lohnfelder nicht mehr aus dem Blob (VW-15)

M2.s-noms37, 14.11.2026. Keine Migration. Nur Frontend.
Code : `src/lib/lohnsaetze.js` (Zeile 661 und `blobLohnBewahren` am Dateiende).
Bank : `src/lib/__tests__/vw15-stundensaetze-nach-fiche-aenderung.test.js` (ohne den Fix rot, mit dem Fix grün — 8 Fälle).

## Der Befund (TRAIN-42 l.110)

« Taux « Std. » effacés après une modification des fiches par la Verwaltung » (ORDRES-LOT-19, Simulation KW46).

Zwei Entscheidungen, jede für sich richtig, stoßen auf EINEM Profil zusammen :

| Seite | Regel | Beleg |
|---|---|---|
| Client | Der Blob geht IMMER durch `ohneLohnTeil` : die vier Lohnfelder fliegen raus (Fehler n°370, Geste 4). | `lohnsaetze.js:661` ; zwei Bänke verlangen es (`n370-die-loehne-hinter-dem-schloss`, `agenten-rollen-lohnsaetze-am-netz`) |
| Server | Wer kein `config.write` hat, darf `loehne` NICHT entfernen → `42501`. | Projektion `"loehne":{"g":"-"}` (20261028020400), gemessen unter echtem Postgres : `p059-1-lohn-darf-blob-ein-pglite` ③ |

Die Verwaltung sieht den Lohn nicht (Wächter ①), schreibt also `state:lohnsaetze` nie. Solange der Produktions-Blob noch `loehne` trägt, geht JEDE Stammdaten-Speicherung der Verwaltung mit einem Entzug los, den der Server ablehnt. Und solange die Übernahme nicht gelaufen ist, ist der Blob der EINZIGE Träger der Sätze.

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles außer `"an"` (**Standard: AUS**) | Genau wie heute : der Blob wird wie bisher ohne die Lohnfelder abgelegt. Nichts ändert sich. |
| `"an"` | Ein Profil, das die Lohnschlüssel NICHT schreibt (`lohnWeg` falsch), entfernt die Lohnfelder auch nicht aus dem Blob : es legt sie unverändert wieder hin. |

Drei Grenzen, in der Bank festgehalten :

* Der Wert kommt aus `letzterBlob` — aus dem, was der Speicher schon trug —, **nie aus `sd`**. Die Verwaltung kann auf diesem Weg also weder einen Satz hinzufügen noch einen ändern (Fall ⑥) ; n°370 wird nicht wieder geöffnet.
* Ohne vorherige Lesung (`letzterBlob === null`) wird geschrieben wie bisher : es wird nicht geraten (Fall ⑧).
* Das Aufräumen des Blobs bleibt die Geste derer, denen der Server sie erlaubt : `chefin`, `master` und `lohn` unter `stammdaten.loehne_entfernen_lohn` (Fall ⑦).

## Was dieser Schalter WIDERSPRICHT — eingeschaltet

Ein bestehender Banksatz sagt wörtlich : « un blob hérité se nettoie donc à la première sauvegarde de N'IMPORTE QUI — ici la Verwaltung » (`src/__tests__/agenten-rollen-lohnsaetze-am-netz.test.js`). AUS bleibt diese Bank grün. EIN widerspricht ihr. **Einschalten ist daher eine Entscheidung des Inhabers, kein Hotfix** — keine Zeile dieser Bank wurde angefasst.

## Umlegen (A, nach dem Beweis)

`read_from["verwaltung:loehne_nicht_purgen"] = "an"` in `app_config`. Der Cache liest alle 5 Minuten neu ; kein Deploy nötig. Lokaler Test : `v2:read_from` im Browser.

```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"verwaltung:loehne_nicht_purgen":"an"}'::jsonb where key = 'read_from';
```

## Zurück

Wert entfernen (oder auf etwas anderes als `"an"` setzen). Schon geschriebene Blobs bleiben, wie sie sind ; das nächste berechtigte Profil räumt sie auf wie bisher.
