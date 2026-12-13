-- INVERSE de 20261213200000_q7_sicherheit (Z1, 13.12.2026). N'efface aucune donnée : la table q7_sperre_nachzug et ses
-- lignes restent (trace de ce qui avait été couvert).
-- ① retire la policy konto_gueltig_sperre des SEULES tables que konto_gueltig_sperre_nachziehen() avait couvertes (notées
--    dans q7_sperre_nachzug) ; celles de 20261111424000 restent. La fonction n'est plus exécutable (service_role compris).
-- ② remet zwilling_ereignis_melden tel que 20261213050000 l'a écrit (sans la garde Krankmeldung).
do $$
declare r record;
begin
  for r in select split_part(tabelle, '.', 1) s, split_part(tabelle, '.', 2) t from public.q7_sperre_nachzug loop
    if to_regclass(format('%I.%I', r.s, r.t)) is not null then
      execute format('drop policy if exists konto_gueltig_sperre on %I.%I', r.s, r.t);
    end if;
  end loop;
end $$;
revoke execute on function public.konto_gueltig_sperre_nachziehen() from service_role;

create or replace function public.zwilling_ereignis_melden(p_art text, p_objekt_art text, p_objekt_ref text, p_titel text, p_frist date default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_prof text[];
  v_id text;
begin
  ich := public.zwilling_zustand_garde();
  v_prof := public.zwilling_ereignis_profile(p_art);
  if v_prof is null then raise exception 'Unbekanntes Ereignis' using errcode = '22023'; end if;
  if coalesce(btrim(p_titel), '') = '' or coalesce(p_objekt_ref, '') !~ '^[A-Za-z0-9_:.#|-]{1,120}$'
     or p_objekt_art not in ('person', 'schicht', 'baustelle', 'lv_position', 'fahrzeug', 'unterkunft', 'ln', 'dokument', 'projekt') then
    raise exception 'Ungültiges Ereignis' using errcode = '22023';
  end if;
  v_id := lower('ereignis:' || p_art || ':' || p_objekt_art || ':' || p_objekt_ref);
  if v_id !~ '^[a-z0-9_:.#|-]{3,200}$' then raise exception 'Ungültiges Ereignis' using errcode = '22023'; end if;
  insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, frist, schwere, inhaber, geschuetzt, melder)
  values (v_id, 'ereignis', p_art, p_art, p_objekt_art, p_objekt_ref, left(btrim(p_titel), 300), p_frist,
          case when p_art in ('arbeitsunfall', 'krankmeldung') then 'rot' else 'orange' end, v_prof, public.zwilling_geschuetzt(p_art), array[ich])
  on conflict (id) do update set titel = excluded.titel, frist = excluded.frist, offen = true, geschlossen_am = null, letzte_am = now();
  return jsonb_build_object('id', v_id, 'profile', to_jsonb(v_prof));
end;
$$;
revoke all on function public.zwilling_ereignis_melden(text, text, text, text, date) from public, anon;
grant execute on function public.zwilling_ereignis_melden(text, text, text, text, date) to authenticated, service_role;
