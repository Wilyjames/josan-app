-- ============================================================
--  20261111418420 · BA-05 (M1.ba-05) · BLOQUANT TERRAIN A7 (M2.audit-material)
--  « Material nicht erhalten » : le Mitarbeiter ne pouvait jamais le signaler.
--
--  Le geste est offert au MA (Sakra-Mappe → « Nicht erhalten » →
--  materialRepository.nichtErhaltenMelden → écriture de state:material).
--  Sa règle d'écriture (app_state_ma_schreibregel, 20261027035900 l.1078 ;
--  20261108100100 ne touche que audit et bewegungen) n'avait PAS de partie
--  `nichtErhalten` : « rest: gleich » → refus 42501 « dieser Teil wird hier
--  nicht verändert ». La Materialwirtschaft ne recevait jamais la tâche.
--
--  Changement UNIQUE : la partie `nichtErhalten` de la règle MA de
--  state:material — liste, NOUVELLES entrées seulement (nur_neu), aucune
--  retirée (kein_weg), à SON nom (gemeldetVon ou person). Rien d'autre.
--  C'est un geste AJOUTÉ au MA (rien n'est retiré à personne, aucune paie) :
--  pas d'interrupteur, selon la règle de la campagne. La lecture du MA
--  (app_state_ma_material_sicht) montre déjà ses « nicht erhalten ».
--  Idempotent (jsonb_set réécrit la même valeur). Aucune donnée réécrite.
--
--  ROLLBACK :
--    update public.app_state_ma_schreibregel set regel = regel #- '{teile,nichtErhalten}'
--     where muster = 'state:material';
-- ============================================================
do $ba05$
begin
  if to_regclass('public.app_state_ma_schreibregel') is null then return; end if;
  update public.app_state_ma_schreibregel
     set regel = jsonb_set(regel, '{teile,nichtErhalten}',
           '{"form":"liste","nur_neu":true,"kein_weg":true,"eigen":"name:gemeldetVon||name:person"}'::jsonb, true),
         notiz = notiz || ' BA-05 11.11.2026 (418420) : ses signalements « nicht erhalten » (neufs, à son nom).'
   where muster = 'state:material'
     and (regel #> '{teile,nichtErhalten}') is distinct from '{"form":"liste","nur_neu":true,"kein_weg":true,"eigen":"name:gemeldetVon||name:person"}'::jsonb;
end
$ba05$;
