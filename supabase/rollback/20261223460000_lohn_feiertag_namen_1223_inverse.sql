-- INVERSE de 20261223460000_lohn_feiertag_namen_1223 (P7-LOHN, 23.12.2026). Idempotent. Avant elle, `feiertagNamen` n'avait aucune règle.
-- Les noms déjà enregistrés restent dans la donnée ; seul le droit du Lohn sur ce champ s'en va.
do $p7$
begin
  if to_regclass('public.app_state_feldprojektion') is null then return; end if;
  update public.app_state_feldprojektion set form = form #- '{teile,feiertagNamen}' where grundschluessel = 'app:stammdaten';
end
$p7$;
