-- ============================================================
--  LOT 55 (18.12.2026, B) — « quand on paramètre, ça doit fonctionner, même la paie » : LA PORTE DU PUPITRE RÈGLE AUSSI LA PAIE.
--  public.zwilling_ablauf_stufe_setzen (corps de 20261217120300) : un Ablauf de paie n'est plus refusé (0A000) quand la paie
--  est reliée — public.vernetzung_wirkung_an('lohn') (clé vernetzung:wirkung_lohn_1217 + maîtresse + exécuteurs, 20261217202300).
--  Le niveau d'un Ablauf de paie est alors PLAFONNÉ À 3 par le serveur (« nach Ja ») : jamais un ordre de paie à 4 sans Ja,
--  quel que soit le client. Le résultat dit « gedeckelt » quand le niveau demandé était plus haut. Hors paie : inchangé.
--  Clé AUS : le même refus qu'hier (0A000). Aucune donnée écrite par la migration. Aucun calcul de paie touché.
--  Inverse exact : supabase/rollback/20261217202400_vernetzung_lohn_setzen_inverse.sql (le corps de 20261217120300).
-- ============================================================

create or replace function public.zwilling_ablauf_stufe_setzen(p_ablauf text, p_stufe int, p_grund text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  g text := btrim(coalesce(p_grund, ''));
  k record;
  v_alt int;
  v_ziel int;
begin
  if not public.vernetzung_kette_an() then raise exception 'Ketten-Regler ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  if public.zwilling_regler_leitung(ich) is distinct from 'chefin' then
    raise exception 'Nur die Geschäftsführung stellt einen Ablauf ein' using errcode = '42501';
  end if;
  if char_length(g) < 3 or char_length(g) > 300 then raise exception 'Grund fehlt (3 bis 300 Zeichen)' using errcode = '22023'; end if;
  select * into k from public.zwilling_ablauf_kette where ablauf_id = p_ablauf;
  if not found then raise exception 'Unbekannter Ablauf' using errcode = '22023'; end if;
  if k.paie and not public.vernetzung_wirkung_an('lohn') then raise exception 'Lohn bleibt beim Menschen' using errcode = '0A000'; end if;   -- LOT 55 : paie reliée (clé vernetzung:wirkung_lohn_1217) → réglable
  if p_stufe is null or p_stufe < 0 or p_stufe > 5 then raise exception 'Ungültige Stufe' using errcode = '22023'; end if;
  v_ziel := case when k.paie then least(p_stufe, 3) else p_stufe end;   -- LOT 55 : la paie au plus 3, « nach Ja » (jamais 4 sans Ja)
  select stufe into v_alt from public.zwilling_ablauf_stufe where ablauf_id = p_ablauf;
  insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle, gesetzt_von, gesetzt_am, grund) values (p_ablauf, v_ziel, 'eigen', ich, now(), g)
  on conflict (ablauf_id) do update set stufe = excluded.stufe, quelle = 'eigen', gesetzt_von = excluded.gesetzt_von, gesetzt_am = excluded.gesetzt_am, grund = excluded.grund;
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
  values ('autonomie', 'ablauf:' || p_ablauf, jsonb_build_object('stufe', v_alt), jsonb_build_object('stufe', v_ziel, 'quelle', 'eigen'), g, ich, 'chefin');
  return jsonb_build_object('ablauf', p_ablauf, 'stufe', v_ziel, 'vorher', v_alt, 'quelle', 'eigen') || case when v_ziel < p_stufe then jsonb_build_object('gedeckelt', true, 'gewuenscht', p_stufe) else '{}'::jsonb end;
end;
$$;
revoke all on function public.zwilling_ablauf_stufe_setzen(text, int, text) from public, anon;
grant execute on function public.zwilling_ablauf_stufe_setzen(text, int, text) to authenticated, service_role;
