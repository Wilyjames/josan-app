-- =============================================================================
-- 20261219640000_v2_kein_40001.sql — PLUS AUCUNE FONCTION DE public NE LÈVE 40001 (règle de la maison 20261021225500, FIX6 20261125120000).
-- 40001 = serialization_failure : PostgREST 14 le prend pour un conflit passager et REJOUE la transaction sans fin
-- (incident CPU du 21.10). Le remède est PT409 : HTTP 409 Conflict, sans rejeu.
-- Trois fonctions des 18.12 disaient encore « Inzwischen geändert » par 40001 :
--   · public.zwilling_entscheidung_entscheiden(text, text, text, uuid)   (20261218590000, dossier zwei Tabs)
--   · public.zwilling_entscheidung_reservieren(text, text)                (20261218590000)
--   · public.zwilling_selbststaendigkeit_zuruecknehmen(integer, text, integer) (20261218580000, Selbst Rückgängig)
-- Elles sont recréées MOT POUR MOT depuis leur définition effective (pg_get_functiondef, toutes migrations jouées) ;
-- seul changement : errcode '40001' → 'PT409' (et le mot dans un commentaire). Message, clés, gardes, droits : inchangés
-- (create or replace garde les GRANT). Clients (lignes complétées) : v2/dossier/speicher.js et v2/ansicht/selbst/faelle.js
-- lisent 40001 OU PT409 comme « inzwischen geändert ».
-- Aucune table, aucune donnée, aucun droit, aucune clé lue ici. Banc : tagesbericht/lernen-pglite ⑥bis (aucune fonction 40001).
-- INVERSE : supabase/rollback/20261219640000_v2_kein_40001_inverse.sql (les corps d'avant, à l'octet).
-- =============================================================================

CREATE OR REPLACE FUNCTION public.zwilling_entscheidung_entscheiden(p_id text, p_option text, p_effekt text, p_auftrag_id uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  ich uuid;
  e public.zwilling_entscheidungen;
  a public.zwilling_auftraege;
  v_schl text;
begin
  if not public.v2_dossier_an() then raise exception 'Entscheidungsdossier ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  select * into e from public.zwilling_entscheidungen where id = p_id for update;
  if not found then raise exception 'Unbekannte Entscheidung' using errcode = '22023'; end if;
  if not exists (select 1 from jsonb_array_elements(e.optionen) x where x ->> 'id' = p_option) then
    raise exception 'Unbekannte Option' using errcode = '22023';
  end if;
  if coalesce(p_effekt, '') not in ('nichts', 'signal', 'vorschlag', 'wartet_ja', 'einspruch_frist') then
    raise exception 'Ungültige Wirkung' using errcode = '22023';
  end if;
  v_schl := 'v2dossier:' || e.id || ':' || p_option;
  if p_effekt in ('nichts', 'signal') then
    if p_auftrag_id is not null then raise exception 'Ohne Auftrag erwartet' using errcode = '22023'; end if;
  else
    if p_auftrag_id is null then raise exception 'Auftrag fehlt' using errcode = '22023'; end if;
    select * into a from public.zwilling_auftraege where id = p_auftrag_id;
    if not found or a.schluessel <> v_schl then raise exception 'Auftrag gehört nicht zu dieser Entscheidung' using errcode = '22023'; end if;
    if public.v2_dossier_paie(a.geste) or public.v2_dossier_paie(a.ablauf)
       or exists (select 1 from public.zwilling_ablauf_domaene d where d.ablauf_id = a.ablauf and d.domaene = 'lohn') then
      raise exception 'Lohn ist tabu' using errcode = '22023';
    end if;
  end if;
  if e.phase = 'entschieden' then
    if e.gewaehlt = p_option and e.effekt = p_effekt and e.auftrag_id is not distinct from p_auftrag_id then
      return public.v2_dossier_zeile(e) || jsonb_build_object('neu', false);
    end if;
    raise exception 'Schon entschieden' using errcode = '22023';
  end if;
  if e.phase <> 'gespeichert' then raise exception 'Entscheidung ist %', e.phase using errcode = '22023'; end if;
  -- G7 (20261218540200) : clé v2audit:g7_vorpruefung_1218 AN seulement — une relecture des sources, juste avant, sans écart
  if public.v2_dossier_vorpruefung_an() and not public.v2_dossier_vorgeprueft(e.id) then
    raise exception 'Neu prüfen: Quellen seit der Diagnose geändert oder nicht gelesen' using errcode = '22023';
  end if;
  -- 590000 (deux onglets, clé fix:v2_dossier_zwei_tabs_1218 AN seulement) : la réservation de CETTE option, posée juste avant
  -- l'ordre de la Vernetzung, doit exister et dater de moins de 10 minutes — sinon « inzwischen geändert » (PT409)
  if public.v2_dossier_zwei_tabs_an() and not exists (
       select 1 from public.zwilling_entscheidung_reservierung r
        where r.entscheidung_id = e.id and r.option = p_option and r.reserviert_am > now() - interval '10 minutes') then
    raise exception 'Inzwischen geändert — bitte neu laden' using errcode = 'PT409';
  end if;
  update public.zwilling_entscheidungen set phase = 'entschieden', gewaehlt = p_option, effekt = p_effekt, auftrag_id = p_auftrag_id,
    auftrag_schluessel = case when p_auftrag_id is not null then v_schl end, entschieden_von = ich, entschieden_am = now(),
    verlauf = verlauf || jsonb_build_array(jsonb_build_object('nach', 'entschieden', 'option', p_option, 'wirkung', p_effekt, 'wer', ich, 'zeit', now()))
   where id = e.id returning * into e;
  return public.v2_dossier_zeile(e) || jsonb_build_object('neu', true);
end;
$function$;

CREATE OR REPLACE FUNCTION public.zwilling_selbststaendigkeit_zuruecknehmen(p_stufe integer, p_domaene text, p_version_erwartet integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_b text := coalesce(nullif(btrim(coalesce(p_domaene, '')), ''), 'global');
  v_ist int;
begin
  if public.zwilling_regler_leitung(public.zwilling_regler_garde()) is distinct from 'chefin' then
    raise exception 'Nur die Geschäftsführung stellt die Selbstständigkeit ein' using errcode = '42501';
  end if;
  if p_version_erwartet is null or p_version_erwartet < 1 then
    raise exception 'Version fehlt' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtext('zwilling_selbststaendigkeit:' || v_b));
  select coalesce(max(s.version), 0) into v_ist from public.zwilling_selbststaendigkeit s where s.bereich = v_b;
  if v_ist is distinct from p_version_erwartet then
    raise exception 'Inzwischen geändert' using errcode = 'PT409';
  end if;
  return public.zwilling_selbststaendigkeit_setzen(p_stufe, p_domaene, null);
end;
$function$;

CREATE OR REPLACE FUNCTION public.zwilling_entscheidung_reservieren(p_id text, p_option text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  ich uuid;
  e public.zwilling_entscheidungen;
  r public.zwilling_entscheidung_reservierung;
begin
  if not public.v2_dossier_zwei_tabs_an() then raise exception 'Reservierung ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  select * into e from public.zwilling_entscheidungen where id = p_id for update;
  if not found then raise exception 'Unbekannte Entscheidung' using errcode = '22023'; end if;
  if not exists (select 1 from jsonb_array_elements(e.optionen) x where x ->> 'id' = p_option) then
    raise exception 'Unbekannte Option' using errcode = '22023';
  end if;
  if e.phase = 'entschieden' and e.gewaehlt = p_option then
    return jsonb_build_object('id', e.id, 'option', p_option, 'phase', e.phase, 'neu', false);
  end if;
  if e.phase <> 'gespeichert' then raise exception 'Inzwischen geändert — bitte neu laden' using errcode = 'PT409'; end if;
  select * into r from public.zwilling_entscheidung_reservierung where entscheidung_id = e.id for update;
  if found and r.option <> p_option and r.reserviert_am > now() - interval '10 minutes' then
    raise exception 'Inzwischen geändert — bitte neu laden' using errcode = 'PT409';
  end if;
  insert into public.zwilling_entscheidung_reservierung (entscheidung_id, option, reserviert_von, reserviert_am)
  values (e.id, p_option, ich, now())
  on conflict (entscheidung_id) do update set option = excluded.option, reserviert_von = excluded.reserviert_von, reserviert_am = excluded.reserviert_am;
  return jsonb_build_object('id', e.id, 'option', p_option, 'phase', e.phase, 'neu', true);
end;
$function$;
