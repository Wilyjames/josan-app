-- =============================================================================
-- INVERSE de 20261214110000_stufe5_cle_une_fois.sql : remet zwilling_autonomie_grenze dans son corps de
-- 20261213775000_zwilling_stufe5.sql, à l'octet (mêmes droits), puis retire zwilling_stufe5_tx() (fonction neuve, lecture
-- seule, que plus rien n'appelle). Aucune donnée touchée, aucune table.
-- =============================================================================

-- ③ le plafond : 5 pour une ligne à seuil quand la clé est allumée ; sinon celui d'hier, à l'identique --------------------
create or replace function public.zwilling_autonomie_grenze(p_id text)
returns int language sql stable security definer set search_path = '' as $$
  select case
    when k.modul = 'lohn' then 1
    when exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id and a.art = 'regel'
                  and a.element in ('lohn_ist_abweichung', 'monat_nicht_abschliessbar', 'lohn_abrechnung_ungesehen', 'abwesenheit_offen')) then 2
    when k.domaene = 'geld' then 3
    when public.zwilling_stufe5_an() and public.zwilling_stufe5_schwelle(k.id) is not null then 5
    else 4 end
    from public.zwilling_katalog k where k.id = p_id;
$$;
revoke all on function public.zwilling_autonomie_grenze(text) from public, anon, authenticated;
grant execute on function public.zwilling_autonomie_grenze(text) to service_role;

drop function if exists public.zwilling_stufe5_tx();
