-- =============================================================================
-- INVERSE de 20261213661000_n3_ereignis_start.sql — JAMAIS JOUÉ D'OFFICE (acte humain, à la main).
-- REFUSE (55000) tant que n3:q2_reste_1213 est « an » (éteindre D'ABORD), et tant qu'un des trois corps qu'il réécrit n'est
-- plus celui que 20261213661000 a posé (730000 / 730700 par-dessus : jouer d'abord leurs inverses).
-- Rend les trois corps d'hier À L'OCTET (zwilling_ereignis_melden et zwilling_ausfall_melden de 20261213110500,
-- netz_motor_ereignisse de 20261204200230), puis retire les six fonctions neuves. La table public.n3_ereignis_start, ses
-- lignes et sa classe RESTENT (une trace est une donnée) ; les propositions déjà posées dans la file du Netz restent aussi
-- (la Leitung les décide comme toute proposition). Aucune donnée effacée.
-- =============================================================================
do $inv$
begin
  if coalesce((select value ->> 'n3:q2_reste_1213' from public.app_config where key = 'read_from'), '') = 'an' then
    raise exception 'Inverse 20261213661000 refusé : n3:q2_reste_1213 est an' using errcode = '55000';
  end if;
  -- INV (13.12, ordre Z1) : un inverse n'efface jamais en silence un corps plus récent. Chacun des trois corps que cet
  -- inverse réécrit doit être celui que 20261213661000 a posé (md5 « posé »), ou déjà celui qu'il va écrire (md5 « hier » :
  -- rien à perdre) ; sinon une migration posée par-dessus l'a redéfini (20261213730000 / 20261213730700 pour
  -- zwilling_ereignis_melden) : jouer d'abord SON inverse, puis celui-ci.
  if exists (select 1 from (values
        ('public.zwilling_ereignis_melden(text, text, text, text, date)', '0d48ec9c167bb57f0fc43baa28b6e9d0', '9e94ae127903087ddf74d56b65e9eeb7'),
        ('public.zwilling_ausfall_melden(text, date, text)', 'c8319918be12a10881b903ea50abd3ef', '09d2742869e40c97c34346f24ca0d45b'),
        ('public.netz_motor_ereignisse()', '9a386f0a2c39d926b3823ce4ac2d6b5e', '98a02d6ea9ba83ff986d9ab28b014f42')) v(f, gesetzt, gestern)
      join pg_catalog.pg_proc p on p.oid = to_regprocedure(v.f)
     where md5(p.prosrc) not in (v.gesetzt, v.gestern)) then
    raise exception 'Inverse 20261213661000 refusé : un corps posé par 20261213661000 a été redéfini par une migration plus récente (20261213730700 ?) — jouer d''abord son inverse' using errcode = '55000';
  end if;
end
$inv$;

-- les trois corps d'hier, à l'octet (20261213110500, 20261204200230)
create or replace function public.zwilling_ereignis_melden(p_art text, p_objekt_art text, p_objekt_ref text, p_titel text, p_frist date default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_prof text[];
  v_id text;
  v_titel text;
begin
  ich := public.zwilling_zustand_garde();
  if p_art in ('krankmeldung', 'arbeitsunfall', 'ausfall') then
    -- santé : jamais par cette porte (ni type, ni motif) ; une Schicht découverte passe par zwilling_ausfall_melden
    raise exception 'Dieses Ereignis läuft über die Ausfallmeldung' using errcode = '42501';
  end if;
  v_prof := public.zwilling_ereignis_profile(p_art);
  v_titel := public.zwilling_ereignis_titel(p_art, p_frist);
  if v_prof is null or v_titel is null then raise exception 'Unbekanntes Ereignis' using errcode = '22023'; end if;
  if coalesce(p_objekt_ref, '') !~ '^[A-Za-z0-9_:.#|-]{1,120}$'
     or p_objekt_art not in ('person', 'schicht', 'baustelle', 'lv_position', 'fahrzeug', 'unterkunft', 'ln', 'dokument', 'projekt') then
    raise exception 'Ungültiges Ereignis' using errcode = '22023';
  end if;
  v_id := lower('ereignis:' || p_art || ':' || p_objekt_art || ':' || p_objekt_ref);
  if v_id !~ '^[a-z0-9_:.#|-]{3,200}$' then raise exception 'Ungültiges Ereignis' using errcode = '22023'; end if;
  insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, frist, schwere, inhaber, geschuetzt, melder)
  values (v_id, 'ereignis', p_art, p_art, p_objekt_art, p_objekt_ref, v_titel, p_frist, 'orange', v_prof, false, array[ich])
  on conflict (id) do update
    set titel = excluded.titel, frist = excluded.frist, letzte_am = now(),
        offen = z.offen or excluded.frist is distinct from z.frist,
        geschlossen_am = case when z.offen or excluded.frist is distinct from z.frist then null else z.geschlossen_am end;
  return jsonb_build_object('id', v_id, 'profile', to_jsonb(v_prof));
end;
$$;
revoke all on function public.zwilling_ereignis_melden(text, text, text, text, date) from public, anon;
grant execute on function public.zwilling_ereignis_melden(text, text, text, text, date) to authenticated, service_role;

create or replace function public.zwilling_ausfall_melden(p_schicht_ref text, p_tag date, p_handelt text default 'einsatzleiter')
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_id text;
  v_handelt text := coalesce(nullif(btrim(p_handelt), ''), 'einsatzleiter');
  v_prof text[];
begin
  ich := public.zwilling_zustand_garde();
  -- qui écrit le plan (la porte qui découvre la Schicht) : Geschäftsführung, Administrator, Einsatzleitung, Teamleiter
  if not (public.zwilling_konto_profile(ich) && array['chefin', 'master', 'einsatzleiter', 'teamleiter']::text[]) then
    raise exception 'Nur wer den Plan führt' using errcode = '42501';
  end if;
  if coalesce(p_schicht_ref, '') !~ '^[0-9a-f]{16}$' or p_tag is null or not (v_handelt = any (public.zwilling_buero_profile())) then
    raise exception 'Ungültige Ausfallmeldung' using errcode = '22023';
  end if;
  v_id := 'ereignis:ausfall:schicht:' || p_schicht_ref;
  select coalesce(array_agg(distinct x order by x), '{}'::text[]) into v_prof
    from unnest(public.zwilling_ereignis_profile('ausfall') || v_handelt) x;
  insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, daten, frist, schwere, inhaber, geschuetzt, melder)
  values (v_id, 'ereignis', 'ausfall', 'ausfall', 'schicht', p_schicht_ref, public.zwilling_ereignis_titel('ausfall', p_tag),
          jsonb_build_object('tag', to_char(p_tag, 'YYYY-MM-DD'), 'handelt', v_handelt, 'ziel', 'plan',
                             'ursache', 'Ersatz finden oder Einsatz anpassen'),
          p_tag, 'rot', v_prof, false, array[ich])
  on conflict (id) do update
    set titel = excluded.titel, daten = excluded.daten, frist = excluded.frist, letzte_am = now(),
        inhaber = (select coalesce(array_agg(distinct y order by y), '{}'::text[]) from unnest(z.inhaber || excluded.inhaber) y),
        offen = z.offen or excluded.frist is distinct from z.frist,
        geschlossen_am = case when z.offen or excluded.frist is distinct from z.frist then null else z.geschlossen_am end;
  return jsonb_build_object('id', v_id, 'profile', to_jsonb(v_prof));
end;
$$;
revoke all on function public.zwilling_ausfall_melden(text, date, text) from public, anon;
grant execute on function public.zwilling_ausfall_melden(text, date, text) to authenticated, service_role;

create or replace function public.netz_motor_ereignisse()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  g text;
  r jsonb;
  v_gelesen jsonb := '[]'::jsonb;
  v_liste jsonb := '[]'::jsonb;
begin
  foreach g in array array['fuhrpark', 'rechnung', 'verwaltung', 'projektierung', 'plan'] loop
    if to_regprocedure('public.tagesbericht_netz_ereignisse_' || g || '()') is null then continue; end if;
    begin
      execute format('select public.%I()', 'tagesbericht_netz_ereignisse_' || g) into r;
    exception when others then
      r := null;
    end;
    if jsonb_typeof(r) = 'array' then
      v_gelesen := v_gelesen || to_jsonb(g);
      v_liste := v_liste || coalesce((select jsonb_agg(jsonb_build_object('typ', e ->> 'typ', 'objekt', e ->> 'objekt'))
                                        from jsonb_array_elements(r) e
                                       where jsonb_typeof(e) = 'object' and starts_with(coalesce(e ->> 'typ', ''), g || ':')), '[]'::jsonb);
    end if;
  end loop;
  -- les groupes du lot T2, chacun SEULEMENT sous sa clé (AUS : rien lu, rien ajouté : la lage d'hier)   -- lot T2
  foreach g in array array(select x.g from unnest(array['kette', 'regel']) x(g)   -- lot T2
                            where coalesce((select c.value ->> case x.g when 'kette' then 'netz:kette_start_d2_1204' else 'netz:regel_server_1204' end   -- lot T2
                                              from public.app_config c where c.key = 'read_from'), '') = 'an') loop   -- lot T2
    if to_regprocedure('public.tagesbericht_netz_ereignisse_' || g || '()') is null then continue; end if;   -- lot T2
    begin   -- lot T2
      execute format('select public.%I()', 'tagesbericht_netz_ereignisse_' || g) into r;   -- lot T2
    exception when others then   -- lot T2
      r := null;   -- lot T2
    end;   -- lot T2
    if jsonb_typeof(r) = 'array' then   -- lot T2
      v_gelesen := v_gelesen || to_jsonb(g);   -- lot T2
      v_liste := v_liste || coalesce((select jsonb_agg(jsonb_build_object('typ', e ->> 'typ', 'objekt', e ->> 'objekt'))   -- lot T2
                                        from jsonb_array_elements(r) e   -- lot T2
                                       where jsonb_typeof(e) = 'object' and starts_with(coalesce(e ->> 'typ', ''), g || ':')), '[]'::jsonb);   -- lot T2
    end if;   -- lot T2
  end loop;   -- lot T2
  return jsonb_build_object('gelesen', v_gelesen, 'liste', v_liste);
end;
$$;
revoke all on function public.netz_motor_ereignisse() from public, anon, authenticated;
grant execute on function public.netz_motor_ereignisse() to service_role;

drop function if exists public.n3_ereignis_start(text);
drop function if exists public.n3_ereignis_netz_liste();
drop function if exists public.n3_ereignis_starts_lesen();
drop function if exists public.n3_ereignis_start_ziel(text);
drop function if exists public.n3_ereignis_objekt(text);
drop function if exists public.n3_ereignis_start_an();
