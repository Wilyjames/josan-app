-- =============================================================================
-- INVERSE de 20261203004200_nachtrag_motiv_server.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que projekte:nachtrag_motiv_server_1203 est « an » (éteindre D'ABORD).
-- Retire la garde trg_18f et ses deux fonctions. Aucune table, aucune donnée.
-- =============================================================================
do $inv$
begin
  if coalesce((select value ->> 'projekte:nachtrag_motiv_server_1203' from public.app_config where key = 'read_from'), '') = 'an' then
    raise exception 'Inverse 20261203004200 refusé : projekte:nachtrag_motiv_server_1203 est an' using errcode = '55000';
  end if;
end
$inv$;

drop trigger if exists trg_18f_nachtrag_motiv_server on public.app_state;
-- la Probe d'abord : son probe_trg_18f dépend de la fonction
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
drop function if exists public.app_state_nachtrag_motiv_server();
drop function if exists public.nachtrag_motiv_server_an();
