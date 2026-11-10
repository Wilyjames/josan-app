# Runbook · LOT L (Sicherheit, 11.11.2026) — die Migrationen und ihre Schalter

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
| `20261111111400` | `med_maske()`, `med_stueck_verdeckt()`: kein EXECUTE mehr für `authenticated` (nur die DEFINER-Richter rufen sie) | ja | `grant execute on function public.med_maske(), public.med_stueck_verdeckt(text, text, text, text, boolean) to authenticated;` |
| `20261111111500` | Trigger `trg_16_dispoprofile_fremd_fest` auf `app_state` (nur `state:dispoprofiles`) | nein — Schalter | `drop trigger trg_16_dispoprofile_fremd_fest on public.app_state;` |
| `20261111111600` | `eigene_mitarbeiter_id()`, `app_state_drole()`: nichts mehr für ein deaktiviertes Profil | nein — Schalter | die Körper aus `20260717000000` / dem letzten Stand neu anlegen |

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

## Schalter `dispoprofile_fremd_fest` (AUS = Standard)

AUS: wie heute — jedes Büro-Konto mit `dispo.kollegen_lesen` schreibt über `app_state_eigen_schreiben` das ganze Verzeichnis.
EIN: ohne `config.write | rechte.write | schreiben.buero | schreiben.verwaltung` ändert ein Konto nur den eigenen Eintrag
(Schlüssel = seine E-Mail); fremde Einträge ändern, anlegen oder entfernen → 42501. Der Server und die Rechteinhaber bleiben frei.

```sql
insert into public.app_config (key, value) values ('read_from', '{"dispoprofile_fremd_fest": "ein"}')
on conflict (key) do update set value = public.app_config.value || excluded.value;
-- zurück:
update public.app_config set value = value - 'dispoprofile_fremd_fest' where key = 'read_from';
```

Beobachten nach EIN: Meldungen „… ändert jedes Konto nur den eigenen Eintrag“ im Client-Fehlerjournal (ein Bildschirm, der eine
alte Kopie des Verzeichnisses zurückschreibt). Tritt das auf: AUS, melden.

## Schalter `inaktiv_ohne_identitaet` (AUS = Standard)

AUS: wie heute — ein deaktiviertes Konto (`profiles.aktiv = false`) mit noch gültigem Token bleibt „es selbst“
(eigene Lohnabrechnungen, Dokumente, Zuweisungen lesen; eigene Schichten beantworten).
EIN: `eigene_mitarbeiter_id()` und `app_state_drole()` liefern für ein deaktiviertes Profil nichts mehr.
Entscheidung des Inhabers nötig: Soll ein deaktivierter Mitarbeiter seine Lohnabrechnungen weiter lesen können? Wenn ja: AUS lassen.

```sql
insert into public.app_config (key, value) values ('read_from', '{"inaktiv_ohne_identitaet": "ein"}')
on conflict (key) do update set value = public.app_config.value || excluded.value;
-- zurück:
update public.app_config set value = value - 'inaktiv_ohne_identitaet' where key = 'read_from';
```
