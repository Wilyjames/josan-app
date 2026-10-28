# RETEST 3.5 · Teil A — DB-Prüfung `a61ed2ae9`

Stand 28.10.2026 · nur PGlite, lokal · kein Zugriff auf Staging/Prod · Beleg-Branch `ext/retest35-db-pruefung`.

**Ergebnis: BEFUND (gering, nicht blockierend).** Alle 22 Migrationen laufen durch, jede ist rejouierbar, Spiegel-Parität 0, Pfad A ≡ Pfad B. Ein neuer SECURITY-DEFINER-Helfer ist für `authenticated` ausführbar, ohne dass das nötig wäre (B1).

## Aufbau
- **Basis 3.4** = die 301 Migrationen von `2168e92e2` (integration/r34), in der Reihenfolge von `migrationsReihenfolge()`. Dabei ist `20261028030000_w4_rechte_einheit.sql` **in seiner 3.4-Fassung** (`git show 2168e92e2:…`), so wie Staging/Prod sie eingespielt haben. Danach `seed.sql`, dann die Welt VT2609 (`SCHNAPPSCHUSS-BANC-2026-12-16.json`: 120 MA, 169 Schlüssel, 3 Planwochen auch in Tabellen über `plan_woche_schreiben`, `read_from.planung = tables`), dazu 16 Konten (eins je Rolle, `KONTEN` der Boot-Bank). Spiegel: alle 53 Domänen des 3.4-Registers AN und angeglichen.
- Danach die **22 neuen** Migrationen einzeln, in der Reihenfolge der EXT-14-Liste. Das Skript prüft, dass diese Reihenfolge der Dateinamen-Reihenfolge entspricht.
- **No-op** heißt: Ein zweites Einspielen derselben Datei läuft fehlerfrei, das Katalog-Manifest (`MANIFEST_SQL` aus `db-manifest.mjs`) bleibt gleich, und für jede Tabelle in `public` bleiben Zeilenzahl und Inhalts-md5 gleich. Bei `app_state` wird key+version+md5(value) verglichen.
- Die Dauer ist in PGlite gemessen (ein Kern, im Speicher). Sie zeigt nur die Größenordnung, nicht die Dauer auf Staging.

## ① Migration × (ok, Dauer, No-op)
| # | Migration | ok | ms | ms (2.) | No-op |
|---|---|---|---|---|---|
| 1 | `20261029170100_r35_akte_server_bindung` | ok | 1 | 1 | ja |
| 2 | `20261029170200_r35_akte_gruppe_waechst` | ok | 1 | 1 | ja |
| 3 | `20261029180200_r35_material_code_eindeutig` | ok | 3 | 3 | ja |
| 4 | `20261029180300_r35_qm_standard_alle_ansichten` | ok | 1 | 1 | ja |
| 5 | `20261029180400_r35_verlauf_je_domaene` | ok | 7 | 5 | ja ¹ |
| 6 | `20261029180500_r35_dispo_projektion` | ok | 16 | 8 | ja |
| 7 | `20261029180600_r35_ma_nur_eigene_zeilen` | ok | 14 | 14 | ja |
| 8 | `20261029180700_r35_ma_fahrgemeinschaft_nachzug` | ok | 4 | 4 | ja |
| 9 | `20261029180800_r35_ma_konto_ohne_dispo_marke` | ok | 2 | 3 | ja |
| 10 | `20261029180900_r35_stammdaten_import_recht` | ok | 2 | 2 | ja |
| 11 | `20261029181000_r35_email_nur_verwaltung` | ok | 2 | 2 | ja |
| 12 | `20261029190000_r35_kvs_monatsabschluss` | ok | 6 | 5 | ja |
| 13 | `20261030030100_ext03_auditmappen_in_der_schreibmatrix` | ok | 1 | 1 | ja |
| 14 | `20261030030200_ext03_dokumente_teilrecht_je_tuer` | ok | 1 | 1 | ja |
| 15 | `20261030030300_ext03_dokumente_wache_nur_geaenderte` | ok | 4 | 4 | ja |
| 16 | `20261030040000_ext04_realtime_kanaele` | ok | 3 | 4 | ja |
| 17 | `20261030050000_ext05_rechnung_rpcs_nur_server` | ok | 3 | 3 | ja |
| 18 | `20261030130000_ext13_kv_lesen_einmal_zusammensetzen` | ok | 4 | 4 | ja |
| 19 | `20261030130100_ext13_kv_lesen_merken` | ok | 8 | 4 | ja ¹ |
| 20 | `20261030130200_ext13_kv_lese_messen` | ok | 3 | 3 | ja |
| 21 | `20261030130300_ext13_ma_sitzung_rollen_einmal` | ok | 2 | 2 | ja |
| 22 | `20261030130400_ext13_ma_teil_merken` | ok | 9 | 5 | ja ¹ |

¹ Beim zweiten Einspielen ändert sich nur `tabellen_klassen.geaendert_am`, weil `on conflict … do update` den Wert auf `now()` setzt. Ohne Zeitstempel-Spalten ist der Inhalt gleich. Das zählt als No-op.

### Zur Notiz zu `20261028030000_w4_rechte_einheit.sql` (geändert, nicht neu)
- Die Datei unterscheidet sich zwischen `2168e92e2` und `a61ed2ae9` in 68 Zeilen, nur im Seed. Hinzu kommen `schreiben.stammdaten_import` im `rechte_katalog`, `qm` in rund 25 `ansicht.*`-Standards und die passenden `role_permissions`-Zeilen für `qualitaetsmanagement`.
- **Was das für Staging/Prod bedeutet:** Die Version `20261028030000` steht dort schon im Register. Die geänderte Fassung wird also nicht eingespielt und soll es auch nicht. Die Datenbanken behalten den 3.4-Inhalt dieser Datei.
- **Was das für das Einspielen bedeutet:** Den neuen Inhalt tragen `20261029180300_r35_qm_standard_alle_ansichten` und `20261029180900_r35_stammdaten_import_recht` nach. Gemessen ist Pfad A (3.4 mit alter w4, dann die 22) gegen Pfad B (frischer Aufbau aus `a61ed2ae9` mit neuer w4): **0** Schema-Abweichungen im Manifest, **0** Unterschiede in `rechte_katalog`, **0** in `role_permissions`. Über die 22 ändern sich gegenüber dem 3.4-Stand 28 Katalog-Zeilen (Standard-Arrays und 1 neues Recht), und 3 `role_permissions`-Zeilen kommen hinzu. Die übrigen qm-Zeilen der neuen w4 hatte der 3.4-Stand schon über spätere 3.4-Migrationen. Ein Neuaufbau aus dem Repo und ein eingespieltes Staging/Prod enden also gleich.
- **Grenze des 3.4-Stands:** Laut Auftrag reicht 3.4 „bis `20261029165400`“. `2168e92e2` enthält aber auch **`20261029170000_r34_checkliste_abzeichnen_vor_ort`**, und das steht nicht in der Liste der 22. Ich habe es zu 3.4 gezählt, denn die EXT-14-Liste ist „relativ zu `2168e92e2`“. Der Deploy-Agent sollte prüfen, ob `20261029170000` im Register von Staging/Prod steht (Prüfliste P1). Fehlt es dort, kommt es **vor** den 22.

## ② Prüfungen nach dem Einspielen
| Prüfung | Ergebnis |
|---|---|
| Neue Tabellen | `kv_lese_teil`, `kv_lese_wert`, `verlauf_domaene_recht`: **alle RLS an** |
| `kv_lese_teil` | RLS an, **0 Policies**, kein SELECT für `authenticated`/`anon`. Einziger Zugriff über `kvl_eigen_teil()` (SECURITY DEFINER). `kv_lese_wert` ist genauso aufgebaut. |
| `verlauf_domaene_recht` | RLS an, 1 Policy (SELECT für `authenticated`). Reine Konfiguration (Domäne → Recht, 68 Zeilen), keine Personendaten. |
| `trg_98` nach `trg_95` | ✅ Beide sind AFTER/ROW auf `app_state`, Namensfolge `trg_95_kv_spiegel` < `trg_98_realtime_kanal_melden` (Postgres feuert alphabetisch). |
| `20261030040000` **ohne** Schema `realtime` | **Sauberer Skip, kein Abbruch.** Der DO-Block steigt bei `to_regclass('realtime.messages') is null` aus: keine Policy. `realtime_thema_lesbar()` und `trg_98` werden trotzdem angelegt. Der Trigger schweigt (`to_regprocedure('realtime.send…') is null`). Ein Schreiben auf `chat:konv:*` geht durch. |
| `20261030040000` **mit** realtime-Doublure | 1 Policy `ext04_kanal_lesen` auf `realtime.messages`, auch nach dem zweiten Einspielen nur 1 (rejouierbar). Ein Schreiben auf `chat:konv:rt35` ergibt genau 1 Signal `geaendert` auf `chat:rt35`. |
| Revoke der 5 Rechnungs-RPCs | `rechnung_nr_zuordnen`, `rechnung_vorschlag_generieren`, `rechnung_zeitraum_zuordnen`, `rechnung_zuordnen`, `rechnung_zuordnung_bestaetigen`: `authenticated` **nein**, `anon` **nein**, `service_role` ja ✅ |
| `kvs_monatsabschluss` | Schalter `kv_spiegel.monatsabschluss` **nicht gesetzt (= AUS)**. Die Domäne ist registriert (1 Zeile in `kv_spiegel_quellen`). `monatsabschluesse` hat 0 Zeilen vorher und 0 nachher, davon 0 mit `daten`/`kv_version`. **Kein Backfill.** Die Parität der Domäne meldet kv 2 / fehlt 2, wie erwartet bei Schalter AUS. |

## ③ Rollen × Schlüssel, vorher/nachher (VT2609, 16 Konten)
Gemessen wurde je Rolle als `authenticated` mit JWT-Claims. Für jeden der 167 Schlüssel (alle Weltschlüssel, eine Planwoche und die von den 22 berührten Schlüssel) wurden erfasst: `app_state_lesbar`, `app_state_schreibbar`, die sichtbare Zeile (RLS), die Länge von `app_state_eigen_lesen` und ein echter Schreibversuch (`update … set value = value`, zurückgerollt). Für jede der 277 Tabellen kam die Zahl der sichtbaren Zeilen dazu.

**Neu offen (vorher zu, nachher auf): 33 Zellen, alle gewollt und mit Quelle belegt:**
| Zelle | Rollen | Quelle |
|---|---|---|
| `state:akten` schreibbar (Teilrecht `akte`, nur anlegen bzw. Schlüssel ergänzen) | teamleiter, kraftstoff, fuhrpark, verwaltung, lohn, lnb, unterkunft, fahrgemeinschaft (8 × S + 8 × Schreibversuch) | `20261029170100` / `170200`, Kopf: Inhaber-Freigabe #11 |
| `app:stammdaten` schreibbar | teamleiter | `20261029180900` (`schreiben.stammdaten_import`, Inhaber 28.10) |
| Tabelle `verlauf_domaene_recht` lesbar | alle 16 | `20261029180400`, Konfiguration ohne Personendaten |

**Nichts anderes ist neu offen.** Keine Tabelle ist neu sichtbar außer `verlauf_domaene_recht`. Für die Projektionen gilt: Wo eine Rolle vorher ganz las, ist die Teil-Lesung keine Öffnung.

**Neu zu: 114 Zellen**, Verengungen, gewollt laut Kopf der jeweiligen Migration:
- `state:auditmappen` S/Schreiben für 12 Dispo-Rollen (`20261030030100`)
- `state:fuhrpark` L (6), `state:notation` L (9), `state:verwaltung` L (8): jetzt Dispo-Projektion (`20261029180500`, A4)
- Mitarbeiter: Lesen und Schreiben im Ganzen weg auf 15 fremden `chat:konv:*`, `plan:week`, `state:anwesen`, `fahrgemeinschaft*`, `ln`, `material`, `msgs`, `psaq`. Dafür liest der Mitarbeiter seinen Teil und schreibt über `app_state_eigen_schreiben` (`20261029180600` / `180700`). Seine **eigenen** Chats (`a_lohn_jonas-weber`, `d_s__b0_t0_camille-perrin__jonas-weber`) bleiben lesbar und schreibbar.

**Spiegel-Parität `app_state` ↔ `kvs_*`:** vorher **0**, nachher **0** Abweichungen. Gezählt sind `fehlt`, `abweichend` und `ueberzaehlig` über alle eingeschalteten Domänen, dazu `kvs_plan_paritaet()` und `glocke_kv_paritaet()`: 53 bzw. 54 Domänen. `monatsabschluss` ist AUS und deshalb nicht gezählt (siehe ②).

**Funktionen, die für Clients neu ausführbar sind (`authenticated`, keine für `anon`):** `realtime_thema_lesbar`, `verlauf_lesbare_domaenen`, `app_state_eigen_spec_fuer`, `app_state_wert_leer`, `app_state_felder_ohne`, `app_state_verwaltung_medizinisch`. Die letzte ist B1.

## ④ Bänke
- `npm run test:db`: **791/791** grün, Exit 0.
- `node scripts/db-manifest.mjs vergleich`: **0** Abweichungen bei 1437 akzeptierten, Exit 0. Die Referenz ist `manifest-produktion.json`; die Migrationen ab `20261026200000` gibt es nur in PGlite.

## Befunde
**B1 (gering, nicht blockierend): `app_state_verwaltung_medizinisch(text)` ist SECURITY DEFINER und für `authenticated` ausführbar** (`20261029180500`, Z. 234–260). Die Funktion liest `app_state` zu einem **beliebigen** `p_key` an der RLS vorbei. Sie gibt die IDs der `maDokumente` mit medizinischem oder unbekanntem Typ zurück.
- *Beleg (db-pruefung.json → `pruefungen.medizinischHelfer`):* 9 Rollen ohne Leserecht auf `state:verwaltung` bekommen damit 34 IDs: statistiker, kraftstoff, fuhrpark, material, lnb, projektmanager, unterkunft, fahrgemeinschaft und **mitarbeiter**. In der Welt sind das UUIDs, also nur Anzahl und Kennungen, kein Inhalt.
- *Unnötig:* Der einzige Rufer ist `app_state_eigen_ohne`, und der ist selbst SECURITY DEFINER (`pruefungen.medizinischRufer`). `revoke execute … from authenticated` würde nichts brechen.
- *Nicht neu im Muster:* `app_state_akte_medizinisch(text)` (`20261027040820`, schon in 3.4) verhält sich genauso: 13 Rollen ohne Leserecht auf `state:personalakte` bekommen 34 IDs.
- *Vorschlag (eigene Migration, nicht Teil dieser Prüfung):* `revoke execute on function public.app_state_verwaltung_medizinisch(text), public.app_state_akte_medizinisch(text) from authenticated;`

**Hinweise (kein Befund):** H1: `20261029170000` liegt außerhalb der 22, siehe oben. H2: `tabellen_klassen.geaendert_am` ändert sich beim zweiten Einspielen (¹).

## SELECT-only-Prüfliste für den Deploy-Agenten (nach dem Einspielen, Staging dann Prod)
Nur Lesezugriffe. Die Soll-Werte stammen aus PGlite (`scripts/retest35/soll-werte.mjs`).
```sql
-- P1 Register: 22 neue + 20261029170000 + 20261028030000 (je genau 1)
select count(*) from supabase_migrations.schema_migrations where version in ('20261029170100','20261029170200','20261029180200','20261029180300','20261029180400','20261029180500','20261029180600','20261029180700','20261029180800','20261029180900','20261029181000','20261029190000','20261030030100','20261030030200','20261030030300','20261030040000','20261030050000','20261030130000','20261030130100','20261030130200','20261030130300','20261030130400');   -- Soll 22
select version from supabase_migrations.schema_migrations where version in ('20261029170000','20261028030000');   -- Soll beide
-- P2 neue Tabellen: RLS an; kv_lese_teil/kv_lese_wert 0 Policies, verlauf_domaene_recht 1
select c.relname, c.relrowsecurity, (select count(*) from pg_policies p where p.schemaname='public' and p.tablename=c.relname) pol,
       has_table_privilege('authenticated', c.oid, 'select') auth_sel, has_table_privilege('anon', c.oid, 'select') anon_sel
  from pg_class c where c.relnamespace='public'::regnamespace and c.relname in ('kv_lese_teil','kv_lese_wert','verlauf_domaene_recht') order by 1;
  -- Soll: kv_lese_teil t/0/f/f · kv_lese_wert t/0/f/f · verlauf_domaene_recht t/1/t/f
select count(*) from public.verlauf_domaene_recht;   -- Soll 68
-- P3 Trigger-Reihenfolge (beide AFTER, ROW; Name 95 < 98)
select tgname, tgenabled, (tgtype & 2) = 2 as before from pg_trigger
 where tgrelid='public.app_state'::regclass and tgname in ('trg_95_kv_spiegel','trg_98_realtime_kanal_melden') order by tgname;   -- Soll 2 Zeilen, before=f, tgenabled='O'
-- P4 Realtime (auf der Plattform existiert das Schema → Policy MUSS da sein; 0 = DO-Block hat übersprungen)
select policyname, cmd, roles from pg_policies where schemaname='realtime' and tablename='messages';   -- Soll ext04_kanal_lesen | SELECT | {authenticated}
-- P5 Rechnungs-RPC: nur Server
select p.oid::regprocedure, has_function_privilege('authenticated',p.oid,'execute') auth, has_function_privilege('anon',p.oid,'execute') anon,
       has_function_privilege('service_role',p.oid,'execute') srv
  from pg_proc p where p.pronamespace='public'::regnamespace and p.proname in
  ('rechnung_zeitraum_zuordnen','rechnung_nr_zuordnen','rechnung_zuordnen','rechnung_zuordnung_bestaetigen','rechnung_vorschlag_generieren') order by 1;   -- Soll 5 × f/f/t
-- P6 Monatsabschluss: Schalter AUS, kein Backfill
select value -> 'monatsabschluss' from public.app_config where key='kv_spiegel';   -- Soll null
select count(*) from public.monatsabschluesse where daten is not null or kv_version is not null;   -- Soll 0
select count(*) from public.kv_spiegel_quellen where domaene='monatsabschluss';   -- Soll 1
select count(*) from public.kv_spiegel_quellen;   -- Soll 52
-- P7 Rechte (w4-Nachtrag über 180300/180900)
select count(*) from public.rechte_katalog where recht='schreiben.stammdaten_import';   -- Soll 1
select count(*) from public.role_permissions where rolle='qualitaetsmanagement';   -- Repo-Soll 149 (nur Abweichung melden, wenn Rechte von Hand gepflegt wurden)
select count(*), md5(string_agg(rolle::text||'|'||permission, ',' order by rolle::text, permission)) from public.role_permissions;   -- Repo-Soll 1811 / 9b69b84503e734af4981c333a587b118
-- P8 neue Client-Funktionen (anon nirgends)
select p.proname, p.prosecdef, has_function_privilege('authenticated',p.oid,'execute') auth, has_function_privilege('anon',p.oid,'execute') anon
  from pg_proc p where p.pronamespace='public'::regnamespace and p.proname in ('realtime_thema_lesbar','verlauf_lesbare_domaenen','app_state_eigen_spec_fuer',
  'app_state_wert_leer','app_state_felder_ohne','app_state_verwaltung_medizinisch','kvl_eigen_teil') order by 1;   -- Soll anon=f überall; B1: verwaltung_medizinisch auth=t (bekannt)
-- P9 Spiegel-Parität (p_anwenden=false ruft nur die Paritätsfunktion, schreibt nichts): Soll fehlt=abweichend=ueberzaehlig=0 je Domäne mit Schalter AN
select q.domaene, public.kv_spiegel_angleichen(q.domaene, false) -> 'paritaet'
  from public.kv_spiegel_quellen q, public.app_config c where c.key='kv_spiegel' and c.value ->> q.domaene = 'an' order by 1;
select public.kvs_plan_paritaet();   -- Soll fehlt=abweichend=ueberzaehlig=0
```

## Dateien
- `scripts/retest35/db-pruefung.mjs`: die ganze Prüfung (`node scripts/retest35/db-pruefung.mjs`, etwa 105 s). Exit 1 heißt nur, dass der Befunde-Zähler die 33 gewollten Öffnungen mitzählt.
- `scripts/retest35/soll-werte.mjs`: Soll-Werte der Prüfliste.
- `docs/AUTOPILOT/RETEST35/db-pruefung.json`: Messwerte, nur Namen, Zahlen und Schlüssel, keine Werte.

## Zusatz (Koordinator, #20 issuecomment-6465638614): alter Seed + 22 == neuer Seed + 22
`node scripts/retest35/w4-seed-vergleich.mjs` (Exit 0) → `docs/AUTOPILOT/RETEST35/w4-seed-vergleich.json`. Beide Zustände werden in gleicher Reihenfolge gebaut (3.4-Basis + seed + 22). Der einzige Unterschied ist `20261028030000_w4_rechte_einheit.sql`, einmal @ `2168e92e2`, einmal @ HEAD. Verglichen wird **jede Tabelle in `public`**, zeilenweise als Multimenge, dazu das Katalog-Manifest. Ausgeblendet sind uuid-, timestamp- und timestamptz-Spalten sowie Uhrzeiten, die in jsonb eingebettet sind (`event_log.payload.geaendert_am`, `divergenz_marken.tabellen_stand.am`). Diese Werte hängen nur vom Zufall oder von der Uhr beim Aufbau ab.

| Stand | ansicht_rechte | rechte_katalog | role_permissions | event_log (Journal) | Schema |
|---|---|---|---|---|---|
| ① nur Basis + seed (der Seed-Unterschied selbst) | +19 neu | 24 alt ↔ 25 neu (24 geänderte Standards + `schreiben.stammdaten_import`) | +3 neu | +3 (Einträge zu den 3 Zeilen) | – |
| ② **mit den 22** | **0** | **0** | **0** | **0** | **0** |
| ③ die 22 **ohne** 180300/180900 | 0 | 24 ↔ 25 | +3 | +3 | – |

- **Gleich:** Nach den 22 sind alter und neuer Seed in allen Tabellen und im Schema deckungsgleich. Die Endstände haben role_permissions 1813, rechte_katalog 306, ansicht_rechte 66 Zeilen. Eine **Nachzug-Migration ist nicht nötig**, deshalb gibt es keinen Vorschlag `20261030160000+`.
- **Wer holt was nach:** `20261029180300` und `20261029180900` holen `rechte_katalog` und `role_permissions` nach, siehe ③: ohne diese zwei bleibt genau dieser Unterschied stehen. Die 19 `ansicht_rechte`-Zeilen (A4-Menüs) holt **`20261029180500_r35_dispo_projektion`** nach, die einzige der 22, die `ansicht_rechte` schreibt. Die Erwartung des Koordinators stimmt also, ergänzt um 180500.
- Die Tabelle `permissions` gibt es in `public` nicht. Rechte stehen in `rechte_katalog`, `role_permissions` und `ansicht_rechte`. Der Seed schreibt außerdem `tabellen_klassen`, das ist ohne Unterschied.
- Die Zeilen im Journal `event_log` sind Historie: Auf Staging/Prod tragen sie den Zeitpunkt der 22, nicht den des Seeds. Inhaltlich sind sie gleich.

## Nachtrag `role_permissions`: Staging-Abgleich und Prod-Vorhersage (#20 issuecomment-6465912685 / -6465931645)
`node scripts/retest35/rp-abgleich.mjs` → `docs/AUTOPILOT/RETEST35/rp-abgleich.json`. Nur PGlite. Die Staging- und Prod-Werte sind aus den Kommentaren abgeschrieben. Der md5-Präfix wird je Rolle über `string_agg(permission, ',')` in **Byte-Ordnung (C)** gebildet; nur damit stimmen 14/16 Rollen.
Wo Werte abweichen, sucht das Skript die Zeilen-Differenz über alle bekannten Rechte, bis Anzahl **und** 10-stelliger md5 passen. Bei 40 Bit ist ein Zufallstreffer praktisch ausgeschlossen.

**① Staging (nach 3.5, 1814) gegen Repo-Soll (1811):** 14/16 Rollen sind identisch. Abweichend sind zwei Rollen, und Staging hat genau diese 3 Zeilen mehr:
| rolle | permission |
|---|---|
| ln_manager | `schreiben.kosten` |
| teamleiter | `schreiben.material` |
| teamleiter | `schreiben.bestaetigung` |

- Der Verdacht `antraege.vorschuss_entscheiden` (admin/gf/lohn) **trifft nicht zu**: administrator, geschaeftsfuehrung und lohn sind auf Staging gleich dem Repo-Soll.
- Keine Migration im Repo (und nicht `seed.sql`) gibt diese drei Rechte je an diese Rollen. Es sind also **keine Reihenfolge-Effekte**, sondern von Hand gesetzte Rechte (Rechte-UI/Admin) auf Staging.

**② Prod vor 3.5 (1852) gegen den 3.4-Stand:** 14/16 Rollen sind identisch. Prod hat mehr:
- einsatzleiter **+7**: `schreiben.fuhrpark`, `schreiben.kraftstoff`, `schreiben.ln`, `schreiben.nachtrag`, `schreiben.nachtrag_entscheiden`, `schreiben.projekte`, `schreiben.verwaltung`
- teamleiter **+8**: `schreiben.abwesenheit`, `schreiben.audit_mappe`, `schreiben.bestaetigung`, `schreiben.nachfassen`, `schreiben.nachtrag`, `schreiben.notation`, `schreiben.projekte`, `schreiben.verwaltung`
- Auch diese gibt keine Repo-Migration an diese Rollen: per Admin gepflegte Prod-Rechte. Mit diesen 15 Zeilen ist der Prod-Stand vollständig rekonstruiert, Anzahl und md5 stimmen für alle 16 Rollen.

**③ Vorhersage Prod nach den 22** (rekonstruierter Prod-Stand, dann die 22 in PGlite eingespielt): **1826 Zeilen**
| Rolle | Zahl | md5-Präfix | die 22: weg / dazu | = Staging? |
|---|---|---|---|---|
| administrator | 306 | 18fe702b70 | +`schreiben.stammdaten_import` | ja |
| einsatzleiter | 153 | 889f345701 | – | nein (Prod +7, Staging 146) |
| einsatzplaner | 34 | d2c6b72d9e | −notation/fuhrpark/verwaltung`.daten_lesen` | ja |
| fahrgemeinschaft | 59 | 7bfbb9c761 | −notation, verwaltung `.daten_lesen` | ja |
| fuhrpark | 72 | 481718fe64 | −notation, verwaltung `.daten_lesen` | ja |
| geschaeftsfuehrung | 280 | 25589eecf6 | +`schreiben.stammdaten_import` | ja |
| kraftstoff | 72 | 2149164b03 | −notation, verwaltung `.daten_lesen` | ja |
| ln_manager | 73 | 51c932935c | −3 `.daten_lesen` | nein (Staging +`schreiben.kosten`) |
| lohn | 93 | 9655d56c88 | −3 `.daten_lesen` | ja |
| materialwirtschaft | 57 | 51feffe030 | −3 `.daten_lesen` | ja |
| projektmanager | 57 | 6065fe3f41 | −3 `.daten_lesen` | ja |
| qualitaetsmanagement | 149 | d374c2f9e3 | – | ja |
| statistiker | 77 | 637579fb63 | −3 `.daten_lesen` | ja |
| teamleiter | 178 | a1e2a83771 | −`fuhrpark.daten_lesen`, +`schreiben.stammdaten_import` | nein (Prod +8, Staging 172) |
| unterkunft | 57 | 7c0795f08f | −3 `.daten_lesen` | ja |
| verwaltung | 109 | 61e7fc2cc3 | −`notation.daten_lesen` | ja |

„−3 `.daten_lesen`“ steht für notation, fuhrpark und verwaltung. Insgesamt nehmen die 22 29 Zeilen weg (alle `*.daten_lesen`, aus `20261029180500`, A4) und fügen 3 hinzu (`schreiben.stammdaten_import`, aus `20261029180900`). Rechnung: 1852 − 29 + 3 = 1826.

- **Entspricht Prod danach dem Repo-Soll?** Für 14 von 16 Rollen ja, Zeile für Zeile. Die Ausnahme sind die 15 Admin-Rechte (einsatzleiter +7, teamleiter +8): 1826 = 1811 + 15. Die 22 entfernen sie nicht und fügen keine hinzu. Es gibt keine Reihenfolge-Effekte.
- **Prod gegen Staging nach 3.5:** Unterschiede gibt es nur in den von Hand gepflegten Rechten. Prod hat einsatzleiter +7 und teamleiter +8, Staging hat ln_manager +1 und teamleiter +2. `schreiben.bestaetigung` für teamleiter steht auf beiden.
- Keine Änderung vorgenommen. Ob die Admin-Rechte bleiben, entscheidet der Inhaber.
