-- ============================================================
--  INVERSE de 20261217120700_vernetzung_luecken.sql (VERNETZUNG V8 · socle). FICHIER GÉNÉRÉ par scripts/vernetzung/luecken-bauen.mjs.
--  vernetzung_ereignis_melden reprend le corps de V7, avec la seule garde « luecke is null » : les suites V8 restent en table
--  mais ne comptent plus. vernetzung_luecken_an retirée. Tables et colonne gardées (aucun DELETE).
-- ============================================================
create or replace function public.vernetzung_ereignis_melden(p_art text, p_ref text, p_ablauf text, p_ausgeloest_von text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  f record;
  v_dom text;
  v_w int;
  v_tun text;
  v_out jsonb := '[]'::jsonb;
begin
  if not public.vernetzung_ereignis_an() then return jsonb_build_object('aus', true, 'folgen', '[]'::jsonb); end if;
  ich := public.zwilling_regler_garde();
  if btrim(coalesce(p_art, '')) = '' or btrim(coalesce(p_ref, '')) = '' or btrim(coalesce(p_ablauf, '')) = ''
     or char_length(p_art) > 60 or char_length(p_ref) > 200 or char_length(p_ablauf) > 200 then
    raise exception 'Ereignis unvollständig' using errcode = '22023';
  end if;
  for f in select * from public.vernetzung_folgen where von = p_ablauf and luecke is null order by nach loop
    if f.paie then
      v_tun := 'paie'; v_w := 0;
    else
      select d.domaene into v_dom from public.zwilling_ablauf_domaene d where d.ablauf_id = f.nach;
      v_w := coalesce((public.vernetzung_stufe(f.nach, f.schritt, null, v_dom, p_ablauf) ->> 'wirksam')::int, 0);
      v_tun := case when v_w >= 4 then 'starten' when v_w = 3 then 'fragen' when v_w = 2 then 'vorschlagen'
                    when v_w = 1 then 'signal' else 'nichts' end;
    end if;
    insert into public.vernetzung_ereignis (art, ref, ablauf_id, ausgeloest_von, folge, stufe, tun, melder)
    values (btrim(p_art), btrim(p_ref), p_ablauf, nullif(btrim(coalesce(p_ausgeloest_von, '')), ''), f.nach, v_w, v_tun, ich)
    on conflict (ablauf_id, ref, folge) do nothing;
    v_out := v_out || jsonb_build_array(jsonb_build_object('folge', f.nach, 'stufe', v_w, 'tun', v_tun));
  end loop;
  return jsonb_build_object('aus', false, 'folgen', v_out);
end;
$$;
revoke all on function public.vernetzung_ereignis_melden(text, text, text, text) from public, anon;
grant execute on function public.vernetzung_ereignis_melden(text, text, text, text) to authenticated;
drop function if exists public.vernetzung_luecken_an(text);
