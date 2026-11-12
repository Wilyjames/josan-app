# Schalter `verlauf:lohn_verdeckt` — Runbook

Stand 12.11.2026, Migration **20261112431350** (Nummer von A.mig), Lot verlauf-lohn-verdeckt (M2.smart-f4).
Entscheidung des Inhabers (12.11, 16:5xZ), auf alle Rollen ohne `lohn.betraege_lesen` erweitert (M2, 17:04Z).
**Nur der Deploy-Agent schaltet.** Erst Staging `S`, dann Prod `P`. Standard: **AUS** (Schlüssel fehlt).

## Was der Schalter schließt

Im Verlauf (`event_log`) sind **Lohn-Einträge** nur noch für Konten **mit** `lohn.betraege_lesen` lesbar, also Administrator, Geschäftsführung und Lohn. Eine **MA-Sitzung** behält ihre eigenen Einträge unverändert. Alle anderen behalten den Rest des Verlaufs unverändert.

**Lohn-Eintrag** (Prädikat von M2):

```
((ref_text || tabelle) ~* 'lohn' OR domaene ~* 'lohn' OR typ like 'lohn%'
 OR tabelle = 'buero_konditionen')          -- Fixgehalt = Lohn (M2, 17:36Z)
```

ausgenommen:
- `tabelle` app_config, role_permissions, rechte_katalog, app_state_ma_schreibregel (Fehltreffer über Schlüssel- oder Rechtenamen);
- `domaene` notifications (Glocke: Titel, Typ, Empfänger, kein Betrag).

Gemessen (PGlite, Produktionsrechte, FILE-35 v3 + 431220 + 431350). Wer liest Lohn-Einträge:

| Konto | AUS | AN |
|---|---|---|
| Administrator, Geschäftsführung | Tabelle + 4 RPC | gleich |
| Lohn | 4 RPC | gleich |
| Teamleiter, QM | Tabelle + 4 RPC | — |
| Einsatzleiter | 4 RPC (Domäne `lohn` über `lohn.select` in `rollenrechte-produktion.json` vom 03.11.; laut M2 hat die Prod das Recht nicht mehr) | — |
| die 10 anderen Dispo-Rollen | — | — |
| MA (eigene Einträge) | `verlauf_seite` | gleich |

Wege:
- `event_log` direkt: zusätzliche Policy `event_log_lohn`, RESTRICTIVE, auf der Tabelle und jeder Partition;
- die SECURITY-DEFINER-RPC `verlauf_seite`, `verlauf_zu_refs`, `verlauf_richtigstellungen`, `verlauf_nutzung`: eine Klausel an jeder Lesung `x.quelle_key = 'verlauf'`;
- `verlauf_seite_brut` (431200) ruft `verlauf_seite` auf und erbt die Klausel.

Kein Recht wird geändert, keine Daten werden geschrieben.

## Reihenfolge

1. **Migration 431350** einspielen. Sie legt nur neue Funktionen an. Ohne Schalter bleiben **alle bestehenden Körper und Policies Wort für Wort** (Bank ①: `anwenden()` meldet `aus : `).
2. **Staging, Schalter an, dann anwenden**:
   ```sql
   update public.app_config set value = value || '{"verlauf:lohn_verdeckt":"an"}'::jsonb where key = 'read_from';
   select public.verlauf_lohn_maske_anwenden();   -- meldet: an : +policy …, +event_log_partition_anlegen, +verlauf_…
   ```
   Prüfen:
   - als Teamleiter den Verlauf öffnen: keine Zeile der Domäne Lohn;
   - als Lohn den Verlauf öffnen: alle Zeilen der Domäne Lohn;
   - direkt als Teamleiter: `select count(*) from event_log where domaene = 'lohn'` → 0.
3. **Prod**: Schritt 1, dann mit dem OK des Inhabers Schritt 2.

## Zurück (exakt)

```sql
update public.app_config set value = value - 'verlauf:lohn_verdeckt' where key = 'read_from';
select public.verlauf_lohn_maske_anwenden();   -- meldet: aus : -policy …, -… ; Körper und Policies wie vorher (md5 gleich, Bank ⑥/⑦)
```
Ohne den zweiten Aufruf bleibt die Klausel stehen, lässt aber alles durch (`verlauf_lohn_frei()` = wahr).

## Kosten

Gemessen auf 176 000 Zeilen, Median von 5 (Bank `verlauf-lohn-kosten-pglite`):

| Lesung | AUS | AN |
|---|---|---|
| `verlauf_seite`, Teamleiter | 17,5 ms | 18,3 ms |
| `verlauf_seite`, GF | 9,8 ms | 11,2 ms |
| direkte Lesung über 30 Tage | 5,29 s | 5,04 s |

- Die direkte Lesung ist schon unter AUS langsam: die bestehenden Masken rufen je Zeile eine Funktion auf (`verlauf_direkt_verdeckt`, `verlauf_med_verdeckt`). Das ist nicht neu.
- 431350 liest das Recht **einmal je Abfrage** (InitPlan). Das Prädikat steht inline; es wird keine Funktion je Zeile aufgerufen.

## Offen

- **G10** (20261111429910, `verlauf.lohn_maske_serveur`, nicht gesetzt): durch 431350 abgedeckt. Die Audit-Zeile `buero_konditionen` (Fixgehalt) steht im Prädikat. Unter AN zeigt keine Zeile mehr einem Konto ohne `lohn.betraege_lesen` ein Fixgehalt (Bank ⑨). G10 wird laut M2 archiviert und nie gesetzt.
- `monatsabschluesse` (Audit) fällt nicht unter das Prädikat. In Prod hat die Tabelle 0 Zeilen (M2).
- **Bank**: `src/__tests__/m2-verlauf-lohn-1112/`. Mit `AUDIT_DF_DIR=<FILE-35 v3 + 431220>` spielt sie den 35 ganz, dann 431350.
  Mit zusätzlich `VL_OHNE_431350=1` spielt sie denselben 35 **ohne** 431350: rot sind ① ③ ④ ⑥ ⑦ ⑧ ⑨ (Teamleiter, QM, Einsatzleiter lesen Lohn und Fixgehalt), grün bleiben ② ⑤.
