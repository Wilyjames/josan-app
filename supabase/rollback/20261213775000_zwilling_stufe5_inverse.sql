-- =============================================================================
-- INVERSE de 20261213775000_zwilling_stufe5.sql — n'efface RIEN.
--   · zwilling_autonomie_grenze, zwilling_autonomie_setzen, zwilling_autonomie_messen reprennent MOT POUR MOT leurs corps
--     de 20261213090000 (plafond 4, « Stufe 5 gibt es noch nicht », une pièce de mesure sans ajustement) ;
--   · les portes neuves (zwilling_stufe5_*) ne sont plus exécutables par personne (aucune fonction supprimée) ;
--   · les tables zwilling_stufe5 et zwilling_stufe5_anpassung et leurs classes RESTENT, avec leurs lignes (la trace ne
--     s'efface jamais) ; une ligne d'autonomie à 5 est relue au plafond d'hier (least(…, 4)) ; les Fristen écrites par le
--     Zwilling restent telles quelles (la Leitung les règle dans le Regler, comme toute Frist).
-- Rejouable.
-- =============================================================================

create or replace function public.zwilling_autonomie_grenze(p_id text)
returns int language sql stable security definer set search_path = '' as $$
  select case
    when k.modul = 'lohn' then 1
    when exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id and a.art = 'regel'
                  and a.element in ('lohn_ist_abweichung', 'monat_nicht_abschliessbar', 'lohn_abrechnung_ungesehen', 'abwesenheit_offen')) then 2
    when k.domaene = 'geld' then 3
    else 4 end
    from public.zwilling_katalog k where k.id = p_id;
$$;

create or replace function public.zwilling_autonomie_setzen(p_id text, p_stufe int, p_grund text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_alt int;
  v_grenze int;
  v_erlaubt int;
begin
  ich := public.zwilling_regler_garde();
  if public.zwilling_regler_leitung(ich) is distinct from 'chefin' then
    raise exception 'Nur die Geschäftsführung stellt die Selbstständigkeit ein' using errcode = '42501';
  end if;
  if not exists (select 1 from public.zwilling_katalog where id = p_id) or p_stufe is null or p_stufe < 1 or p_stufe > 5 then
    raise exception 'Ungültige Stufe' using errcode = '22023';
  end if;
  if p_stufe = 5 then raise exception 'Stufe 5 gibt es noch nicht' using errcode = '0A000'; end if;
  v_alt := public.zwilling_autonomie_stufe(p_id);
  v_grenze := public.zwilling_autonomie_grenze(p_id);
  if p_stufe > v_grenze then raise exception 'Über der Grenze dieser Zeile' using errcode = '23514'; end if;
  v_erlaubt := (public.zwilling_autonomie_verlauf(p_id) ->> 'erlaubt')::int;
  if p_stufe > 2 and p_stufe > v_alt and p_stufe > v_erlaubt then
    raise exception 'Noch zu wenig gemessener Verlauf' using errcode = '23P01';
  end if;
  insert into public.zwilling_autonomie (katalog_id, stufe, geaendert_am, geaendert_von) values (p_id, p_stufe, now(), ich)
  on conflict (katalog_id) do update set stufe = excluded.stufe, geaendert_am = excluded.geaendert_am, geaendert_von = excluded.geaendert_von;
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
  values ('autonomie', p_id, jsonb_build_object('stufe', v_alt), jsonb_build_object('stufe', p_stufe), nullif(btrim(coalesce(p_grund, '')), ''), ich, 'chefin');
  return jsonb_build_object('id', p_id, 'stufe', p_stufe, 'vorher', v_alt, 'grenze', v_grenze);
end;
$$;
revoke all on function public.zwilling_autonomie_setzen(text, int, text) from public, anon;
grant execute on function public.zwilling_autonomie_setzen(text, int, text) to authenticated, service_role;

create or replace function public.zwilling_autonomie_messen(p_id text, p_ergebnis text)
returns void language sql volatile security definer set search_path = '' as $$
  insert into public.zwilling_autonomie_messung (katalog_id, ergebnis) values (p_id, p_ergebnis);
$$;
revoke all on function public.zwilling_autonomie_grenze(text) from public, anon, authenticated;
grant execute on function public.zwilling_autonomie_grenze(text) to service_role;
revoke all on function public.zwilling_autonomie_messen(text, text) from public, anon, authenticated;
grant execute on function public.zwilling_autonomie_messen(text, text) to service_role;

do $zu$
declare f text;
begin
  foreach f in array array['zwilling_stufe5_an()', 'zwilling_stufe5_schwelle(text)', 'zwilling_stufe5_messwert(text)', 'zwilling_stufe5_frist(text, text)',
    'zwilling_stufe5_setzen(text, numeric, numeric, text)', 'zwilling_stufe5_anpassen(text)', 'zwilling_stufe5_rueckgaengig(bigint, text)',
    'zwilling_stufe5_lesen()'] loop
    if to_regprocedure('public.' || f) is not null then
      execute format('revoke all on function public.%s from public, anon, authenticated, service_role', f);
    end if;
  end loop;
end;
$zu$;
