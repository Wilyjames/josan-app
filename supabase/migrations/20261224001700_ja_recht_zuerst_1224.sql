-- =============================================================================
-- 20261224001700 · SRV2-SCHNELL (24.12.2026, compte 4, demandé par COORD4) — « JA » À UN ORDRE : LE DROIT SE VÉRIFIE D'ABORD.
-- ÉCRITE SEULEMENT : COORD2 la pose, seule.
--
-- CONSTAT : zwilling_auftrag_ja regardait si le Ja était tombé (ja_ungueltig_am) AVANT la garde de vernetzung_auftrag_schritt. Un compte sans droit
--   qui connaît l'identifiant recevait PT409 au lieu de 42501 : il ne pouvait rien valider, mais il apprenait l'état de l'ordre.
-- CORRECTIF : la même garde (zwilling_regler_garde), appelée avant cette question. Qui a le droit : même réponse qu'hier, PT409 compris.
--   Exécuteur éteint : 55000 pour tous, comme pour un ordre dont le Ja n'est pas tombé.
-- DROITS : aucun ajouté ; droits d'exécution inchangés. Aucune clé neuve, aucune donnée touchée.
-- GARDE : empreinte du corps de la production ; un autre texte : avertissement, rien ne change. Rejouable.
-- INVERSE : supabase/rollback/20261224001700_ja_recht_zuerst_1224_inverse.sql
-- BANC : src/__tests__/srv2-schnell2-1223/ja-recht-zuerst-1224.test.js
-- =============================================================================
do $do$
declare v_md text;
begin
  if to_regprocedure('public.zwilling_auftrag_ja(uuid)') is null then raise notice '1224001700 : zwilling_auftrag_ja fehlt, nichts zu tun'; return; end if;
  v_md := md5(replace(pg_get_functiondef('public.zwilling_auftrag_ja(uuid)'::regprocedure), E'\r', ''));
  if v_md = 'f347b568782debe08fbfa37f3052fc8a' then return; end if;
  if v_md = '81d2b0388eddf163d1f5e424af67fcfe' then raise notice '1224001700 : zwilling_auftrag_ja ohne die Prüfung des Ja (neue Basis), nichts zu tun'; return; end if;
  if v_md <> '3808ff47dd60eac9e4b0140862971af0' then raise warning '1224001700 : zwilling_auftrag_ja ist nicht die erwartete (%), sie bleibt, wie sie ist', v_md; return; end if;
  execute $neu$CREATE OR REPLACE FUNCTION public.zwilling_auftrag_ja(p_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  -- 20261224001700 : le droit d'abord ; un compte sans droit reçoit 42501 et n'apprend rien de l'ordre (hier : PT409 si le Ja était tombé)
  if public.v2_ja_veraltet_an() and public.vernetzung_ausfuehrer_an() then
    perform public.zwilling_regler_garde();
    if exists (select 1 from public.zwilling_auftraege a where a.id = p_id and a.ja_ungueltig_am is not null) then
      raise exception 'Entwurf geändert: dieses Ja gilt nicht mehr' using errcode = 'PT409';
    end if;
  end if;
  return public.vernetzung_auftrag_schritt(p_id, array['wartet_ja'], 'faellig', null, null);
end;
$function$
$neu$;
end
$do$;
