-- =============================================================================
-- INVERSE de 20261218460000_jumeau_katalog_vertretungrpc.sql (ROUGES 1218). La ligne du catalogue revient, à l'identique de
-- l'état prod (20261216400000 / 20261217201000 ; une ligne présente n'est pas touchée). Le renvoi du plan des signaux revient
-- à l'ancien pas, par égalité.
-- =============================================================================
do $vrpc_inv$
begin
  if to_regclass('public.jumeau_katalog_1216') is not null then
    insert into public.jumeau_katalog_1216 (ablauf_id, ablauf_name, nr, titel, profil, auch, frist_werktage) values
      ('tagesbericht_vertretungrpc', 'Vertretung Rpc', 1, 'Vertretung Rpc: Kann Nicht', 'jedes', '{}'::text[], null)
    on conflict do nothing;
  end if;
  if to_regclass('public.signale_v2_plan') is not null then
    update public.signale_v2_plan as p set ablauf = 'tagesbericht_vertretungrpc#1'
     where p.typ in ('tagesbericht_weitergabe', 'tagesbericht_weitergabe_entschieden') and p.ablauf = 'd2_tagesbericht_vertretung_absagen#1';
  end if;
end
$vrpc_inv$;
