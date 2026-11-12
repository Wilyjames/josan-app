# Schalter `read_from["dokumente:umlauf_natur"]` — Umlauf-Teile von state:dokumente : nur « korrektur_angefordert »

M3.ln-ordre, 12.11.2026. Fuite de droits v_umlauf (VERDICT M2 …5wsq ; lecture chef-serveur-2 …caxc).
Migration `20261112990100_ln_ordre_umlauf_natur.sql` (NUMÉRO PROVISOIRE, demandé à A.mig).
Bank : `src/__tests__/ln-ordre-1112/umlauf-natur-pglite.test.js`.

## Was der Schalter tut

Ort : `public.app_config`, `key = 'read_from'`, Eintrag `"dokumente:umlauf_natur"` (Wert **`"ein"`**, Form « schalter » von 20261111429305).
Betroffen : die Teile `empfang`, `dokument-senden`, `dokument_archivieren`, `qm_freigabe` von `state:dokumente`, nur `teile.entscheidungen`.

| | AUS (**Standard**) = heute | `"ein"` |
|---|---|---|
| ein Leser (nur dateien.select / dokument-senden / qm_freigabe) hängt `angenommen`, `freigabe`, `zuordnung` an | geht durch (Fuite) | 42501 |
| Empfänger fordert Korrektur an (`korrektur_angefordert`) | geht | geht |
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
