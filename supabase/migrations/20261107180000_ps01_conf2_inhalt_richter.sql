-- =============================================================================
-- PS-01 (audit plan-schicht, 06.11.2026, Majeur DROITS + PAIE) — LA GARDE DE
-- state:conf2 / state:conf JUGE LE CONTENU, PAS SEULEMENT LA CLÉ.
-- =============================================================================
-- CONSTAT (banc src/__tests__/ps01/ps01-ma-schreibt-conf2-selbst-pglite.test.js,
-- rouge sur a1f95e4a4) : une session Mitarbeiter écrit à la main (REST, son
-- propre jeton) dans SA clé « <tag>_<nom> » :
--   ① une Schicht PASSÉE « bestaetigt » SANS snap (conf2_vorbei_garde du 03.11
--     date la Schicht avec le snap que le MA écrit lui-même : sans snap, frei) ;
--   ①b la même avec un `ts` ANTIDATÉ (la garde mesure l'heure de réponse au ts écrit) ;
--   ②  une fausse procuration stellvertretend / erfasst_von ;
--   ③  un refus sans motif ;
--   ④  state:conf v1 « semaine entière » (aucune garde ; plus récente, elle l'emporte
--      dans torBestaetigt, src/lib/woche.js).
-- La porte de la paie (torBestaetigt) lit ces entrées.
--
-- CE QUI CHANGE (seulement pour une session MA = app_state_ma_sitzung()) :
--  ① public.conf2_schicht_ende_plan(wk, sk, quelle) — NOUVELLE : la fin de la
--     Schicht. quelle 'plan' : lue dans plan:week:<tag> (`monday`,
--     blocks[bi].d[d][0] = uhrzeit, comme unpackWeek), null sans plan lisible ;
--     quelle 'tag' : lundi tiré du tag (« dd.mm-dd.mm.yy » comme
--     montagVonWeekTag, ou ISO). Sans heure lisible : fin du LENDEMAIN du jour
--     (une Schicht, nuit comprise, est finie le lendemain soir ; §3.4 dans son
--     esprit). Sans jour : null.
--  ② public.conf2_vorbei_garde() — RECRÉÉE (même déclencheur trg_15y_conf2_vorbei,
--     même WHEN : rien ne change côté déclencheur). Clés normalisées comme trg_15
--     (app_state_ma_karte_norm). Pour chaque Schicht dont l'entrée change
--     VRAIMENT — tout compte sauf `quelle`, et `ts` seulement s'il RECULE (un ts
--     reculé ferait gagner la v1 dans torBestaetigt ; v/snap d'une Schicht passée
--     sont aussi la paie) — dans cet ordre :
--       c. fin = la plus tôt de (plan, snaps) ; SANS plan : le snap, sinon le tag
--          (une semaine sans plan ne paie personne : weekEinsaetze est vide).
--          Heure de réponse = ts de l'entrée BORNÉ à [now() − 24 h, now()] (le
--          rejeu hors ligne, exigence « zone blanche », reste vrai un jour ; un ts
--          antidaté au-delà ne vaut plus rien) ; retrait : now(). Fin < réponse →
--          refus « vorbei » (texte du 03.11 inchangé).
--          SAUF la matérialisation de la v1 (materialisiereLegacy, repository.js) :
--          la clé <tag>_<nom> n'existait pas dans conf2, l'entrée est nouvelle,
--          « bestaetigt », et son ts = celui de state:conf[clé] déjà en base : elle
--          ne recopie que ce que la paie lisait déjà ;
--       a. stellvertretend (vrai) ou erfasst_von non vide → refus (la
--          procuration est celle de l'Einsatzleitung, befehle.js `rechte`) ;
--       b. st = abgelehnt sans grund → refus (ablehnungGrundFehler, Wortlaut 135).
--     En INSERT (upsert), l'ancienne valeur est relue en base (piège S35, comme trg_15).
--  ③ public.conf_v1_ma_garde() + trg_15y_conf_v1 (NOUVEAU, WHEN key = 'state:conf') :
--     poser ou changer conf[<clé>] n'est admis au MA que si conf2[<clé>] (en
--     base) a au moins une Schicht et que TOUTES sont « bestaetigt » — c'est
--     exactement la projection onLegacy (legacy/App.jsx ~20672 : `alleGruen`).
--     Retirer une entrée v1 (alleGruen faux) reste libre.
-- NON TOUCHÉ : app_state_ma_eigene_garde (trg_15) et ses règles, conf2_schicht_ende(jsonb),
--  les droits, les policies, les sessions Dispo / service_role. Aucune donnée écrite, AUCUN DELETE.
-- REJOUABLE : create or replace ; drop trigger if exists + create.
-- ROLLBACK :
--   rejouer conf2_vorbei_garde() de 20261103090000 ;
--   drop trigger if exists trg_15y_conf_v1 on public.app_state;
--   drop function if exists public.conf_v1_ma_garde();
--   drop function if exists public.conf2_schicht_ende_plan(text, text, text);
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.conf2_schicht_ende_plan(p_wk text, p_sk text, p_quelle text default 'plan')
returns timestamptz
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_tag  text;
  v_m    text[];
  v_bi   int;
  v_d    int;
  v_week jsonb;
  v_mon  date;
  v_u    text;
  v_hm   text[];
  v_von  interval;
  v_bis  interval;
  v_jso  int;
  v_jmo  int;
begin
  if p_wk is null or strpos(p_wk, '_') < 2 then return null; end if;
  v_tag := left(p_wk, strpos(p_wk, '_') - 1);
  v_m := regexp_match(coalesce(p_sk, ''), '^b(\d{1,4}):t(\d{1,4})');
  if v_m is null then return null; end if;
  v_bi := v_m[1]::int; v_d := v_m[2]::int;

  -- p_quelle = 'plan' : le plan seul (null sans plan lisible) ; 'tag' : le tag seul.
  if p_quelle = 'plan' then
    begin
      select s.value::jsonb into v_week from public.app_state s where s.key = 'plan:week:' || v_tag;
    exception when others then v_week := null;
    end;
  end if;
  if jsonb_typeof(v_week) = 'object' then
    begin
      v_mon := ((v_week ->> 'monday')::timestamptz at time zone 'Europe/Berlin')::date;
    exception when others then v_mon := null;
    end;
    if jsonb_typeof(v_week -> 'blocks' -> v_bi -> 'd' -> v_d) = 'array' then
      v_u := v_week -> 'blocks' -> v_bi -> 'd' -> v_d ->> 0;
    end if;
  end if;

  if v_mon is null and p_quelle = 'plan' then return null; end if;
  if v_mon is null then
    v_m := regexp_match(v_tag, '^(\d{1,2})\.(\d{1,2})-(\d{1,2})\.(\d{1,2})\.(\d{2})$');
    if v_m is not null then
      v_jso := 2000 + v_m[5]::int;
      v_jmo := case when v_m[2]::int > v_m[4]::int then v_jso - 1 else v_jso end;
      begin v_mon := make_date(v_jmo, v_m[2]::int, v_m[1]::int); exception when others then v_mon := null; end;
    elsif v_tag ~ '^\d{4}-\d{2}-\d{2}$' then
      begin v_mon := v_tag::date; exception when others then v_mon := null; end;
    end if;
  end if;
  if v_mon is null then return null; end if;

  select array_agg(m[1] || ':' || m[2] order by o) into v_hm
    from regexp_matches(coalesce(v_u, ''), '(\d{1,2})[:.](\d{2})', 'g') with ordinality t(m, o);
  if v_hm is not null and array_length(v_hm, 1) >= 2 then
    begin
      v_von := v_hm[1]::interval; v_bis := v_hm[2]::interval;
      return ((v_mon + v_d + v_bis + case when v_bis <= v_von then interval '1 day' else interval '0' end)::timestamp)
             at time zone 'Europe/Berlin';
    exception when others then null;
    end;
  end if;
  -- sans heure lisible : la Schicht est finie, au plus tard, le lendemain à minuit
  return ((v_mon + v_d + 2)::timestamp) at time zone 'Europe/Berlin';
end;
$$;
revoke all on function public.conf2_schicht_ende_plan(text, text, text) from public, anon, authenticated;
grant execute on function public.conf2_schicht_ende_plan(text, text, text) to service_role;

-- ② ---------------------------------------------------------------------------
create or replace function public.conf2_vorbei_garde()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_alt  jsonb;
  v_neu  jsonb;
  v_conf jsonb;
  r      record;
  v_t    timestamptz;
  v_ende timestamptz;
  v_lt   text;
  v_snap timestamptz;
  v_mat  boolean;
begin
  if new.key is distinct from 'state:conf2' then return new; end if;
  if not public.app_state_ma_sitzung() then return new; end if;
  begin v_neu := coalesce(new.value, '{}')::jsonb; exception when others then return new; end;
  begin
    v_alt := coalesce(case when tg_op = 'UPDATE' then old.value
                           else (select s.value from public.app_state s where s.key = new.key) end, '{}')::jsonb;
  exception when others then v_alt := '{}'::jsonb;
  end;
  if v_neu = 'null'::jsonb then v_neu := '{}'::jsonb; end if;
  if v_alt = 'null'::jsonb then v_alt := '{}'::jsonb; end if;
  if jsonb_typeof(v_neu) <> 'object' or jsonb_typeof(v_alt) <> 'object' then return new; end if;
  v_neu := public.app_state_ma_karte_norm(v_neu);
  v_alt := public.app_state_ma_karte_norm(v_alt);

  for r in
    with n as (
      select w.key wk, s.key sk, s.value sv
        from jsonb_each(v_neu) w, jsonb_each(case when jsonb_typeof(w.value -> 'schichten') = 'object' then w.value -> 'schichten' else '{}'::jsonb end) s
    ), a as (
      select w.key wk, s.key sk, s.value sv
        from jsonb_each(v_alt) w, jsonb_each(case when jsonb_typeof(w.value -> 'schichten') = 'object' then w.value -> 'schichten' else '{}'::jsonb end) s
    )
    select coalesce(n.wk, a.wk) wk, coalesce(n.sk, a.sk) sk,
           case when n.sv = 'null'::jsonb then null else n.sv end nv,
           case when a.sv = 'null'::jsonb then null else a.sv end av
      from n full join a on a.wk = n.wk and a.sk = n.sk
     where n.sv is distinct from a.sv
  loop
    -- Ce qui compte : tout sauf `quelle`, et `ts` seulement s'il RECULE (un ts
    -- reculé ferait gagner la v1 dans torBestaetigt ; avancé, il ne paie rien).
    continue when jsonb_typeof(r.nv) = 'object' and jsonb_typeof(r.av) = 'object'
      and (r.nv - 'ts' - 'quelle') = (r.av - 'ts' - 'quelle')
      and coalesce(r.nv ->> 'ts', '') >= coalesce(r.av ->> 'ts', '');
    -- c. après la fin de la Schicht, le MA ne change plus son entrée.
    --    Fin : la plus tôt du plan et des snaps ; sans plan lisible : le snap,
    --    sinon le jour tiré du tag (sans plan, la semaine ne paie personne).
    v_snap := least(public.conf2_schicht_ende(case when jsonb_typeof(r.nv) = 'object' then r.nv -> 'snap' end),
                    public.conf2_schicht_ende(case when jsonb_typeof(r.av) = 'object' then r.av -> 'snap' end));
    v_ende := public.conf2_schicht_ende_plan(r.wk, r.sk, 'plan');
    v_ende := case when v_ende is not null then least(v_ende, v_snap)
                   else coalesce(v_snap, public.conf2_schicht_ende_plan(r.wk, r.sk, 'tag')) end;
    if v_ende is not null then
      if r.nv is null then
        v_t := now();
      else
        begin
          v_t := least(greatest(coalesce((r.nv ->> 'ts')::timestamptz, now()), now() - interval '24 hours'), now());
        exception when others then v_t := now();
        end;
      end if;
      if v_ende < v_t then
        v_mat := false;
        -- la matérialisation de la v1 déjà en base (materialisiereLegacy)
        if r.av is null and not (v_alt ? r.wk) and jsonb_typeof(r.nv) = 'object' and r.nv ->> 'st' = 'bestaetigt' then
          if v_conf is null then
            begin
              v_conf := public.app_state_ma_karte_norm(coalesce(
                (select s.value from public.app_state s where s.key = 'state:conf'), '{}')::jsonb);
            exception when others then v_conf := '{}'::jsonb;
            end;
            if jsonb_typeof(v_conf) <> 'object' then v_conf := '{}'::jsonb; end if;
          end if;
          v_lt := case when jsonb_typeof(v_conf -> r.wk) = 'string' then v_conf ->> r.wk end;
          v_mat := coalesce(v_lt, '') <> '' and split_part(v_lt, '|', 1) <> ''
                   and split_part(v_lt, '|', 1) = coalesce(r.nv ->> 'ts', '');
        end if;
        if not v_mat then
          raise exception 'Die Schicht ist vorbei — nachträglich bestätigt nur die Einsatzleitung.'
            using errcode = '42501', detail = r.wk || ' / ' || r.sk;
        end if;
      end if;
    end if;
    if jsonb_typeof(r.nv) = 'object' then
      -- a. la procuration n'est pas au MA
      if (r.nv ? 'stellvertretend' and r.nv -> 'stellvertretend' not in ('false'::jsonb, 'null'::jsonb, '""'::jsonb, '0'::jsonb))
         or btrim(coalesce(r.nv ->> 'erfasst_von', '')) <> '' then
        raise exception 'Keine Berechtigung — eine stellvertretende Bestätigung trägt nur die Einsatzleitung ein.'
          using errcode = '42501', detail = r.wk || ' / ' || r.sk;
      end if;
      -- b. un refus porte son motif
      if r.nv ->> 'st' = 'abgelehnt' and btrim(coalesce(r.nv ->> 'grund', '')) = '' then
        raise exception 'Keine Berechtigung — Ablehnungsgrund ist Pflicht.'
          using errcode = '42501', detail = r.wk || ' / ' || r.sk;
      end if;
    end if;
  end loop;
  return new;
end;
$$;
revoke all on function public.conf2_vorbei_garde() from public, anon, authenticated;

-- ③ ---------------------------------------------------------------------------
create or replace function public.conf_v1_ma_garde()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_alt jsonb;
  v_neu jsonb;
  v_c2  jsonb;
  v_s   jsonb;
  r     record;
begin
  if new.key is distinct from 'state:conf' then return new; end if;
  if not public.app_state_ma_sitzung() then return new; end if;
  begin v_neu := coalesce(new.value, '{}')::jsonb; exception when others then return new; end;
  begin
    v_alt := coalesce(case when tg_op = 'UPDATE' then old.value
                           else (select s.value from public.app_state s where s.key = new.key) end, '{}')::jsonb;
  exception when others then v_alt := '{}'::jsonb;
  end;
  if v_neu = 'null'::jsonb then v_neu := '{}'::jsonb; end if;
  if v_alt = 'null'::jsonb then v_alt := '{}'::jsonb; end if;
  if jsonb_typeof(v_neu) <> 'object' or jsonb_typeof(v_alt) <> 'object' then return new; end if;
  v_neu := public.app_state_ma_karte_norm(v_neu);
  v_alt := public.app_state_ma_karte_norm(v_alt);

  for r in
    select e.key k from jsonb_each(v_neu) e
     where e.value is distinct from v_alt -> e.key
       and e.value not in ('null'::jsonb, '""'::jsonb, 'false'::jsonb)
  loop
    if v_c2 is null then
      begin
        v_c2 := public.app_state_ma_karte_norm(coalesce(
          (select s.value from public.app_state s where s.key = 'state:conf2'), '{}')::jsonb);
      exception when others then v_c2 := '{}'::jsonb;
      end;
      if jsonb_typeof(v_c2) <> 'object' then v_c2 := '{}'::jsonb; end if;
    end if;
    v_s := v_c2 -> r.k -> 'schichten';
    if jsonb_typeof(v_s) is distinct from 'object' or v_s = '{}'::jsonb
       or exists (select 1 from jsonb_each(v_s) s
                   where jsonb_typeof(s.value) <> 'object' or s.value ->> 'st' is distinct from 'bestaetigt') then
      raise exception 'Keine Berechtigung — die Woche ist nicht ganz bestätigt; die Wochenbestätigung folgt nur den einzelnen Schichten.'
        using errcode = '42501', detail = r.k;
    end if;
  end loop;
  return new;
end;
$$;
revoke all on function public.conf_v1_ma_garde() from public, anon, authenticated;

drop trigger if exists trg_15y_conf_v1 on public.app_state;
create trigger trg_15y_conf_v1
  before insert or update on public.app_state
  for each row when (new.key = 'state:conf')
  execute function public.conf_v1_ma_garde();
