-- =============================================================================
-- T21 (12.11.2026) — ARCHIVER UNE SEMAINE DE PLANNING (plan_woche_archivieren).
-- =============================================================================
-- BESOIN (concept travail/concepts/T21.md, lu sur la 33a @bcf6e6d236) : aucun
--  geste n'archive une semaine ; la sauvegarde lit plan:index puis CHAQUE
--  plan:week:<tag> qu'il nomme (src/lib/backup.js:753) et grossit sans fin
--  (semaine 2056 comprise). La purge S2 (20261103180320:5-20) ne touche que
--  event_log, notifications et les schémas de sauvegarde — jamais le plan.
--
-- WAS :
--  ① public.plan_woche_archivieren(p_tag text, p_grund text default null)
--     SECURITY DEFINER, EXECUTE authenticated/service_role :
--     · interrupteur read_from["planung:woche_archivieren"] = "an", sinon
--       {ok:false, grund:'schalter_aus'} et RIEN n'est écrit (AUS = l'app
--       d'aujourd'hui à l'identique) ;
--     · droit : sonder.vollzugriff (master/chefin) — le même droit que la
--       restauration d'une entrée « plan » de la corbeille (20261030340000 ③) :
--       qui archive doit pouvoir rendre ; sinon 42501 ;
--     · la semaine (plan_wochen, deleted_at null) est verrouillée ; absente →
--       woche_fehlt ; un dépôt « woche » ouvert pour ce tag → schon_archiviert ;
--     · dépôt au Papierkorb : domaene 'plan', teil 'woche', schluessel
--       plan:week:<tag>, eintrag_id = tag, daten = {tag, woche (plan_woche_lesen),
--       index_pos, kv_version}, quelle 'woche_archivieren', bezeichnung ;
--     · plan_wochen.deleted_at = now() (aucune ligne effacée : plan_bloecke,
--       schichten restent ; plan_woche_lesen / plan_wochen_lesen / listWeeks
--       les ignorent déjà via deleted_at) ;
--     · miroir app_state : le tag sort de plan:index (UPDATE de la valeur,
--       version + 1) ; la valeur plan:week:<tag> reste À L'OCTET (rien n'est
--       effacé ; la sauvegarde ne la lit plus, car elle suit plan:index) ;
--     · Verlauf : une ligne event_log (aktion plan_woche_archiviert).
--  ② LA RESTAURATION PAR LA CORBEILLE : papierkorb_wiederherstellen_innen est
--     renommée papierkorb_wiederherstellen_innen_vor_t21 (corps inchangé) ;
--     la nouvelle _innen traite teil = 'woche' (deleted_at → null, le tag
--     revient dans plan:index à sa place) et passe tout le reste à l'ancienne.
--     La porte papierkorb_wiederherstellen (droit, Verlauf) est inchangée.
--
-- JAMAIS DE DELETE : aucune instruction DELETE ici. (Le miroir plan_kv_index
--  suit plan:index par son déclencheur existant trg_95, règle inchangée.)
--
-- ROLLBACK :
--   update public.app_config set value = value - 'planung:woche_archivieren' where key = 'read_from';
--   drop function if exists public.plan_woche_archivieren(text, text);
--   drop function public.papierkorb_wiederherstellen_innen(uuid);
--   alter function public.papierkorb_wiederherstellen_innen_vor_t21(uuid) rename to papierkorb_wiederherstellen_innen;
--   revoke all on function public.papierkorb_wiederherstellen_innen(uuid) from public, anon, authenticated;
--   (une semaine archivée se rend AVANT le rollback, par la corbeille)
-- Rejouable : le renommage ne se fait qu'une fois (to_regprocedure) ;
--  create or replace ; l'interrupteur n'est PAS posé ici (A l'allume).
-- Banc : src/__tests__/t21/plan-woche-archivieren-pglite.test.js
-- =============================================================================

alter table public.papierkorb add column if not exists teil text;

do $do$
begin
  if to_regprocedure('public.papierkorb_wiederherstellen_innen_vor_t21(uuid)') is null then
    alter function public.papierkorb_wiederherstellen_innen(uuid) rename to papierkorb_wiederherstellen_innen_vor_t21;
  end if;
end
$do$;
revoke all on function public.papierkorb_wiederherstellen_innen_vor_t21(uuid) from public, anon, authenticated;

-- La liste plan:index telle que l'app_state la porte (illisible → null).
create or replace function public.t21_plan_index_lesen()
returns jsonb
language plpgsql stable
security definer set search_path = public, pg_temp
as $$
declare v jsonb;
begin
  select a.value::jsonb into v from public.app_state a where a.key = 'plan:index';
  return case when jsonb_typeof(v) = 'array' then v else null end;
exception when others then
  return null;
end $$;
revoke all on function public.t21_plan_index_lesen() from public, anon, authenticated;

create or replace function public.t21_verlauf(p_aktion text, p_tag text, p_papierkorb uuid, p_grund text, p_text text)
returns void
language plpgsql volatile
security definer set search_path = public, pg_temp
as $$
declare
  v_name  text;
  v_rolle text;
begin
  select coalesce(nullif(btrim(m.name), ''), nullif(btrim(pr.name), ''), pr.email) into v_name
    from public.profiles pr left join public.mitarbeiter m on m.id = pr.mitarbeiter_uuid
   where pr.id = auth.uid();
  v_rolle := case when coalesce(current_setting('request.jwt.claims', true), '') = '' then 'service'
                  else array_to_string(public.aktuelle_rollen(), ',') end;
  insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, rolle, tabelle, ref_id, ref_text,
                                nachher, grund, payload, demo)
  values (now(), 'plan.' || p_aktion, 'plan', p_aktion, auth.uid(), v_name, v_rolle, 'plan_wochen', p_papierkorb,
          'plan:week:' || p_tag, p_text || ' von ' || coalesce(v_name, v_rolle, 'System') || ' am '
            || to_char(now() at time zone 'Europe/Berlin', 'DD.MM.YYYY HH24:MI')
            || coalesce(', Grund: ' || nullif(btrim(p_grund), ''), ''),
          nullif(btrim(coalesce(p_grund, '')), ''),
          jsonb_build_object('tag', p_tag, 'papierkorb_id', p_papierkorb), false);
end $$;
revoke all on function public.t21_verlauf(text, text, uuid, text, text) from public, anon, authenticated;

-- ① LE GESTE
create or replace function public.plan_woche_archivieren(p_tag text, p_grund text default null)
returns jsonb
language plpgsql volatile
security definer set search_path = public, pg_temp
as $$
declare
  v_tag    text := nullif(btrim(coalesce(p_tag, '')), '');
  w        public.plan_wochen%rowtype;
  v_lese   jsonb;
  v_index  jsonb;
  v_pos    int;
  v_kvver  bigint;
  v_id     uuid;
  v_rollen text[];
begin
  if coalesce((select c.value ->> 'planung:woche_archivieren' from public.app_config c where c.key = 'read_from'), '') <> 'an' then
    return jsonb_build_object('ok', false, 'grund', 'schalter_aus');
  end if;
  if not public.authorize('sonder.vollzugriff') then
    raise exception 'Woche archivieren: nur Administrator/Geschäftsführung' using errcode = '42501';
  end if;
  if v_tag is null then
    return jsonb_build_object('ok', false, 'grund', 'ohne_tag');
  end if;
  select * into w from public.plan_wochen where tag = v_tag for update;
  if not found or w.deleted_at is not null then
    if exists (select 1 from public.papierkorb k where k.domaene = 'plan' and k.teil = 'woche'
                and k.eintrag_id = v_tag and k.wiederhergestellt_am is null) then
      return jsonb_build_object('ok', false, 'grund', 'schon_archiviert');
    end if;
    return jsonb_build_object('ok', false, 'grund', 'woche_fehlt');
  end if;
  v_lese := public.plan_woche_lesen(v_tag);
  -- l'index : verrouillé, lu, le tag retiré (sa place gardée pour la restauration)
  perform 1 from public.app_state a where a.key = 'plan:index' for update;
  v_index := public.t21_plan_index_lesen();
  select a.version into v_kvver from public.app_state a where a.key = 'plan:index';
  if v_index is not null then
    select (e.n - 1)::int into v_pos from jsonb_array_elements(v_index) with ordinality e(value, n)
     where e.value #>> '{}' = v_tag order by e.n limit 1;
  end if;
  v_rollen := case when coalesce(current_setting('request.jwt.claims', true), '') = '' then null
                   else public.aktuelle_rollen() end;
  insert into public.papierkorb (domaene, schluessel, teil, eintrag_id, daten, daten_text, bezeichnung,
                                 entfernt_von, rolle, grund, quelle, kv_version_vorher, herkunft)
  values ('plan', 'plan:week:' || v_tag, 'woche', v_tag,
          jsonb_build_object('tag', v_tag, 'woche', v_lese -> 'woche', 'index_pos', v_pos, 'kv_version', v_kvver),
          jsonb_build_object('tag', v_tag, 'woche', v_lese -> 'woche', 'index_pos', v_pos, 'kv_version', v_kvver)::text,
          'Woche ' || v_tag, auth.uid(), coalesce(array_to_string(v_rollen, ','), 'service'),
          nullif(btrim(coalesce(p_grund, '')), ''), 'woche_archivieren', v_kvver,
          jsonb_build_object('tag', v_tag, 'woche_id', w.id))
  returning id into v_id;
  update public.plan_wochen set deleted_at = now() where id = w.id;
  if v_pos is not null then
    update public.app_state a
       set value = (select coalesce(jsonb_agg(e.value order by e.n), '[]'::jsonb)
                      from jsonb_array_elements(v_index) with ordinality e(value, n)
                     where e.value #>> '{}' is distinct from v_tag)::text,
           version = a.version + 1, updated_at = now()
     where a.key = 'plan:index';
  end if;
  perform public.t21_verlauf('plan_woche_archiviert', v_tag, v_id, p_grund, 'Woche ' || v_tag || ' archiviert');
  return jsonb_build_object('ok', true, 'tag', v_tag, 'papierkorb_id', v_id, 'index_pos', v_pos);
end $$;
revoke all on function public.plan_woche_archivieren(text, text) from public, anon;
grant execute on function public.plan_woche_archivieren(text, text) to authenticated, service_role;
comment on function public.plan_woche_archivieren(text, text) is
  'T21 : archive une semaine (deleted_at + retrait de plan:index), dépôt au Papierkorb teil woche, Verlauf. Interrupteur read_from planung:woche_archivieren = an. Jamais de DELETE.';

-- ② LA RESTAURATION (teil 'woche'), le reste passe à l'ancienne _innen.
create or replace function public.papierkorb_wiederherstellen_innen(p_id uuid)
returns jsonb
language plpgsql volatile
security definer set search_path = public, pg_temp
as $$
declare
  p       public.papierkorb%rowtype;
  v_tag   text;
  v_index jsonb;
  v_pos   int;
  v_neu   jsonb;
begin
  select * into p from public.papierkorb where id = p_id;
  if not found or p.domaene <> 'plan' or coalesce(p.teil, '') <> 'woche' then
    return public.papierkorb_wiederherstellen_innen_vor_t21(p_id);
  end if;
  if not public.authorize('sonder.vollzugriff') then
    raise exception 'Papierkorb: Wiederherstellen nur für Administrator/Geschäftsführung' using errcode = '42501';
  end if;
  select * into p from public.papierkorb where id = p_id for update;
  if p.wiederhergestellt_am is not null then
    return jsonb_build_object('ok', false, 'grund', 'schon_wiederhergestellt');
  end if;
  v_tag := p.eintrag_id;
  perform 1 from public.plan_wochen w where w.tag = v_tag and w.deleted_at is not null for update;
  if not found then
    return jsonb_build_object('ok', false, 'grund', case when exists (select 1 from public.plan_wochen w where w.tag = v_tag)
                                                         then 'woche_aktiv' else 'woche_fehlt' end);
  end if;
  update public.plan_wochen set deleted_at = null where tag = v_tag;
  perform 1 from public.app_state a where a.key = 'plan:index' for update;
  v_index := public.t21_plan_index_lesen();
  if v_index is null then
    v_index := '[]'::jsonb;
  end if;
  if not exists (select 1 from jsonb_array_elements(v_index) e where e.value #>> '{}' = v_tag) then
    v_pos := least(greatest(coalesce((p.daten ->> 'index_pos')::int, jsonb_array_length(v_index)), 0), jsonb_array_length(v_index));
    select coalesce(jsonb_agg(x.v order by x.o), '[]'::jsonb) into v_neu
      from (select e.value v, (e.n - 1)::numeric o from jsonb_array_elements(v_index) with ordinality e(value, n)
            union all select to_jsonb(v_tag), v_pos - 0.5) x;
    insert into public.app_state (key, value, version, updated_at)
    values ('plan:index', v_neu::text, 1, now())
    on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1, updated_at = now();
  end if;
  update public.papierkorb
     set wiederhergestellt_am = now(), wiederhergestellt_von = auth.uid()
   where id = p_id;
  -- le Verlauf de la restauration : la porte papierkorb_wiederherstellen l'écrit (inchangée).
  return jsonb_build_object('ok', true, 'id', v_tag, 'tag', v_tag, 'teil', 'woche');
end $$;
revoke all on function public.papierkorb_wiederherstellen_innen(uuid) from public, anon, authenticated;
