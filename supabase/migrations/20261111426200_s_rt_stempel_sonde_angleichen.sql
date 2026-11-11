-- ============================================================
--  M2.s-realtime (repris par M2.chef-serveur) · VERDICT train 31 (A.mig §10, 426000 ROUGE)
--  20261111426000 ajoute le déclencheur BEFORE INSERT/UPDATE trg_99z_app_state_stempel
--  sur app_state SANS réaligner la sonde des gardes : dokumente_probe_paritaet()
--  le nommerait dans « fehlt » (banc lauf4/wache-sonden-t26 ③ rouge).
--  Correction par migration NEUVE (on ne réécrit jamais une migration existante) :
--  le même bloc que 20261108250600 — réaligner la sonde après le nouveau déclencheur.
--  À poser APRÈS 20261111426000 (l'ordre des numéros suffit). Rejouable.
--  Ne change aucun droit, aucune donnée de l'app ; l'interrupteur app_state:stempel reste AUS.
-- ============================================================
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
