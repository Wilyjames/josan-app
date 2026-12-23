-- =============================================================================
-- 20261223150800 · C2-EINSTELLEN (23.12.2026, compte 2) — « RÜCKGÄNGIG » REND LA STUFE HÉRITÉE.   ÉCRITE SEULEMENT : COORD2 la pose.
-- CONSTAT (mesuré, arbre entier) : la Stufe d'un Ablauf ou d'une Katalogzeile qui suivait son Bereich, changée puis « rückgängig »,
--   gardait l'ancienne valeur comme ligne PROPRE : elle ne suivait plus son Bereich. Aucune fonction ne savait retirer cette ligne.
-- CORRECTIF : zwilling_stufe_loesen(p_ziel, p_grund, p_kette). p_ziel = 'ablauf:<id>' ou 'zeile:<id>'. La ligne propre s'en va (sa valeur et son
--   auteur restent dans zwilling_regler_verlauf) ; p_kette (0 à 5) remet la ligne « kette » qu'un Ablauf portait avant.
--   Mêmes gardes que les fonctions qui posent une Stufe : Geschäftsführung seule (42501), Grund 3 à 300 (22023), la paie d'un Ablauf (0A000).
-- CLÉ : read_from["fix:stufe_loesen_1223"] = "an". Absente : 55000, et l'app garde son chemin d'hier.
-- INVERSE : supabase/rollback/20261223150800_stufe_loesen_1223_inverse.sql. Rejouable.
-- CONTRÔLE (1) : select count(*) from pg_proc where proname = 'zwilling_stufe_loesen';
-- BANC : src/__tests__/c2-einstellen-1223/stufe-loesen-pglite.test.js
-- =============================================================================
create or replace function public.zwilling_stufe_loesen(p_ziel text, p_grund text, p_kette int default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  g text := btrim(coalesce(p_grund, ''));
  v_art text := split_part(coalesce(p_ziel, ''), ':', 1);
  v_id text := substr(coalesce(p_ziel, ''), length(split_part(coalesce(p_ziel, ''), ':', 1)) + 2);
  v_alt int;
  v_paie boolean;
begin
  if not coalesce((select c.value ->> 'fix:stufe_loesen_1223' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Diese Funktion ist ausgeschaltet' using errcode = '55000';
  end if;
  ich := public.zwilling_regler_garde();
  if public.zwilling_regler_leitung(ich) is distinct from 'chefin' then
    raise exception 'Nur die Geschäftsführung stellt die Selbstständigkeit ein' using errcode = '42501';
  end if;
  if char_length(g) < 3 or char_length(g) > 300 then raise exception 'Grund fehlt (3 bis 300 Zeichen)' using errcode = '22023'; end if;
  if v_art = 'ablauf' then
    if not public.vernetzung_kette_an() then raise exception 'Ketten-Regler ist aus' using errcode = '55000'; end if;
    select k.paie into v_paie from public.zwilling_ablauf_kette k where k.ablauf_id = v_id;
    if not found then raise exception 'Unbekannter Ablauf' using errcode = '22023'; end if;
    if v_paie and not public.vernetzung_wirkung_an('lohn') then raise exception 'Lohn bleibt beim Menschen' using errcode = '0A000'; end if;
    if p_kette is not null and (p_kette < 0 or p_kette > case when v_paie then 3 else 5 end) then raise exception 'Ungültige Stufe' using errcode = '22023'; end if;
    select s.stufe into v_alt from public.zwilling_ablauf_stufe s where s.ablauf_id = v_id for update;
    if p_kette is null then
      delete from public.zwilling_ablauf_stufe where ablauf_id = v_id;
    else
      insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle, gesetzt_von, gesetzt_am, grund) values (v_id, p_kette, 'kette', ich, now(), g)
      on conflict (ablauf_id) do update set stufe = excluded.stufe, quelle = 'kette', gesetzt_von = excluded.gesetzt_von, gesetzt_am = excluded.gesetzt_am, grund = excluded.grund;
    end if;
  elsif v_art = 'zeile' then
    if p_kette is not null then raise exception 'Ungültige Stufe' using errcode = '22023'; end if;
    if not exists (select 1 from public.zwilling_katalog k where k.id = v_id) then raise exception 'Ungültige Zeile' using errcode = '22023'; end if;
    select a.stufe into v_alt from public.zwilling_autonomie a where a.katalog_id = v_id for update;
    delete from public.zwilling_autonomie where katalog_id = v_id;
    update public.zwilling_stufe5 set aktiv = false where katalog_id = v_id and aktiv;
  else
    raise exception 'Unbekanntes Ziel' using errcode = '22023';
  end if;
  if v_alt is not null then
    insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
    values ('autonomie', case when v_art = 'ablauf' then 'ablauf:' || v_id else v_id end, jsonb_build_object('stufe', v_alt),
            jsonb_build_object('stufe', p_kette, 'quelle', case when p_kette is null then 'bereich' else 'kette' end), g, ich, 'chefin');
  end if;
  return jsonb_build_object('ziel', p_ziel, 'vorher', v_alt, 'stufe', p_kette, 'geloest', v_alt is not null);
end;
$$;
comment on function public.zwilling_stufe_loesen(text, text, int) is 'C2-EINSTELLEN (23.12.2026) : retire la Stufe propre d''un Ablauf ou d''une Katalogzeile, qui suit de nouveau son Bereich (ou sa Kette).';
revoke all on function public.zwilling_stufe_loesen(text, text, int) from public, anon;
grant execute on function public.zwilling_stufe_loesen(text, text, int) to authenticated, service_role;
