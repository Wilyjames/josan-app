-- =============================================================================
-- 20261224009400 · « SAG MIR JEDEN ABEND, WO ICH MORGEN ARBEITE » (MA-1, 24.12.2026, ordre du Chef par COORD)
-- CE QUE ÇA CHANGE : l'ordre permanent d'un Mitarbeiter dont la phrase est « Wo arbeite ich morgen? » ne prépare plus une chose qui attend un « Ja » :
--  à l'heure dite, sa cloche dit sa Schicht de demain. Tous les autres ordres permanents restent ce qu'ils sont (la fonction qui les prépare n'est
--  pas touchée ; un déclencheur sur smart_vorbereitungen prend cette seule phrase).
-- CE QU'IL VOIT : seulement ce que son app montre déjà. Semaine pas encore envoyée à lui : la cloche le dit, sans rien trahir du plan. Jour changé après
--  l'envoi, ou lecture tombée : « Dein Plan für morgen steht in der App », jamais une Schicht devinée.
-- CLÉS : josan:zwilling_eins_1223 (josan_handeln_voll_an) et smart.dauerauftrag_server, déjà allumées. AUS : rien ne change. Aucune table, aucun droit neuf. Rejouable.
-- INVERSE : supabase/rollback/20261224009400_wily_abend_schicht_1224_inverse.sql · BANC : src/__tests__/wily-abend-1224/abend-schicht-pglite.test.js
-- =============================================================================
create or replace function public.josan_abend_schicht(p_profil uuid, p_tag date)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_id text; v_nk text; v_wa jsonb; v_antr jsonb; v_am timestamptz; v_neu boolean := false; v_mon date; v_w jsonb; v_worte text[] := '{}'; v_wt text := ''; v_gesendet boolean := false;
  w record; r record;
  v_datum text := (array['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'])[extract(isodow from p_tag)::int] || ', ' || to_char(p_tag, 'DD.MM.YYYY');
begin
  select btrim(p.mitarbeiter_id), public.namens_schluessel(p.name) into v_id, v_nk from public.profiles p where p.id = p_profil and p.role = 'mitarbeiter';
  if coalesce(v_id, '') = '' then return null; end if;
  v_wa := public.josan_wache_stand('state:wa');
  begin v_antr := public.josan_wache_stand('state:antraege'); exception when others then v_antr := '[]'::jsonb; end;
  -- absent, et déjà accordé (ou malade, dès l'arrivée) : le jour est libre
  if exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v_antr) = 'array' then v_antr else '[]'::jsonb end) e
              where jsonb_typeof(e) = 'object' and coalesce(e ->> 'deletedAt', '') = '' and coalesce(nullif(btrim(e ->> 'maId'), ''), e ->> 'mitarbeiterId') = v_id
                and ((e ->> 'typ' = 'krank' and e ->> 'status' in ('eingereicht', 'beantragt', 'in_pruefung', 'pruefung', 'rueckfrage', 'genehmigt')) or (e ->> 'typ' in ('urlaub', 'abwesend') and e ->> 'status' = 'genehmigt'))
                and p_tag between public.josan_wache_tag(left(e ->> 'von', 10)) and public.josan_wache_tag(left(coalesce(nullif(e ->> 'bis', ''), e ->> 'von'), 10))) then
    return jsonb_build_object('titel', 'Morgen hast du frei', 'text', v_datum || ': Du bist abwesend eingetragen.');
  end if;
  for w in select substr(s.key, 11) t, s.value from public.app_state s where s.key like 'plan:week:%' loop
    begin
      v_mon := public._uk_js_berlin_tag(substring(w.value from '"monday"\s*:\s*"([^"]*)"')); continue when v_mon is null or p_tag not between v_mon and v_mon + 6; v_w := w.value::jsonb;
    exception when others then v_neu := true; continue; end;
    v_wt := w.t;
    for r in
      select btrim(coalesce(nullif(btrim(coalesce(b.v -> 't' ->> x.d, '')), ''), (select btrim(k) from jsonb_array_elements_text(b.v -> 't') with ordinality q(k, o) where btrim(coalesce(k, '')) <> '' order by o limit 1), '')) ort,
             btrim(coalesce(b.v -> 'd' -> x.d ->> 0, '')) uhr, btrim(coalesce(b.v -> 'd' -> x.d ->> 6, '')) status, btrim(coalesce(b.v -> 'd' -> x.d ->> 8, '')) treff, b.v -> 'd' -> x.d -> 16 ->> 'am' geaendert, z.name
        from jsonb_array_elements(case when jsonb_typeof(v_w -> 'blocks') = 'array' then v_w -> 'blocks' else '[]'::jsonb end) with ordinality b(v, n)
       cross join lateral (select p_tag - v_mon as d) x
       cross join lateral jsonb_array_elements(case when jsonb_typeof(b.v -> 'p') = 'array' then b.v -> 'p' else '[]'::jsonb end) p(v)
       cross join lateral (select case when btrim(coalesce(p.v -> x.d ->> 2, '')) <> '' then btrim(p.v -> x.d ->> 2) else btrim(coalesce(p.v -> x.d ->> 1, '')) end as name,
                                  case when btrim(coalesce(p.v -> x.d ->> 2, '')) <> '' then btrim(coalesce(p.v -> x.d ->> 5, '')) else btrim(coalesce(p.v -> x.d ->> 4, '')) end as id) z
       where jsonb_typeof(b.v) = 'object' and jsonb_typeof(b.v -> 't') = 'array' and jsonb_typeof(p.v) = 'array' and jsonb_typeof(p.v -> x.d) = 'array' and z.name <> ''
         and (z.id = v_id or (z.id = '' and public.namens_schluessel(z.name) = v_nk))
       order by 2, b.n
    loop
      continue when r.status = 'Storniert' or r.status ~* '^Ausfall';
      -- la semaine lui a-t-elle été envoyée, et ce jour a-t-il bougé depuis ?
      begin v_am := coalesce(v_wa ->> (w.t || '_' || public.namens_schluessel(r.name)), v_wa -> (w.t || '#' || v_id) ->> 'am')::timestamptz; exception when others then v_am := null; v_neu := true; end;
      if v_am is null then continue; end if; v_gesendet := true;
      begin if r.geaendert is not null and r.geaendert::timestamptz > v_am then v_neu := true; continue; end if; exception when others then v_neu := true; continue; end;
      v_worte := v_worte || (concat_ws(', ', nullif(case when r.uhr = '' then '' else regexp_replace(r.uhr, '\s*[-–]\s*', ' bis ') || ' Uhr' end, ''), nullif(r.ort, '')) || case when r.treff <> '' and r.treff !~* '^https?:' and r.treff not like '%{%' then '. Treffpunkt: ' || r.treff else '' end);
    end loop;
  end loop;
  if v_neu then return jsonb_build_object('titel', 'Dein Plan für morgen', 'text', v_datum || ': Dein Plan steht in der App.', 'weekTag', v_wt); end if;
  if cardinality(v_worte) > 0 then return jsonb_build_object('titel', 'Morgen arbeitest du', 'text', v_datum || ': ' || array_to_string(v_worte, ' / ') || '.', 'weekTag', v_wt); end if;
  if v_wt <> '' and not v_gesendet then v_gesendet := v_wa ? (v_wt || '_' || v_nk) or v_wa ? (v_wt || '#' || v_id); end if;
  if v_gesendet then return jsonb_build_object('titel', 'Morgen hast du keine Schicht', 'text', v_datum || ': In deinem Plan steht keine Schicht.', 'weekTag', v_wt); end if;
  return jsonb_build_object('titel', 'Dein Plan für morgen', 'text', v_datum || ': Für diesen Tag ist noch kein Plan an dich gesendet.');
end $$;
revoke all on function public.josan_abend_schicht(uuid, date) from public, anon, authenticated;
grant execute on function public.josan_abend_schicht(uuid, date) to service_role;

create or replace function public.josan_abend_schicht_melden()
returns trigger language plpgsql volatile security definer set search_path = '' as $$
declare v jsonb; v_tag date := (new.faellig_am at time zone 'Europe/Berlin')::date + 1;
begin
  if new.satz <> 'Wo arbeite ich morgen?' or not public.josan_handeln_voll_an() then return new; end if;
  if not exists (select 1 from public.profiles p where p.id = new.profil and p.role = 'mitarbeiter' and coalesce(btrim(p.mitarbeiter_id), '') <> '') then return new; end if;
  begin v := public.josan_abend_schicht(new.profil, v_tag); exception when others then raise warning 'wily abend: %', sqlerrm; v := null; end;
  if v is null then v := jsonb_build_object('titel', 'Dein Plan für morgen', 'text', 'Öffne die App, dort steht dein Plan.'); end if;
  perform public.notification_upsert(new.profil, 'schicht_morgen_abend', 'info'::public.notification_prioritaet, v ->> 'titel', left(v ->> 'text', 400),
    jsonb_strip_nulls(jsonb_build_object('tab', 'plan', 'weekTag', nullif(v ->> 'weekTag', ''))), 'abend-schicht:' || new.dauerauftrag_id || ':' || to_char(v_tag, 'YYYY-MM-DD'));
  return null;   -- rien n'attend un « Ja »
end $$;
revoke all on function public.josan_abend_schicht_melden() from public, anon, authenticated;

drop trigger if exists josan_abend_schicht on public.smart_vorbereitungen;
create trigger josan_abend_schicht before insert on public.smart_vorbereitungen for each row execute function public.josan_abend_schicht_melden();
