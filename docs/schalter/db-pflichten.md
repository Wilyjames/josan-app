# Schalter `db:pflichten` (T38, DB-Verpflichtungserklärung)

M2.fautes-serveur (Server) und M2.t-serveur (Client R9). Fiche fusionnée le 12.11.2026 (Entscheid M2).

`app_config.read_from["db:pflichten"] = "ein"` → EIN. **Ein einziger Wert, `ein`, für Client UND Server.**
Fehlt / jeder andere Wert (auch `an`, `EIN`, `true`) → AUS (Standard) : die App von heute, Wort für Wort.
Ein Schalter für alle Pakete von T38 (R9 jetzt, R10 und R16 danach), jedes mit eigener Migration ; jedes Paket
wirkt erst, wenn seine Migration liegt. Bank « ein Wert, beide Teile » : `src/__tests__/t38-1112/ein-wert-beide-teile-pglite.test.js`.

## R9 — keine Rechnungsfreigabe ohne Leistungsnachweis
Maßnahme M2 « Nur vertragskonforme Leistungen abrechnen » (Konzept `docs/KONZEPT-DB-VERPFLICHTUNGSERKLAERUNG-2026-09-30.md:81`).
Zwei Teile, ein Schalter.

### R9-a · Server : RE eines Tages nur mit LN des Tages (Migration `20261112431100` — Nummer bei A.mig angefragt)
Trigger `trg_05_db_pflichten_re_ln` (BEFORE INSERT OR UPDATE OF `rechnung_nr`, `ln_nr` auf `public.schichten`).

| | AUS (heute) | EIN |
|---|---|---|
| RE eines Tages setzen (Woche d[j][5] → `schichten.rechnung_nr`) ohne LN (d[j][3] → `ln_nr`) | geht | **abgewiesen** (23514 « db:pflichten R9: RE ohne LN (…) ») — über `plan_woche_schreiben` wie über die Tabelle |
| RE mit LN setzen | geht | geht |
| RE entfernen, LN setzen, andere Felder | geht | geht |
| LN entfernen, während RE steht | geht | **abgewiesen** |
| Altzeile « RE ohne LN » (unter AUS entstanden) : andere Felder ändern, Woche unverändert neu schreiben | geht | geht (nicht angefasst, gezählt) |

Grenze : im KV-Modus des Plans (`read_from.planung` ≠ `tables`) urteilt der Trigger nur über die Tabellen-Kopie.
Bank : `src/__tests__/t38-1112/r9-re-ohne-ln-pglite.test.js` (ohne `431100` : ①⑤⑥ rot ; mit : alles grün).

### R9-b · Client : keine Rechnung an einen Kasten ohne akzeptierten LN (M2.t-serveur)
EIN : `rechnungRepository.bestaetigen` und `zeitraumZuordnen` verweigern die Zuordnung einer Rechnung zu einem
Baustellenkasten (`<Woche>|<Kasten>`) ohne akzeptierten LN in `state:ln` (`geprueft`, `whatsapp`, `excel` =
`LN_AKZEPTIERT_ST`). Ein Los : ganz oder gar nicht. Meldung « Keine Rechnung ohne akzeptierten Leistungsnachweis (R9) :
<Kästen> », Code `R9_OHNE_LN`. Nichts geschrieben.
Modul `src/modules/ln/rechnungLnPflicht.js` ; Bank `src/__tests__/m2-t38/t38-r9-rechnung-ohne-ln.test.js`.
Grenzen (v1) : Deckung je Kasten (nicht je Tag) ; im Dossier unterschriebene LN (nicht in `state:ln`) zählen noch nicht ;
reine Client-Wache (kein Trigger auf `state:rechnungzuordnung`).

### R9-c · Knopf « RE setzen ✓ » (Wochenbilanz, App.jsx:14721)
Ohne LN des Tages grau, mit Grund (`reOhneLnGrund`, im selben Modul). App.jsx gehört A.chef-uniques : FAUTE mit Patch auf dem Bus.

### « LN accepté »
Entscheid M2 (12.11. 08:05Z) : **v1 für den RE des Tages (R9-a, R9-c) = die LN-Haken des Tages** (`ln_nr` nicht leer,
auch von Hand gesetzt, z. B. « per WhatsApp erhalten »). Für die Zuordnung einer Rechnung (R9-b) : der LN-Status in
`state:ln` (`geprueft` / `whatsapp` / `excel`). Die Frage liegt beim Inhaber (über A). **EIN wartet auf seine Antwort** ;
bei einer strengeren Lesart (unterschrieben / geprüft im Dossier) kommt eine eigene Migration.

Entzogen bei EIN : R9-a das Setzen einer Rechnungsfreigabe ohne LN (jede Rolle mit der Spaltenfamilie `re` ; Prod u. a.
LN-Manager, Planer, Admin/GF) ; R9-b die Zuordnung einer Rechnung zu einem Kasten ohne akzeptierten LN. Keine Zeile geändert, nichts gelöscht.

## Vor EIN zählen — NUR LESEN (A, Staging dann Prod)
Sortie : nur Zahlen (keine Namen, keine Beträge). Beide Blöcke werden von
`src/__tests__/t38-1112/ein-wert-beide-teile-pglite.test.js` tels quels joués et auf « schreibt nichts » geprüft.

### R9-a : Tage mit RE und ohne LN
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
`re_ohne_ln` = Tage, die heute schon ohne LN freigegeben sind. EIN ändert sie nicht ; sie gehören in die Prüfung
(LN nachreichen oder RE zurücknehmen — im Plan, durch die App, nie per SQL).

### R9-b : bestätigte Zuordnungen, deren Kasten keinen akzeptierten LN hat
<!-- comptage:r9b -->
```sql
begin transaction read only;
set local statement_timeout = '30s';
with z as (select e.key k, e.value v from public.app_state a, jsonb_each(case when jsonb_typeof(a.value::jsonb) = 'object' then a.value::jsonb else '{}'::jsonb end) e
           where a.key = 'state:rechnungzuordnung'),
     l as (select e.key k, e.value v from public.app_state a, jsonb_each(case when jsonb_typeof(a.value::jsonb) = 'object' then a.value::jsonb else '{}'::jsonb end) e
           where a.key = 'state:ln')
select count(*) as zuordnung_ohne_ln from z
where (z.v ->> 'bestaetigt') = 'true'
  and not exists (select 1 from l where l.k like z.k || '|%' and l.v ->> 'st' in ('geprueft', 'whatsapp', 'excel'));
rollback;
```
Muss 0 sein, oder jeder Fall wird erklärt (diese hätte EIN verweigert ; EIN ändert sie nicht).

## Ein / zurück
```sql
insert into public.app_config (key, value) values ('read_from', '{"db:pflichten": "ein"}')
on conflict (key) do update set value = public.app_config.value || excluded.value;
-- zurück (sofort ; Client-Cache : 5 min) :
update public.app_config set value = value - 'db:pflichten' where key = 'read_from';
```
Ganz zurück : siehe Kopf der Migration (`drop trigger trg_05_db_pflichten_re_ln`, zwei Funktionen).
**Nicht einschalten, bevor `20261112431100` liegt** (Staging, dann Prod).

## R10 — revisionssicheres Journal : Hash-Kette, nur anhängen (Migration `20261112431110`, Nummer bei A.mig angefragt)
Maßnahme M3 « revisionssicher aufbewahren » (Konzept :87). Befund heute : `src/lib/audit/db-anforderungen.js:179` (« nicht_vorhanden »).

| | AUS (heute) | EIN |
|---|---|---|
| Ereignis in `event_log` | wie heute | wie heute **+ ein Glied** in `public.audit_kette` (sha256, an das vorige gekettet) |
| Ereignis nachträglich geändert / gelöscht (Dienstsitzung) | merkt niemand | `audit_kette_pruefen()` nennt das erste gebrochene Glied (`inhalt` / `fehlt` / `kette`) |
| `audit_kette` ändern, löschen, leeren | — | für jede Rolle abgewiesen (auch den Eigentümer) ; kein Client schreibt hinein |
| `audit_kette` lesen, prüfen | — | nur mit `verlauf.select` (Prod : Admin, GF, QM, Teamleiter) ; Ausgabe nur Zahlen |

Niemandem wird ein Recht entzogen. Neu ist nur die Kette.
Kosten bei EIN : ein Insert mehr je Ereignis. Die Kette wird serialisiert (`pg_advisory_xact_lock`), gleichzeitige Schreibungen mit Journal warten also aufeinander. Vor EIN deshalb die Last zählen (unten).

Grenzen :
- Die Kette beginnt beim Einschalten. Das Alte bekommt kein Glied.
- Eine Pflege, die `event_log` umschreibt (z. B. `20261103180300`, PIN-Maske), erscheint danach als Bruch. Das ist gewollt : sie muss erklärt werden.
- Wer die Datenbank besitzt, kann Trigger abschalten. Darum den letzten `hash` regelmäßig außerhalb der App festhalten (Vorschlag für die Ausfuhr von T18).

Bank : `src/__tests__/t38-1112/r10-journal-kette-pglite.test.js`. Ohne `431110` sind ① bis ④ und ⑥ rot, mit ihr ist alles grün.

### Vor EIN zählen — NUR LESEN : Last des Journals
<!-- comptage:r10 -->
```sql
begin transaction read only;
set local statement_timeout = '30s';
select
  coalesce(sum(n), 0)                                             as ereignisse_7_tage,
  max(n)                                                          as max_je_minute,
  (select to_regclass('public.audit_kette') is not null)         as kette_da
from (select date_trunc('minute', am) m, count(*) n from public.event_log
      where am >= now() - interval '7 days' group by 1) x;
rollback;
```
`max_je_minute` gibt die Spitze der Schreibungen, die bei EIN hintereinander warten.

Nach EIN prüfen (nur lesen, beliebig oft) : `select * from public.audit_kette_pruefen();`. Erwartet wird `bruch_seq = null`.

## R16 — Prüfer-Zugang : nur lesen, befristet, protokolliert (Migration `20261112431120`, Nummer bei A.mig angefragt)
M10/M11 (« auf Verlangen vorlegen »), Konzept :123. Befund heute : `db-anforderungen.js:249` und `:279`.
Umfang v1 (Entscheid M2, 12.11. 08:46Z) : nur Server. Rolle, Bildschirm und Konto (edge `admin-accounts`) kommen später als eigene FAUTE.

| | AUS (heute) | EIN |
|---|---|---|
| Zugang erteilen / widerrufen (`pruefer_zugang_erteilen`, `_widerrufen`) | abgewiesen | nur `config.write` (Admin, GF) ; Frist **≤ 30 Tage** (CHECK am Server), Grund Pflicht, Umfang ⊂ {`verlauf`, `ln`, `kette`} ; jede Geste im Journal |
| Widerruf | — | **eine Zeile mehr** (`art = 'widerruf'`), nie ein DELETE ; `pruefer_zugang` nur anhängen (UPDATE, DELETE, TRUNCATE für jede Rolle abgewiesen) |
| Lesen (`pruefer_lesen(familie, von, bis)`) | abgewiesen | nur Familien des aktiven Umfangs, Zeitraum ≤ 92 Tage, **jeder Aufruf im Journal** (`pruefer.gelesen`) ; `verlauf` ohne payload, `ln` = Haken LN/RE je Tag, `kette` = Glieder R10 + Prüfung |
| Schreiben in `app_state` durch ein Konto mit **aktivem** Zugang | geht | **abgewiesen** (42501 « Prüfer-Zugang aktiv : nur lesen ») |
| Schreiben aller anderen Konten | geht | geht |

Entzogen bei EIN : das Schreiben in `app_state`, nur für Konten mit aktivem Prüfer-Zugang (am Anfang keines).
Kosten bei AUS : je Schreibung in `app_state` ein Aufruf von `db_pflichten_an()`, also ein Lesen von `app_config`.
Grenze v1 : die Schreibsperre deckt nur `app_state`. Die Türen der Tabellen (Plan, Anträge …) sind das Folgepaket.
Bank : `src/__tests__/t38-1112/r16-pruefer-zugang-pglite.test.js`. Ohne `431120` sind ①②③⑤⑧⑩ rot, mit ihr ist alles grün (⑥ : AUS ohne Wirkung).

### Vor EIN zählen — NUR LESEN : wer könnte erteilen, und gibt es schon Zugänge ?
<!-- comptage:r16 -->
```sql
begin transaction read only;
set local statement_timeout = '30s';
select
  (select count(*) from public.profiles p
    where coalesce(p.aktiv, true)
      and p.rolle::text in (select rolle::text from public.role_permissions where permission = 'config.write'))  as konten_mit_config_write,
  (select case when to_regclass('public.pruefer_zugang') is null then null
               else (select count(*) from public.pruefer_zugang) end)                                     as zugaenge_vorhanden;
rollback;
```
Erwartet : wenige Konten mit `config.write` (Admin, GF). `zugaenge_vorhanden` = 0, oder null vor der Migration.
