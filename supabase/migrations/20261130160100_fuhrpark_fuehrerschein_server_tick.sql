-- =============================================================================
-- AUDIT L6 (30.11.2026) · C37 / C36 — LE PERMIS QUI EXPIRE SONNE AUSSI SANS NAVIGATEUR OUVERT,
-- CHAQUE MATIN (06:00 BERLIN), À CÔTÉ DU TICK TÜV (20261130020000, fonction sœur).
-- =============================================================================
-- CONSTAT (code, base origin/m3/audit-a2-fix @4a1ede1dbc ; prod en agrégats, 30.11) :
--  · la cloche fz_fuehrerschein (permis 60/30/7, expiré) ne naît que dans le navigateur d'un
--    profil Fuhrpark connecté (fuhrpark/components/FuehrerscheinWaechter.jsx), sous
--    read_from["fuhrpark:fz02_fristen_glocken"] = "an" (prod : an) ;
--  · aucun job ne la porte (cron.job en prod : ni fuhrpark-glocken — le tick TÜV n'est pas encore
--    posé —, ni rien pour le permis) ; waechter_uhr.aktiv = true, uebernommen = {}.
--  · Wartung : le modèle n'a AUCUNE date d'échéance de Wartung (le « radar TÜV & Wartung »,
--    logic.js#tuevWartungInfo, lit tuevBis) : rien à sonner. Versicherung : `bis` existe mais aucune
--    cloche, ni navigateur ni serveur — règle métier à décider (rapport L6), rien posé ici.
--
-- CE QUE POSE CETTE MIGRATION :
--  ① public._fz_fs_soll(p_fp, p_v, p_jetzt) — la RÈGLE, pure, traduite de
--    fuhrpark/fuehrerscheinWaechter.js#fuehrerscheinMeldungen + #namenAusFuhrpark sur la carte de
--    _fz_fs_karte (20261130160000) : paliers 30, 7 et « abgelaufen » (seul le plus profond) ; jour
--    de BERLIN ; seul un gueltigBis « AAAA-MM-JJ » est jugé (autre forme : le navigateur seul).
--    Le palier 60 reste au navigateur (comme le TÜV). Même id
--    (fz-fs:<maId>:<gueltigBis>:<30|7|abgelaufen>:<an>), même titre, même texte (le nom que le
--    parc connaît, sinon « Mitarbeiter » ; la date telle que la fiche la porte), même ziel, mêmes
--    destinataires (dispo:fuhrpark, ma:<maId>) ; « hoch » devient « wichtig » (glocke_senden).
--  ② public.fuhrpark_fristen_ticken(p_jetzt, p_morgens) — le TICK :
--    · inerte si waechter_uhr.aktiv = false ; inerte si fuhrpark:fz02_fristen_glocken n'est pas « an »
--      (le navigateur ne sonne pas non plus : AUS reste AUS) ;
--    · p_morgens = true (le job) : seulement à 06:xx heure de Berlin ;
--    · lit state:fuhrpark et state:verwaltung ; une source illisible → rien (n°266 : jamais sur une
--      lecture tombée) ; pose chez chaque profil de glocke_empfaenger(an), `an` renseigné,
--      `on conflict (empfaenger_id, quelle_id) do nothing` : IDEMPOTENT, ne réécrit jamais une cloche
--      du navigateur, ne ressuscite jamais une ligne retirée. Aucun retrait (le navigateur garde sa
--      sortie raeumeAuf, comme pour le TÜV).
--  ③ pg_cron « fuhrpark-fristen » '9 4,5 * * *' (une des deux tombe à 06:09 Berlin, été comme hiver).
-- CE QU'ELLE NE FAIT PAS : aucun DELETE, aucun droit nouveau, aucune clé read_from nouvelle ;
--  fuhrpark_glocken_ticken (TÜV) intouché.
-- DROITS : ①② SECURITY DEFINER, search_path '' ; exécutables par PERSONNE ; seul le job appelle ②.
-- Rejouable : create or replace ; cron.schedule remplace un job du même nom.
-- ROLLBACK : supabase/rollback/20261130160100_fuhrpark_fuehrerschein_server_tick_inverse.sql
-- Banc : src/__tests__/audit-l6/l6-fuhrpark-protokoll-pflicht-pglite.test.js (partie ④)
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public._fz_fs_soll(p_fp jsonb, p_v jsonb, p_jetzt timestamptz default now())
returns table (o_an text, o_quelle text, o_prio text, o_titel text, o_text text, o_ziel jsonb)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  k        record;
  v_heute  date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_bis    date;
  v_tage   int;
  v_ab     boolean;
  v_stufe  int;
  v_key    text;
  v_wann   text;
  v_name   text;
  v_prio   text;
  v_titel  text;
begin
  for k in select * from public._fz_fs_karte(p_fp, p_v) loop
    continue when k.gueltig_bis is null or k.gueltig_bis !~ '^\d{4}-\d{2}-\d{2}$';
    begin v_bis := k.gueltig_bis::date; exception when others then v_bis := null; end;
    continue when v_bis is null;
    v_tage := v_bis - v_heute;
    v_ab := v_tage < 0;
    v_stufe := case when v_ab or v_tage <= 7 then 7 when v_tage <= 30 then 30 end;
    continue when v_stufe is null;   -- 31 jours et plus : le palier 60 reste au navigateur
    v_key := 'fz-fs:' || k.ma_id || ':' || k.gueltig_bis || ':' || case when v_ab then 'abgelaufen' else v_stufe::text end;
    v_wann := case when v_ab then 'ist ABGELAUFEN (' || k.gueltig_bis || ')'
                   when v_stufe = 7 then 'läuft in weniger als 1 Woche ab (' || k.gueltig_bis || ')'
                   else 'läuft in weniger als 1 Monat ab (' || k.gueltig_bis || ')' end;
    v_prio := case when v_ab or v_stufe <= 7 then 'kritisch' else 'wichtig' end;
    v_titel := case when v_ab then 'Führerschein ist ABGELAUFEN' else 'Führerschein läuft ab' end;
    -- namenAusFuhrpark : zuordnungen, puis fahrzeugAnfragen, puis protokolle ; le premier nom gagne
    select n.nm into v_name
      from (select z0.l, z.i,
                   coalesce(nullif(case when jsonb_typeof(x -> 'mitarbeiterId') in ('string', 'number') then x ->> 'mitarbeiterId' end, ''),
                            nullif(case when jsonb_typeof(x -> 'maId') in ('string', 'number') then x ->> 'maId' end, '')) id,
                   coalesce(nullif(case when jsonb_typeof(x -> 'mitarbeiterName') = 'string' then x ->> 'mitarbeiterName' end, ''),
                            nullif(case when jsonb_typeof(x -> 'maName') = 'string' then x ->> 'maName' end, '')) nm
              from unnest(array['zuordnungen', 'fahrzeugAnfragen', 'protokolle']) with ordinality z0(teil, l)
              cross join lateral jsonb_array_elements(case when jsonb_typeof(p_fp -> z0.teil) = 'array' then p_fp -> z0.teil else '[]'::jsonb end)
                         with ordinality z(x, i)
             where jsonb_typeof(x) = 'object') n
     where n.id = k.ma_id and n.nm is not null
     order by n.l, n.i
     limit 1;
    o_an := 'dispo:fuhrpark'; o_quelle := left(v_key || ':' || o_an, 160); o_prio := v_prio; o_titel := v_titel;
    o_text := coalesce(v_name, 'Mitarbeiter') || ' — Führerschein ' || v_wann || '.';
    o_ziel := '{"view": "fzfuehrerschein"}'::jsonb;
    return next;
    o_an := 'ma:' || k.ma_id; o_quelle := left(v_key || ':' || o_an, 160); o_prio := v_prio; o_titel := v_titel;
    o_text := 'Dein Führerschein ' || v_wann || '. Bitte den neuen beim Fuhrpark vorlegen.';
    o_ziel := '{"tab": "profil"}'::jsonb;
    return next;
  end loop;
end $$;
revoke execute on function public._fz_fs_soll(jsonb, jsonb, timestamptz) from public, anon, authenticated, service_role;

-- ② ---------------------------------------------------------------------------
create or replace function public.fuhrpark_fristen_ticken(p_jetzt timestamptz default now(), p_morgens boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_roh     text;
  v_vroh    text;
  v_fp      jsonb;
  v_v       jsonb;
  m         record;
  e         uuid;
  v_id      uuid;
  v_n       int;
  v_soll    int := 0;
  v_gesetzt int := 0;
  v_ohne    int := 0;
begin
  if p_morgens and extract(hour from (p_jetzt at time zone 'Europe/Berlin')) <> 6 then
    return jsonb_build_object('lauf', 'nicht_jetzt');
  end if;
  if to_regclass('public.waechter_uhr') is not null
     and not coalesce((select u.aktiv from public.waechter_uhr u where u.id = 1), false) then
    return jsonb_build_object('lauf', 'aus');
  end if;
  if not coalesce((select c.value ->> 'fuhrpark:fz02_fristen_glocken' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return jsonb_build_object('lauf', 'fz02_aus');
  end if;

  select s.value::text into v_roh from public.app_state s where s.key = 'state:fuhrpark';
  select s.value::text into v_vroh from public.app_state s where s.key = 'state:verwaltung';
  begin
    v_fp := case when v_roh is null or btrim(v_roh) = '' then null else v_roh::jsonb end;
    v_v := case when v_vroh is null or btrim(v_vroh) = '' then null else v_vroh::jsonb end;
  exception when others then
    return jsonb_build_object('lauf', 'unlesbar');
  end;
  -- n°266 : jamais sur une source absente ou d'une autre forme (une liste nue n'a pas de permis)
  if v_fp is null or jsonb_typeof(v_fp) <> 'object' then return jsonb_build_object('lauf', 'ohne_fuhrpark'); end if;
  if v_v is null or jsonb_typeof(v_v) <> 'object' or coalesce(jsonb_typeof(v_v -> 'maDokumente'), '') <> 'array' then
    return jsonb_build_object('lauf', 'ohne_verwaltung');
  end if;

  perform set_config('josan.intern', 'on', true);   -- la garde des colonnes laisse passer le serveur lui-même
  for m in select * from public._fz_fs_soll(v_fp, v_v, p_jetzt) loop
    v_soll := v_soll + 1;
    v_n := 0;
    for e in select * from public.glocke_empfaenger(m.o_an) loop
      v_n := v_n + 1;
      v_id := null;
      insert into public.notifications as n
        (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, absender_id)
      values (e, m.o_an, 'fz_fuehrerschein', m.o_prio::public.notification_prioritaet, m.o_titel, m.o_text, m.o_ziel, m.o_quelle, null)
      on conflict (empfaenger_id, quelle_id) where quelle_id is not null do nothing
      returning n.id into v_id;
      if v_id is not null then v_gesetzt := v_gesetzt + 1; end if;
    end loop;
    if v_n = 0 then v_ohne := v_ohne + 1; end if;
  end loop;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'gelaufen', 'fs_soll', v_soll, 'fs_gesetzt', v_gesetzt, 'fs_ohne_empfaenger', v_ohne);
end $$;
comment on function public.fuhrpark_fristen_ticken(timestamptz, boolean) is
  'Audit L6 (30.11.2026) : les cloches du permis (paliers 30, 7, abgelaufen) posées par le serveur sous fuhrpark:fz02_fristen_glocken, idempotent, jamais une résurrection. Job pg_cron fuhrpark-fristen, 06:09 Berlin.';
revoke execute on function public.fuhrpark_fristen_ticken(timestamptz, boolean) from public, anon, authenticated, service_role;

-- ③ ---------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    perform cron.schedule('fuhrpark-fristen', '9 4,5 * * *',
      $job$ select public.fuhrpark_fristen_ticken(now(), true) $job$);
  else
    raise notice 'pg_cron absent — job "fuhrpark-fristen" à planifier au staging/prod.';
  end if;
end $$;
