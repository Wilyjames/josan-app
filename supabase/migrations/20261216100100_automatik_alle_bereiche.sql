-- =============================================================================
-- 20261216100100 · FIX-CHIFFRES 16.12.2026 (audit 1, G14) — clé hotfix:automatik_alle_1216.
-- =============================================================================
-- Constat (prod, lecture seule, audit 1) : la Selbstständigkeit dit « heute 3 durch das Netz der Abläufe ausgeführt »
-- (netz_automatik_heute ne compte que netz_motor_aktionen et tagesbericht_netz_vorschlaege) alors que le même jour
-- l'autopilote Terrain a fait 44 actions et l'autopilote Geld 13 (le 14.12) : rien de cela n'apparaît.
--  ① public.hotfix_automatik_alle_1216_an() → boolean : read_from["hotfix:automatik_alle_1216"] = "an".
--  ② public.zwilling_automatik_alle_heute() → jsonb : ce que les autopilotes ont fait SEULS aujourd'hui (jour de Berlin),
--     par Bereich, depuis leurs journaux — comptes seulement, aucun nom, aucun montant, aucune donnée de paie :
--       terrain       : autopilot_terrain_1214_journal, stand 'erledigt', erledigt_am (sinon am) dans le jour ;
--       geld          : geld_autopilot_verlauf, automatisch, hors Einspruch (art einspruch / einspruch_aufgehoben) —
--                       en prod : lexoffice_freigabe, woche_archiviert (13 le 14.12) ;
--       kommunikation : Σ anzahl de komm_autopilot_1214_spur du jour, hors les « …_erloschen » (une glocke éteinte n'est
--                       pas un geste) ;
--       planung       : Σ anzahl de autopilot_planung_spur du jour.
--     Un journal absent (table pas posée) vaut null (« nicht gemessen »), jamais 0.
--     Clé AUS : 55000 (l'écran ne l'appelle pas). Hors Leitung : 42501 (même garde que netz_automatik_heute).
-- Lecture seule (stable), security definer, search_path ''. Aucun DELETE, aucun DROP, aucune table.
-- ÉCRITE, JAMAIS APPLIQUÉE PAR LA SESSION FIX-CHIFFRES : REPRISE l'applique.
-- INVERSE : supabase/rollback/20261216100100_automatik_alle_bereiche_inverse.sql (retire le droit d'exécution : inerte).
-- =============================================================================

create or replace function public.hotfix_automatik_alle_1216_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select c.value ->> 'hotfix:automatik_alle_1216' = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.hotfix_automatik_alle_1216_an() from public, anon;
grant execute on function public.hotfix_automatik_alle_1216_an() to authenticated, service_role;

create or replace function public.zwilling_automatik_alle_heute()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_heute date;
  v_von timestamptz;
  v_bis timestamptz;
  v_terrain int;
  v_geld int;
  v_komm int;
  v_plan int;
begin
  if not public.hotfix_automatik_alle_1216_an() then
    raise exception 'Ausgeschaltet (hotfix:automatik_alle_1216)' using errcode = '55000';
  end if;
  if to_regprocedure('public.tagesbericht_ablauf_konto()') is null or public.tagesbericht_ablauf_konto() is distinct from 'leitung' then
    raise exception 'Keine Berechtigung — die Automatik liest die Geschäftsführung' using errcode = '42501';
  end if;
  v_heute := (now() at time zone 'Europe/Berlin')::date;
  v_von := v_heute::timestamp at time zone 'Europe/Berlin';
  v_bis := (v_heute + 1)::timestamp at time zone 'Europe/Berlin';
  if to_regclass('public.autopilot_terrain_1214_journal') is not null then
    execute 'select count(*)::int from public.autopilot_terrain_1214_journal j where j.stand = ''erledigt''
               and coalesce(j.erledigt_am, j.am) >= $1 and coalesce(j.erledigt_am, j.am) < $2' into v_terrain using v_von, v_bis;
  end if;
  if to_regclass('public.geld_autopilot_verlauf') is not null then
    execute 'select count(*)::int from public.geld_autopilot_verlauf g where g.automatisch and g.art not in (''einspruch'', ''einspruch_aufgehoben'')
               and g.am >= $1 and g.am < $2' into v_geld using v_von, v_bis;
  end if;
  if to_regclass('public.komm_autopilot_1214_spur') is not null then
    execute 'select coalesce(sum(s.anzahl), 0)::int from public.komm_autopilot_1214_spur s where s.tag = $1 and s.art not like ''%erloschen'''
      into v_komm using v_heute;
  end if;
  if to_regclass('public.autopilot_planung_spur') is not null then
    execute 'select coalesce(sum(p.anzahl), 0)::int from public.autopilot_planung_spur p where p.am >= $1 and p.am < $2'
      into v_plan using v_von, v_bis;
  end if;
  return jsonb_build_object('tag', v_heute, 'terrain', v_terrain, 'geld', v_geld, 'kommunikation', v_komm, 'planung', v_plan);
end;
$$;
revoke all on function public.zwilling_automatik_alle_heute() from public, anon;
grant execute on function public.zwilling_automatik_alle_heute() to authenticated;
