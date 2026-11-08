-- =============================================================================
-- K1-UMZUG-D6 (U6, 31.10.2026) — UMZUG „Bestätigung / Zeit / Durchführung“ :
-- DIE ZIELE DER SCHREIB-TÜR JE ZEILE, DOMÄNE FÜR DOMÄNE (KV-PLAN Étape 6).
-- =============================================================================
-- MANIFEST
--   Los          D6 (Block 20261031510000–20261031519999)
--   Domänen      state:conf2, state:conf, state:ist, state:anwesen,
--                state:zeitbefunde, state:verf, state:elkontrolle,
--                state:durchfuehrung, state:warueck, state:erinner, state:wa,
--                state:psaq, state:hinweise, state:msgs, plan:index
--   KERN         066f9191b (K1-UMZUG-U1, 20261031160000) : generische Tür
--                kv_zeilen_setzen, Anmeldung kv_zeilen_domaenen, Schalter
--                read_from["schreib_zeile.<domaene>"] = "ein" (schreib_zeile_an),
--                Standard AUS. Hier : je Domäne EINE Zeile kv_zeilen_domaenen
--                (⑥, los 'D6'), Client-Anmeldung src/lib/umzug/d6Anmelden.js.
--   NEU          public.umzug_d6_ziel(text)           — das Ziel je Schlüssel
--                public.umzug_d6_zeile(text, text, text) — EINE Zeile der
--                                                         Entitätstabelle (Spiegel)
--                public.umzug_d6_vorschau()            — Zählung KV ↔ Tabelle ↔ kv_zeilen
--                public.plan_kv_index + kvs_plan_index(_paritaet) — der
--                fehlende Spiegel von plan:index (eine Zeile je Wochen-Tag)
--                public.plan_index_setzen(jsonb, jsonb) — die Tür von
--                plan:index (Liste von Texten : keine Form des KERNS ; die
--                Domäne meldet sie beim KERN-Haken zeilenTuerSetzen an, wie
--                eventlog in U1). INVOKER, CAS je Wochen-Tag.
--   Schalter     app_config.read_from["schreib_zeile.<domaene>"] = "ein"
--                (KERN). Diese Migration setzt KEINEN Schalter.
--   Spiegel      plan_index wird registriert, bleibt aber AUS
--                (app_config.kv_spiegel["plan_index"] fehlt).
--   Rechte       unverändert : role_permissions, RLS und Policies
--                BESTEHENDER Tabellen bleiben. Neu ist nur plan_kv_index
--                (Lesen = app_state_lesbar(quelle), Schreiben = Spiegel).
--   Daten        keine. Kein Rückfüllen, kein app_state berührt.
--
-- WARUM. Prod 7 Tage (Deploy-Messung, PROD-MESSUNG.md) : „zusammengeführt“
-- ist 19, zeitbefunde 7, conf2 5+1 Abbruch, msgs 3, elkontrolle 1, anwesen 1.
-- Jede Geste schreibt den GANZEN Wert mit CAS auf die Version des
-- Schlüssels : zwei Geräte, die zwei VERSCHIEDENE Einträge ändern,
-- kollidieren.
--
-- FORMEN (gleich kv4_teile, 20261027010000 ; Identität = eintrag_id der
-- Entitätstabelle, damit die Parität JE ZEILE ohne zweite Regel geht) :
--   objekt      Mitglied <k>                     (conf2, conf, ist, anwesen,
--               zeitbefunde, elkontrolle, durchfuehrung, wa, psaq, hinweise)
--   liste       Element mit id                   (warueck, msgs)
--   objekt2     „<k1>|<k2>“                      (verf : maId|Tag)
--   objektliste „<k>|<wert>“                     (erinner : woche_name|ts)
--   menge       der Wert selbst (Liste von Texten) (plan:index : Wochen-Tag)
-- Der KERN kennt objekt / liste / wert. verf und erinner melden sich deshalb
-- GRÖBER an (objekt : eine Zeile je Person bzw. je Woche_Name) — zwei Geräte
-- an zwei Personen kollidieren nie mehr, zwei Geräte an derselben Person
-- bekommen eine benannte Kollision dieser Zeile. plan:index (menge) hat die
-- eigene Tür ⑦ (CAS je Wochen-Tag).
--
-- AUSLÖSER DER ENTITÄTSTABELLEN : keiner der Spiegel schreibt in eine Tabelle
-- mit Glocke. warueck schreibt bestaetigung_kv_rueckmeldungen, NICHT
-- whatsapp_rueckmeldungen (trg_70_eingang) ; erinner schreibt
-- bestaetigung_erinnerungen, NICHT erinnerungen (trg_50_*). Die Zeilen-Tür
-- schreibt die KV-Kopie, der Spiegel die Zeile : eine Glocke kann nicht
-- doppelt läuten (Bank d6-zeilen-pglite, „keine Glocke“).
--
-- ROLLBACK (Reihenfolge) :
--   update public.app_config set value = value - 'plan_index' where key = 'kv_spiegel';
--   delete from public.kv_spiegel_quellen where domaene = 'plan_index';
--   select public.kv_spiegel_ausloeser_bauen();
--   delete from public.kv_zeilen_domaenen where los = 'D6';
--   drop function if exists public.plan_index_setzen(jsonb, jsonb);
--   drop function if exists public.umzug_d6_tag_ende(text);
--   drop function if exists public.umzug_d6_vorschau();
--   drop function if exists public.umzug_d6_zeile(text, text, text);
--   drop function if exists public.umzug_d6_ziel(text);
--   drop function if exists public.kvs_plan_index_paritaet();
--   drop function if exists public.kvs_plan_index(text, text, bigint, text);
--   delete from public.tabellen_klassen where tabelle = 'plan_kv_index';
--   drop table if exists public.plan_kv_index;
-- =============================================================================

-- ① plan:index — die Entitätstabelle (eine Zeile je Wochen-Tag), Form von kv4
create table if not exists public.plan_kv_index (
  quelle      text not null,                -- die KV-Schlüssel (plan:index)
  teil        text not null default '',
  eintrag_id  text not null,                -- der Wochen-Tag
  daten       jsonb not null,               -- der Eintrag, wie der KV ihn trägt (ein Text)
  kv_version  bigint,
  updated_at  timestamptz not null default now(),
  primary key (quelle, teil, eintrag_id)
);
alter table public.plan_kv_index enable row level security;
revoke all on public.plan_kv_index from public, anon, authenticated;
grant select on public.plan_kv_index to authenticated;
drop policy if exists plan_kv_index_lesen on public.plan_kv_index;
-- Lesen : die Regel der KV-Schlüssel (app_state_lesbar), Zeile für Zeile. Schreiben : der Spiegel allein.
create policy plan_kv_index_lesen on public.plan_kv_index for select to authenticated
  using (public.app_state_lesbar(quelle));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('plan_kv_index', 'betrieb',
  'K1-UMZUG-D6 (31.10.2026) : die Wochen-Tags von plan:index, eine Zeile je Woche (Spiegel kvs_plan_index). Die Sortie d usine leert den Schluessel, die Tabelle folgt.',
  'plan:index')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- ② der Spiegel : plan:index (Liste von Texten) → plan_kv_index
create or replace function public.kvs_plan_index(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_neu jsonb;
  v_ins int := 0;
  v_weg int := 0;
begin
  if p_neu is not null then
    begin
      v_neu := p_neu::jsonb;
    exception when others then
      v_neu := null;
    end;
    if v_neu is null or jsonb_typeof(v_neu) not in ('array', 'null') then
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, sqlstate, meldung)
      values ('plan_index', p_key, p_version, '22023', 'kvs_plan_index : keine Liste von Wochen-Tags');
      return jsonb_build_object('geschrieben', 0, 'fehler', 1);
    end if;
    if jsonb_typeof(v_neu) = 'null' then v_neu := '[]'::jsonb; end if;
  else
    v_neu := '[]'::jsonb;    -- Schlüssel gelöscht : seine Zeilen gehen mit
  end if;
  -- was der KV nicht mehr trägt, verlässt die Tabelle (nie eine jüngere Zeile)
  delete from public.plan_kv_index t
   where t.quelle = p_key and coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
     and not exists (select 1 from jsonb_array_elements(v_neu) e
                      where jsonb_typeof(e) = 'string' and (e #>> '{}') = t.eintrag_id);
  get diagnostics v_weg = row_count;
  insert into public.plan_kv_index (quelle, teil, eintrag_id, daten, kv_version, updated_at)
  select p_key, '', x, to_jsonb(x), p_version, now()
    from (select distinct e #>> '{}' x from jsonb_array_elements(v_neu) e
           where jsonb_typeof(e) = 'string' and (e #>> '{}') <> '') s
  on conflict (quelle, teil, eintrag_id) do nothing;
  get diagnostics v_ins = row_count;
  if exists (select 1 from jsonb_array_elements(v_neu) e where jsonb_typeof(e) <> 'string') then
    insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, sqlstate, meldung)
    values ('plan_index', p_key, p_version, '22023', 'kvs_plan_index : Eintrag ohne Text (nicht gespiegelt)');
  end if;
  return jsonb_build_object('geschrieben', v_ins, 'entfernt', v_weg);
end;
$$;
revoke all on function public.kvs_plan_index(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_plan_index_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with kv as (
    select distinct e #>> '{}' tag
      from public.app_state a, jsonb_array_elements(case when jsonb_typeof(a.value::jsonb) = 'array' then a.value::jsonb else '[]'::jsonb end) e
     where a.key = 'plan:index' and jsonb_typeof(e) = 'string'
  ), t as (select eintrag_id tag from public.plan_kv_index where quelle = 'plan:index')
  select jsonb_build_object(
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.tag = kv.tag)),
    'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv where kv.tag = t.tag)),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'plan_index' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_plan_index_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('plan_index', 'plan:index', false, 'kvs_plan_index', 'kvs_plan_index_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
select public.kv_spiegel_ausloeser_bauen();

-- ③ das Ziel je Schlüssel : Domäne (= Name des Schalters schreib_zeile.<d>),
--    Spiegel-Domäne (kv_spiegel), Lese-Domäne (kv_lese_quellen / kvl_zeilen),
--    Entitätstabelle, `spec` = die Anmeldung beim KERN (kv_zeilen_domaenen,
--    unten ⑥ ; Form teil/pfad/form), `zeilen_form` = die Identität der Zeile
--    in der Entitätstabelle (kv4_teile). Gleich src/lib/umzug/d6Ziele.js.
--    demo: ist nie ein Ziel.
create or replace function public.umzug_d6_ziel(p_key text)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select case p_key
    when 'state:conf2' then '{"domaene": "bestaetigungen", "spiegel": "bestaetigungen", "lese": "bestaetigungen", "tabelle": "bestaetigung_kv_eintraege", "prozess": ["wochen_bestaetigungen", "schicht_bestaetigungen"], "zeilen_form": "objekt", "spec": [{"teil": "", "pfad": [], "form": "objekt"}]}'
    when 'state:conf' then '{"domaene": "bestaetigungen_v1", "spiegel": "bestaetigungen", "lese": "bestaetigungen_v1", "tabelle": "bestaetigung_kv_eintraege", "prozess": ["wochen_bestaetigungen"], "zeilen_form": "objekt", "spec": [{"teil": "", "pfad": [], "form": "objekt"}]}'
    when 'state:ist' then '{"domaene": "ist", "spiegel": "ist", "lese": "ist", "tabelle": "ist_zeiten", "zeilen_form": "objekt", "spec": [{"teil": "", "pfad": [], "form": "objekt"}]}'
    when 'state:anwesen' then '{"domaene": "anwesen", "spiegel": "anwesen", "lese": "anwesen", "tabelle": "durchfuehrung_kv_eintraege", "zeilen_form": "objekt", "spec": [{"teil": "", "pfad": [], "form": "objekt"}]}'
    when 'state:zeitbefunde' then '{"domaene": "zeitbefunde", "spiegel": "zeitbefunde", "lese": "zeitbefunde", "tabelle": "zeitbefunde", "zeilen_form": "objekt", "spec": [{"teil": "", "pfad": [], "form": "objekt"}]}'
    when 'state:verf' then '{"domaene": "verf", "spiegel": "verf", "lese": "verf", "tabelle": "ma_verfuegbarkeit", "zeilen_form": "objekt2", "spec": [{"teil": "", "pfad": [], "form": "objekt"}]}'
    when 'state:elkontrolle' then '{"domaene": "elkontrolle", "spiegel": "elkontrolle", "lese": "elkontrolle", "tabelle": "einsatz_kontrollen", "zeilen_form": "objekt", "spec": [{"teil": "", "pfad": [], "form": "objekt"}]}'
    when 'state:durchfuehrung' then '{"domaene": "durchfuehrung", "spiegel": "durchfuehrung", "lese": "durchfuehrung", "tabelle": "durchfuehrung_kv_eintraege", "zeilen_form": "objekt", "spec": [{"teil": "", "pfad": [], "form": "objekt"}]}'
    when 'state:warueck' then '{"domaene": "warueck", "spiegel": "warueck", "lese": "warueck", "tabelle": "bestaetigung_kv_rueckmeldungen", "zeilen_form": "liste", "spec": [{"teil": "", "pfad": [], "form": "liste"}]}'
    when 'state:erinner' then '{"domaene": "erinner", "spiegel": "erinner", "lese": "erinner", "tabelle": "bestaetigung_erinnerungen", "zeilen_form": "objektliste", "spec": [{"teil": "", "pfad": [], "form": "objekt"}]}'
    when 'state:wa' then '{"domaene": "wa", "spiegel": "wa", "lese": "wa", "tabelle": "wochenplan_versand", "zeilen_form": "objekt", "spec": [{"teil": "", "pfad": [], "form": "objekt"}]}'
    when 'state:psaq' then '{"domaene": "psaq", "spiegel": "psaq", "lese": "psaq", "tabelle": "psa_quittungen", "zeilen_form": "objekt", "spec": [{"teil": "", "pfad": [], "form": "objekt"}]}'
    when 'state:hinweise' then '{"domaene": "hinweise", "spiegel": "hinweise", "lese": "hinweise", "tabelle": "baustellen_kv_hinweise", "zeilen_form": "objekt", "spec": [{"teil": "", "pfad": [], "form": "objekt"}]}'
    when 'state:msgs' then '{"domaene": "msgs", "spiegel": "msgs", "lese": "msgs", "tabelle": "chat_kv_nachrichten", "zeilen_form": "liste", "spec": [{"teil": "", "pfad": [], "form": "liste"}]}'
    when 'plan:index' then '{"domaene": "plan_index", "spiegel": "plan_index", "lese": null, "tabelle": "plan_kv_index", "zeilen_form": "menge", "spec": null}'
  end::jsonb
$$;
revoke all on function public.umzug_d6_ziel(text) from public, anon;
grant execute on function public.umzug_d6_ziel(text) to authenticated, service_role;

-- ④ EINE Zeile der Entitätstabelle (daten, null = keine Zeile), für die
--    Parität JE ZEILE der Tür. Nur für ein Ziel von ③ und nur für wen der
--    KV-Schlüssel lesbar ist (sonst Ausnahme / null) : kein neuer Lesepfad.
create or replace function public.umzug_d6_zeile(p_key text, p_teil text, p_id text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_ziel jsonb := public.umzug_d6_ziel(p_key);
  v      jsonb;
begin
  if v_ziel is null then
    raise exception 'umzug_d6_zeile : kein Ziel der Zeilen-Tür (%)', p_key using errcode = '22023';
  end if;
  if not coalesce(public.app_state_lesbar(p_key), false) then return null; end if;
  if v_ziel ->> 'lese' is null then
    select daten into v from public.plan_kv_index
     where quelle = p_key and teil = coalesce(p_teil, '') and eintrag_id = p_id;
    return v;
  end if;
  select z -> 'd' into v
    from jsonb_array_elements(public.kvl_zeilen(v_ziel ->> 'lese', p_key)) z
   where coalesce(z ->> 't', '') = coalesce(p_teil, '') and z ->> 'i' = p_id
   limit 1;
  return v;
end;
$$;
revoke all on function public.umzug_d6_zeile(text, text, text) from public, anon;
grant execute on function public.umzug_d6_zeile(text, text, text) to authenticated, service_role;

-- ⑤ Vorschau des Runbooks : je Schlüssel die Parität seines Spiegels (Zählungen,
--    nie ein Wert). Nur service_role / Admin-SQL.
create or replace function public.umzug_d6_vorschau()
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  k   text;
  q   public.kv_spiegel_quellen;
  r   jsonb := '{}'::jsonb;
  p   jsonb;
begin
  foreach k in array array['state:conf2', 'state:conf', 'state:ist', 'state:anwesen', 'state:zeitbefunde', 'state:verf',
                           'state:elkontrolle', 'state:durchfuehrung', 'state:warueck', 'state:erinner', 'state:wa',
                           'state:psaq', 'state:hinweise', 'state:msgs', 'plan:index'] loop
    select * into q from public.kv_spiegel_quellen where domaene = public.umzug_d6_ziel(k) ->> 'spiegel';
    if not found then
      r := r || jsonb_build_object(k, jsonb_build_object('spiegel', 'fehlt'));
      continue;
    end if;
    begin
      execute format('select public.%I()', q.paritaet) into p;
    exception when others then
      p := jsonb_build_object('fehler', sqlstate);
    end;
    r := r || jsonb_build_object(k, jsonb_build_object('spiegel', q.domaene, 'an', public.kv_spiegel_an(q.domaene),
           'schalter', public.schreib_zeile_an(public.umzug_d6_ziel(k) ->> 'domaene'),
           'paritaet', p,
           'kv_zeilen', case when exists (select 1 from public.kv_zeilen_domaenen d where d.domaene = public.umzug_d6_ziel(k) ->> 'domaene')
                             then public.kv_zeilen_paritaet(public.umzug_d6_ziel(k) ->> 'domaene') end));
  end loop;
  return r;
end;
$$;
revoke all on function public.umzug_d6_vorschau() from public, anon, authenticated;
grant execute on function public.umzug_d6_vorschau() to service_role;

-- ⑥ die Anmeldung beim KERN : EINE Zeile je Domäne (Schlüssel-Muster, Spezifikation).
--    plan:index fehlt hier mit Absicht : seine Tür ist ⑦.
insert into public.kv_zeilen_domaenen (domaene, muster, spec, los)
select public.umzug_d6_ziel(k) ->> 'domaene', '^' || k || '$', public.umzug_d6_ziel(k) -> 'spec', 'D6'
  from unnest(array['state:conf2', 'state:conf', 'state:ist', 'state:anwesen', 'state:zeitbefunde', 'state:verf',
                    'state:elkontrolle', 'state:durchfuehrung', 'state:warueck', 'state:erinner', 'state:wa',
                    'state:psaq', 'state:hinweise', 'state:msgs']) k
on conflict (domaene) do update set muster = excluded.muster, spec = excluded.spec, los = excluded.los;

-- ⑦a das Wochenende eines Wochen-Tags „dd.mm-dd.mm.yy“ (gleich lib/ladeplan.js tagEnde) ; null = unlesbar
create or replace function public.umzug_d6_tag_ende(p_tag text)
returns date
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  m text[] := regexp_match(coalesce(p_tag, ''), '-(\d{2})\.(\d{2})\.(\d{2})$');
begin
  if m is null then return null; end if;
  return make_date(case when m[3]::int < 70 then 2000 else 1900 end + m[3]::int, m[2]::int, m[1]::int);
exception when others then
  return null;
end;
$$;
revoke all on function public.umzug_d6_tag_ende(text) from public, anon;
grant execute on function public.umzug_d6_tag_ende(text) to authenticated, service_role;

-- ⑦ die Tür von plan:index : Wochen-Tags hinzufügen / entfernen, CAS JE TAG.
--    · p_hinzu : ein Tag, der schon da ist, bleibt (idempotent : zwei Geräte,
--      die dieselbe Woche anlegen, bekommen dieselbe Zeile) ; ein neuer Tag
--      kommt an seine CHRONOLOGISCHE Stelle (⑦a, wie indexMitWoche), die
--      übrigen bleiben in ihrer Reihenfolge ;
--    · p_weg : ein Tag, der nicht (mehr) da ist → {ok:false, grund:'konflikt',
--      id} und NICHTS geschrieben (das andere Gerät hat ihn schon entfernt) ;
--    · Schalter schreib_zeile.plan_index AUS → {ok:false, grund:'aus'} ;
--    · die KV-Kopie mit den Rechten des Aufrufers (INVOKER, RLS + Wachen
--      wie heute), die Zeilen plan_kv_index zieht der Spiegel trg_95 nach.
create or replace function public.plan_index_setzen(p_hinzu_j jsonb, p_weg_j jsonb)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = public, pg_temp
as $$
declare
  p_hinzu text[];
  p_weg   text[];
  v_alt  text;
  v_db   bigint;
  v_l    jsonb;
  v_neu  jsonb;
  v_ver  bigint;
  v_pos  bigint;
  t      text;
begin
  if (p_hinzu_j is not null and jsonb_typeof(p_hinzu_j) <> 'array') or (p_weg_j is not null and jsonb_typeof(p_weg_j) <> 'array')
     or exists (select 1 from jsonb_array_elements(coalesce(p_hinzu_j, '[]') || coalesce(p_weg_j, '[]')) e where jsonb_typeof(e) <> 'string') then
    raise exception 'plan_index_setzen : Listen von Wochen-Tags erwartet' using errcode = '22023';
  end if;
  select array_agg(e #>> '{}') into p_hinzu from jsonb_array_elements(coalesce(p_hinzu_j, '[]')) e;
  select array_agg(e #>> '{}') into p_weg from jsonb_array_elements(coalesce(p_weg_j, '[]')) e;
  if not public.schreib_zeile_an('plan_index') then
    return jsonb_build_object('ok', false, 'grund', 'aus', 'domaene', 'plan_index');
  end if;
  if coalesce(cardinality(p_hinzu), 0) + coalesce(cardinality(p_weg), 0) = 0
     or coalesce(cardinality(p_hinzu), 0) + coalesce(cardinality(p_weg), 0) > 200 then
    raise exception 'plan_index_setzen : 1 bis 200 Tags erwartet' using errcode = '22023';
  end if;
  if exists (select 1 from unnest(coalesce(p_hinzu, '{}') || coalesce(p_weg, '{}')) x where x is null or x = '') then
    raise exception 'plan_index_setzen : leerer Tag' using errcode = '22023';
  end if;
  select a.value, a.version into v_alt, v_db from public.app_state a where a.key = 'plan:index' for update;
  if not found then
    insert into public.app_state (key, value, version, updated_at) values ('plan:index', '[]', 0, now()) on conflict (key) do nothing;
    select a.value, a.version into v_alt, v_db from public.app_state a where a.key = 'plan:index' for update;
  end if;
  v_l := coalesce(v_alt, '[]')::jsonb;
  if jsonb_typeof(v_l) <> 'array' then
    raise exception 'plan_index_setzen : plan:index ist keine Liste' using errcode = '22023';
  end if;
  foreach t in array coalesce(p_weg, '{}') loop
    if not (v_l @> jsonb_build_array(t)) then
      return jsonb_build_object('ok', false, 'grund', 'konflikt', 'teil', '', 'id', t);
    end if;
  end loop;
  select coalesce(jsonb_agg(e order by o), '[]'::jsonb) into v_neu
    from jsonb_array_elements(v_l) with ordinality x(e, o)
   where not (jsonb_typeof(e) = 'string' and (e #>> '{}') = any (coalesce(p_weg, '{}')));
  -- REGEL (Write-Skew, Reihenfolge) : plan:index ist chronologisch ; ein neuer
  -- Tag steht vor dem ersten Tag mit späterem Wochenende (gleich
  -- lib/ladeplan.js indexMitWoche / tagEnde), sonst hinten.
  foreach t in array coalesce(p_hinzu, '{}') loop
    if not (v_neu @> jsonb_build_array(t)) then
      select min(o) into v_pos from jsonb_array_elements(v_neu) with ordinality x(e, o)
       where public.umzug_d6_tag_ende(t) is not null and jsonb_typeof(e) = 'string'
         and public.umzug_d6_tag_ende(e #>> '{}') > public.umzug_d6_tag_ende(t);
      if v_pos is null then
        v_neu := v_neu || jsonb_build_array(t);
      else
        select coalesce(jsonb_agg(z order by o2), '[]'::jsonb) into v_neu from (
          select e z, (o * 2)::bigint o2 from jsonb_array_elements(v_neu) with ordinality x(e, o)
          union all select to_jsonb(t), (v_pos * 2 - 1)::bigint) q;
      end if;
    end if;
  end loop;
  if v_neu = v_l then
    return jsonb_build_object('ok', true, 'version', v_db, 'domaene', 'plan_index');
  end if;
  update public.app_state a set value = v_neu::text, version = v_db + 1, updated_at = now()
   where a.key = 'plan:index' and a.version = v_db
  returning a.version into v_ver;
  if v_ver is null then
    raise exception 'plan_index_setzen : KV-Kopie nicht geschrieben' using errcode = '42501';
  end if;
  return jsonb_build_object('ok', true, 'version', v_ver, 'domaene', 'plan_index');
end;
$$;
revoke all on function public.plan_index_setzen(jsonb, jsonb) from public, anon;
grant execute on function public.plan_index_setzen(jsonb, jsonb) to authenticated, service_role;
comment on function public.plan_index_setzen(jsonb, jsonb) is
  'K1-UMZUG-D6 : Tuer von plan:index (Wochen-Tags hinzufuegen/entfernen, CAS je Tag), Schalter schreib_zeile.plan_index = ein ; KV-Kopie mit den Rechten des Aufrufers.';
