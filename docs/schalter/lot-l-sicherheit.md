# Runbook · LOT L (Sicherheit, 11.11.2026) — die Migrationen und ihre Schalter

Bänke: `src/__tests__/lot-l-sicherheit/` (PGlite; `LOTL_OHNE=1` spielt sie ohne die jeweilige Migration = rot).

## Reihenfolge

Code in Produktion (betroffen: die Edge Functions `admin-accounts` und `notify` neu ausrollen; im Client nur `src/lib/data-url.js` und `src/components/DateiVorschau.jsx` — `notify` verträgt die fehlende Migration: ohne `20261111111800` zählt die Drossel nicht und der Versand läuft wie bisher) → Migrationen
Staging → Migrationen Produktion, in Nummernfolge. Der Client ändert sich nicht und verträgt jeden Zwischenstand.

| Migration | Was | Sofort wirksam | Rückweg |
|---|---|---|---|
| `20261111111000` | RLS `sakra_kanal_nachrichten_select`, `ln_anfrage_mahnungen_select`: die beurteilte Zeile wird benannt; Richter `sakra_kanal_hat_empfaenger` — hinter Schalter `rls_namensfang_fest` (AUS: die alte Regel gilt per ODER weiter) | nein — Schalter | Schalter entfernen (AUS = Regel von vorher) |
| `20261111111100` | Trigger `trg_03_aenderung_schutz` auf `nachrichten`: direkte Client-Änderung nur an der eigenen Nachricht — hinter Schalter `nachrichten_nur_eigene` (AUS: der Trigger prüft nichts) | nein — Schalter | Schalter entfernen; zuletzt `drop trigger trg_03_aenderung_schutz on public.nachrichten;` |
| `20261111111200` | `ln_einreichen`, `tankbeleg_einreichen`: „der Server“ = kein Nutzer (`auth.uid()` null) — hinter Schalter `einreichen_garde_ohne_claim` (AUS: „der Server“ = `jwt_rolle()` null, wie bisher) | nein — Schalter | Schalter entfernen; zuletzt die Körper aus `20260724250000` neu anlegen |
| `20261111111300` | `state:monatsabschluss`: Teil „ma“ = nur der Status — hinter Schalter `monatsabschluss_ma_nur_status` (Spec-Schlüssel `ma_schalter`; `app_state_eigen_spec_fuer` liefert den Teil „ma“ nur bei EIN, Specs ohne `ma_schalter` unverändert) | nein — Schalter | Schalter entfernen; zuletzt `update public.app_state_eigen_spec set spec = spec - 'ma' - 'ma_schalter' where grundschluessel = 'state:monatsabschluss';` |
| `20261111111400` | `med_maske()`, `med_stueck_verdeckt()`: kein EXECUTE mehr für `authenticated` (nur die DEFINER-Richter rufen sie) — hinter Schalter `med_maske_nicht_direkt`: Trigger `trg_95_lot_l_med_maske_schalter` (AFTER auf `app_config`, Schlüssel `read_from`) entzieht bei EIN, gibt beim Verlassen von EIN `authenticated` zurück | nein — Schalter | Schalter entfernen (gibt EXECUTE an `authenticated` zurück) |
| `20261111111500` | Trigger `trg_16_dispoprofile_fremd_fest` auf `app_state` (nur `state:dispoprofiles`) | nein — Schalter | `drop trigger trg_16_dispoprofile_fremd_fest on public.app_state;` danach `select public.dokumente_probe_wachen_angleichen();` (die Migration gleicht die Sonde `dokumente_wache_probe` selbst an: `probe_trg_16_dispoprofile_fremd_fest`) |
| `20261111111600` | `eigene_mitarbeiter_id()`, `app_state_drole()`: nichts mehr für ein deaktiviertes Profil | nein — Schalter | die Körper aus `20260717000000` / dem letzten Stand neu anlegen |
| `20261111111700` | Projektor `zeitbefunde` (`app_state_ma_zeitbefunde_sicht`, ein Zweig mehr in `app_state_ma_projektion`) | nein — unscharf | Teil „ma“ der Spec entfernen (unten) |
| `20261111111800` | Trigger `trg_01_fremder_absender_fest` auf `notifications`; `edge_drossel_zaehlen` + CHECK kennen `notify` | Trigger: nein — Schalter; Drossel: ja (Edge `notify`) | `drop trigger trg_01_fremder_absender_fest on public.notifications;` |
| `20261111111900` | `app_state_datei_gesundheit`: eine nicht-medizinische Datei der Personalakte folgt der Zeile `state:personalakte` | nein — Schalter | Körper aus dem letzten Stand neu anlegen. Wird `…1900` allein neu eingespielt, danach IMMER `…1940` neu einspielen (sonst fehlt die Bedingung « Name eindeutig ») |
| `20261111111910` | `dokumente_ablauf_pruefen`: Resttage ab dem Berliner Tag (vorher `current_date`, UTC) — kein Sicherheitsthema, roter Bank zwischen 00:00 und 01:00 | ja | `20261108120000` neu einspielen |
| `20261111111920` | `app:stammdaten`: der Mitarbeiter-Teil trägt in `noten` und `loehne` nur noch den EIGENEN Eintrag (P009-03 / P010-2) — hinter Schalter `stammdaten_ma_fremd_ohne` | ja | `20261103172100` neu einspielen, Hilfsfunktion `app_state_ma_stammdaten_fremd_ohne` löschen |
| `20261111111930` | Verlauf: eine Richtigstellung (`eintrag_richtiggestellt`) schreibt nur, wer das ganze Journal liest — Trigger `trg_05_richtigstellung_recht` auf `event_log`, hinter Schalter `verlauf_richtigstellung_recht` | ja | `drop trigger trg_05_richtigstellung_recht on public.event_log` |
| `20261111111940` | Dateien: der Namens-Rückfall (LN `wer`, Antrag `name`, AU ohne `maId`) gilt nur bei eindeutigem Namen — hinter Schalter `datei_name_eindeutig` | ja | `20261103…`-Stände von `app_state_ma_datei` / `app_state_ma_lese_datei` und `20261111111900` neu einspielen |
| `20261111111950` | Stunden-Schlüssel (`state:ist`, `wa`, `conf`, `conf2`, `durchfuehrung`, `anwesen`): `plan.write` zählt nur noch mit `plan.anlegen` (P082-1) — hinter Schalter `stunden_ohne_plan_write` | ja | `app_state_dispo_schreib_urteil` aus `20261103180000` neu einspielen. `…1950` trägt den Entscheid Nr. 18 selbst (gleiche Funktion wie `…1960`, Byte für Byte) |
| `20261111111960` | Folge zu `…1950` (Entscheid Nr. 18): bei EIN behält der LN-Manager das Schreiben von `state:wa` (`plan.write` zählt dort weiter mit `schreiben.ln`) — derselbe Schalter `stunden_ohne_plan_write` | ja | `…1960` bekräftigt den Entscheid nur; die Reihenfolge zwischen `…1950` und `…1960` hat keine Wirkung mehr. Rückweg wie `…1950` |
| `20261111111970` | `state:antraege`: `antraege.daten_lesen` zählt nur noch zusammen mit `schreiben.antraege` (P085-3) — hinter Schalter `antraege_daten_nur_ansicht` | ja | `app_state_eigen_ohne` / `app_state_eigen_lesen_ohne` aus ihrem vorigen Stand neu einspielen, `app_state_spec_recht` löschen |
| `20261111419500` | `state:antraege`, Mitarbeiter-Sicht (`app_state_ma_antraege_sicht`): ein Antrag OHNE `maId` gehört nicht mehr dem, der den gleichen Namen trägt (F-L2-2, Namensvetter) — hinter Schalter `antraege_eigen_strikt`. Garde: ersetzt nur den Produktions-Körper (Manifest `fa943865…`), sonst bricht die Migration ab | nein — Schalter | den Block `app_state_ma_antraege_sicht` aus `20261103172100` neu einspielen (oder Schalter entfernen: AUS = Körper von vorher) |

## Die fünf Schalter von 111000–111400 (AUS = Standard) — Auftrag von A, 11.11: kein Recht ohne AUS-Schalter entzogen

Alle fünf: AUS (kein Eintrag) = Verhalten von heute, Wort für Wort. EIN = die Korrektur. Bank je Schalter:
`l1`…`l5` (⓪ AUS = wie vorher, ①… EIN, letzte Probe: zurück auf AUS).

| Schalter | Migration | EIN bewirkt | Messung vor EIN |
|---|---|---|---|
| `rls_namensfang_fest` | `111000` | ein Mitarbeiter liest keine Sakra-Kanal-Nachricht mehr, die namentlich an andere geht, und nur die Mahnungen SEINER LN-Anfrage | kein `.from` auf `sakra_kanal_*` / `ln_anfrage_mahnungen` in `src` (grep) |
| `nachrichten_nur_eigene` | `111100` | direktes UPDATE auf `nachrichten` nur an der eigenen Nachricht, Identität fest, archivierter Faden nur lesbar | die zwei Schreibwege des Chats (`chat/repository.js`) gehen auf die eigene Nachricht |
| `einreichen_garde_ohne_claim` | `111200` | ein angemeldetes Konto ohne Claim `user_role` gilt nicht mehr als „der Server“ | Konten ohne `profiles.rolle` zählen: `select count(*) from public.profiles where rolle is null;` |
| `monatsabschluss_ma_nur_status` | `111300` | eine Mitarbeiter-Sitzung bekommt von `state:monatsabschluss` nur den Status je Monat (ohne `schnappschuss`) | Mitarbeiter-Bildschirme lesen nur `status` (`bestaetigung/repository.js`) |
| `med_maske_nicht_direkt` | `111400` | `med_maske()`, `med_stueck_verdeckt(…)` nicht mehr direkt aufrufbar (EXECUTE entzogen) | kein `rpc` darauf in `src` |

```sql
-- EIN (Name einsetzen):
insert into public.app_config (key, value) values ('read_from', jsonb_build_object('<schalter>', 'ein'))
on conflict (key) do update set value = public.app_config.value || excluded.value;
-- zurück (AUS):
update public.app_config set value = value - '<schalter>' where key = 'read_from';
```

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

## Schalter „zeitbefunde nur eigene“ (unscharf = Standard)

Unscharf: wie heute — `app_state_eigen_lesen('state:zeitbefunde')` gibt einem Mitarbeiter alle Zeitbefunde (ohne €).
Scharf: er erhält nur die eigenen (`person.maId` = seine Akte; ohne `maId`: sein Name), weiter ohne €.

```sql
update public.app_state_eigen_spec
   set spec = spec || jsonb_build_object('ma', jsonb_build_object('projektor', 'zeitbefunde', 'ohne', spec -> 'ohne'))
 where grundschluessel = 'state:zeitbefunde';
-- zurück:
update public.app_state_eigen_spec set spec = spec - 'ma' where grundschluessel = 'state:zeitbefunde';
```

Vor dem Scharfschalten prüfen (lesend): Zeitbefunde ohne `maId` — sie hängen dann am Namen.

```sql
select count(*) filter (where nullif(btrim(coalesce(e.value #>> '{person,maId}', '')), '') is null) as ohne_ma_id, count(*) as alle
  from public.app_state a, jsonb_each(a.value::jsonb) e where a.key = 'state:zeitbefunde';
```

## Schalter `glocke_fremde_fest` (AUS = Standard)

AUS: wie heute. EIN: ein Mitarbeiter-Konto ersetzt keine Glocke gleicher Kennung mehr, die ein anderer Absender oder der
Server (ohne Absender) gestellt hat — in beiden Türen (`glocke_senden`, Edge `notify`). Das Büro bleibt unberührt.

```sql
insert into public.app_config (key, value) values ('read_from', '{"glocke_fremde_fest": "ein"}')
on conflict (key) do update set value = public.app_config.value || excluded.value;
-- zurück:
update public.app_config set value = value - 'glocke_fremde_fest' where key = 'read_from';
```

Vor EIN prüfen (lesend): alte Glocken ohne Absender, die ein Mitarbeiter noch aktualisieren würde.

```sql
select typ, count(*) from public.notifications where absender_id is null and quelle_id is not null group by 1 order by 2 desc;
```

## Schalter `personalakte_datei_folgt` (AUS = Standard)

AUS: wie heute — eine nicht-medizinische Datei der Personalakte (Vertrag, Ausweis …) liest jedes Büro-Konto, das ihren Schlüssel kennt.
EIN: sie liest, wer die Zeile `state:personalakte` liest (und der betroffene Mitarbeiter die eigene). Medizinische Stücke: unverändert.

```sql
insert into public.app_config (key, value) values ('read_from', '{"personalakte_datei_folgt": "ein"}')
on conflict (key) do update set value = public.app_config.value || excluded.value;
-- zurück:
update public.app_config set value = value - 'personalakte_datei_folgt' where key = 'read_from';
```

Voraussetzung: die Zeile `#gesundheitsdateien` der Lesematrix ist scharf (sonst urteilt `app_state_datei_gesundheit` gar nicht):

```sql
select grundschluessel, scharf from public.app_state_lesematrix where grundschluessel = '#gesundheitsdateien';
```

## Schalter `stammdaten_ma_fremd_ohne` (AUS = Standard) — P009-03 / P010-2

AUS: wie heute — der Mitarbeiter-Teil von `app:stammdaten` trägt `noten` (★ aller Kollegen) und, falls im Blob vorhanden, `loehne` vollständig.
EIN: in `noten` und `loehne` bleibt nur der eigene Eintrag. Schreiben des Mitarbeiters (`app_state_eigen_schreiben`) lässt die Einträge der anderen unberührt; Büro/GF lesen die Zeile wie bisher ganz.
Nicht berührt: `zuschlaege`, `funktionsZusaetze`, `vma` (Hausregeln der Lohnrechnung, keine Personendaten).

```sql
insert into public.app_config (key, value) values ('read_from', '{"stammdaten_ma_fremd_ohne": "ein"}')
on conflict (key) do update set value = public.app_config.value || excluded.value;
-- zurück:
update public.app_config set value = value - 'stammdaten_ma_fremd_ohne' where key = 'read_from';
```

## Schalter `verlauf_richtigstellung_recht` (AUS = Standard)

AUS: wie heute — jedes aktive Konto kann über `verlauf_anhaengen` eine `eintrag_richtiggestellt` schreiben.
EIN: nur wer das ganze Journal liest (`app_state_lesbar('state:eventlog')` und `verlauf.alle_lesen`); sonst 42501, der ganze Aufruf fällt.
Grenze: im KV-Modus (`read_from.verlauf` ≠ tables) wird `state:eventlog` per Lesen-Ändern-Schreiben geschrieben — dort urteilt der Trigger nicht.

```sql
insert into public.app_config (key, value) values ('read_from', '{"verlauf_richtigstellung_recht": "ein"}')
on conflict (key) do update set value = public.app_config.value || excluded.value;
-- zurück:
update public.app_config set value = value - 'verlauf_richtigstellung_recht' where key = 'read_from';
```

Vor EIN prüfen (lesend): wer hat bisher richtiggestellt, und mit welcher Rolle?

```sql
select rolle, count(*) from public.event_log where quelle_key = 'verlauf' and aktion = 'eintrag_richtiggestellt' group by 1;
```

## Schalter `datei_name_eindeutig` (AUS = Standard)

AUS: wie heute — ein LN / Antrag / eine AU ohne `maId` gehört, wer den gleichen Namen trägt (auch dem Namensvetter).
EIN: der Namens-Rückfall gilt nur, wenn genau EINE nicht gelöschte `mitarbeiter`-Zeile diesen Namen trägt. Wege über `maId` und über den Autor der Ablage bleiben.
Wirkung bei EIN: ein Mitarbeiter MIT Namensvetter liest sein eigenes altes Stück ohne `maId` nicht mehr, bis die Reparatur `r7IstMaId` die `maId` nachgetragen hat.

```sql
insert into public.app_config (key, value) values ('read_from', '{"datei_name_eindeutig": "ein"}')
on conflict (key) do update set value = public.app_config.value || excluded.value;
-- zurück:
update public.app_config set value = value - 'datei_name_eindeutig' where key = 'read_from';
```

Vor EIN prüfen (lesend): gibt es Namensvettern?

```sql
select public.app_state_ma_namensschluessel(name) n, count(*) from public.mitarbeiter where deleted_at is null group by 1 having count(*) > 1;
-- Grenze 1 (Relecture 11.11.) : eine gelöschte Zeile zählt NICHT als Namensvetter — der neue Namensvetter einer gelöschten
-- Akte liest deren alte Stücke ohne maId weiter. Deshalb auch MIT den gelöschten zählen :
select public.app_state_ma_namensschluessel(name) n, count(*) alle, count(*) filter (where deleted_at is null) lebend from public.mitarbeiter group by 1 having count(*) > 1;
```

## Schalter `stunden_ohne_plan_write` (AUS = Standard) — P082-1

AUS: wie heute — wer `plan.write` trägt (auch Materialwirtschaft, Kraftstoff, Fuhrpark, LN-Manager), schreibt per REST die sechs Stunden-Schlüssel aller Mitarbeiter.
EIN: auf diesen sechs Schlüsseln zählt `plan.write` nur zusammen mit `plan.anlegen`; die übrigen Rechte der Zeile (`schreiben.*`, `sonder.*`) gelten unverändert.
Verlust bei EIN (Produktionsrechte, Bank l14 ④, mit `20261111111960`): Materialwirtschaft, Kraftstoff, Fuhrpark verlieren alle sechs. Sonst niemand — der LN-Manager behält `state:wa` (Entscheid Nr. 18 vom 11.11.).
ENTSCHEIDUNG DES INHABERS: ein Schreibrecht wird entzogen. `…1950` und `…1960` gemeinsam einspielen, bevor der Schalter auf EIN geht (`…1950` trägt den Entscheid Nr. 18 bereits, `…1960` bekräftigt ihn; Bank l14b).

```sql
insert into public.app_config (key, value) values ('read_from', '{"stunden_ohne_plan_write": "ein"}')
on conflict (key) do update set value = public.app_config.value || excluded.value;
-- zurück:
update public.app_config set value = value - 'stunden_ohne_plan_write' where key = 'read_from';
```

Vor EIN prüfen (lesend): wer trägt `plan.write` ohne `plan.anlegen`?

```sql
select rolle from public.role_permissions where permission = 'plan.write'
except select rolle from public.role_permissions where permission = 'plan.anlegen';
```

## Schalter `antraege_daten_nur_ansicht` (AUS = Standard) — P085-3

AUS: wie heute — jede Büro-Rolle (auch Materialwirtschaft, Statistiker, QM, Kraftstoff, Fuhrpark, LN-Manager, Projektmanager, Unterkunft, Fahrgemeinschaft) erhält `state:antraege` vollständig, mit `detail` (Gründe für Urlaub / Tausch).
EIN: vollständig nur noch, wer zusätzlich `schreiben.antraege` trägt (Produktion: administrator, geschaeftsfuehrung, teamleiter, einsatzleiter, verwaltung, lohn — die Profile mit der Ansicht Anträge). Alle anderen erhalten die gekürzte Liste (id, name, maId, typ, art, von, bis, status) — genug für die Abwesenheiten im Plan.
`role_permissions` wird NICHT geändert.

```sql
insert into public.app_config (key, value) values ('read_from', '{"antraege_daten_nur_ansicht": "ein"}')
on conflict (key) do update set value = public.app_config.value || excluded.value;
-- zurück:
update public.app_config set value = value - 'antraege_daten_nur_ansicht' where key = 'read_from';
```

Vor EIN prüfen (lesend): wer verliert die volle Liste?

```sql
select rolle from public.role_permissions where permission = 'antraege.daten_lesen'
except select rolle from public.role_permissions where permission = 'schreiben.antraege';
```

## Schalter `antraege_eigen_strikt` (AUS = Standard) — F-L2-2

Vom Chef des Loses entschieden als « lot_l.antraege_eigen_strikt » ; abgelegt wie die übrigen Schalter des Loses unter `app_config` `read_from`.

AUS: wie heute — ein Antrag ohne `maId` gehört in der Mitarbeiter-Sicht jedem, der den gleichen Namen trägt: ein Namensvetter liest `detail`, `grund`, die AU-Datei des anderen (Bank lot-l-f-l2-2 ①).
EIN: « mein Antrag » = `maId` gleich der eigenen Akte (`app_state_ma_akte`), nicht mehr der Name. Die Team-Sicht (Abwesenheit: id, name, maId, von, bis, status, `typ: abwesend`) bleibt unverändert.
Wirkung bei EIN (Einschränkung, Entscheid des Inhabers): ein Mitarbeiter liest seinen EIGENEN alten Antrag ohne `maId` nicht mehr ganz (höchstens die Abwesenheit, wenn er im Team des Tages steht), bis die `maId` nachgetragen ist (Bank lot-l-f-l2-2 ④). `datei_name_eindeutig` allein schließt die Zeile nicht (nur die Datei; Bank lot-l-f-l2-2 ⑤).

```sql
insert into public.app_config (key, value) values ('read_from', '{"antraege_eigen_strikt": "ein"}')
on conflict (key) do update set value = public.app_config.value || excluded.value;
-- zurück:
update public.app_config set value = value - 'antraege_eigen_strikt' where key = 'read_from';
```

Vor EIN prüfen (lesend, nur Zahlen): wie viele Anträge tragen keine `maId`?

```sql
select count(*) ohne_maid, count(*) filter (where e ? 'typ' and e ->> 'typ' = 'krank') davon_krank
  from public.app_state a, jsonb_array_elements(case when jsonb_typeof(a.value::jsonb) = 'array' then a.value::jsonb else '[]' end) e
 where a.key = 'state:antraege' and btrim(coalesce(e ->> 'maId', '')) = '';
```
