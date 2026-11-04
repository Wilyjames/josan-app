-- =============================================================================
-- LOT B 03.11.2026 « Dokumente tout en lignes » ① — DER KOPF-STAND JE FICHE :
-- eine Zeile je Fiche (dokumente_kopf_zeile) statt einer Liste von 765 Ko,
-- und die Leser der Köpfe und Ketten aus diesen Zeilen (Index, kein Blob).
-- =============================================================================

-- BEFUND (Prod uvtruhrykxkvjutbzkup, 03.11., nur lesend) :
--  · dokumente_kopf_stand : 1 Zeile, 339 Köpfe in EINER jsonb-Liste (209 Ko
--    komprimiert), 1 lebendes / 28–35 tote Tupel (3,3 Mo) : jede Schreibung
--    einer Fiche schreibt die ganze Liste neu (jsonb_set auf der Liste = neuer
--    TOAST-Wert), ≈ 140 Ko WAL je dokument_setzen in PGlite (Blob 2,2 Mo).
--  · pg_stat_statements : dokumente_ketten_der_ids Ø 916 ms, dokumente_ketten_lesen
--    Ø 707 ms, dokumente_wahlkoepfe_lesen Ø 616 ms, dokumente_koepfe_stand_lesen
--    Ø 155 ms, dokumente_ma_koepfe_lesen Ø 309 ms : ketten_der_ids und
--    ma_koepfe_lesen zerlegen state:dokumente (2,8 Mo) bei JEDEM Aufruf ganz ;
--    die übrigen lesen die eine grosse Liste (detoast + Zerlegung von 765 Ko).
--  · kopf_stand eindeutig = true in Prod (nur Fiche-Objekte, jede id einmal).
--
-- WAS :
--  ① dokumente_kopf_zeile (key, id, pos, wurzel, kopf, pflicht) — EINE Zeile je
--    Fiche, abgeleitet ; pos = Stelle in der Liste (Reihenfolge des Blobs),
--    wurzel = coalesce(nullif(wurzel, ''), id) (die Ketten-Regel aller Leser).
--    RLS an, KEIN Recht für Clients (die Leser sind SECURITY DEFINER und fragen
--    app_state_lesbar wie die Policy app_state_lesen).
--  ② dokumente_kopf_stand.je_fiche : true → die Köpfe stehen in ①, liste/pflicht/
--    ids bleiben NULL (die Zeile des Stands trägt nur noch Version, Uhr, Länge,
--    n) ; false → die Liste wie bisher (Wert ohne eindeutige ids : der alte Weg).
--  ③ dokumente_kopf_stand_setzen : derselbe Kopf (dokument_kopf_aus), dieselbe
--    Pflicht (dokument_offene_pflicht) ; bei eindeutiger Liste in ① — nur die
--    Zeilen, deren Kopf/Stelle sich ändert, werden geschrieben.
--  ④ dokumente_kopf_stand_folgen : dieselben Wege wie 20261103120900 (Version
--    allein, eine bewiesene Fiche, der MA-Geste-Weg, sonst ganz) ; je_fiche →
--    die EINE Zeile der Fiche (Stelle aus ①), die Stand-Zeile nur Metadaten.
--    Dazu : josan.dokumente_direkt (dokumente_direkt_aktiv, ⑥) → nichts (die
--    Tür von 20261103171100 hat den Stand schon nachgeführt).
--  ⑤ die Leser — IDENTISCHE Antwort (Bank lot-b) :
--    dokumente_koepfe_stand_lesen, dokumente_wahlkoepfe_lesen,
--    dokumente_kopf_stand_fiche, dokumente_ketten_aus_zeilen (→ ketten_lesen),
--    dokumente_ketten_der_ids, dokumente_ma_koepfe_lesen : bei gültigem Stand
--    (gleiche Version, Uhr, Länge wie die KV-Zeile) aus ① und kv_zeilen ; sonst
--    der Weg von heute Wort für Wort.
--  ⑥ dokumente_direkt_aktiv(key, version) : die Marke der Tür (171100).
--
-- NICHT GEÄNDERT : der Blob, der Spiegel (ausgangsdokumente), kv_zeilen, die
--  Wachen, die Rechte (kein GRANT an Clients ausser den bestehenden Lesern), die
--  Form (kv_zeilen_form). Keine Daten gelöscht (① ist abgeleitet und wird aus
--  dem KV neu gebaut ; der Stand wird am Ende neu gerechnet).
-- REJOUABLE : create table/index if not exists, add column if not exists,
--  create or replace ; der Neuaufbau am Ende ist idempotent.
-- ROLLBACK (in dieser Reihenfolge) :
--   dokumente_kopf_stand_setzen aus 20261030240200, dokumente_kopf_stand_folgen
--   aus 20261103120900, dokumente_koepfe_stand_lesen aus 20261030240100,
--   dokumente_kopf_stand_fiche aus 20261031099600, dokumente_wahlkoepfe_lesen und
--   dokumente_ketten_aus_zeilen aus 20261103120920, dokumente_ketten_der_ids und
--   dokumente_ma_koepfe_lesen aus 20261101566000 (create or replace) ;
--   select public.dokumente_kopf_stand_setzen(a.key, a.value, a.version, a.updated_at)
--     from public.app_state a where a.key = 'state:dokumente';
--   drop function if exists public.dokumente_kopf_zeilen(text, bigint, timestamptz, bigint);
--   drop function if exists public.dokumente_kopf_je_fiche(text, bigint, timestamptz, bigint);
--   drop function if exists public.dokumente_kopf_liste(text, bigint, timestamptz, bigint, text);
--   drop function if exists public.dokument_wahl_aus(jsonb);
--   drop function if exists public.dokumente_ketten_zeilen_intern(text[]);
--   drop function if exists public.dokumente_kopf_zeile_setzen(text, jsonb, boolean);
--   (dokumente_kopf_zeile, je_fiche und dokumente_direkt_aktiv dürfen liegen bleiben.)
-- =============================================================================

-- Körper der SQL-Funktionen erst beim Aufruf binden (sie nennen Funktionen anderer Lose).
set check_function_bodies = off;

-- ① ---------------------------------------------------------------------------
create table if not exists public.dokumente_kopf_zeile (
  key     text   not null,
  id      text   not null,
  pos     bigint not null,
  wurzel  text   not null,
  kopf    jsonb  not null,
  pflicht boolean not null,
  primary key (key, id)
);
alter table public.dokumente_kopf_zeile add column if not exists wahl jsonb;
create index if not exists dokumente_kopf_zeile_pos on public.dokumente_kopf_zeile (key, pos);
create index if not exists dokumente_kopf_zeile_wurzel on public.dokumente_kopf_zeile (key, wurzel);
comment on table public.dokumente_kopf_zeile is
  'LOT B 03.11.2026 : der Kopf (dokument_kopf_aus) jeder Fiche von state:dokumente, eine Zeile je Fiche, abgeleitet ; gueltig, wenn dokumente_kopf_stand.je_fiche.';
alter table public.dokumente_kopf_zeile enable row level security;
revoke all on table public.dokumente_kopf_zeile from public, anon, authenticated;
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('dokumente_kopf_zeile', 'system',
  'LOT B 03.11.2026 : Kopf je Fiche von state:dokumente (abgeleitet, vom Ausloeser trg_97_dokumente_kopf_stand gehalten).',
  null)
on conflict (tabelle) do nothing;

-- Die acht Felder der Wahlköpfe (dokumente_wahlkoepfe_lesen / ma_koepfe_lesen), je Kopf einmal gerechnet.
create or replace function public.dokument_wahl_aus(p_kopf jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when jsonb_typeof(p_kopf) <> 'object' then p_kopf
              else (select coalesce(jsonb_object_agg(f.key, f.value), '{}'::jsonb)
                      from jsonb_each(p_kopf) f
                     where f.key in ('id', 'wurzel', 'version', 'zustand', 'vorlage', 'baustelle', 'anr', 'zeitraum')) end
$$;
-- ZUG5-KOLLISION (04.11.2026) : comme toute fonction de ce lot, pas pour anon (banc c15-38-10 ④).
revoke all on function public.dokument_wahl_aus(jsonb) from public, anon;
grant execute on function public.dokument_wahl_aus(jsonb) to authenticated, service_role;

-- ② ---------------------------------------------------------------------------
alter table public.dokumente_kopf_stand add column if not exists je_fiche boolean not null default false;

-- ⑥ ---------------------------------------------------------------------------
create or replace function public.dokumente_direkt_aktiv(p_key text, p_version bigint)
returns boolean
language sql
stable
set search_path = public, pg_temp
as $$
  select coalesce(current_setting('josan.dokumente_direkt', true), '') = txid_current()::text || '|' || coalesce(p_key, '') || '|' || coalesce(p_version::text, '')
$$;
revoke all on function public.dokumente_direkt_aktiv(text, bigint) from public, anon, authenticated;

-- ③ ---------------------------------------------------------------------------
create or replace function public.dokumente_kopf_stand_setzen(p_key text, p_value text, p_version bigint, p_am timestamptz)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_wert  jsonb;
  v_liste jsonb;
  v_n     bigint;
  v_fl    boolean[];
  v_ids   text[];
  v_ein   boolean;
  v_ok    boolean := true;
begin
  if p_value is null then
    delete from public.dokumente_kopf_stand where key = p_key;
    delete from public.dokumente_kopf_zeile where key = p_key;
    return;
  end if;
  begin
    v_wert := p_value::jsonb;
    if jsonb_typeof(v_wert) <> 'array' then
      v_liste := v_wert; v_n := 0; v_fl := null; v_ids := null; v_ein := false;
    else
      select coalesce(jsonb_agg(public.dokument_kopf_aus(d.dok) order by d.o), '[]'::jsonb),
             count(*) filter (where public.dokument_offene_pflicht(d.dok)),
             coalesce(array_agg(public.dokument_offene_pflicht(d.dok) order by d.o), '{}'::boolean[]),
             coalesce(array_agg(case when jsonb_typeof(d.dok) = 'object' then d.dok ->> 'id' end order by d.o), '{}'::text[]),
             coalesce(bool_and(jsonb_typeof(d.dok) = 'object' and coalesce(d.dok ->> 'id', '') <> ''), true)
               and count(distinct case when jsonb_typeof(d.dok) = 'object' then d.dok ->> 'id' end) = count(*)
        into v_liste, v_n, v_fl, v_ids, v_ein
        from jsonb_array_elements(v_wert) with ordinality d(dok, o);
    end if;
  exception when others then
    v_ok := false; v_liste := null; v_n := null; v_fl := null; v_ids := null; v_ein := false;
  end;
  if v_ok and v_ein and jsonb_typeof(v_liste) = 'array' then
    -- LOT B : eine Zeile je Fiche ; nur was sich ändert, wird geschrieben
    insert into public.dokumente_kopf_zeile as z (key, id, pos, wurzel, kopf, pflicht, wahl)
    select p_key, v_ids[h.o], h.o, coalesce(nullif(h.k ->> 'wurzel', ''), h.k ->> 'id'), h.k, v_fl[h.o], public.dokument_wahl_aus(h.k)
      from jsonb_array_elements(v_liste) with ordinality h(k, o)
    on conflict (key, id) do update
      set pos = excluded.pos, wurzel = excluded.wurzel, kopf = excluded.kopf, pflicht = excluded.pflicht, wahl = excluded.wahl
      where z.pos is distinct from excluded.pos or z.wurzel is distinct from excluded.wurzel
         or z.pflicht is distinct from excluded.pflicht or z.kopf is distinct from excluded.kopf
         or z.wahl is distinct from excluded.wahl;
    delete from public.dokumente_kopf_zeile z where z.key = p_key and not (z.id = any (v_ids));
    insert into public.dokumente_kopf_stand as s (key, version, am, laenge, gueltig, liste, n, pflicht, ids, eindeutig, je_fiche)
    values (p_key, p_version, p_am, octet_length(p_value), true, null, v_n, null, null, true, true)
    on conflict (key) do update
      set version = excluded.version, am = excluded.am, laenge = excluded.laenge, gueltig = true,
          liste = null, n = excluded.n, pflicht = null, ids = null, eindeutig = true, je_fiche = true;
    return;
  end if;
  delete from public.dokumente_kopf_zeile where key = p_key;
  insert into public.dokumente_kopf_stand as s (key, version, am, laenge, gueltig, liste, n, pflicht, ids, eindeutig, je_fiche)
  values (p_key, p_version, p_am, octet_length(p_value), v_ok, v_liste, v_n, v_fl, v_ids, v_ein, false)
  on conflict (key) do update
    set version = excluded.version, am = excluded.am, laenge = excluded.laenge, gueltig = excluded.gueltig,
        liste = excluded.liste, n = excluded.n, pflicht = excluded.pflicht, ids = excluded.ids,
        eindeutig = excluded.eindeutig, je_fiche = false;
end;
$$;
revoke all on function public.dokumente_kopf_stand_setzen(text, text, bigint, timestamptz) from public, anon, authenticated;

-- Eine Fiche in den Zeilen-Stand (je_fiche) : ersetzt (ihre Stelle) oder angehängt (am Ende).
create or replace function public.dokumente_kopf_zeile_setzen(p_key text, p_dok jsonb, p_hat_alt boolean)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_id   text := p_dok ->> 'id';
  v_alt  public.dokumente_kopf_zeile%rowtype;
  v_flag boolean;
  v_kopf jsonb;
begin
  if jsonb_typeof(p_dok) is distinct from 'object' or coalesce(v_id, '') = '' then return false; end if;
  select * into v_alt from public.dokumente_kopf_zeile z where z.key = p_key and z.id = v_id;
  if found is distinct from p_hat_alt then return false; end if;
  v_flag := public.dokument_offene_pflicht(p_dok);
  v_kopf := public.dokument_kopf_aus(p_dok);
  if p_hat_alt then
    update public.dokumente_kopf_zeile z
       set kopf = v_kopf, pflicht = v_flag, wurzel = coalesce(nullif(v_kopf ->> 'wurzel', ''), v_id),
           wahl = public.dokument_wahl_aus(v_kopf)
     where z.key = p_key and z.id = v_id
       and (z.kopf is distinct from v_kopf or z.pflicht is distinct from v_flag);
    update public.dokumente_kopf_stand s
       set n = s.n - (case when v_alt.pflicht then 1 else 0 end) + (case when v_flag then 1 else 0 end)
     where s.key = p_key and (v_alt.pflicht is distinct from v_flag);
  else
    insert into public.dokumente_kopf_zeile (key, id, pos, wurzel, kopf, pflicht, wahl)
    values (p_key, v_id, coalesce((select max(z.pos) from public.dokumente_kopf_zeile z where z.key = p_key), 0) + 1,
            coalesce(nullif(v_kopf ->> 'wurzel', ''), v_id), v_kopf, v_flag, public.dokument_wahl_aus(v_kopf));
    update public.dokumente_kopf_stand s set n = s.n + 1 where s.key = p_key and v_flag;
  end if;
  return true;
end;
$$;
revoke all on function public.dokumente_kopf_zeile_setzen(text, jsonb, boolean) from public, anon, authenticated;

-- ④ ---------------------------------------------------------------------------
create or replace function public.dokumente_kopf_stand_folgen()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_s       public.dokumente_kopf_stand%rowtype;
  v_teil    text;
  v_daten   text;
  v_hat_alt text;
  v_alt     text;
  v_dok     jsonb;
  v_flag    boolean;
  v_pos     bigint;
  v_ma_teil text;     -- 240200
  v_leer    boolean;
begin
  if tg_op = 'DELETE' then
    delete from public.dokumente_kopf_stand where key = old.key;
    delete from public.dokumente_kopf_zeile where key = old.key;
    return null;
  end if;
  if new.value is null then
    delete from public.dokumente_kopf_stand where key = new.key;
    delete from public.dokumente_kopf_zeile where key = new.key;
    return null;
  end if;
  -- LOT B : die Tür von 20261103171100 hat den Stand dieser Version schon gesetzt
  if public.dokumente_direkt_aktiv(new.key, new.version) then return null; end if;

  if tg_op = 'UPDATE' then
    select * into v_s from public.dokumente_kopf_stand s where s.key = new.key;
    if found and v_s.gueltig and v_s.version = old.version and v_s.am is not distinct from old.updated_at
       and old.value is not null and v_s.laenge = octet_length(old.value) then
      -- la valeur n'a pas bougé (version ou horodatage seuls) : le stand suit la ligne
      if octet_length(new.value) = v_s.laenge and new.value = old.value then
        update public.dokumente_kopf_stand set version = new.version, am = new.updated_at where key = new.key;
        return null;
      end if;
      -- dokument_setzen : une fiche nommée, la ligne exactement celle que la porte a cousue
      v_teil    := nullif(current_setting('josan.dokument_teil', true), '');
      v_daten   := current_setting('josan.dokument_teil_daten', true);
      v_hat_alt := current_setting('josan.dokument_teil_hat_alt', true);
      v_alt     := current_setting('josan.dokument_teil_alt', true);
      if v_s.je_fiche then
        v_leer := not exists (select 1 from public.dokumente_kopf_zeile z where z.key = new.key);
      else
        v_leer := jsonb_typeof(v_s.liste) = 'array' and jsonb_array_length(v_s.liste) = 0;
      end if;
      if v_teil is not null and v_hat_alt in ('t', 'f') and coalesce(v_daten, '') <> ''
         and (v_s.je_fiche or jsonb_typeof(v_s.liste) = 'array')
         and octet_length(new.value) = v_s.laenge + octet_length(v_daten)
               - (case when v_hat_alt = 't' then octet_length(v_alt)
                       when v_leer then 0 else -1 end)
         and public.dokument_teil_bewiesen(new.key, new.version, new.value) then
        begin
          v_dok := v_daten::jsonb;
          if v_s.je_fiche then
            -- LOT B : die eine Zeile der Fiche
            if public.dokumente_kopf_zeile_setzen(new.key, v_dok, v_hat_alt = 't') then
              update public.dokumente_kopf_stand
                 set version = new.version, am = new.updated_at, laenge = octet_length(new.value)
               where key = new.key;
              return null;
            end if;
          else
            v_pos := case when v_s.ids is not null then array_position(v_s.ids, v_teil) else (
              select t.o from jsonb_array_elements(v_s.liste) with ordinality t(e, o)
               where jsonb_typeof(t.e) = 'object' and t.e ->> 'id' = v_teil order by t.o limit 1) end;
            if (v_pos is not null) = (v_hat_alt = 't') then
              v_flag := public.dokument_offene_pflicht(v_dok);
              if v_pos is not null then
                update public.dokumente_kopf_stand
                   set liste = jsonb_set(liste, array[(v_pos - 1)::text], public.dokument_kopf_aus(v_dok)),
                       n = n - (case when pflicht[v_pos] then 1 else 0 end) + (case when v_flag then 1 else 0 end),
                       pflicht[v_pos] = v_flag,
                       version = new.version, am = new.updated_at, laenge = octet_length(new.value)
                 where key = new.key;
              else
                update public.dokumente_kopf_stand
                   set liste = liste || jsonb_build_array(public.dokument_kopf_aus(v_dok)),
                       n = n + (case when v_flag then 1 else 0 end),
                       pflicht = array_append(pflicht, v_flag),
                       ids = case when ids is not null then array_append(ids, v_teil) end,
                       version = new.version, am = new.updated_at, laenge = octet_length(new.value)
                 where key = new.key;
              end if;
              return null;
            end if;
          end if;
        exception when others then
          null;   -- le calcul entier, plus bas
        end;
      end if;
      -- 240200 : le geste du MA par dokument_setzen — la garde (trg_15) a réécrit
      -- la ligne et nommé la seule fiche qui change (voir l'en-tête).
      v_ma_teil := nullif(current_setting('josan.dokument_ma_teil', true), '');
      if v_ma_teil is not null and v_ma_teil = v_teil and v_hat_alt = 't'
         and v_s.eindeutig is true and (v_s.je_fiche or (jsonb_typeof(v_s.liste) = 'array' and v_s.ids is not null))
         and hashtextextended(new.value, 0)::text = current_setting('josan.dokument_ma_hash', true) then
        begin
          v_dok := current_setting('josan.dokument_ma_dok', true)::jsonb;
          if jsonb_typeof(v_dok) = 'object' and v_dok ->> 'id' = v_teil then
            if v_s.je_fiche then
              if public.dokumente_kopf_zeile_setzen(new.key, v_dok, true) then
                update public.dokumente_kopf_stand
                   set version = new.version, am = new.updated_at, laenge = octet_length(new.value)
                 where key = new.key;
                return null;
              end if;
            else
              v_pos := array_position(v_s.ids, v_teil);
              if v_pos is not null then
                v_flag := public.dokument_offene_pflicht(v_dok);
                update public.dokumente_kopf_stand
                   set liste = jsonb_set(liste, array[(v_pos - 1)::text], public.dokument_kopf_aus(v_dok)),
                       n = n - (case when pflicht[v_pos] then 1 else 0 end) + (case when v_flag then 1 else 0 end),
                       pflicht[v_pos] = v_flag,
                       version = new.version, am = new.updated_at, laenge = octet_length(new.value)
                 where key = new.key;
                return null;
              end if;
            end if;
          end if;
        exception when others then
          null;   -- le calcul entier, plus bas
        end;
      end if;
    end if;
  end if;

  perform public.dokumente_kopf_stand_setzen(new.key, new.value, new.version, new.updated_at);
  return null;
end;
$$;
revoke all on function public.dokumente_kopf_stand_folgen() from public, anon, authenticated;

-- ⑤ ---------------------------------------------------------------------------
-- Die Zeilen des Kopf-Stands, wenn er je Fiche geführt wird und DIESE Version des KV
-- trägt (version, am, laenge) ; unter app_state_lesbar (= Policy app_state_lesen).
-- Keine Zeile = Stand nicht anwendbar (der Leser nimmt seinen Weg von heute).
create or replace function public.dokumente_kopf_zeilen(p_key text, p_version bigint, p_am timestamptz, p_laenge bigint)
returns table (pos bigint, id text, wurzel text, kopf jsonb, pflicht boolean, n bigint)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_n bigint;
begin
  if p_key is distinct from 'state:dokumente' then return; end if;
  if not coalesce(public.app_state_lesbar(p_key), false) then return; end if;
  select s.n into v_n from public.dokumente_kopf_stand s
   where s.key = p_key and s.gueltig and s.je_fiche and s.eindeutig is true
     and s.version = p_version and s.am is not distinct from p_am and s.laenge = p_laenge;
  if not found then return; end if;
  return query
    select z.pos, z.id, z.wurzel, z.kopf, z.pflicht, v_n
      from public.dokumente_kopf_zeile z where z.key = p_key order by z.pos;
end;
$$;
comment on function public.dokumente_kopf_zeilen(text, bigint, timestamptz, bigint) is
  'LOT B 03.11.2026 : die Kopf-Zeilen von state:dokumente (pos, id, wurzel, kopf, pflicht, n), nur wenn der Stand je Fiche DIESE Version traegt ; unter app_state_lesbar.';
revoke all on function public.dokumente_kopf_zeilen(text, bigint, timestamptz, bigint) from public, anon;
grant execute on function public.dokumente_kopf_zeilen(text, bigint, timestamptz, bigint) to authenticated, service_role;

-- Ist der Stand je Fiche für diese Version gültig (ohne die Zeilen zu lesen) ?
create or replace function public.dokumente_kopf_je_fiche(p_key text, p_version bigint, p_am timestamptz, p_laenge bigint)
returns bigint
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select s.n from public.dokumente_kopf_stand s
   where s.key = p_key and s.gueltig and s.je_fiche and s.eindeutig is true
     and s.version = p_version and s.am is not distinct from p_am and s.laenge = p_laenge
     and (coalesce(public.app_state_lesbar(p_key), false) or public.dokumente_ma_eingeschraenkt())
$$;
revoke all on function public.dokumente_kopf_je_fiche(text, bigint, timestamptz, bigint) from public, anon;
grant execute on function public.dokumente_kopf_je_fiche(text, bigint, timestamptz, bigint) to authenticated, service_role;

-- Die Liste der Köpfe ('kopf') oder der Wahlköpfe ('wahl') in der Reihenfolge der Liste, EIN Aggregat ;
-- NULL = Stand nicht anwendbar oder Zeile nicht lesbar (app_state_lesbar).
create or replace function public.dokumente_kopf_liste(p_key text, p_version bigint, p_am timestamptz, p_laenge bigint, p_art text)
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select case when p_art = 'wahl' then coalesce((select jsonb_agg(z.wahl order by z.pos) from public.dokumente_kopf_zeile z where z.key = p_key), '[]'::jsonb)
              else coalesce((select jsonb_agg(z.kopf order by z.pos) from public.dokumente_kopf_zeile z where z.key = p_key), '[]'::jsonb) end
   where p_key = 'state:dokumente' and coalesce(public.app_state_lesbar(p_key), false)
     and exists (select 1 from public.dokumente_kopf_stand s
                  where s.key = p_key and s.gueltig and s.je_fiche and s.eindeutig is true
                    and s.version = p_version and s.am is not distinct from p_am and s.laenge = p_laenge)
$$;
revoke all on function public.dokumente_kopf_liste(text, bigint, timestamptz, bigint, text) from public, anon;
grant execute on function public.dokumente_kopf_liste(text, bigint, timestamptz, bigint, text) to authenticated, service_role;

create or replace function public.dokumente_koepfe_stand_lesen()
returns jsonb
language plpgsql
stable
security invoker
set search_path = public, pg_temp
as $$
declare
  v_version bigint;
  v_am      timestamptz;
  v_laenge  bigint;
  v_liste   jsonb;
  v_n       bigint;
  v_je      boolean;
begin
  -- la ligne sous la RLS de l'appelant ; octet_length ne détoaste pas
  select a.version, a.updated_at, octet_length(a.value) into v_version, v_am, v_laenge
    from public.app_state a
   where a.key = 'state:dokumente' and a.value is not null;
  if not found then return null; end if;
  select s.liste, s.n, s.je_fiche into v_liste, v_n, v_je
    from public.dokumente_kopf_stand s
   where s.key = 'state:dokumente' and s.gueltig
     and s.version = v_version and s.am is not distinct from v_am and s.laenge = v_laenge;
  if found then
    if v_je then
      -- LOT B : die Köpfe je Fiche, in der Reihenfolge der Liste
      v_n := public.dokumente_kopf_je_fiche('state:dokumente', v_version, v_am, v_laenge);
      if v_n is not null then
        v_liste := public.dokumente_kopf_liste('state:dokumente', v_version, v_am, v_laenge, 'kopf');
        if v_liste is not null then
          return jsonb_build_object('liste', v_liste, 'n', v_n, 'version', v_version, 'am', v_am);
        end if;
      end if;
    else
      return jsonb_build_object('liste', v_liste, 'n', v_n, 'version', v_version, 'am', v_am);
    end if;
  end if;
  return public.dokumente_koepfe_stand_rechnen();
end;
$$;
revoke all on function public.dokumente_koepfe_stand_lesen() from public, anon;
grant execute on function public.dokumente_koepfe_stand_lesen() to authenticated, service_role;

create or replace function public.dokumente_kopf_stand_fiche(p_id text)
returns jsonb
language plpgsql
stable
security invoker
set search_path = public, pg_temp
as $$
declare
  v_version bigint;
  v_am      timestamptz;
  v_laenge  bigint;
  v_liste   jsonb;
  v_n       bigint;
  v_ids     text[];
  v_pos     integer;
  v_je      boolean;
  v_anz     bigint;
  v_kopf    jsonb;
begin
  if p_id is null or p_id = '' then return null; end if;
  -- la ligne sous la RLS de l'appelant ; octet_length ne détoaste pas
  select a.version, a.updated_at, octet_length(a.value) into v_version, v_am, v_laenge
    from public.app_state a
   where a.key = 'state:dokumente' and a.value is not null;
  if not found then return null; end if;
  select s.je_fiche into v_je from public.dokumente_kopf_stand s
   where s.key = 'state:dokumente' and s.gueltig and s.eindeutig is true
     and s.version = v_version and s.am is not distinct from v_am and s.laenge = v_laenge;
  if found and v_je then
    -- LOT B : Stelle (0-basiert) = Zahl der Köpfe davor
    v_n := public.dokumente_kopf_je_fiche('state:dokumente', v_version, v_am, v_laenge);
    if v_n is not null then
      with z as materialized (select * from public.dokumente_kopf_zeilen('state:dokumente', v_version, v_am, v_laenge))
      select count(*), (select x.kopf from z x where x.id = p_id),
             (select count(*) from z y where y.pos < (select x.pos from z x where x.id = p_id))
        into v_anz, v_kopf, v_pos
        from z;
      if v_kopf is null then v_pos := null; end if;
      return jsonb_build_object('version', v_version, 'am', v_am, 'frisch', true, 'n', v_n,
        'laenge', v_anz, 'pos', v_pos, 'kopf', v_kopf);
    end if;
  end if;
  select s.liste, s.n, s.ids into v_liste, v_n, v_ids
    from public.dokumente_kopf_stand s
   where s.key = 'state:dokumente' and s.gueltig and s.eindeutig is true and s.ids is not null
     and jsonb_typeof(s.liste) = 'array'
     and s.version = v_version and s.am is not distinct from v_am and s.laenge = v_laenge;
  if not found then
    return jsonb_build_object('version', v_version, 'am', v_am, 'frisch', false);
  end if;
  v_pos := array_position(v_ids, p_id);
  return jsonb_build_object('version', v_version, 'am', v_am, 'frisch', true, 'n', v_n,
    'laenge', jsonb_array_length(v_liste),
    'pos', case when v_pos is null then null else v_pos - 1 end,
    'kopf', case when v_pos is null then null else v_liste -> (v_pos - 1) end);
end;
$$;

create or replace function public.dokumente_wahlkoepfe_lesen()
returns jsonb
language plpgsql
stable
set search_path = public, pg_temp
as $$
declare
  v_version bigint;
  v_am      timestamptz;
  v_laenge  bigint;
  v_liste   jsonb;
  v_je      boolean;
begin
  -- la ligne sous la RLS de l'appelant ; octet_length ne détoaste pas
  select a.version, a.updated_at, octet_length(a.value) into v_version, v_am, v_laenge
    from public.app_state a
   where a.key = 'state:dokumente' and a.value is not null;
  if not found then return null; end if;
  -- LOT B : aus den Kopf-Zeilen (die acht Felder je Kopf, beim Schreiben gerechnet)
  v_liste := public.dokumente_kopf_liste('state:dokumente', v_version, v_am, v_laenge, 'wahl');
  if v_liste is not null then
    return jsonb_build_object('liste', v_liste, 'version', v_version, 'am', v_am);
  end if;
  select s.liste, s.je_fiche into v_liste, v_je
    from public.dokumente_kopf_stand s
   where s.key = 'state:dokumente' and s.gueltig and not s.je_fiche
     and s.version = v_version and s.am is not distinct from v_am and s.laenge = v_laenge;
  if found then
    return jsonb_build_object(
      'liste', case when jsonb_typeof(v_liste) <> 'array' then v_liste else coalesce((
        select jsonb_agg(
                 case when jsonb_typeof(d.dok) <> 'object' then d.dok
                      else (select coalesce(jsonb_object_agg(f.key, f.value), '{}'::jsonb)
                              from jsonb_each(d.dok) f
                             where f.key in ('id', 'wurzel', 'version', 'zustand', 'vorlage', 'baustelle', 'anr', 'zeitraum'))
                 end
                 order by d.n)
          from jsonb_array_elements(v_liste) with ordinality d(dok, n)), '[]'::jsonb) end,
      'version', v_version,
      'am', v_am);
  end if;
  -- le chemin d'origine (20261029160620), mot pour mot
  return (
  with zeile as (
    select a.value::jsonb as liste, a.version, a.updated_at
      from public.app_state a
     where a.key = 'state:dokumente' and a.value is not null
  )
  select jsonb_build_object(
    'liste', case when jsonb_typeof(z.liste) <> 'array' then z.liste else coalesce((
      select jsonb_agg(
               case when jsonb_typeof(d.dok) <> 'object' then d.dok
                    else (select coalesce(jsonb_object_agg(f.key, f.value), '{}'::jsonb)
                            from jsonb_each(d.dok) f
                           where f.key in ('id', 'wurzel', 'version', 'zustand', 'vorlage', 'baustelle', 'anr', 'zeitraum'))
               end
               order by d.n)
        from jsonb_array_elements(z.liste) with ordinality d(dok, n)), '[]'::jsonb) end,
    'version', z.version,
    'am', z.updated_at)
    from zeile z);
end;
$$;
revoke all on function public.dokumente_wahlkoepfe_lesen() from public, anon;
grant execute on function public.dokumente_wahlkoepfe_lesen() to authenticated, service_role;

create or replace function public.dokumente_ketten_aus_zeilen(p_wurzeln text[], p_version bigint, p_am timestamptz, p_laenge bigint)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_liste jsonb;
  v_ids   text[];
  v_n     bigint;
  v_da    bigint;
  v_out   jsonb;
begin
  -- dieselbe Entscheidung wie die Policy app_state_lesen
  if not coalesce(public.app_state_lesbar('state:dokumente'), false) then return null; end if;
  perform 1 from public.app_state a
   where a.key = 'state:dokumente' and a.value is not null
     and a.version = p_version and a.updated_at is not distinct from p_am and octet_length(a.value) = p_laenge;
  if not found then return null; end if;
  perform 1 from public.dokumente_zeilen_stand z
   where z.key = 'state:dokumente' and z.version = p_version and z.am is not distinct from p_am and z.laenge = p_laenge;
  if not found then return null; end if;
  if public.dokumente_kopf_je_fiche('state:dokumente', p_version, p_am, p_laenge) is not null then
    -- LOT B : die Kennungen der Wurzeln über den Index der Kopf-Zeilen
    select count(*), count(z.daten), coalesce(jsonb_agg(z.daten order by k.pos) filter (where z.daten is not null), '[]'::jsonb)
      into v_n, v_da, v_out
      from public.dokumente_kopf_zeile k
      left join public.kv_zeilen z
        on z.schluessel = 'state:dokumente' and z.teil = '' and z.eintrag_id = k.id and z.daten is not null
     where k.key = 'state:dokumente' and k.wurzel = any (coalesce(p_wurzeln, '{}'::text[]));
    if v_n is distinct from v_da then return null; end if;
    return v_out;
  end if;
  select s.liste, s.ids into v_liste, v_ids
    from public.dokumente_kopf_stand s
   where s.key = 'state:dokumente' and s.gueltig and s.eindeutig is true and s.ids is not null and not s.je_fiche
     and s.version = p_version and s.am is not distinct from p_am and s.laenge = p_laenge;
  if not found or jsonb_typeof(v_liste) is distinct from 'array'
     or cardinality(v_ids) is distinct from jsonb_array_length(v_liste) then
    return null;
  end if;
  with t as (
    select h.n, v_ids[h.n] as id
      from jsonb_array_elements(v_liste) with ordinality h(e, n)
     where coalesce(nullif(h.e ->> 'wurzel', ''), h.e ->> 'id') = any (coalesce(p_wurzeln, '{}'::text[]))
  )
  select count(*), count(z.daten), coalesce(jsonb_agg(z.daten order by t.n) filter (where z.daten is not null), '[]'::jsonb)
    into v_n, v_da, v_out
    from t
    left join public.kv_zeilen z
      on z.schluessel = 'state:dokumente' and z.teil = '' and z.eintrag_id = t.id and z.daten is not null;
  if v_n is distinct from v_da then return null; end if;   -- eine Zeile fehlt : der Blob
  return v_out;
end;
$$;
revoke all on function public.dokumente_ketten_aus_zeilen(text[], bigint, timestamptz, bigint) from public, anon;
grant execute on function public.dokumente_ketten_aus_zeilen(text[], bigint, timestamptz, bigint) to authenticated, service_role;

-- Die Fiches der Wurzeln (Reihenfolge der Liste) aus kv_zeilen, ohne Prüfung des Lesers
-- (intern : ketten_der_ids / ma_koepfe_lesen prüfen selbst) ; NULL = eine Zeile fehlt.
create or replace function public.dokumente_ketten_zeilen_intern(p_wurzeln text[])
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select case when count(*) = count(z.daten)
              then coalesce(jsonb_agg(z.daten order by k.pos) filter (where z.daten is not null), '[]'::jsonb) end
    from public.dokumente_kopf_zeile k
    left join public.kv_zeilen z
      on z.schluessel = 'state:dokumente' and z.teil = '' and z.eintrag_id = k.id and z.daten is not null
   where k.key = 'state:dokumente' and k.wurzel = any (coalesce(p_wurzeln, '{}'::text[]))
$$;
revoke all on function public.dokumente_ketten_zeilen_intern(text[]) from public, anon, authenticated;

create or replace function public.dokumente_ketten_der_ids(p_ids text[])
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_ganz   boolean := public.app_state_lesbar('state:dokumente');
  v_liste  jsonb;
  v_ver    bigint;
  v_am     timestamptz;
  v_laenge bigint;
  v_wurzel text[];
  v_out    jsonb;
begin
  if not v_ganz and not public.dokumente_ma_eingeschraenkt() then return null; end if;
  -- LOT B : Kopf-Zeilen + kv_zeilen, wenn beide Stände DIESE Version tragen
  select a.version, a.updated_at, octet_length(a.value) into v_ver, v_am, v_laenge
    from public.app_state a where a.key = 'state:dokumente' and a.value is not null;
  if not found then return null; end if;
  if public.dokumente_kopf_je_fiche('state:dokumente', v_ver, v_am, v_laenge) is not null
     and exists (select 1 from public.dokumente_zeilen_stand z
                  where z.key = 'state:dokumente' and z.version = v_ver and z.am is not distinct from v_am and z.laenge = v_laenge) then
    select coalesce(array_agg(distinct k.wurzel), '{}'::text[]) into v_wurzel
      from public.dokumente_kopf_zeile k
     where k.key = 'state:dokumente' and k.id = any (coalesce(p_ids, '{}'::text[]));
    if not v_ganz then
      select coalesce(array_agg(w), '{}'::text[]) into v_wurzel
        from unnest(v_wurzel) w
       where w = any (public.dokumente_ma_wurzeln(
               (select coalesce(jsonb_agg(k.kopf order by k.pos), '[]'::jsonb)
                  from public.dokumente_kopf_zeile k where k.key = 'state:dokumente'), false));
    end if;
    v_out := public.dokumente_ketten_zeilen_intern(v_wurzel);
    if v_out is not null then
      return jsonb_build_object('liste', v_out, 'version', v_ver, 'am', v_am);
    end if;
  end if;
  -- der Weg von 20261101566000, Wort für Wort
  select a.value::jsonb, a.version, a.updated_at into v_liste, v_ver, v_am
    from public.app_state a where a.key = 'state:dokumente' and a.value is not null;
  if not found then return null; end if;
  if jsonb_typeof(v_liste) <> 'array' then
    return jsonb_build_object('liste', '[]'::jsonb, 'version', v_ver, 'am', v_am);
  end if;
  select coalesce(array_agg(distinct coalesce(nullif(d.x ->> 'wurzel', ''), d.x ->> 'id')), '{}'::text[]) into v_wurzel
    from jsonb_array_elements(v_liste) d(x)
   where jsonb_typeof(d.x) = 'object' and d.x ->> 'id' = any (coalesce(p_ids, '{}'::text[]));
  if not v_ganz then
    select coalesce(array_agg(w), '{}'::text[]) into v_wurzel
      from unnest(v_wurzel) w where w = any (public.dokumente_ma_wurzeln(v_liste, false));
  end if;
  return jsonb_build_object(
    'liste', coalesce((
      select jsonb_agg(d.dok order by d.n)
        from jsonb_array_elements(v_liste) with ordinality d(dok, n)
       where jsonb_typeof(d.dok) = 'object'
         and coalesce(nullif(d.dok ->> 'wurzel', ''), d.dok ->> 'id') = any (v_wurzel)), '[]'::jsonb),
    'version', v_ver,
    'am', v_am);
end;
$$;
revoke all on function public.dokumente_ketten_der_ids(text[]) from public, anon;
grant execute on function public.dokumente_ketten_der_ids(text[]) to authenticated, service_role;

create or replace function public.dokumente_ma_koepfe_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_liste  jsonb;
  v_ver    bigint;
  v_am     timestamptz;
  v_laenge bigint;
  v_wurzel text[];
begin
  if not public.dokumente_ma_eingeschraenkt() then return null; end if;
  -- LOT B : aus den Kopf-Zeilen (dokumente_ma_wurzeln liest id, wurzel, baustelle, zeitraum, umlauf, unterschriften — der Kopf trägt sie)
  select a.version, a.updated_at, octet_length(a.value) into v_ver, v_am, v_laenge
    from public.app_state a where a.key = 'state:dokumente' and a.value is not null;
  if not found then return null; end if;
  if public.dokumente_kopf_je_fiche('state:dokumente', v_ver, v_am, v_laenge) is not null then
    select coalesce(jsonb_agg(k.kopf order by k.pos), '[]'::jsonb) into v_liste
      from public.dokumente_kopf_zeile k where k.key = 'state:dokumente';
    v_wurzel := public.dokumente_ma_wurzeln(v_liste, false);
    return jsonb_build_object(
      'liste', coalesce((
        select jsonb_agg(k.wahl order by k.pos)
          from public.dokumente_kopf_zeile k
         where k.key = 'state:dokumente' and k.wurzel = any (v_wurzel)), '[]'::jsonb),
      'version', v_ver,
      'am', v_am);
  end if;
  -- der Weg von 20261101566000, Wort für Wort
  select a.value::jsonb, a.version, a.updated_at into v_liste, v_ver, v_am
    from public.app_state a where a.key = 'state:dokumente' and a.value is not null;
  if not found then return null; end if;
  v_wurzel := public.dokumente_ma_wurzeln(v_liste, false);
  return jsonb_build_object(
    'liste', case when jsonb_typeof(v_liste) <> 'array' then '[]'::jsonb else coalesce((
      select jsonb_agg((select coalesce(jsonb_object_agg(f.key, f.value), '{}'::jsonb)
                          from jsonb_each(d.dok) f
                         where f.key in ('id', 'wurzel', 'version', 'zustand', 'vorlage', 'baustelle', 'anr', 'zeitraum'))
                       order by d.n)
        from jsonb_array_elements(v_liste) with ordinality d(dok, n)
       where jsonb_typeof(d.dok) = 'object'
         and coalesce(nullif(d.dok ->> 'wurzel', ''), d.dok ->> 'id') = any (v_wurzel)), '[]'::jsonb) end,
    'version', v_ver,
    'am', v_am);
end;
$$;
revoke all on function public.dokumente_ma_koepfe_lesen() from public, anon;
grant execute on function public.dokumente_ma_koepfe_lesen() to authenticated, service_role;

-- Neuaufbau (idempotent) : der Stand der heutigen Zeile, je Fiche.
select public.dokumente_kopf_stand_setzen(a.key, a.value, a.version, a.updated_at)
  from public.app_state a where a.key = 'state:dokumente';
reset check_function_bodies;
