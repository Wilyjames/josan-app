-- =============================================================================
-- INVERSE de 20261213730700 · N4 — rend zwilling_ereignis_melden telle que 20261213730000 l'a posée, au caractère près.
-- Rien n'est effacé : aucune table, aucune ligne. (Pour revenir au corps de N3 661000 sans la clause « material »,
-- l'inverse de 730000 suit.)
-- =============================================================================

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
     or (p_objekt_art not in ('person', 'schicht', 'baustelle', 'lv_position', 'fahrzeug', 'unterkunft', 'ln', 'dokument', 'projekt')
         and not (p_objekt_art = 'material' and public.zwilling_material_objekt_an())) then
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
