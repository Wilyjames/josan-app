-- =============================================================================
-- 20261224001900 · SRV2-SCHNELL (24.12.2026, compte 4) — LES PHASES D'UN DOSSIER : LA PREMIÈRE NOTE EST VÉRIFIÉE AUSSI.
-- ÉCRITE SEULEMENT : COORD2 la pose, seule.
--
-- CONSTAT : tant qu'un dossier n'a aucune note, « letzte » est vide et « p_von = letzte » rend NULL ; la vérification entière valait NULL et ne refusait
--   rien. Le journal acceptait donc « ausgeführt → geprüft » pour un dossier seulement gespeichert. Trouvé par dossier-phasen-1220-pglite.
-- CORRECTIF : NULL compte pour « non ». Le départ annoncé doit être la dernière note, ou un départ permis par l'état du dossier (les mêmes listes qu'hier).
--   L'app annonce toujours un départ de ces listes (phaseAbgeleitet) : rien ne change pour elle. Une note déjà écrite reste.
-- DROITS : inchangés. Aucune clé neuve, aucune donnée touchée.
-- GARDE : empreinte du texte de la production ; un autre texte : avertissement, rien ne change. Rejouable.
-- INVERSE : supabase/rollback/20261224001900_dossier_phase_erste_note_1224_inverse.sql
-- BANC : src/modules/v2/dossier/__tests__/dossier-phasen-1220-pglite.test.js
-- =============================================================================
do $do$
declare v_md text;
begin
  if to_regprocedure('public.zwilling_entscheidung_phase_notieren(text,text,text)') is null then raise notice '1224001900 : zwilling_entscheidung_phase_notieren fehlt, nichts zu tun'; return; end if;
  v_md := md5(replace(pg_get_functiondef('public.zwilling_entscheidung_phase_notieren(text,text,text)'::regprocedure), E'\r', ''));
  if v_md = '22033bff86aa842edb676b311b7b8c04' then return; end if;
  if v_md <> '91d9d6305d0489d5c4328d950ff0188e' then raise warning '1224001900 : zwilling_entscheidung_phase_notieren ist nicht die erwartete (%), sie bleibt, wie sie ist', v_md; return; end if;
  execute $neu$CREATE OR REPLACE FUNCTION public.zwilling_entscheidung_phase_notieren(p_id text, p_von text, p_nach text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  ich uuid;
  e public.zwilling_entscheidungen;
  letzte text;
begin
  if not public.v2_dossier_phasen_an() then raise exception 'Lebenszyklus ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  select * into e from public.zwilling_entscheidungen where id = p_id for update;
  if not found then raise exception 'Entscheidung unbekannt' using errcode = '22023'; end if;
  if not public.v2_dossier_phasen_pfeil(p_von, p_nach) then raise exception 'Übergang nicht erlaubt' using errcode = '22023'; end if;
  select p.nach into letzte from public.zwilling_entscheidung_phasen p where p.entscheidung_id = p_id order by p.id desc limit 1;
  -- 20261224001900 : sans note encore, « p_von = letzte » rendait NULL et toute flèche passait ; NULL compte maintenant pour non
  if not (coalesce(p_von = letzte, false)
          or (e.phase = 'gespeichert' and p_von in ('uebung', 'variante_gespeichert'))
          or (e.phase = 'verworfen' and p_von = 'abgelehnt_abgelaufen')
          or (e.phase = 'entschieden' and p_von in ('vorgeschlagen', 'genehmigt', 'in_ausfuehrung', 'ausgefuehrt', 'wiederaufnehmen',
                                                     'abgelehnt_abgelaufen', 'abgeschlossen', 'geprueft'))) then
    raise exception 'Inzwischen geändert' using errcode = 'PT409';
  end if;
  insert into public.zwilling_entscheidung_phasen (entscheidung_id, von, nach, wer) values (p_id, p_von, p_nach, ich);
  return jsonb_build_object('id', p_id, 'phase', p_nach, 'am', now());
end;
$function$
$neu$;
end
$do$;
