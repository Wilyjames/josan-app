-- =============================================================================
-- INVERSE de 20261222180720_autopilot_aussetzen_weg_1224 (C4-K7, 24.12.2026) : l'état de 20261222180700, à l'identique.
-- Le déclencheur ne fait rien tant que read_from["zwilling:aussetzen_1222"] n'est pas « an ». Aucune donnée touchée. Idempotent.
-- =============================================================================
create or replace function public.zwilling_aussetzen_1222_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'zwilling:aussetzen_1222' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.zwilling_aussetzen_1222_an() from public, anon, authenticated;
grant execute on function public.zwilling_aussetzen_1222_an() to service_role;

create or replace function public.zwilling_aussetzen_1222_tg()
returns trigger language plpgsql volatile security definer set search_path = '' as $$
declare
  v_alt int;
  v_eigen int;
  v_seit timestamptz;
  v_n int;
  v_nur boolean;
begin
  if new.ergebnis is distinct from 'fehler' or not public.zwilling_aussetzen_1222_an() then return null; end if;
  begin
    if not exists (select 1 from public.zwilling_katalog k where k.id = new.katalog_id and k.art = 'aktion'
                    and k.modul is distinct from 'lohn' and k.domaene is distinct from 'lohn'
                    and k.modul is distinct from 'geld' and k.domaene is distinct from 'geld') then return null; end if;
    perform pg_advisory_xact_lock(hashtextextended('zwilling_aussetzen_1222:' || new.katalog_id, 0));
    v_alt := public.zwilling_autonomie_stufe(new.katalog_id);
    if v_alt is null or v_alt < 3 then return null; end if;
    select max(h.am) into v_seit from public.zwilling_regler_verlauf h where h.art = 'autonomie' and h.ziel = new.katalog_id;
    select count(*)::int, bool_and(q.ergebnis = 'fehler') into v_n, v_nur
      from (select m.ergebnis from public.zwilling_autonomie_messung m
             where m.katalog_id = new.katalog_id and m.am >= now() - interval '28 days' and (v_seit is null or m.am > v_seit)
             order by m.am desc, m.id desc limit 2) q;
    if v_n < 2 or v_nur is distinct from true then return null; end if;
    select a.stufe into v_eigen from public.zwilling_autonomie a where a.katalog_id = new.katalog_id;
    insert into public.zwilling_autonomie (katalog_id, stufe, geaendert_am, geaendert_von) values (new.katalog_id, 2, now(), null)
    on conflict (katalog_id) do update set stufe = excluded.stufe, geaendert_am = excluded.geaendert_am, geaendert_von = excluded.geaendert_von;
    update public.zwilling_stufe5 set aktiv = false where katalog_id = new.katalog_id and aktiv;
    insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
    values ('autonomie', new.katalog_id, jsonb_build_object('stufe', v_alt, 'eigen', v_eigen),
            jsonb_build_object('stufe', 2, 'ausgesetzt', true), 'Zweimal hintereinander nicht gelungen', null, 'zwilling');
  exception when others then
    raise warning 'zwilling_aussetzen_1222: %', sqlstate;   -- la mesure reste, quoi qu'il arrive ici
  end;
  return null;
end;
$$;
revoke all on function public.zwilling_aussetzen_1222_tg() from public, anon, authenticated;

drop trigger if exists zwilling_aussetzen_1222 on public.zwilling_autonomie_messung;
create trigger zwilling_aussetzen_1222 after insert on public.zwilling_autonomie_messung
  for each row execute function public.zwilling_aussetzen_1222_tg();

create or replace function public.zwilling_autonomie_seit_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.zwilling_regler_garde();
  return jsonb_build_object('an', public.zwilling_aussetzen_1222_an(), 'zeilen', coalesce((
    select jsonb_agg(jsonb_build_object('id', l.ziel, 'am', l.am, 'ausgesetzt', l.ausgesetzt, 'eigen', l.eigen, 'vorher', l.vorher,
                                        'ausgefuehrt', m.a, 'korrigiert', m.k, 'fehler', m.f) order by l.am desc, l.ziel)
      from (select distinct on (h.ziel) h.ziel, h.am, coalesce((h.nachher ->> 'ausgesetzt')::boolean, false) ausgesetzt,
                   (h.vorher ->> 'eigen')::int eigen, (h.vorher ->> 'stufe')::int vorher
              from public.zwilling_regler_verlauf h where h.art = 'autonomie' and h.ziel not like 'bereich:%'
             order by h.ziel, h.am desc, h.id desc) l
      cross join lateral (select count(*) filter (where x.ergebnis = 'ausgefuehrt')::int a, count(*) filter (where x.ergebnis = 'korrigiert')::int k,
                                 count(*) filter (where x.ergebnis = 'fehler')::int f
                            from public.zwilling_autonomie_messung x
                           where x.katalog_id = l.ziel and x.am > l.am and x.am >= now() - interval '28 days') m
     where l.ausgesetzt or l.am >= now() - interval '28 days'), '[]'::jsonb));
end;
$$;
revoke all on function public.zwilling_autonomie_seit_lesen() from public, anon;
grant execute on function public.zwilling_autonomie_seit_lesen() to authenticated, service_role;
