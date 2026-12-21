-- =============================================================================
-- INVERSE de 20261203000700_ln_projekt_buero.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que ln:projekt_buero_1203 est « an » (éteindre D'ABORD).
-- Retire la SEULE garde neuve (trg_18d_ln_projekt_buero_felder + sa fonction) et réaligne la Probe.
-- Les colonnes public.projekte.ln_modus / unterschrift_vor_freigabe et leur CHECK RESTENT : les retirer
-- retirerait des données (décision humaine à part). Aucune donnée touchée.
-- =============================================================================
do $inv$
begin
  if coalesce((select value->>'ln:projekt_buero_1203' from public.app_config where key='read_from'),'') = 'an' then
    raise exception 'Inverse 20261203000700 refusé : ln:projekt_buero_1203 est an' using errcode = '55000';
  end if;
end
$inv$;

drop trigger if exists trg_18d_ln_projekt_buero_felder on public.app_state;
-- la Probe d'abord (son probe_trg_18d dépend de la fonction), puis la fonction
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
drop function if exists public.app_state_ln_projekt_buero_felder();
