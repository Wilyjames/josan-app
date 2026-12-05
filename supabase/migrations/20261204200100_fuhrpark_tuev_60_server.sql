-- =============================================================================
-- 20261204200100 · M10 LOT T4a (04.12.2026) — LE PALIER 60 JOURS DU TÜV SONNE AUSSI SANS NAVIGATEUR OUVERT.
-- =============================================================================
-- CONSTAT (audit concept, ligne 1f / T4) : les paliers 30, 7, 0 et « abgelaufen » du TÜV sont posés par le serveur
--  (20261130020000, fuhrpark_glocken_ticken, job fuhrpark-glocken) ; le palier 60 (« TÜV-Termin planen », 31 à 60
--  jours avant l'échéance) ne naît QUE dans FuhrparkWaechter.jsx, quand un profil a le shell Dispo ouvert
--  (20261130020000:19 « Le palier 60 reste au navigateur »). Personne à l'écran : pas de première alerte.
--
-- CE QUE POSE CETTE MIGRATION (rien ne change à la pose : clé absente = AUS) :
--  ① public._fz_tuev60_soll(p_s, p_jetzt) — la RÈGLE du palier 60, pure, traduite de FuhrparkWaechter.jsx
--    (tuevGlockeStufen → le palier le plus profond ; 31 ≤ jours ≤ 60, jour de BERLIN) avec la lecture de date, le
--    libellé du véhicule et les destinataires de _fz_tuev_soll (20261130020000) : MÊME id
--    (fz-tuev:<fz>:<tuevBis>:60:<an>), même titre (« TÜV-Termin planen »), même texte (« … TÜV läuft in weniger als
--    2 Monaten ab (JJ.MM.AAAA). »), même ziel, MÊMES destinataires : dispo:fuhrpark, dispo:chefin, et le conducteur du
--    dernier protocole non révoqué s'il est une Übernahme (FP.2). « normal » devient « info » (glocke_senden).
--    Le palier 60 n'est pas touché par le repos C4 (la Leitung ne se tait qu'au palier 30) ; stillgelegt exclu.
--  ② public.fuhrpark_tuev60_ticken(p_jetzt, p_morgens) — le TICK :
--    · read_from["fuhrpark:tuev_60_server_1204"] ≠ "an" → {lauf:"aus"} AVANT toute autre lecture, rien écrit ;
--    · p_morgens = true (le job) : seulement à 06:xx heure de Berlin ; waechter_uhr.aktiv = false → {lauf:"uhr_aus"} ;
--    · state:fuhrpark illisible → {lauf:"nicht_gelesen"} (jamais « rien à sonner ») ; absent → {lauf:"ohne_fuhrpark"} ;
--    · pose chez chaque profil de glocke_empfaenger(an), `an` renseigné, insert … on conflict do nothing :
--      IDEMPOTENT (rejouer = 0 ligne), ne réécrit jamais une cloche du navigateur, ne ressuscite jamais une ligne
--      retirée ; PLAFOND : 500 cloches par passage (le reste au passage suivant, compté « gekappt ») ;
--    · MESURE : dauer_ms (clock_timestamp) dans la réponse.
--    Aucun retrait : le navigateur garde sa sortie (raeumeAuf, n°266), comme pour les paliers 30/7/0.
--  ③ pg_cron « fuhrpark-tuev-60 » '19 4,5 * * *' (une des deux tombe à 06:19 Berlin, été comme hiver).
-- LE NAVIGATEUR (FuhrparkWaechter.jsx, src/modules/fuhrpark/server60.js) : sous la MÊME clé ET l'horloge des gardiens
--  en marche (waechter_uhr_stand().aktiv), il n'ENVOIE plus le palier 60 (le serveur le pose) mais le garde dans son
--  soll (il ne retire pas ce que le serveur pose). Clé AUS : le navigateur d'hier, à l'octet.
-- CE QU'ELLE NE FAIT PAS : aucun DELETE ; aucun droit nouveau ; _fz_tuev_soll et fuhrpark_glocken_ticken intouchés ;
--  aucune donnée de paie lue (state:fuhrpark seulement).
-- DROITS : ①② SECURITY DEFINER, search_path '' ; exécutables par PERSONNE (revoke public, anon, authenticated,
--  service_role) ; seul le job appelle ②.
-- Rejouable : create or replace ; cron.schedule remplace un job du même nom.
-- INVERSE : supabase/rollback/20261204200100_fuhrpark_tuev_60_server_inverse.sql (jamais joué d'office).
-- Fiche : docs/schalter/fuhrpark-tuev-60-server-1204.md
-- Banc : src/__tests__/m10-t45/t45-tuev-60-server-pglite.test.js
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public._fz_tuev60_soll(p_s jsonb, p_jetzt timestamptz default now())
returns table (o_an text, o_quelle text, o_prio text, o_titel text, o_text text, o_ziel jsonb)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  f        jsonb;
  p        jsonb;
  v_heute  date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_id     text;
  v_roh    text;
  v_bis    date;
  v_tage   int;
  v_key    text;
  v_bez    text;
  v_ma     text;
  v_emp    text[];
  v_an     text;
  v_fz     jsonb := case when jsonb_typeof(p_s) = 'array' then p_s
                         when jsonb_typeof(p_s -> 'fahrzeuge') = 'array' then p_s -> 'fahrzeuge' else '[]'::jsonb end;
  v_pr     jsonb := case when jsonb_typeof(p_s) = 'object' and jsonb_typeof(p_s -> 'protokolle') = 'array'
                         then p_s -> 'protokolle' else '[]'::jsonb end;
begin
  for f in select x from jsonb_array_elements(v_fz) x where jsonb_typeof(x) = 'object' loop
    if jsonb_typeof(f -> 'status') = 'string' and f ->> 'status' = 'stillgelegt' then continue; end if;
    v_id := case when jsonb_typeof(f -> 'id') in ('string', 'number') then f ->> 'id' end;
    if coalesce(v_id, '') = '' then continue; end if;
    v_roh := case when jsonb_typeof(f -> 'tuevBis') = 'string' then f ->> 'tuevBis' end;
    if coalesce(v_roh, '') = '' then continue; end if;
    v_bis := null;
    begin
      if v_roh ~ '^\d{4}-\d{2}-\d{2}$' then
        v_bis := v_roh::date;
      elsif v_roh ~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})$' then
        v_bis := (v_roh::timestamptz at time zone 'Europe/Berlin')::date;
      end if;
    exception when others then v_bis := null;
    end;
    if v_bis is null then continue; end if;
    v_tage := v_bis - v_heute;
    continue when v_tage < 31 or v_tage > 60;   -- le palier 60 SEUL (30, 7, 0, abgelaufen : 20261130020000)
    v_key := 'fz-tuev:' || v_id || ':' || v_roh || ':60';
    v_bez := case when f -> 'kennzeichen' is null then 'undefined'
                  when jsonb_typeof(f -> 'kennzeichen') = 'null' then 'null'
                  else f ->> 'kennzeichen' end
          || case when jsonb_typeof(f -> 'name') = 'string' and f ->> 'name' <> '' then ' · ' || (f ->> 'name') else '' end;
    v_emp := array['dispo:fuhrpark', 'dispo:chefin'];
    select x into p from jsonb_array_elements(v_pr) with ordinality z(x, n)
     where jsonb_typeof(x) = 'object' and x -> 'fahrzeugId' = f -> 'id'
       and (x -> 'widerrufen' is null or x -> 'widerrufen' in ('null'::jsonb, 'false'::jsonb, '0'::jsonb, '""'::jsonb))
     order by n desc limit 1;
    v_ma := case when p ->> 'art' = 'uebernahme'
                 then nullif(btrim(regexp_replace(coalesce(p ->> 'maId', ''), '\s+', ' ', 'g')), '') end;
    if v_ma is not null then v_emp := v_emp || ('ma:' || v_ma); end if;
    foreach v_an in array v_emp loop
      o_an := v_an;
      o_quelle := left(v_key || ':' || v_an, 160);
      o_prio := 'info';
      o_titel := 'TÜV-Termin planen';
      o_text := v_bez || ' — TÜV läuft in weniger als 2 Monaten ab (' || to_char(v_bis, 'DD.MM.YYYY') || ').';
      o_ziel := case when v_an like 'ma:%' then '{"tab": "profil"}'::jsonb else '{"view": "fzwartung"}'::jsonb end;
      return next;
    end loop;
  end loop;
end $$;
revoke execute on function public._fz_tuev60_soll(jsonb, timestamptz) from public, anon, authenticated, service_role;

-- ② ---------------------------------------------------------------------------
create or replace function public.fuhrpark_tuev60_ticken(p_jetzt timestamptz default now(), p_morgens boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_t0      timestamptz := clock_timestamp();
  v_roh     text;
  v_s       jsonb;
  m         record;
  e         uuid;
  v_id      uuid;
  v_n       int;
  v_soll    int := 0;
  v_gesetzt int := 0;
  v_ohne    int := 0;
  v_kappe   int := 0;
  v_max     constant int := 500;
begin
  if not coalesce((select c.value ->> 'fuhrpark:tuev_60_server_1204' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return jsonb_build_object('lauf', 'aus');
  end if;
  if p_morgens and extract(hour from (p_jetzt at time zone 'Europe/Berlin')) <> 6 then
    return jsonb_build_object('lauf', 'nicht_jetzt');
  end if;
  if to_regclass('public.waechter_uhr') is null
     or not coalesce((select u.aktiv from public.waechter_uhr u where u.id = 1), false) then
    return jsonb_build_object('lauf', 'uhr_aus');
  end if;
  select s.value::text into v_roh from public.app_state s where s.key = 'state:fuhrpark';
  if v_roh is null or btrim(v_roh) = '' then return jsonb_build_object('lauf', 'ohne_fuhrpark'); end if;
  begin
    v_s := v_roh::jsonb;
  exception when others then
    return jsonb_build_object('lauf', 'nicht_gelesen');
  end;
  if jsonb_typeof(v_s) not in ('object', 'array') then return jsonb_build_object('lauf', 'nicht_gelesen'); end if;

  perform set_config('josan.intern', 'on', true);
  for m in select * from public._fz_tuev60_soll(v_s, p_jetzt) loop
    v_soll := v_soll + 1;
    v_n := 0;
    for e in select * from public.glocke_empfaenger(m.o_an) loop
      v_n := v_n + 1;
      if v_gesetzt >= v_max then v_kappe := v_kappe + 1; continue; end if;
      v_id := null;
      insert into public.notifications as n
        (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, absender_id)
      values (e, m.o_an, 'fz_tuev', m.o_prio::public.notification_prioritaet, m.o_titel, m.o_text, m.o_ziel, m.o_quelle, null)
      on conflict (empfaenger_id, quelle_id) where quelle_id is not null do nothing
      returning n.id into v_id;
      if v_id is not null then v_gesetzt := v_gesetzt + 1; end if;
    end loop;
    if v_n = 0 then v_ohne := v_ohne + 1; end if;
  end loop;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'gelaufen', 'soll', v_soll, 'gesetzt', v_gesetzt, 'ohne_empfaenger', v_ohne,
    'gekappt', v_kappe, 'dauer_ms', round(extract(epoch from clock_timestamp() - v_t0) * 1000, 1));
end $$;
comment on function public.fuhrpark_tuev60_ticken(timestamptz, boolean) is
  'M10 lot T4a (04.12.2026) : le palier 60 jours du TÜV posé par le serveur sous fuhrpark:tuev_60_server_1204 (AUS = rien lu, rien écrit). Idempotent, jamais une résurrection, plafond 500 par passage, dauer_ms. Job pg_cron fuhrpark-tuev-60, 06:19 Berlin.';
revoke execute on function public.fuhrpark_tuev60_ticken(timestamptz, boolean) from public, anon, authenticated, service_role;

-- ③ ---------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    perform cron.schedule('fuhrpark-tuev-60', '19 4,5 * * *',
      $job$ select public.fuhrpark_tuev60_ticken(now(), true) $job$);
  else
    raise notice 'pg_cron absent — job "fuhrpark-tuev-60" à planifier au staging/prod.';
  end if;
end $$;
