-- =============================================================================
-- 20261224001600 · SRV2-SCHNELL (24.12.2026, compte 4) — STUFE 5 : LE SEUIL CHERCHÉ SEULEMENT LÀ OÙ IL PEUT EXISTER.
-- ÉCRITE SEULEMENT : COORD2 la pose. AUCUN DROIT NE CHANGE, chaque réponse est la même au caractère. Aucune clé neuve.
--
-- CONSTAT (sonde de lecture en production, 24.12.) : 78 à 88 ms pour 1 Ko. zwilling_stufe5_schwelle était demandé pour chaque ligne du catalogue (1 571 fois).
-- CORRECTIF : zwilling_stufe5_schwelle part de zwilling_anker ; une ligne du catalogue sans ancre n'a donc jamais de seuil. Elle n'est plus interrogée.
-- GARDE : empreinte du corps ; un autre texte : avertissement, rien ne change. Rejouable. Droits d'exécution inchangés.
-- INVERSE : supabase/rollback/20261224001600_stufe5_nur_verankerte_1224_inverse.sql
-- BANC : src/__tests__/srv2-schnell2-1223/stufe5-verankert-1224.test.js
-- =============================================================================
do $do$
declare v_md text;
begin
  if to_regprocedure('public.zwilling_stufe5_lesen()') is null then raise notice '1224001600 : zwilling_stufe5_lesen fehlt, nichts zu tun'; return; end if;
  v_md := md5(replace(pg_get_functiondef('public.zwilling_stufe5_lesen()'::regprocedure), E'\r', ''));
  if v_md = 'b3a9d90754c6ed83f4d11bc975c17275' then return; end if;
  if v_md <> '7a3dc6c557734bff868226ea8ad4ea45' then raise warning '1224001600 : zwilling_stufe5_lesen ist nicht die erwartete (%), sie bleibt, wie sie ist', v_md; return; end if;
  execute $neu$CREATE OR REPLACE FUNCTION public.zwilling_stufe5_lesen()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  ich uuid;
begin
  ich := public.zwilling_regler_garde();
  if not public.zwilling_stufe5_an() then raise exception 'Stufe 5 ist ausgeschaltet' using errcode = '55000'; end if;
  return jsonb_build_object(
    'zeilen', coalesce((select jsonb_agg(x order by x ->> 'id') from (
      select jsonb_build_object('id', k.id, 'e', k.eintrag, 'stufe', public.zwilling_autonomie_stufe(k.id),
        'schwelle', s - 'quelle' - 'regel',
        'wert', case when f is not null and (f ->> 'aktiv')::boolean and f ->> 'einheit' = s ->> 'einheit' then (f ->> 'wert')::numeric else (s ->> 'hier')::numeric end,
        'grenzen', (select jsonb_build_object('min', c.minimum, 'max', c.maximum, 'aktiv', c.aktiv, 'gesperrt_bis', c.gesperrt_bis, 'geprueft_am', c.geprueft_am)
                      from public.zwilling_stufe5 c where c.katalog_id = k.id),
        'messung', public.zwilling_stufe5_messwert(k.id),
        'letzte', (select jsonb_build_object('id', a.id, 'vorher', coalesce(case when a.vorher is not null and (a.vorher ->> 'aktiv')::boolean then (a.vorher ->> 'wert')::numeric end,
                                                                              (a.basis ->> 'alt')::numeric),
                      'nachher', a.nachher, 'grund', a.grund, 'am', a.am, 'zurueck_am', a.rueckgaengig_am)
                     from public.zwilling_stufe5_anpassung a where a.katalog_id = k.id order by a.id desc limit 1)) x
        from (select k0.* from public.zwilling_katalog k0 where exists (select 1 from public.zwilling_anker a0 where a0.katalog_id = k0.id) offset 0) k   -- 20261224001600 : sans ancre, jamais de seuil
        cross join lateral (select public.zwilling_stufe5_schwelle(k.id) s) q
        cross join lateral (select public.zwilling_stufe5_frist(q.s ->> 'art', q.s ->> 'element') f) r
       where q.s is not null) z), '[]'::jsonb),
    'darf_setzen', not public.planspiel_tief_zu(ich),
    'darf_zurueck', public.planspiel_soll_offen(ich));
end;
$function$
$neu$;
end
$do$;
