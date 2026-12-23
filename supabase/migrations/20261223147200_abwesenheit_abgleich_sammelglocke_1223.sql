-- =============================================================================
-- C2-STUFE4 lot 3 (23.12.2026) — ABWESENHEIT-ABGLEICH : UNE CLOCHE PAR PERSONNE ET PAR JOUR
-- Demande de COORD2 avant d'allumer abwesenheit:abgleich_server_1223 : le premier passage lève d'un coup tous les conflits à venir ;
--  chacun sonnait à part. Maintenant, dès deux conflits le même jour : une seule cloche (« 3 Konflikte mit deiner Abwesenheit »),
--  complétée si un autre s'ajoute dans la journée. Un seul conflit : la cloche d'hier, mot pour mot. Même chose pour la Einsatzleitung.
-- Rien d'autre ne change (statuts, cas, Verlauf). Le cas porte en plus maId et datum. APRÈS 20261223147000. Même clé, toujours AUS.
-- Contrôle : select public.abwesenheit_abgleich_ticken(now());   → {"lauf":"aus"} tant que la clé est absente
-- Inverse : supabase/rollback/20261223147200_abwesenheit_abgleich_sammelglocke_1223_inverse.sql
-- =============================================================================
create or replace function public.abwesenheit_abgleich_ticken(p_jetzt timestamptz default null)
returns jsonb language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  v_jetzt timestamptz := coalesce(p_jetzt, now());
  v_heute date := (coalesce(p_jetzt, now()) at time zone 'Europe/Berlin')::date;
  v_ts    text := to_char(coalesce(p_jetzt, now()) at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
  v_karte jsonb;
  v_conf2 jsonb; v_faelle jsonb; v_antr jsonb; v_frei jsonb; v_verf jsonb; v_durch jsonb;
  v_vc bigint; v_vf bigint; v_fda boolean;
  v_p48 boolean;
  x record;
  v_st text; v_wort text; v_dat text; v_zu boolean;
  v_neu jsonb := '[]'::jsonb; v_glocken jsonb := '[]'::jsonb; k record; v_wer jsonb := '[]'::jsonb; g jsonb;
  v_n int := 0; v_unsicher int := 0; v_schon int := 0; v_monat int := 0; v_stats text[] := '{}';
begin
  select c.value into v_karte from public.app_config c where c.key = 'read_from';
  if coalesce(v_karte ->> 'abwesenheit:abgleich_server_1223', '') <> 'an' then return jsonb_build_object('lauf', 'aus'); end if;
  if extract(hour from v_jetzt at time zone 'Europe/Berlin') not between 5 and 21 then return jsonb_build_object('lauf', 'nacht'); end if;
  if public.stufe4_bereich_haelt('plan') then return jsonb_build_object('lauf', 'stopp'); end if;
  begin
    v_conf2 := public.stufe4_kv('state:conf2', '{}'::jsonb);
    v_antr  := public.stufe4_kv('state:antraege', '[]'::jsonb);
    v_frei  := coalesce(public.stufe4_kv('state:verwaltung', '{}'::jsonb) -> 'urlaubFreigaben', '{}'::jsonb);
    v_verf  := public.stufe4_kv('state:verf', '{}'::jsonb);
    v_durch := public.stufe4_kv('state:durchfuehrung', '{}'::jsonb);
    v_faelle := public.stufe4_kv('state:planungsfaelle', '[]'::jsonb);
    perform public.stufe4_kv('state:monatsabschluss', '{}'::jsonb);   -- illisible : rien (fail-closed, comme l'app)
  exception when others then
    return jsonb_build_object('lauf', 'quelle_unlesbar', 'grund', left(sqlerrm, 200));
  end;
  -- d'abord sans verrou : presque toujours, il n'y a rien à faire
  if not exists (select 1 from public.abwesenheit_abgleich_konflikte(v_jetzt, v_conf2, v_antr, v_frei, v_verf, v_durch)) then
    return jsonb_build_object('lauf', 'gelaufen', 'abgeglichen', 0, 'unsicher', 0);
  end if;
  -- puis sous verrou, le fait relu dans la même transaction
  select a.version into v_vc from public.app_state a where a.key = 'state:conf2' for update;
  select a.version into v_vf from public.app_state a where a.key = 'state:planungsfaelle' for update;
  v_fda := found;
  v_conf2 := public.stufe4_kv('state:conf2', '{}'::jsonb);
  v_faelle := public.stufe4_kv('state:planungsfaelle', '[]'::jsonb);
  v_p48 := coalesce(v_karte ->> 'abwesenheit:kollision_zukunft_abgelehnt', '') = 'an';

  for x in select * from public.abwesenheit_abgleich_konflikte(v_jetzt, v_conf2, v_antr, v_frei, v_verf, v_durch) loop
    if not x.sicher then v_unsicher := v_unsicher + 1; continue; end if;
    begin v_zu := public.lohnmonat_geschlossen(to_char(x.datum, 'YYYY-MM')); exception when others then v_zu := true; end;
    if v_zu is distinct from false then v_monat := v_monat + 1; continue; end if;
    if exists (select 1 from jsonb_array_elements(v_faelle) f
                where jsonb_typeof(f) = 'object' and f ->> 'quelle' = 'abwesenheit' and f ->> 'tag' = x.tag and f ->> 'schichtKey' = x.sk
                  and public.namens_schluessel(f ->> 'name') = public.namens_schluessel(x.name)) then
      v_schon := v_schon + 1; continue;
    end if;
    v_st := case when v_p48 and x.datum > v_heute then 'abgelehnt' else 'pendeln' end;
    v_wort := case when v_st = 'abgelehnt' then 'abgesagt' else 'noch unsicher' end;
    v_dat := to_char(x.datum, 'DD.MM.YYYY');
    v_conf2 := jsonb_set(jsonb_set(v_conf2, array[x.wk, 'ts'], to_jsonb(v_ts)), array[x.wk, 'schichten', x.sk],
      jsonb_build_object('st', v_st, 'ts', v_ts, 'quelle', 'app', 'grund', 'Abwesenheit (' || x.grund || ') am ' || v_dat
        || case when v_st = 'abgelehnt' then ' — Einsatz abgesagt, Ersatz einplanen' else ' — Zuweisung erneut prüfen' end));
    v_neu := v_neu || jsonb_build_array(jsonb_build_object('id', 'abw-' || replace(gen_random_uuid()::text, '-', ''),
      'tag', x.tag, 'name', x.name, 'schichtKey', x.sk, 'day', x.d, 'maId', x.ma_id, 'datum', to_char(x.datum, 'YYYY-MM-DD'),   -- 147200 : pour regrouper les cloches du jour
      'status', 'offen', 'quelle', 'abwesenheit', 'created_at', v_ts,
      'beschreibung', x.name || ' ist am ' || v_dat || ' abwesend (' || x.grund || '), war aber für ' || x.baustelle
        || ' bestätigt eingeplant. Die Zuweisung steht jetzt auf „' || v_wort || '“ — Ersatz prüfen oder Einsatz anpassen.'));
    v_wer := v_wer || to_jsonb(x.name || ' ' || x.sk);
    v_stats := v_stats || v_st;
    v_glocken := v_glocken || jsonb_build_array(jsonb_build_object('an', 'dispo:einsatzleiter', 'id', 'abwesenheit-konflikt:' || x.tag || ':' || x.sk,
      'titel', 'Abwesenheit kollidiert mit Zuweisung', 'view', 'unbest',
      'text', x.name || ': Abwesenheit (' || x.grund || ') am ' || v_dat || ' trotz bestätigter Zuweisung (' || x.baustelle
        || '). Zuweisung steht jetzt auf „' || v_wort || '“.'));
    if x.ma_id is not null then
      v_glocken := v_glocken || jsonb_build_array(jsonb_build_object('an', 'ma:' || x.ma_id, 'id', 'abwesenheit-konflikt-ma:' || x.tag || ':' || x.sk,
        'titel', 'Deine Zusage ist aufgehoben', 'view', 'plan',
        'text', x.baustelle || ' · ' || v_dat || ': Abwesenheit (' || x.grund || ') — du musst diese Schicht nicht antreten. Die Einsatzleitung plant neu.'));
    end if;
    v_n := v_n + 1;
  end loop;

  if v_n > 0 then
    update public.app_state a set value = v_conf2::text, version = coalesce(v_vc, 0) + 1, updated_at = now() where a.key = 'state:conf2';
    if v_fda then
      update public.app_state a set value = (v_faelle || v_neu)::text, version = coalesce(v_vf, 0) + 1, updated_at = now() where a.key = 'state:planungsfaelle';
    else
      insert into public.app_state (key, value, version) values ('state:planungsfaelle', v_neu::text, 1);
    end if;
    perform public.verlauf_schreiben('abwesenheit_abgeglichen', 'bestaetigung', 'System', 'system', null, 'bestaetigt',
      (select string_agg(s, '+' order by s) from (select distinct unnest(v_stats) s) q), null, null,
      jsonb_build_object('anzahl', v_n, 'betroffen', v_wer, 'quelle', 'server'));
    -- 147200 : par destinataire touché par ce passage, tous les cas que le SERVEUR a ouverts aujourd'hui. Un seul : la cloche d'hier.
    --  Plusieurs : UNE cloche pour le jour, qui remplace les cloches une à une.
    for k in
      with heute as (
        select f ->> 'maId' as ma, f ->> 'name' as name, f ->> 'datum' as datum, (f ->> 'tag') || ':' || (f ->> 'schichtKey') as ref
          from jsonb_array_elements(v_faelle || v_neu) f
         where jsonb_typeof(f) = 'object' and f ->> 'quelle' = 'abwesenheit' and f ->> 'id' like 'abw-%' and f ? 'datum'
           and (public.kv_ts(f ->> 'created_at') at time zone 'Europe/Berlin')::date = v_heute
      ), je as (
        select 'dispo:einsatzleiter' as an, 'abwesenheit-konflikt:' as basis, h.* from heute h
        union all select 'ma:' || h.ma, 'abwesenheit-konflikt-ma:', h.* from heute h where h.ma is not null
      )
      select j.an, j.basis, count(*)::int n, array_agg(j.basis || j.ref) ids,
             (array_agg(to_char(j.datum::date, 'DD.MM.YYYY') order by j.datum, j.ref)) tage,
             (array_agg(j.name || ' (' || to_char(j.datum::date, 'DD.MM.YYYY') || ')' order by j.datum, j.ref)) wer
        from je j where j.an in (select q ->> 'an' from jsonb_array_elements(v_glocken) q)
       group by j.an, j.basis
    loop
      if k.n = 1 then
        select q into g from jsonb_array_elements(v_glocken) q where q ->> 'an' = k.an limit 1;
        perform public.e6_glocke_setzen(k.an, g ->> 'id', 'abwesenheit_konflikt', 'wichtig', g ->> 'titel', g ->> 'text',
          jsonb_build_object('view', g ->> 'view'), '{}'::jsonb);
        continue;
      end if;
      perform public.e6_glocke_setzen(k.an, k.basis || 'tag:' || to_char(v_heute, 'YYYY-MM-DD') || case when k.an like 'ma:%' then ':' || substr(k.an, 4) else '' end,
        'abwesenheit_konflikt', 'wichtig',
        case when k.an like 'ma:%' then k.n || ' Konflikte mit deiner Abwesenheit' else k.n || ' Abwesenheiten kollidieren mit Zuweisungen' end,
        case when k.an like 'ma:%'
          then 'Du bist abwesend und warst eingeplant: ' || array_to_string(k.tage[1:10], ', ') || case when k.n > 10 then ' und ' || (k.n - 10) || ' weitere' else '' end
            || '. Du musst diese Schichten nicht antreten. Die Einsatzleitung plant neu.'
          else array_to_string(k.wer[1:10], ', ') || case when k.n > 10 then ' und ' || (k.n - 10) || ' weitere' else '' end
            || '. Diese Zusagen sind aufgehoben. Bitte Ersatz einplanen.' end,
        jsonb_build_object('view', case when k.an like 'ma:%' then 'plan' else 'unbest' end), '{}'::jsonb);
      perform set_config('josan.intern', 'on', true);
      update public.notifications n set zurueckgezogen_am = now()
       where n.quelle_id = any (k.ids) and n.an = k.an and n.zurueckgezogen_am is null;
      perform set_config('josan.intern', '', true);
    end loop;
  end if;
  return jsonb_build_object('lauf', 'gelaufen', 'abgeglichen', v_n, 'unsicher', v_unsicher, 'schon_behandelt', v_schon, 'monat_zu', v_monat);
end $$;
revoke all on function public.abwesenheit_abgleich_ticken(timestamptz) from public, anon, authenticated;
