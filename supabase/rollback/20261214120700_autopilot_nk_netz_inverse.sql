-- INVERSE de 20261214120700 : les deux fonctions rendues à leurs corps d'hier (20261204200220, 20261204201990), à l'octet.
-- Aucune ligne effacée.
create or replace function public.tagesbericht_netz_ereignisse_regel()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_rf jsonb;
  v_quelle jsonb;
  v_out jsonb;
begin
  if not public.tagesbericht_netz_an() then
    return jsonb_build_object('aus', true);
  end if;
  v_rf := coalesce((select c.value from public.app_config c where c.key = 'read_from'), '{}'::jsonb);
  if jsonb_typeof(v_rf) is distinct from 'object' then v_rf := '{}'::jsonb; end if;
  if coalesce(v_rf ->> 'netz:regel_server_1204', '') <> 'an' then
    return '[]'::jsonb;
  end if;
  begin
    v_quelle := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:sonstige_antraege'), ''), 'null')::jsonb;
  exception when others then
    v_quelle := 'null'::jsonb;
  end;
  if jsonb_typeof(v_quelle) is distinct from 'object' or jsonb_typeof(v_quelle -> 'antraege') is distinct from 'array' then
    return '[]'::jsonb;
  end if;
  select jsonb_agg(jsonb_build_object('typ', f.typ, 'objekt', f.objekt) order by f.objekt) into v_out
    from (select distinct 'regel:tausch_offen' typ, e.v ->> 'id' objekt
            from jsonb_array_elements(v_quelle -> 'antraege') e(v)
           where jsonb_typeof(e.v) = 'object'
             and e.v ->> 'typ' = 'tausch'
             and coalesce(e.v ->> 'id', '') ~ '^[A-Za-z0-9_.-]{1,80}$'
             and coalesce(e.v ->> 'deletedAt', '') in ('', 'false')
             and coalesce(e.v ->> 'status', '') not in ('abgelehnt', 'abgezogen', 'umgesetzt', 'entfallen', 'genehmigt')) f;
  return coalesce(v_out, '[]'::jsonb);
end;
$$;
revoke all on function public.tagesbericht_netz_ereignisse_regel() from public, anon, authenticated;
grant execute on function public.tagesbericht_netz_ereignisse_regel() to service_role;

create or replace function public.netz_motor_fakt_da(p_quelle text, p_anlass text, p_lage jsonb)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_art text := split_part(coalesce(p_quelle, ''), ':', 1);
  v_typ text;
  v_objekt text;
  v_heute date := coalesce((p_lage ->> 'heute')::date, public.tagesbericht_heute());
  v_modell text;
  v_nr int;
  d jsonb;
begin
  if coalesce(p_quelle, '') !~ '^[a-z]+:.+$' then return null; end if;
  v_typ := substr(p_quelle, length(v_art) + 2);
  v_objekt := case when starts_with(coalesce(p_anlass, ''), v_typ || ':') then substr(p_anlass, length(v_typ) + 2) end;
  if v_art = 'glocke' then
    if to_regclass('public.notifications') is null then return null; end if;
    -- M9 (02.12) netz-perf : le passage a lu UNE fois les Glocken actives des types qu'il juge (p_lage.glocken : { typ: { objekt: true } }) ;
    -- même prédicat que ci-dessous (typ, non retirée, objekt = quelle_id / ref_id nettoyé, 120 car.) (hier : un parcours de
    -- notifications par appel). Un type absent de la carte, ou pas de carte (autres appelants) : la requête d'hier.
    if jsonb_typeof(p_lage -> 'glocken') = 'object' and jsonb_typeof(p_lage #> array['glocken', v_typ]) = 'object' then
      return case when v_objekt is null then (p_lage #> array['glocken', v_typ]) <> '{}'::jsonb
                  else (p_lage #> array['glocken', v_typ]) ? v_objekt end;
    end if;
    return exists (select 1 from public.notifications n
                    where n.typ = v_typ and n.zurueckgezogen_am is null
                      and (v_objekt is null
                        or left(regexp_replace(coalesce(n.quelle_id, n.ref_id::text, ''), '[^A-Za-z0-9_:./-]', '_', 'g'), 120) = v_objekt));
  elsif v_art = 'ereignis' then
    if v_objekt is null or not ((p_lage #> '{ereignisse,gelesen}') ? split_part(v_typ, ':', 1)) then return null; end if;
    return exists (select 1 from jsonb_array_elements(coalesce(p_lage #> '{ereignisse,liste}', '[]'::jsonb)) e
                    where e ->> 'typ' = v_typ and e ->> 'objekt' = v_objekt);
  elsif v_art = 'kalender' then
    if v_objekt is null then return null; end if;
    return v_objekt = case v_typ
      when 'woechentlich' then to_char(v_heute, 'IYYY') || '-W' || to_char(v_heute, 'IW')
      when 'monatlich' then to_char(v_heute, 'YYYY-MM')
      when 'quartal' then to_char(v_heute, 'YYYY') || '-Q' || to_char(v_heute, 'Q')
      when 'halbjaehrlich' then to_char(v_heute, 'YYYY') || '-H' || case when extract(month from v_heute) <= 6 then '1' else '2' end
      when 'jaehrlich' then to_char(v_heute, 'YYYY')
    end;
  elsif v_art in ('schritt', 'ende') then
    if v_objekt is null then return null; end if;
    v_modell := split_part(v_typ, '#', 1);
    v_nr := case when split_part(v_typ, '#', 2) ~ '^[1-8]$' then split_part(v_typ, '#', 2)::int end;
    select x into d from jsonb_array_elements(coalesce(p_lage -> 'dossiers', '[]'::jsonb)) x
     where x ->> 'modell' = v_modell and x ->> 'anlass' = v_objekt limit 1;
    if d is null and v_art = 'ende' and public.netz_schritt_ende_an() then return public.netz_schritt_ende_fertig_da(v_modell, v_objekt); end if;   -- lot T1-greffe : un Ablauf démarré par le Netz, fini sur un fait, sans dossier dans la lage passée (la même vérité que netz_motor_dossiers d'A5) (hier : false)
    if d is null then return false; end if;
    if (d ->> 'abgebrochen')::boolean then return false; end if;
    if v_art = 'ende' then
      return not exists (select 1 from jsonb_array_elements(d -> 'schritte') s where s ->> 'stand' <> 'erledigt');
    end if;
    return v_nr is not null and v_nr = (select min((s ->> 'nr')::int) from jsonb_array_elements(d -> 'schritte') s where s ->> 'stand' <> 'erledigt');
  -- un départ de Kette / une règle du serveur : jugé sur les faits de son groupe, si le groupe a été LU (sa clé AN) ; sinon null   -- lot T2
  -- SEULEMENT les sortes que le groupe rend (une autre règle, p. ex. ln_fehlt, reste null : jamais fermée à tort)   -- lot T2
  elsif v_art || ':' || coalesce(v_typ, '') in ('kette:aufnahme', 'kette:erneuerung_nachweis', 'regel:tausch_offen')   -- lot T2
        and coalesce((p_lage #> '{ereignisse,gelesen}') ? v_art, false) then   -- lot T2
    if v_objekt is null then return null; end if;   -- lot T2
    return exists (select 1 from jsonb_array_elements(coalesce(p_lage #> '{ereignisse,liste}', '[]'::jsonb)) e   -- lot T2
                    where e ->> 'typ' = v_art || ':' || v_typ and e ->> 'objekt' = v_objekt);   -- lot T2
  elsif v_art = 'bedingung' and public.netz_schritt_ende_an() then   -- lot T1-greffe : une condition de chaîne du catalogue, jugée sur la Kette démarrée par le Netz ; introuvable = null (hier : null)
    return public.netz_schritt_ende_bedingung(v_typ, v_objekt, p_lage);   -- lot T1-greffe
  end if;
  return null;
end;
$$;
revoke all on function public.netz_motor_fakt_da(text, text, jsonb) from public, anon, authenticated;
grant execute on function public.netz_motor_fakt_da(text, text, jsonb) to service_role;
