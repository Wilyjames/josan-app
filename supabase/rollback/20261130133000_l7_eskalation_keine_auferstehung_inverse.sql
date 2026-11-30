-- =============================================================================
-- INVERSE de 20261130133000_l7_eskalation_keine_auferstehung.sql — JAMAIS JOUÉ D'OFFICE (acte de M3).
-- Rétablit aufgabe_eskalation_fuehren de 20261130131000 (md5 prosrc 441c0460634bf7c80989bc1a4189f3d1), mêmes droits.
-- =============================================================================
create or replace function public.aufgabe_eskalation_fuehren(p_jetzt timestamptz default now())
returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  s record; r jsonb; v_soll text[] := '{}'; v_geschr int := 0; v_unver int := 0; v_zurueck int := 0;
begin
  if coalesce((select c.value ->> 'koordination:eskalation_server_1130' from public.app_config c where c.key = 'read_from'), 'aus') <> 'an' then
    return pg_catalog.jsonb_build_object('lauf', 'aus');
  end if;
  for s in select * from public.aufgabe_eskalation_soll(p_jetzt) loop
    v_soll := v_soll || s.quelle_id;
    r := public.e6_glocke_setzen(s.an, s.quelle_id, 'aufgabe_eskaliert', 'kritisch', s.titel, s.text,
      '{"view": "ueberwachung"}'::jsonb, '{}'::jsonb);
    v_geschr := v_geschr + coalesce((r ->> 'geschrieben')::int, 0);
    v_unver := v_unver + coalesce((r ->> 'unveraendert')::int, 0);
  end loop;
  -- §11.1 : ce qui n'est plus dû se retire (jamais supprimé), comme raeumeAuf du navigateur
  perform pg_catalog.set_config('josan.intern', 'on', true);
  update public.notifications n set zurueckgezogen_am = now()
   where n.zurueckgezogen_am is null and n.typ = 'aufgabe_eskaliert'
     and n.quelle_id like 'aufgabe-eskal:%' and not (n.quelle_id = any (v_soll));
  get diagnostics v_zurueck = row_count;
  perform pg_catalog.set_config('josan.intern', '', true);
  return pg_catalog.jsonb_build_object('lauf', 'gelaufen', 'soll', pg_catalog.cardinality(v_soll),
    'geschrieben', v_geschr, 'unveraendert', v_unver, 'zurueckgezogen', v_zurueck);
end $$;
revoke all on function public.aufgabe_eskalation_fuehren(timestamptz) from public, anon, authenticated, service_role;
