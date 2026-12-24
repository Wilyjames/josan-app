-- =============================================================================
-- 20261224007900 · SRV2 (24.12.2026, compte 4) — LA LISTE DES ORDRES : QUI DÉCIDE, DEMANDÉ UNE FOIS PAR GESTE.
-- ÉCRITE SEULEMENT : COORD la pose. MÊME RÉPONSE, MÊMES DROITS.
--
-- CONSTAT : zwilling_auftraege_lesen rend jusqu'à 200 ordres. Pour chacun elle demandait qui peut décider et comment le dire, alors que cela ne dépend que
--   de l'Ablauf, du pas et du geste. Environ 100 ms en production, lue près de 900 fois par jour.
-- CORRECTIF : une fois par combinaison. La ligne d'un ordre sans cette part devient vernetzung_auftrag_basis_1224, copiée de vernetzung_auftrag_zeile telle
--   qu'elle est en place ; toutes les autres portes gardent vernetzung_auftrag_zeile, inchangée.
-- GARDE : la migration s'arrête si un repère manque. Rejouable.   INVERSE : supabase/rollback/20261224007900_auftraege_lesen_einmal_1224_inverse.sql
-- BANC : src/__tests__/audit-serveur-1224/auftraege-lesen-einmal-pglite.test.js
-- =============================================================================
do $do$
declare
  v_def text; v_n int; r record; v_ende constant text := $q$ || public.zwilling_ja_zeile(a) /* 662000 */;$q$;
begin
  if to_regprocedure('public.zwilling_auftraege_lesen(text[])') is null then raise notice '20261224007900 : zwilling_auftraege_lesen fehlt, nichts zu tun'; return; end if;
  if position('20261224007900' in pg_get_functiondef('public.zwilling_auftraege_lesen(text[])'::regprocedure)) > 0 then return; end if;
  -- ① la ligne sans la part « qui décide »
  v_def := replace(pg_get_functiondef('public.vernetzung_auftrag_zeile(public.zwilling_auftraege)'::regprocedure), E'\r', '');
  if position('zwilling_ja_zeile' in v_def) = 0 then raise notice '20261224007900 : sans 20261223662000 il n''y a rien à lire une fois, nichts zu tun'; return; end if;
  if (length(v_def) - length(replace(v_def, v_ende, ''))) <> length(v_ende) then raise exception '20261224007900 : vernetzung_auftrag_zeile ist nicht wie erwartet, nichts geändert'; end if;
  execute replace(replace(v_def, v_ende, ';'), 'public.vernetzung_auftrag_zeile(', 'public.vernetzung_auftrag_basis_1224(');
  revoke all on function public.vernetzung_auftrag_basis_1224(public.zwilling_auftraege) from public, anon, authenticated;
  -- ② la liste
  v_def := replace(pg_get_functiondef('public.zwilling_auftraege_lesen(text[])'::regprocedure), E'\r', '');
  for r in select * from (values
    (1, $q$declare
  ich uuid;
begin
$q$,
     $q$declare
  ich uuid;
  v_ja boolean := auth.uid() is not null and public.zwilling_ja_zustaendige_an();   -- 20261224007900 : les conditions de zwilling_ja_zeile, une fois
  v_wer jsonb := '{}'::jsonb;   -- 20261224007900 : (Ablauf, pas, geste) → qui décide ; la même réponse pour tous les ordres de ce geste
begin
$q$),
    (2, $q$  return coalesce((select jsonb_agg(public.vernetzung_auftrag_zeile(a) order by a.erstellt_am desc)
$q$,
     $q$  if v_ja then
    select coalesce(jsonb_object_agg(jsonb_build_array(t.ablauf, t.schritt, t.geste)::text, jsonb_build_object(
             'd', public.zwilling_ja_darf_fuer(auth.uid(), t.ablauf, t.schritt, t.geste), 's', public.zwilling_ja_satz(t.ablauf, t.schritt, t.geste))), '{}'::jsonb) into v_wer
      from (select distinct a.ablauf, a.schritt, a.geste
              from (select * from public.zwilling_auftraege x where p_status is null or x.status = any(p_status)
                     order by x.erstellt_am desc limit case when p_status is null then 200 else 1000 end) a
             where a.status in ('vorschlag', 'wartet_ja', 'einspruch_frist', 'fehler', 'ausgefuehrt')) t;
  end if;
  return coalesce((select jsonb_agg(public.vernetzung_auftrag_basis_1224(a) || case
                       when not v_ja then '{}'::jsonb
                       when a.status in ('vorschlag', 'wartet_ja', 'einspruch_frist', 'fehler')
                         then (select jsonb_build_object('darf_entscheiden', w.v -> 'd', 'entscheidet', w.v -> 's') from (select v_wer -> (jsonb_build_array(a.ablauf, a.schritt, a.geste)::text) v) w)
                       when a.status = 'ausgefuehrt'   -- zwilling_rueck_darf : qui a décidé, qui a créé le dossier, ou qui peut décider
                         then (select case when a.entschieden_von is not distinct from auth.uid() or (a.schluessel like 'v2dossier:%' and a.erstellt_von is not distinct from auth.uid()) or (w.v ->> 'd')::boolean
                                           then '{"darf_rueckgaengig": true}'::jsonb else jsonb_build_object('darf_rueckgaengig', false, 'entscheidet', w.v -> 's') end
                                 from (select v_wer -> (jsonb_build_array(a.ablauf, a.schritt, a.geste)::text) v) w)
                       else '{}'::jsonb end order by a.erstellt_am desc)
$q$)
  ) x(nr, alt, neu) order by nr loop
    v_n := (length(v_def) - length(replace(v_def, r.alt, ''))) / length(r.alt);
    if v_n <> 1 then raise exception '20261224007900 : Stelle % steht % mal in zwilling_auftraege_lesen, erwartet 1 : nichts geändert', r.nr, v_n; end if;
    v_def := replace(v_def, r.alt, r.neu);
  end loop;
  execute v_def;
end
$do$;
