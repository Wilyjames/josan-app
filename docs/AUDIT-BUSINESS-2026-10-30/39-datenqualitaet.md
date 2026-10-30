# 39 · Datenqualität (Dubletten, Waisen, KV gegen Tabellen)

- **Bereich:** Datenqualität: Personen-Identität über Tabellen und KV, Dubletten, verwaiste Zeilen, Parität KV ↔ Tabellen.
- **Betroffene Rollen:** alle mit Personenbezug, vor allem Dispo/Planung (Bestätigungen, Wochenplan), Lohn/Büro (Abrechnung, Freigabe), Verwaltung (Stammdaten), Mitarbeiter (eigene Bestätigung).
- **Basis:** `ad11ace5f` (Prod-Commit `ext/train-r363`).
- **Methode:**
  - Code gelesen: `scripts/k4/duplikat-suche.mjs`, `scripts/w2-kv/kv-spiegel.mjs`, `scripts/schalter/d2-pruefen.mjs`, `scripts/db-manifest.mjs` und Migrationen.
  - Schema aus den Migrationen in PGlite nachgebaut (`db-manifest.mjs pglite`) und gegen das Staging-Manifest verglichen.
  - Auf **Staging** nur lesende SELECTs ausgeführt, jeweils in `begin transaction read only … rollback`.
  - `duplikat-suche.mjs` auf Staging ausgeführt (`--wochen 52`); davon wird nur die Zeile SUMME berichtet.
- **Zugriff:** nur lesend. Prod wurde nicht berührt. Alle Zahlen sind **Staging-Werte** und gelten nicht als Prod-Werte. Ausgegeben werden nur Zähler.

## Urteil

**Mit Einschränkungen.** Die tägliche Arbeit läuft. Es gibt aber **keinen regelmäßigen Datenqualitäts-Lauf**. Die Personen-Identität hängt an 44 Spalten ohne FK und an Namensschlüsseln ohne Eindeutigkeit. Auf Staging gibt es dadurch messbare Waisen, mehrdeutige Namen und eine stumme Lücke `mitarbeiter.funktionen`. Diese Lücke betrifft die Dokument-Sperrregel.

## Befunde

| Nr | Schwere | Datei:Zeile | Beleg (1 Satz) | Vorschlag | Aufwand |
|---|---|---|---|---|---|
| 1 | hoch | `supabase/migrations/20260925090100_push_kette_die_uhr.sql:37` (einzige aktive cron-Jobs) | Auf Staging laufen nur die cron-Jobs `push-uhr` und `push-uhr-kehraus`; es gibt keinen `.github/workflows`. Jede Paritäts-, Dubletten- und Waisenprüfung läuft nur von Hand; `kv_spiegel_fehler` hat 21 Einträge in 7 Tagen, die niemand meldet. | Den regelmäßigen Lauf aus §3 einrichten: täglich, nur lesend, nur Zähler, mit Alarm bei Zähler > 0. | M, 6 h |
| 2 | hoch | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:129-133` | `lohn_ma_uuid` löst eine Referenz auch über `lower(name)` auf und bricht Gleichstand nur über `deleted_at` (ignoriert `aktiv`). Auf Staging gibt es 28 Namensgruppen mit mehr als 1 Fiche (60 Fichen). 25 davon sind Paare aus einer aktiven Fiche und einer ausgetretenen Fiche (beide `deleted_at` leer). Die Auflösung über den Namen ist dort nicht deterministisch. | Tie-Break `aktiv desc, eintritt desc`; Namenszweig nur bei genau 1 Treffer; Prüfung 3.2 in den Lauf aufnehmen. | S, 2 h |
| 3 | hoch | `supabase/migrations/20261027030500_planbar_folgt_sperrregel.sql:68,94` | `ma_gesperrte_funktionen` und der Planbar-Check lesen `mitarbeiter.funktionen`. Auf Staging ist diese Spalte bei 117 von 136 KV-Fichen leer, während der KV Funktionen trägt. Eine an Funktionen gebundene Dokument-Sperre greift für diese Personen nicht. | Zuerst auf Prod zählen (Abfrage 3.6). Dann `funktionen` in `getragene_felder` aufnehmen oder aus `ma_funktionen` lesen. | M, 4 h |
| 4 | hoch | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:369` | `wochen_bestaetigungen` ist eindeutig auf `(woche_tag, namens_schluessel)`, und `mitarbeiter` hat auf dem Namensschlüssel nur einen nicht eindeutigen Index (`20261022130000_…:65`). Zwei aktive Namensgleiche teilen sich so eine Bestätigung. Auf Staging gilt das für 1 aktive Gruppe; 20 Plan-Zellen tragen einen mehrdeutigen Namen. | Neue Fiche mit vorhandenem Namensschlüssel in der Verwaltung warnen oder sperren; Bestätigung zusätzlich an `mitarbeiter_id` binden; Prüfung 3.2. | M, 6 h |
| 5 | mittel | `scripts/w2-kv/kv-spiegel.mjs:51,142` | `paritaet alle` kennt 51 Domänen, die DB hat 113 Spiegelquellen; 62 Domänen sind per `alle` nicht erreichbar. Ohne `--staging` liest das Skript **Prod**. Es öffnet keinen `read only`-Rahmen, anders als `vorschau`/`historie-vorschau`. | Domänen aus `kv_spiegel_quellen` lesen; Ziel ohne Default; immer `begin transaction read only … rollback`. | S, 2 h |
| 6 | mittel | `supabase/migrations/20261026231100_kvs_stammdaten.sql:170` | `kvs_stammdaten_paritaet` meldet auf Staging `abweichend=136/136`. Davon sind E-Mail 103, Start 116 und Tel 44 nur Unterschiede zwischen leerem Wert und `NULL`. Echte Abweichungen sind nur Funktionen 117 (Befund 3). Das Rauschen verdeckt also den echten Befund. | Im Vergleich `nullif(btrim(x),'')` verwenden; je Feld zählen statt eines Gesamtzählers. | S, 2 h |
| 7 | mittel | Manifest-Abgleich (PGlite = Staging) | 44 Personen-Spalten haben keinen FK; die Prüfer-Y-Liste nennt nur 20. Zusätzlich gefunden: `konversationen.mitarbeiter_id`, `nachrichten.von_ma_id`, `zeitbefunde.ma_id`, `durchfuehrung_befunde.ma_id`, `ma_kv_qualis.ma_id`, `ma_nachweise.ma_ref`, `material_*.ma_id`, `*_quelle_id`, `mitteilungen.mitarbeiter_source_id`, `*.leser_id`, `*.von_id`, `*.akteur`. Auf Staging verwaist: `konversationen` 6, `nachrichten.von_ma_id` 5, `profiles.mitarbeiter_id` 2 (ohne uuid), Plan-`maId` 16 Zellen. | Den Katalog in §1.3 als Prüfliste festschreiben (Abfrage 3.3). | S, 3 h |
| 8 | mittel | `supabase/migrations/20260912140000_m1_planung_schichten_eigene_tabellen.sql:312,358,388,450` | Bestätigungen, deren Namensschlüssel keine Fiche hat (Staging): `schicht_bestaetigungen` 175/352, `wochen_bestaetigungen` 45/94, `bestaetigung_erinnerungen` 20/20, `whatsapp_rueckmeldungen` 3/3, `planungs_faelle` 3/3; zusammen 15 Schlüssel in 4 Wochen. Wahrscheinlich Testnamen, aber keine Prüfung meldet das. | Abfrage 3.4 in den Lauf aufnehmen; auf Prod zuerst zählen. | S, 1 h |
| 9 | mittel | Parität `kv_spiegel_angleichen(…, false)`, Staging | 97 von 115 Domänen sind grün. Bei Spiegel **aus** trägt der KV Einträge, die Tabelle ist leer: `buero` 35, `lohnexporte` 23, `lohnkonditionen` 13, `nachweis` 13, `buerokonfig` 10, `bueroabschluss` 2, `lohnfreigabe` 1, `azkkorrektur` 1. Bei Spiegel **an** stehen `monatsabschluss` auf `fehlt=2` und `plan` auf `ueberzaehlig=1, struktur_abweichend=1` (13 Tabellen-Wochen gegen 12 KV-Wochen). | Kein `read_from`-Wechsel dieser Domänen ohne vorheriges `anwenden`. Für `monatsabschluss` und `plan` die Ursache klären. | M, 4 h |
| 10 | mittel | `scripts/k4/duplikat-suche.mjs` (SUMME, Staging, 52 Wochen) | 12 Wochen gelesen, 3 mit Befund: 8 doppelte Kästen, 22 Rennen-Ereignisse, 0 verschobene Magazin-Einträge, 1 Woche mit KV ≠ Tabelle. Vermutlich Spuren der VT2609-Tests; auf Prod nicht gemessen. | Die SUMME-Zeile in den Lauf aufnehmen; den Prod-Lauf macht der Deploy-Agent. | S, 1 h |
| 11 | klein | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:442` | `lohn_klaerungsfaelle`: 6 von 6 Zeilen auf Staging haben weder `mitarbeiter_ref` noch `mitarbeiter_id`. | Klären, ob das fachlich erlaubt ist; sonst eine CHECK-Regel. | S, 1 h |
| 12 | klein | Schema `mitarbeiter` | `personalnr` ist nicht eindeutig: auf Staging 1 doppelte Gruppe unter 26 Personalnummern. | Partieller UNIQUE-Index `where deleted_at is null and personalnr is not null`. Davor zählen. | S, 1 h |
| 13 | klein | Manifest-Vergleich PGlite ↔ Staging | Staging weicht vom Nachbau ab: 1 zusätzliche CHECK-Regel auf `profiles.role` und 4 andere `not null`-Angaben (`profiles.email/role/created_at`, `app_state.updated_at`). | `db-manifest.mjs vergleich` in den Lauf aufnehmen. | S, 1 h |
| 14 | klein | `scripts/schalter/d2-pruefen.mjs` | Das einzige `*-pruefen.mjs` unter `schalter/`. Es deckt nur `kvs:dokumente` ab und braucht ein App-Konto; auf Staging nicht ausgeführt, weil Konto-Umgebung fehlt. | Die anderen Schalter-Domänen an §3.5 anhängen statt je ein eigenes Skript zu schreiben. | S, 1 h |

Zählung: blockierend 0 · hoch 4 · mittel 6 · klein 4.

## 1. Katalog der vorhandenen Integritätsprüfungen

### 1.1 Manuell aufrufbare Skripte

| Prüfung | Was | Wie sicher | Regelmäßig? |
|---|---|---|---|
| `scripts/k4/duplikat-suche.mjs` | Doppelte Kästen, Duplizier-Rennen, verschobene Magazine, Kastenzahl KV ↔ `plan_bloecke` | Nur `SELECT` (Wortsperre) in einem `read only`-Rahmen; Prüfbank in PGlite | nein |
| `scripts/w2-kv/kv-spiegel.mjs paritaet` | `kv_spiegel_angleichen(d,false)` je Domäne, plus `glocke_kv_paritaet`, `kvs_plan_paritaet` | Liest nur, aber ohne `read only`-Rahmen, Default ist Prod, deckt 51 von 113 Domänen ab | nein |
| `kv-spiegel.mjs vorschau / historie-vorschau / historie-offen-vorschau` | `kv4_paritaet`, `kvs_kaskaden_paritaet`, offene Kaskaden ohne KV | `read only`-Rahmen | nein |
| `scripts/db-manifest.mjs vergleich` | Schema, Rechte, Constraints, FKs: Nachbau gegen Baseline oder live | Nur Katalog | nein (Baseline-Datei vom 26.10., 157 Migrationen) |
| `scripts/schalter/d2-pruefen.mjs` | `dokumente`: Köpfe gegen KV-Zeile, Größe in Bytes | App-Konto; Prod nur mit `--nur-lesen-prod` | nein |
| `scripts/material-code-dubletten.mjs` | Doppelte Artikel-Codes in `state:material` | Rechnet über eine Datei | nein |
| `scripts/domaenen/retest-e.mjs`, `scripts/retest356/notif-kvaus.mjs` | Parität einzelner Domänen in Retests | `read only` | nein |
| `scripts/v10/lauf4/invarianten/*` (18 Abendprüfungen, u. a. `PERSON_NICHT_ZWEIMAL`, `PLAN_KV_UND_TABELLEN_GLEICH`, `AUSTRITT_*`) | Fachliche Invarianten | Laufen nur auf einer Prüfbank-„Welt“, **nicht** gegen die DB | nein |

### 1.2 In der Datenbank

- **113 Spiegelquellen** in `kv_spiegel_quellen`, jede mit einer Funktion `kvs_*_paritaet`: Zählung `kv/tabelle/fehlt/ueberzaehlig/abweichend/unlesbar/fehler_24h`.
- **Allgemeine Paritätsfunktionen:** `kv4_paritaet`, `kv_lese_paritaet`, `kv_dateien_paritaet`, `glocke_kv_paritaet`.
- **Passive Fehlerprotokolle:** `kv_spiegel_fehler` (Staging: 21 Einträge in 7 Tagen) und `kv_lese_abweichungen` (Staging: 0). Keines löst einen Alarm aus.
- **Trigger-Wächter beim Schreiben:**
  - `tankbeleg_doppel_pruefen`;
  - `buero_tag_nicht_doppelt` (`buero_zeiten`);
  - `presence_genehmigt_pruefen`;
  - `app_state_ist_pruefung_garde`;
  - `pruefe_spalten_rechte*`.
- **Eindeutigkeiten auf Personenkopien:**
  - `UNIQUE (monat, mitarbeiter_ref)` auf `lohn_abrechnungsstand`, `lohn_freigaben`, `lohn_nachweis_azk`;
  - `(mitarbeiter_ref, art, funktion, gueltig_ab)` auf `lohn_stundensaetze`;
  - `(mitarbeiter_ref, gueltig_ab)` auf `buero_konditionen`;
  - `(woche_tag, namens_schluessel[, schicht_key])` auf den Bestätigungstabellen.
  - Diese Regeln sichern die **Kopie** ab, nicht die Person: dieselbe Person kann unter einer anderen Referenz noch einmal erscheinen.
- **Grundgerüst:** jede Tabelle hat einen PK (297 von 297); es gibt 473 FKs.
- **pg_cron:** nur `push-uhr` und `push-uhr-kehraus` (auf Staging gelesen). `dokumente-ablauf` steht in den Migrationen, ist auf Staging aber nicht geplant.

### 1.3 Personenkopien ohne FK (Nachbau = Staging, 44 Spalten)

- **`mitarbeiter_ref` (text):**
  - `lohn_abrechnungen`, `lohn_abrechnungsstand`, `lohn_stundensaetze`, `lohn_freigaben`, `lohn_klaerungsfaelle`, `lohn_exporte`, `lohn_nachweis_azk`;
  - `buero_zeiten`, `buero_konditionen`;
  - `unterkunft_entscheidungen`, `unterkunft_kandidaten`.
- **`namens_schluessel`:** `schicht_bestaetigungen`, `wochen_bestaetigungen`, `bestaetigung_erinnerungen`, `whatsapp_rueckmeldungen`, `planungs_faelle`.
- **`mitarbeiter_id` als text:**
  - `antraege_kv_eintraege`, `kraftstoff_kv_eintraege`, `notation_kv_eintraege`;
  - `profiles` (die Parallelspalte `mitarbeiter_uuid` hat einen FK);
  - **`konversationen`** (neu).
- **`mitarbeiter_id` als uuid ohne FK:** `unterkunft_entscheidungen`, `unterkunft_kandidaten`.
- **Weitere (neu gegenüber der Prüfer-Y-Liste):**
  - `zeitbefunde.ma_id`, `durchfuehrung_befunde.ma_id`, `ma_kv_qualis.ma_id`, `ma_nachweise.ma_ref`;
  - `material_journal.ma_id`, `material_rueckgaben.ma_id`, `material_bewegungen.empfaenger_id`;
  - `unterkunft_belegungen.ma_quelle_id`, `fahrgemeinschaft_*.ma_quelle_id`/`fahrer_quelle_id`;
  - `mitteilungen.mitarbeiter_source_id`, `nachrichten.von_ma_id`, `chat_kv_nachrichten.von_id`, `sakra_kanal_nachrichten.von_id`;
  - `anschlag_lesungen.leser_id`, `nachricht_lesungen.leser_id`;
  - `*.akteur`/`autor` (6 Spalten), `event_log.akteur`.
- **KV `plan:week:*` → `blocks[].p[][]`:** Index 1/2 = gemeldet/abgerechnet (Name), Index 4/5 = `maId`/`abMaId`.

## 2. Fehlende Prüfungen

1. **Regelmäßiger Lauf:** fehlt ganz (Befund 1).
2. **Auflösbarkeit der Personenkopien:** Referenz oder Schlüssel ohne Fiche, ID auf eine ausgetretene oder gelöschte Fiche, `mitarbeiter_id` ≠ `lohn_ma_uuid(mitarbeiter_ref)`. Keine Funktion prüft das.
3. **Namensgleiche (Homonyme):** Gruppen gleichen Namensschlüssels in `mitarbeiter` und in `app:stammdaten`, aktiv/aktiv gegen aktiv/ausgetreten. Keine Prüfung, keine Sperre.
4. **Doppelte Person über zwei Referenzen:** gleiche `(monat, mitarbeiter_id)` mit verschiedenem `mitarbeiter_ref`. Auf Staging 0, aber ungeprüft.
5. **Plan-Zellen:** Name ohne `maId`, `maId` ohne Fiche, `maId` und Name widersprechen sich, Name mehrdeutig.
6. **`profiles`:** Text-ID und uuid widersprechen sich, zwei Profile auf derselben Fiche, Profil ohne `auth.users`.
7. **Feldparität der Stammdaten pro Feld:** heute nur ein Gesamtzähler, der durch Unterschiede zwischen leerem Wert und `NULL` rauscht (Befund 6).
8. **Abdeckung aller 113 Domänen:** `kv-spiegel.mjs` deckt 51 ab (Befund 5).
9. **`kv_spiegel_fehler` als Alarm:** wird heute nicht ausgewertet.
10. **Live-Schemadrift:** `db-manifest vergleich --live` läuft nicht regelmäßig; die Baseline-Datei ist 4 Tage und rund 225 Migrationen alt.
11. **`personalnr` doppelt** und **`lohn_klaerungsfaelle` ohne Person:** keine Regel.

## 3. Vorschlag: regelmäßiger Datenqualitäts-Lauf (nur lesend)

**Rahmen:**
- Ein Skript `scripts/k4/datenqualitaet.mjs`, gebaut nach dem Muster von `duplikat-suche.mjs`: `nurLesen`-Wortsperre und je Abfrage ein `begin transaction read only; … ; rollback;`.
- Ref als Pflichtargument, Platzhalter `<Staging-Ref>`/`<Prod-Ref>`; Token nur aus der Umgebung.
- Ausgabe: je Prüfung **nur Zähler**, keine IDs und keine Namen.
- Zeitplan: täglich um 03:4x als geplante Aufgabe des Deploy-Agenten (Prod) und vorher auf Staging.
- Alarm, sobald ein Zähler über dem Vortag oder über `<Schwelle>` liegt.

Platzhalter in den Abfragen:
- `<T>`: Tabelle aus der Liste in §1.3;
- `<REF>`: deren Text-Referenzspalte;
- `<ID>`: deren uuid-Spalte;
- `<D>`: Domäne aus `kv_spiegel_quellen`.

**3.1 Stand und Fehlerprotokoll**
```sql
select (select count(*) from public.mitarbeiter where deleted_at is null)::int ma,
       (select count(*) from public.kv_spiegel_fehler where am > now() - interval '24 hours')::int spiegel_fehler_24h,
       (select count(*) from public.kv_lese_abweichungen)::int lese_abweichungen
```

**3.2 Homonyme und Auflösung über den Namen**
```sql
with g as (select public.namens_schluessel(name) k, count(*) n, count(*) filter (where aktiv) a
             from public.mitarbeiter where deleted_at is null group by 1 having count(*) > 1)
select count(*)::int gruppen, count(*) filter (where a > 1)::int aktiv_aktiv, count(*) filter (where a = 1)::int aktiv_ausgetreten
  from g
```
```sql
with kv as (select e ->> 'name' n from public.app_state a, jsonb_array_elements(a.value::jsonb -> 'mitarbeiter') e
             where a.key = 'app:stammdaten')
select count(*)::int kv_namensgruppen_doppelt
  from (select public.namens_schluessel(n) from kv group by 1 having count(*) > 1) x
```

**3.3 Auflösbarkeit je Personenkopie** (einmal je `<T>`)
```sql
select count(*)::int zeilen,
  count(*) filter (where nullif(btrim(<REF>),'') is null)::int ref_leer,
  count(*) filter (where <ID> is null)::int id_null,
  count(*) filter (where <ID> is not null and not exists (select 1 from public.mitarbeiter m where m.id = t.<ID>))::int id_verwaist,
  count(*) filter (where nullif(btrim(<REF>),'') is not null and not exists
      (select 1 from public.mitarbeiter m where m.source_key = t.<REF> or m.id::text = t.<REF>))::int ref_nur_ueber_name_oder_verwaist,
  count(*) filter (where <ID> is not null and exists (select 1 from public.mitarbeiter m where m.id = t.<ID> and (m.deleted_at is not null or not m.aktiv)))::int auf_ausgetretene,
  count(*) filter (where <ID> is not null and public.lohn_ma_uuid(<REF>) is distinct from <ID>)::int id_ungleich_ref
from public.<T> t
```
- Für `<T>` ohne `<ID>` (KV-Einträge, `konversationen`, `*_quelle_id`, `ma_id`) nur `ref_leer` und `ref_nur_ueber_name_oder_verwaist` zählen.
- Für `profiles` zusätzlich:
```sql
select count(*) filter (where nullif(btrim(mitarbeiter_id),'') is not null and mitarbeiter_uuid is not null
         and not exists (select 1 from public.mitarbeiter m where m.id = p.mitarbeiter_uuid
                          and (m.source_key = p.mitarbeiter_id or m.id::text = p.mitarbeiter_id)))::int text_uuid_widerspruch,
       (select count(*) from (select mitarbeiter_uuid from public.profiles where mitarbeiter_uuid is not null
                               group by 1 having count(*) > 1) x)::int uuid_doppelt,
       count(*) filter (where not exists (select 1 from auth.users u where u.id = p.id))::int ohne_auth
  from public.profiles p
```
- Doppelte Person über zwei Referenzen (je Lohn-Tabelle mit `monat`):
```sql
select count(*)::int from (select monat, mitarbeiter_id from public.<T> where mitarbeiter_id is not null
                            group by 1,2 having count(distinct mitarbeiter_ref) > 1) x
```

**3.4 Namensschlüssel-Tabellen** (je `<T>` aus `schicht_bestaetigungen`, `wochen_bestaetigungen`, `bestaetigung_erinnerungen`, `whatsapp_rueckmeldungen`, `planungs_faelle`)
```sql
select count(*)::int zeilen,
  count(*) filter (where not exists (select 1 from public.mitarbeiter m where m.deleted_at is null
                                      and public.namens_schluessel(m.name) = t.namens_schluessel))::int ohne_fiche,
  count(*) filter (where (select count(*) from public.mitarbeiter m where m.deleted_at is null
                           and public.namens_schluessel(m.name) = t.namens_schluessel) > 1)::int mehrdeutig,
  count(*) filter (where mitarbeiter_id is not null and exists (select 1 from public.mitarbeiter m where m.id = t.mitarbeiter_id
                    and public.namens_schluessel(m.name) <> t.namens_schluessel))::int id_name_widerspruch
from public.<T> t
```

**3.5 KV-Plan-Zellen (`pers`)**
```sql
with z as (select x.c from public.app_state a,
             jsonb_array_elements(case when jsonb_typeof(a.value::jsonb->'blocks')='array' then a.value::jsonb->'blocks' else '[]' end) b,
             jsonb_array_elements(case when jsonb_typeof(b->'p')='array' then b->'p' else '[]' end) p,
             jsonb_array_elements(case when jsonb_typeof(p)='array' then p else '[]' end) x(c)
            where a.key like 'plan:week:%' and jsonb_typeof(x.c)='array'),
n as (select nullif(btrim(c->>1),'') g, nullif(btrim(c->>4),'') gid, nullif(btrim(c->>2),'') ab, nullif(btrim(c->>5),'') abid from z)
select count(*) filter (where g is not null and gid is null)::int gemeldet_ohne_id,
       count(*) filter (where gid is not null and not exists (select 1 from public.mitarbeiter m where m.source_key = n.gid or m.id::text = n.gid))::int id_verwaist,
       count(*) filter (where g is not null and not exists (select 1 from public.mitarbeiter m where public.namens_schluessel(m.name) = public.namens_schluessel(n.g)))::int name_ohne_fiche,
       count(*) filter (where g is not null and (select count(*) from public.mitarbeiter m where public.namens_schluessel(m.name) = public.namens_schluessel(n.g)) > 1)::int name_mehrdeutig,
       count(*) filter (where ab is not null and abid is null)::int abgerechnet_ohne_id
  from n
```

**3.6 Parität aller Spiegel** (Domänen aus `kv_spiegel_quellen`, nicht aus einer Liste im Skript)
```sql
select public.kv_spiegel_angleichen('<D>', false) -> 'paritaet' as p
```
```sql
select public.kvs_plan_paritaet() as p
```
```sql
select public.glocke_kv_paritaet() as p
```
Zusätzlich die Stammdaten-Felder einzeln, damit leerer Wert und `NULL` als gleich gelten:
```sql
with f as (select x.f from public.app_state a, jsonb_array_elements(public.als_array(a.value::jsonb -> 'mitarbeiter')) x(f)
            where a.key = 'app:stammdaten' and jsonb_typeof(x.f) = 'object'),
j as (select f.f, m.* from f join public.mitarbeiter m on m.source_key = public.sd_id(f.f))
select count(*) filter (where nullif(btrim(public.sd_text(j.f,'<FELD>')),'') is distinct from nullif(btrim(j.<SPALTE>),''))::int <FELD>_abweichend,
       count(*) filter (where cardinality(coalesce(public.sd_liste(j.f,'funktionen'),'{}')) > 0
                         and cardinality(coalesce(j.funktionen,'{}')) = 0)::int funktionen_nur_im_kv
  from j
```

**3.7 Dubletten und Schema**
- `node scripts/k4/duplikat-suche.mjs --ref <Ref> --wochen 8`: nur die Zeile `SUMME` übernehmen.
- `node scripts/db-manifest.mjs vergleich --live`: nur die Anzahl der Abweichungen.
- Eindeutigkeitslücken:
```sql
select (select count(*) from (select personalnr from public.mitarbeiter where deleted_at is null and personalnr is not null
                               group by 1 having count(*) > 1) x)::int personalnr_doppelt,
       (select count(*) from public.lohn_klaerungsfaelle where nullif(btrim(mitarbeiter_ref),'') is null and mitarbeiter_id is null)::int klaerung_ohne_person
```

## 4. Einordnung der Risiken

| Risiko | Schwere | Wahrscheinlichkeit Prod | Folge |
|---|---|---|---|
| Namensgleiche (aktiv und ausgetreten) bei Auflösung über den Namen (Lohnabschluss, Bestätigung, Plan) | hoch | mittel: auf Staging 25 Paare, und die Fichen stammen aus Migrationsdaten | Lohn- oder Bestätigungszeile hängt an der falschen Fiche; stiller Fehler |
| `mitarbeiter.funktionen` leer → Sperrregel greift nicht | hoch | unbekannt: auf Prod zählen | Person mit abgelaufenem Pflichtnachweis bleibt planbar (Compliance) |
| Zwei aktive Namensgleiche teilen eine Wochenbestätigung | hoch | niedrig: auf Staging 1 Gruppe | Eine Person bestätigt für beide |
| Kein regelmäßiger Lauf / `kv_spiegel_fehler` ungelesen | hoch | sicher (strukturell) | Drift wird erst beim Umschalten oder in der Abrechnung sichtbar |
| Spiegel aus, KV trägt Lohn-/Büro-Daten, Tabellen leer | mittel | sicher, solange der Spiegel aus ist | Ein `read_from`-Wechsel ohne `anwenden` zeigt leere Listen |
| Verwaiste Text-IDs (Chat, Nachrichten, Profile, Plan-`maId`) | mittel | mittel | Absender oder Konto ohne Person; Anzeige „unbekannt“, fehlende Benachrichtigung |
| Waisen-Bestätigungen (Name ohne Fiche) | mittel | unbekannt | Falsche Quote „bestätigt“; Erinnerungen ins Leere |
| Paritäts-Rauschen (leerer Wert / `NULL`) | mittel | sicher | Echte Abweichung bleibt im Gesamtzähler versteckt |
| Doppelte Kästen / Duplizier-Rennen | mittel | niedrig nach K4 (Staging: Testspuren) | Doppelte Einsätze im Plan |
| `personalnr` doppelt, Klärungsfall ohne Person, Schemadrift der Profile | klein | niedrig | Export- oder Zuordnungsfehler im Einzelfall |

## Fehlende Bildschirme (Bereich Datenqualität)

1. **Datenqualitäts-Übersicht** für Administration/GF: Zähler aus §3 mit Verlauf. Heute gibt es dafür keine UI.
2. **Warnung bei Namensgleichheit** beim Anlegen einer Fiche in der Verwaltung.
3. **Anzeige von `kv_spiegel_fehler`:** die Tabelle wird geschrieben, aber nirgends gezeigt.
4. **Klärliste „Person nicht zuordenbar“:** Plan-Zellen und Bestätigungen ohne Fiche, zum Zuordnen.

## Messungen

- Alle Werte: **Staging, gelesen am 30.10.2026, nur lesend, kein Prod-Wert.**
- Staging-Stand: 382 Migrationen, die letzte ist gleich der jüngsten im Repo.
- Stammdaten: 209 Fichen in der Tabelle (136 aktiv und im KV, 73 ausgetreten und nur in der Tabelle); 136 im KV; 51 Profile.
- Schema: Nachbau (PGlite) und Staging gleich in Tabellen (303), Spalten (3573), Indizes (878) und FKs (473); 1 zusätzliche CHECK-Regel und 4 abweichende `not null`-Angaben auf Staging.
- Parität: 115 Domänen gemessen (113 Spiegel, plus `glocke` und `plan`); 97 grün, 18 mit Zähler > 0. Davon 7 nur `andere_quelle`: `fuhrpark` 42, `erinner` 6, `bareme` 3, `wa` 3, `psaq` 3, `dokumentationen` 1, `notifstatus` 1. Die Bedeutung von `andere_quelle` ist nicht geprüft.
- Plan-Zellen: 2527 Zellen, davon 404 mit Name „gemeldet“:
  - 29 ohne `maId`;
  - 16 mit `maId` ohne Fiche;
  - 33 mit Name ohne Fiche;
  - 20 mit mehrdeutigem Namen;
  - 0 mit Widerspruch zwischen `maId` und Name.
- Plan-Zellen „abgerechnet“: 150, davon 27 ohne ID und 31 mit Name ohne Fiche.
- Text-IDs der KV-Einträge:
  - `antraege` 98 Zeilen, davon 79 leer und 0 verwaist;
  - `kraftstoff` 205 Zeilen, davon 129 leer und 0 verwaist;
  - `notation` 4 Zeilen, davon 3 leer und 0 verwaist.
- `unterkunft_*`: 0 verwaist.

## Nicht geprüft / unsicher

- **Prod nicht gelesen** (Auftrag). Ob die Staging-Waisen und Namensgleichen auf Prod genauso vorkommen, ist offen. Die Abfragen aus §3 sind dafür vorbereitet.
- `d2-pruefen.mjs` nicht ausgeführt: Konto-Umgebung (`KONTO_EMAIL`/`KONTO_PASSWORT`) fehlt.
- `kv-spiegel.mjs` selbst nicht gestartet, weil Default Prod und ohne `read only`-Rahmen. Dieselben Funktionen liefen mit `p_anwenden=false` in einem eigenen `read only`-Rahmen.
- Ob `mitarbeiter.funktionen` fachlich die Quelle sein soll oder `ma_funktionen` (bei `verwaltung` als `nicht_gespiegelt` gemeldet) bzw. `getragene_felder`, ist nicht abschließend geklärt (Befund 3).
- Ob die Staging-Waisen (Bestätigungen, Plan) VT2609-Testnamen sind, lässt sich ohne Namenseinsicht nicht belegen.
- `andere_quelle` und die Ursache von `monatsabschluss fehlt=2` (bei `kv=2`, `tabelle=2`) sind nicht analysiert.
- Bekannter Datumsrückstand von einem Tag in `schichten` (Kommentar in `PLAN_KV_UND_TABELLEN_GLEICH`, Migration 20261010100000) nicht nachgemessen.
