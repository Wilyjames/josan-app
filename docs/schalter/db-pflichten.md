# Schalter `db:pflichten` (T38, DB-Verpflichtungserklärung) — M2.fautes-serveur, 12.11.2026

`app_config.read_from["db:pflichten"] = "ein"` → EIN. Fehlt / jeder andere Wert → AUS (Standard) :
die App von heute, Wort für Wort. Ein Schalter für die Pakete von T38 (R9, dann R10, R16), jeder mit
eigener Migration ; jedes Paket wirkt erst, wenn seine Migration liegt.

## R9 — Rechnungsfreigabe nur mit Leistungsnachweis (`20261112431100`)
Maßnahme M2 « Nur vertragskonforme Leistungen abrechnen » (Konzept `docs/KONZEPT-DB-VERPFLICHTUNGSERKLAERUNG-2026-09-30.md:81`).

| | AUS (heute) | EIN |
|---|---|---|
| RE eines Tages setzen (Woche d[j][5] → `schichten.rechnung_nr`) ohne LN (d[j][3] → `ln_nr`) | geht | **abgewiesen** (23514 « db:pflichten R9: RE ohne LN (…) ») — über `plan_woche_schreiben` wie über die Tabelle |
| RE mit LN setzen | geht | geht |
| RE entfernen, LN setzen, andere Felder | geht | geht |
| LN entfernen, während RE steht | geht | **abgewiesen** |
| Altzeile « RE ohne LN » (unter AUS entstanden) : andere Felder ändern, Woche unverändert neu schreiben | geht | geht (sie wird nicht angefasst, sie wird gezählt) |

**« LN accepté » = v1 (Entscheid M2, 12.11. 08:05Z) : die LN-Haken des Tages (`ln_nr` nicht leer, auch von Hand
gesetzt, z. B. « per WhatsApp erhalten »).** Nicht v2 (der im LN-Dossier unterschriebene / geprüfte LN).
Die Frage liegt beim Inhaber (über A). **EIN wartet auf seine Antwort** ; bei v2 kommt eine eigene Migration.

Entzogen bei EIN : die Möglichkeit, eine Rechnungsfreigabe ohne LN zu setzen — für jede Rolle mit der
Spaltenfamilie `re` (Prod : u. a. LN-Manager, Planer, Admin/GF). Keine Zeile wird geändert.
Grenze : im KV-Modus des Plans (`read_from.planung` ≠ `tables`) urteilt der Trigger nur über die Tabellen-Kopie.
Client (Knopf « RE setzen ✓ » ohne LN grau, mit Grund) : App.jsx:14721 — Datei von A.chef-uniques, FAUTE mit Patch auf dem Bus.

Bank : `src/__tests__/t38-1112/r9-re-ohne-ln-pglite.test.js` (ohne `431100` : ①⑤⑥ rot ; mit : alles grün).

### Vor EIN zählen — NUR LESEN (A, Staging dann Prod)
Sortie : nur Zahlen (keine Namen, keine Beträge).

<!-- comptage:r9 -->
```sql
begin transaction read only;
set local statement_timeout = '30s';
select
  count(*) filter (where nullif(btrim(coalesce(rechnung_nr, '')), '') is not null
                     and nullif(btrim(coalesce(ln_nr, '')), '') is null)                as re_ohne_ln,
  count(*) filter (where nullif(btrim(coalesce(rechnung_nr, '')), '') is not null
                     and nullif(btrim(coalesce(ln_nr, '')), '') is null
                     and datum >= (now() at time zone 'Europe/Berlin')::date - 90)       as re_ohne_ln_90_tage,
  count(*) filter (where nullif(btrim(coalesce(rechnung_nr, '')), '') is not null)      as re_gesamt
from public.schichten
where source_key like 'plan:%';
rollback;
```

`re_ohne_ln` = Tage, die heute schon freigegeben sind ohne LN. EIN ändert sie nicht ; sie gehören in die
Prüfung (LN nachreichen oder RE zurücknehmen — im Plan, durch die App, nie per SQL).

### Ein / zurück
```sql
insert into public.app_config (key, value) values ('read_from', '{"db:pflichten": "ein"}')
on conflict (key) do update set value = public.app_config.value || excluded.value;
-- zurück (sofort) :
update public.app_config set value = value - 'db:pflichten' where key = 'read_from';
```
Ganz zurück : siehe Kopf der Migration (`drop trigger trg_05_db_pflichten_re_ln`, zwei Funktionen).
**Nicht einschalten, bevor `20261112431100` liegt** (Staging, dann Prod).
