-- =============================================================================
-- DROITS-FUITES · T23 (07.11.2026) — LA PROBE DE LOT B SUIT trg_13 (120500).
-- =============================================================================
-- BEFUND (A.rel-paie, banc lot-b/lotb-wachen-probe) : 20261106120500 (B2, ⑫)
--  pose trg_13_notifv2_ohne_stueck, BEFORE INSERT OR UPDATE OF value ON
--  public.app_state, sans rappeler dokumente_probe_wachen_angleichen() :
--  dokumente_probe_paritaet() rend fehlt = [trg_13_notifv2_ohne_stueck].
--  L'en-tête de 20261103171100 (LOT B) et 20261104095000 (ZUG 5) le prescrivent :
--  toute migration qui touche un déclencheur de app_state rappelle la fonction.
-- WAS : ce rappel, après 120000 … 120510 (rejouable). Les fichiers 1200xx
--  restent identiques au texte retenu (contrôle à l'octet avant la pose).
-- NICHT GEÄNDERT : les déclencheurs de app_state, les fonctions de LOT B.
-- ROLLBACK : sans objet (la probe suit les déclencheurs du moment) ; le retour de
--  droits-fuites (drop trigger trg_13…) rappelle à son tour la fonction.
-- =============================================================================
do $do$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  else
    raise notice 'DROITS-FUITES : dokumente_probe_wachen_angleichen fehlt (Welt ohne LOT B)';
  end if;
end
$do$;
