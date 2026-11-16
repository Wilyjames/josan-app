# Schalter `read_from["verwaltung:pflicht_freigabe_glocke"]` — geprüftes Pflichtdokument meldet sich bei Dispo und Lohn

M1.ba-18, 14.11.2026. VW-02 / AV-22 (Audit M2 fix-verw-2, TF-183 ③④). Keine Migration.
Bank : `src/modules/verwaltung/__tests__/vw02-die-vier-freien-gesten.test.js` ③.
Ort der Regel : `src/modules/verwaltung/freigabeMelden.js`.

## Was der Schalter tut

`dokumentPruefen` läutet heute nur bei « unklar » / « ungueltig », und nur beim Träger. Wenn
die Verwaltung das erneuerte Pflichtdokument freigibt, das die Planung blockierte, wird der
Mensch wieder planbar — ohne dass die Einsatzleitung oder der Lohn davon erfahren.

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard : AUS**) | keine neue Glocke, überhaupt keine. |
| `"an"` | beim ÜBERGANG nach « geprueft » eines PFLICHT-Dokuments : zwei Glocken, `dispo:einsatzleiter` und `dispo:lohn`. |

Regeln, die auch unter AN gelten :
- nur der ÜBERGANG. Ein erneut unterschriebenes, schon « geprueft »-Urteil läutet nicht.
- nur `pflicht: true`.
- die Glocke NENNT DEN TYP NICHT (Art. 9 DSGVO, Nr. 403) : sie sagt, dass ein
  Pflichtdokument geprüft ist, und für wen. Der Name des Menschen steht drin, der des
  Dokumenttyps nie. Die Bank prüft das.
- die id ist deterministisch (`dok-freigabe:<dokId>:<empfänger>`) : eine Sache, eine Glocke,
  auch bei Wiederholung.

> Die eine Zeile in `repository.js` (Aufruf von `freigabeMeldungen` in `dokumentPruefen`) und
> die eine in `VerwaltungBereich.jsx` (`maName` mitgeben) sind in diesem Zug NOCH NICHT
> gesetzt — beide Dateien haben bereits andere Schreiber auf `m5/*`. Ohne sie ändert AN
> nichts.

## Vor dem Umlegen (nur lesend)

```sql
select value ->> 'verwaltung:pflicht_freigabe_glocke' from public.app_config where key = 'read_from';
-- Wie viele Glocken sind zu erwarten : Pflichtdokumente, die auf Prüfung warten
select count(*) from public.app_state where key = 'state:verwaltung';
```

## Umlegen (Geste von A, nach Zustimmung des Inhabers)

```sql
update public.app_config set value = value || '{"verwaltung:pflicht_freigabe_glocke": "an"}'::jsonb where key = 'read_from';
```
Danach in der App (Staging) : ein Pflichtdokument auf « geprüft » setzen — Einsatzleitung und
Lohn müssen je eine Glocke bekommen, ohne den Namen des Dokumenttyps.

## Zurück (sofort)

```sql
update public.app_config set value = value - 'verwaltung:pflicht_freigabe_glocke' where key = 'read_from';
```
