-- ============================================================
--  INVERSE de 20261217202400_vernetzung_paie_setzen (LOT 55) : zwilling_ablauf_stufe_setzen de 20261217120300, à l'octet
--  (la paie refusée, 0A000). Aucune donnée.
-- ============================================================

create or replace function public.zwilling_ablauf_stufe_setzen(p_ablauf text, p_stufe int, p_grund text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  g text := btrim(coalesce(p_grund, ''));
  k record;
  v_alt int;
begin
  if not public.vernetzung_kette_an() then raise exception 'Ketten-Regler ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  if public.zwilling_regler_leitung(ich) is distinct from 'chefin' then
    raise exception 'Nur die Geschäftsführung stellt einen Ablauf ein' using errcode = '42501';
  end if;
  if char_length(g) < 3 or char_length(g) > 300 then raise exception 'Grund fehlt (3 bis 300 Zeichen)' using errcode = '22023'; end if;
  select * into k from public.zwilling_ablauf_kette where ablauf_id = p_ablauf;
  if not found then raise exception 'Unbekannter Ablauf' using errcode = '22023'; end if;
  if k.paie then raise exception 'Lohn bleibt beim Menschen' using errcode = '0A000'; end if;
  if p_stufe is null or p_stufe < 0 or p_stufe > 5 then raise exception 'Ungültige Stufe' using errcode = '22023'; end if;
  select stufe into v_alt from public.zwilling_ablauf_stufe where ablauf_id = p_ablauf;
  insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle, gesetzt_von, gesetzt_am, grund) values (p_ablauf, p_stufe, 'eigen', ich, now(), g)
  on conflict (ablauf_id) do update set stufe = excluded.stufe, quelle = 'eigen', gesetzt_von = excluded.gesetzt_von, gesetzt_am = excluded.gesetzt_am, grund = excluded.grund;
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
  values ('autonomie', 'ablauf:' || p_ablauf, jsonb_build_object('stufe', v_alt), jsonb_build_object('stufe', p_stufe, 'quelle', 'eigen'), g, ich, 'chefin');
  return jsonb_build_object('ablauf', p_ablauf, 'stufe', p_stufe, 'vorher', v_alt, 'quelle', 'eigen');
end;
$$;
revoke all on function public.zwilling_ablauf_stufe_setzen(text, int, text) from public, anon;
grant execute on function public.zwilling_ablauf_stufe_setzen(text, int, text) to authenticated, service_role;
