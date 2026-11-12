-- =============================================================================
-- M2.chef-serveur-2 · 12.11.2026 — FUITE DES PERMIS, ÉTAGE 1 : la projection
-- « dispo » de state:fuhrpark ne porte plus le NUMÉRO du permis d'un tiers.
-- NUMÉRO PROVISOIRE (demandé à A.mig, bus …z3g4). NON POSÉE : GO/STOP de M2
-- après la décision du propriétaire. Fiche : docs/schalter/fuhrpark-fuehrerschein-nummer-maske.md
-- Banc : src/__tests__/m2-fuehrerschein-maske-1112/dispo-nummer-maske-pglite.test.js
-- =============================================================================
-- MESURE (PGlite, toutes les migrations de la prod ed7fbec01e, droits
-- rollenrechte-produktion.json, permis FICTIF d'un tiers) :
--  · state:fuhrpark → fuehrerscheine{maId:{nummer, klasse, gueltigBis, …}} ;
--  · unterkunft, statistiker, projektmanager, material, lnb ne lisent pas la
--    ligne (lesematrix « fuhrpark.daten_lesen|schreiben.abschluss ») mais
--    reçoivent la part « dispo » par app_state_eigen_lesen : la spec r35
--    (20261029180500:337-341) n'y retire que fahrzeugAnfragen, kfzKosten,
--    versicherungen, ereignisse — fuehrerscheine y reste ENTIER, numéro compris.
--  · Aucun de ces cinq profils n'a d'écran Führerschein (ansicht.fz* =
--    fuhrpark.daten_lesen, qu'ils n'ont pas).
--
-- CE QUE CE FICHIER POSE (rejouable, aucune donnée touchée) :
--  ① fuhrpark_fs_maske_regel() : LA règle « ohne » (pfade
--    [["fuehrerscheine","*","nummer"]]), sautée pour qui porte
--    fuhrpark.write | sonder.fuehrerschein_pflegen | fuhrpark.daten_lesen |
--    schreiben.abschluss (ceux-là lisent la ligne entière de toute façon).
--  ② fuhrpark_fs_maske_anwenden() : met la spec « dispo » de state:fuhrpark
--    d'accord avec l'interrupteur : AN → la règle ① y est (une fois) ; sinon
--    elle n'y est pas. Rend 'an' ou 'aus'. service_role seul.
--  ③ l'appel de ② : avec l'interrupteur absent (Standard AUS), la spec reste
--    EXACTEMENT celle d'aujourd'hui.
--
-- INTERRUPTEUR : app_config.read_from["fuhrpark:fuehrerschein_maske"] = "an"
--   puis select public.fuhrpark_fs_maske_anwenden();   (Standard : AUS)
-- ÉCRITURE : une session « dispo » qui réécrit state:fuhrpark passe par
--   app_state_eigen_schreiben, qui remet les chemins « ohne » depuis la valeur
--   en base (p_alt) : le numéro masqué n'est ni effacé ni remplaçable (banc ③).
-- HORS ÉTAGE 1 (décision du propriétaire) : les lecteurs de la ligne ENTIÈRE
--   (teamleiter et lohn par schreiben.abschluss ; einsatzleiter, qm,
--   kraftstoff, fahrgemeinschaft, verwaltung par fuhrpark.daten_lesen) et la
--   table fuehrerscheine (policy 20260724130000:185, fuhrpark.select).
-- =============================================================================

create or replace function public.fuhrpark_fs_maske_regel()
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select '{"recht": "fuhrpark.write|sonder.fuehrerschein_pflegen|fuhrpark.daten_lesen|schreiben.abschluss",
           "pfade": [["fuehrerscheine", "*", "nummer"]]}'::jsonb;
$$;

create or replace function public.fuhrpark_fs_maske_anwenden()
returns text
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_an   boolean;
  v_spec jsonb;
  v_ohne jsonb;
  v_neu  jsonb;
begin
  v_an := coalesce((select c.value ->> 'fuhrpark:fuehrerschein_maske'
                      from public.app_config c where c.key = 'read_from'), '') = 'an';
  select s.spec into v_spec from public.app_state_eigen_spec s
   where s.grundschluessel = 'state:fuhrpark' for update;
  if v_spec is null or jsonb_typeof(v_spec -> 'dispo') is distinct from 'object' then
    raise exception 'fuhrpark_fs_maske_anwenden : spec dispo de state:fuhrpark introuvable' using errcode = 'P0001';
  end if;
  v_ohne := coalesce(v_spec -> 'dispo' -> 'ohne', '[]'::jsonb);
  -- la règle ① sort toujours (identité exacte), puis revient une fois si AN
  select coalesce(jsonb_agg(x order by o), '[]'::jsonb) into v_neu
    from jsonb_array_elements(v_ohne) with ordinality as e(x, o)
   where x is distinct from public.fuhrpark_fs_maske_regel();
  if v_an then
    v_neu := v_neu || jsonb_build_array(public.fuhrpark_fs_maske_regel());
  end if;
  if v_neu is distinct from v_ohne then
    update public.app_state_eigen_spec
       set spec = jsonb_set(spec, '{dispo,ohne}', v_neu)
     where grundschluessel = 'state:fuhrpark';
  end if;
  return case when v_an then 'an' else 'aus' end;
end;
$$;

revoke all on function public.fuhrpark_fs_maske_regel() from public, anon, authenticated;
revoke all on function public.fuhrpark_fs_maske_anwenden() from public, anon, authenticated;
grant execute on function public.fuhrpark_fs_maske_regel() to service_role;
grant execute on function public.fuhrpark_fs_maske_anwenden() to service_role;

select public.fuhrpark_fs_maske_anwenden();
