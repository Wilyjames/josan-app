# Schalter `read_from["dokumente:umlauf_natur"]` — Umlauf-Teile von state:dokumente : nur « korrektur_angefordert »

M3.ln-ordre, 12.11.2026. Fuite de droits v_umlauf (VERDICT M2 …5wsq ; lecture chef-serveur-2 …caxc).
Migrations `20261112432100_ln_ordre_umlauf_natur.sql` (①) puis `20261112432110_ln_ordre_w6_porte_ln.sql` (② W6) — numéros A.mig …grz4, train 36.
Bank : `src/__tests__/ln-ordre-1112/umlauf-natur-pglite.test.js`.

## Was der Schalter tut

Ort : `public.app_config`, `key = 'read_from'`, Eintrag `"dokumente:umlauf_natur"` (Wert **`"ein"`**, Form « schalter » von 20261111429305).
Betroffen : die Teile `empfang`, `dokument-senden`, `dokument_archivieren`, `qm_freigabe` von `state:dokumente`, nur `teile.entscheidungen`.

| | AUS (**Standard**) = heute | `"ein"` |
|---|---|---|
| ein Leser (nur dateien.select / dokument-senden / qm_freigabe) hängt `angenommen`, `freigabe`, `zuordnung` an | geht durch (Fuite) | 42501 |
| Empfänger fordert Korrektur an (`korrektur_angefordert`, anfrageArt feld/kunde/papier) | geht | geht |
| Korrektur « manager » über diese Teile (statt Part `dateien`) | geht (Fuite) | 42501 |
| Versenden, Archivieren, QM-Erfassung, Unterschreiben, Zurück an den Manager | geht | geht (gleich) |
| Part `dateien` (Manager : annehmen, freigeben, zuordnen) | unberührt | unberührt |
| Mitarbeiter (trg_15) | unberührt | unberührt |

**Restrisiko (benannt)** : `zustand → unterschrieben` über `empfang` bleibt offen (das Unterschreiben des Empfängers braucht es). Ein Leser kann ein gesendetes Dokument ohne Unterschrift einfrieren. Eigene Server-Tür nötig — nicht hier.

## Umlegen

```sql
update public.app_config set value = value || '{"dokumente:umlauf_natur": "ein"}'::jsonb where key = 'read_from';
```

## Zurück (sofort)

```sql
update public.app_config set value = value - 'dokumente:umlauf_natur' where key = 'read_from';
```

## Rollback ganz (heutige Regel)

```sql
update public.app_state_teilrecht set regel = jsonb_set(regel, '{fremd,teile,entscheidungen}', '{"form":"anhaengen"}')
 where grundschluessel = 'state:dokumente' and bereich in ('empfang','dokument-senden','dokument_archivieren','qm_freigabe')
   and regel #>> '{fremd,teile,entscheidungen,schalter}' = 'dokumente:umlauf_natur';
```

## Frage an den Eigentümer

Einschalten am Morgen nach dem Express ? Kein Bildschirm verliert eine Geste (Bank : 17 Profile, AUS = EIN für jede legitime Geste).

---

# Zweiter Schalter in derselben Migration : `read_from["ln:ordre_entscheid_ln"]` (W6)

Derselbe Schlüssel schaltet den Bildschirm W6 (`src/modules/ln/lnOrdre.js` liest « an » oder « ein ») und die Base. Wert **`"ein"`**.
Nur Dokumente mit `vorlage` « LNW-… ». Unabhängig von `dokumente:umlauf_natur` — aber erst BEIDE zusammen schließen « Annehmen nur mit ln » ganz (sonst bleibt die Fuite über die Umlauf-Teile).

| | AUS (**Standard**) | `"ein"` |
|---|---|---|
| Annehmen / Korrektur (manager) auf einem LN | Part `dateien` (9 Profile mit schreiben.dateien) | neue Part `ln` : administrator, geschaeftsfuehrung, ln_manager, einsatzleiter |
| Zuordnung, Freigabe auf einem LN | Part `dateien` | gleich |
| Dokumente ohne LNW- | — | gleich |

Verlieren (Prod) : teamleiter, verwaltung, lohn, kraftstoff, fuhrpark — Annehmen und Korrektur (manager) auf einem LN.

```sql
update public.app_config set value = value || '{"ln:ordre_entscheid_ln": "ein"}'::jsonb where key = 'read_from';   -- umlegen
update public.app_config set value = value - 'ln:ordre_entscheid_ln' where key = 'read_from';                      -- zurück
```
Rollback ganz : die `-- RB|`-Zeilen der Migration (Bank ⑤ prüft : danach md5 der Regeln = Base ohne Migration).
