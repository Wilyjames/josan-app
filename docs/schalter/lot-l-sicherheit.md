# Runbook · LOT L (Sicherheit, 11.11.2026) — vier Migrationen, ein Schalter

Bänke: `src/__tests__/lot-l-sicherheit/` (PGlite; `LOTL_OHNE=1` spielt sie ohne die jeweilige Migration = rot).

## Reihenfolge

Code in Produktion (nur `supabase/functions/admin-accounts` ist betroffen: Edge Function neu ausrollen) → Migrationen
Staging → Migrationen Produktion, in Nummernfolge. Der Client ändert sich nicht und verträgt jeden Zwischenstand.

| Migration | Was | Sofort wirksam | Rückweg |
|---|---|---|---|
| `20261111111000` | RLS `sakra_kanal_nachrichten_select`, `ln_anfrage_mahnungen_select`: die beurteilte Zeile wird benannt; Richter `sakra_kanal_hat_empfaenger` | ja | die zwei Policies aus `20260912160000` neu anlegen |
| `20261111111100` | Trigger `trg_03_aenderung_schutz` auf `nachrichten`: direkte Client-Änderung nur an der eigenen Nachricht | ja | `drop trigger trg_03_aenderung_schutz on public.nachrichten;` |
| `20261111111200` | `ln_einreichen`, `tankbeleg_einreichen`: „der Server“ = kein Nutzer (`auth.uid()` null) | ja | die Körper aus `20260724250000` neu anlegen |
| `20261111111300` | `state:monatsabschluss`: Teil „ma“ = nur der Status | ja | `update public.app_state_eigen_spec set spec = spec - 'ma' where grundschluessel = 'state:monatsabschluss';` |

## Schalter `ln_einreichen_streng` (AUS = Standard, kein Eintrag)

AUS: ein Büro-Konto ohne Mitarbeiter-Akte und ohne `ln.bearbeiten` reicht einen LN **ohne Sakra** weiter ein — wie heute.
EIN: nur der Sakra des LN (oder `ln.bearbeiten`) reicht ein; ein LN ohne Sakra braucht `ln.bearbeiten`.

Vor dem Einschalten prüfen (lesend), ob ein Büro-Profil ohne `ln.bearbeiten` den Weg heute nutzt:

```sql
select count(*) from public.event_log e
 where e.aktion = 'rpc.ln_einreichen' and e.am > now() - interval '60 days';
```

Einschalten:

```sql
insert into public.app_config (key, value) values ('read_from', '{"ln_einreichen_streng": "ein"}')
on conflict (key) do update set value = public.app_config.value || excluded.value;
```

Ausschalten (sofort, ohne Deploy):

```sql
update public.app_config set value = value - 'ln_einreichen_streng' where key = 'read_from';
```
