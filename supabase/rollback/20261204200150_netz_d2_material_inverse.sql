-- =============================================================================
-- INVERSE de 20261204200150_netz_d2_material.sql — M10 lots T4b + T5b, 04.12.2026
-- JAMAIS JOUÉ D'OFFICE : seulement sur décision, après la pose. Éteindre d'abord les deux clés
-- (material:miete_ende_server_1204, material:bestand_niedrig_server_1204) : la fonction edge n'appelle plus le groupe.
-- Une fonction de groupe absente est ignorée par la fonction edge (comme hier). Aucune donnée touchée ; aucun DELETE.
-- =============================================================================
-- M10-A1 intégration 4 (relecture A15, constat 1) : REFUSE (55000) tant qu'une clé du lot est AN (brief §1) — éteindre d'abord.
do $inv_garde$
begin
  if coalesce((select c.value ->> 'material:miete_ende_server_1204' from public.app_config c where c.key = 'read_from'), '') = 'an' or coalesce((select c.value ->> 'material:bestand_niedrig_server_1204' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    raise exception 'Inverse 20261204200150 refusé : material:miete_ende_server_1204 / material:bestand_niedrig_server_1204 est an — éteindre la clé d''abord' using errcode = '55000';
  end if;
end
$inv_garde$;

drop function if exists public.tagesbericht_netz_ereignisse_material();
