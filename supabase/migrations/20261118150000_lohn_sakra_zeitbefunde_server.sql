-- =============================================================================
-- LOHN 18.11.2026 (HOTFIX, ticket M6, mesure LOHN) — LES DÉTAILS DE DÉCOMPTE DE state:zeitbefunde NE PARTENT
-- PLUS VERS UN COMPTE SANS LE DROIT zeitbefund.select (le Mitarbeiter, donc la vue Sakra de MaPlan).
-- =============================================================================
-- CONSTAT (mesure du 18.11, prod en lecture seule + banc) : app_state_eigen_spec['state:zeitbefunde'] n'a pas de
-- part « ma » ; app_state_eigen_spec_fuer rend donc la spec entière à une session MA, et app_state_eigen_lesen
-- (SECURITY DEFINER) lui sert TOUTES les entrées de TOUS les collègues moins les deux champs en cents : catégorie,
-- texte libre, motif, nom de l'auteur, heure, version, Beleg, Nachtrag, nom et commentaire des pastilles
-- « gesehen ». La clé lohn:sakra_abrechnung_knapp_1118 ne les cachait qu'à l'écran.
--
-- LE GESTE (additif) : une règle « ohne » de plus dans la spec de state:zeitbefunde, au droit
-- 'zeitbefund.details_lesen_1118'. Ce nom n'est pas un droit du catalogue : app_state_spec_recht le traduit —
--   · clé AUS → vrai pour tous : la règle est sautée, la valeur servie est celle d'aujourd'hui, à l'octet ;
--   · clé AN  → app_state_lese_recht('zeitbefund.select') : master, chefin, einsatzleiter, teamleiter, lohn,
--     ln_manager, qm, verwaltung, statistiker gardent tout ; les autres (MA, Sakra…) reçoivent les entrées SANS
--     ces champs. Les minutes, le Vorschlag, l'écart en minutes, art, feld, id, l'existence des pastilles et du
--     retrait restent : l'écran knapp les montre.
-- La règle passe par le code existant de « ohne » (app_state_eigen_lesen_ohne à la lecture, app_state_eigen_ohne
-- à l'écriture) : quand le MA réécrit la valeur qu'il a reçue (Meldung du Sakra), les champs cachés sont REMIS
-- depuis la valeur du serveur — aucun champ de collègue n'est perdu.
-- INTERRUPTEUR : app_config.read_from["lohn:sakra_zeitbefunde_server_1118"] = "an" ; absent / autre = AUS.
-- app_state_spec_recht est reprise MOT POUR MOT de 20261112431180 (= prod, pg_get_functiondef du 18.11), plus
-- une seule branche en tête pour le nouveau nom. AUCUN DELETE, aucune donnée de paie touchée. REJOUABLE.
-- ROLLBACK :
--   update public.app_state_eigen_spec set spec = jsonb_set(spec, '{ohne}', coalesce((select jsonb_agg(x)
--     from jsonb_array_elements(spec -> 'ohne') x where x ->> 'recht' is distinct from 'zeitbefund.details_lesen_1118'), '[]'))
--    where grundschluessel = 'state:zeitbefunde';
--   puis recréer app_state_spec_recht de 20261112431180 ; drop function public.lohn_sakra_zeitbefunde_server_an();
-- =============================================================================

create or replace function public.lohn_sakra_zeitbefunde_server_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'lohn:sakra_zeitbefunde_server_1118' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.lohn_sakra_zeitbefunde_server_an() from public, anon;
grant execute on function public.lohn_sakra_zeitbefunde_server_an() to authenticated, service_role;

create or replace function public.app_state_spec_recht(p_recht text)
returns boolean
language sql
stable
set search_path = public, pg_temp
as $fn$
  select case when p_recht = 'zeitbefund.details_lesen_1118'
              -- 20261118150000 (LOHN) : AUS → la règle est sautée pour tous ; AN → qui lit le Zeitbefund
              then not public.lohn_sakra_zeitbefunde_server_an() or public.app_state_lese_recht('zeitbefund.select')
              else
  public.app_state_lese_recht(p_recht)
     and (p_recht is distinct from 'antraege.daten_lesen'
          or not (
               -- 111970 / 428500 (lot L) : la vue Anträge par le droit d'écrire
               (coalesce((select c.value ->> 'antraege_daten_nur_ansicht' from public.app_config c
                           where c.key = 'read_from'), '') = 'ein'
                and not (public.app_state_lese_recht('schreiben.antraege')
                         or public.app_state_lese_recht('schreiben.zeitbefund')))
               -- 431180 (12.11.2026) : « eigene » — sans la vue Anträge, les siennes seulement
            or (coalesce((select c.value ->> 'komm:antraege_ansicht' from public.app_config c
                           where c.key = 'read_from'), '') = 'eigene'
                and not (public.app_state_lese_recht('ansicht.antr')
                         or public.app_state_lese_recht('schreiben.antraege')
                         or public.app_state_lese_recht('schreiben.zeitbefund')))))
         end;
$fn$;
revoke all on function public.app_state_spec_recht(text) from public, anon, authenticated;

-- La règle, une seule fois (rejouable) ; les autres règles de la spec restent dans leur ordre.
update public.app_state_eigen_spec
   set spec = jsonb_set(spec, '{ohne}', coalesce(spec -> 'ohne', '[]'::jsonb) || jsonb_build_array(jsonb_build_object(
     'recht', 'zeitbefund.details_lesen_1118',
     'pfade', jsonb_build_array(
       '["*", "korrekturen", "*", "kategorie"]'::jsonb, '["*", "korrekturen", "*", "text"]'::jsonb,
       '["*", "korrekturen", "*", "beleg"]'::jsonb, '["*", "korrekturen", "*", "akteur"]'::jsonb,
       '["*", "korrekturen", "*", "ts"]'::jsonb, '["*", "korrekturen", "*", "version"]'::jsonb,
       '["*", "korrekturen", "*", "mindestGrund"]'::jsonb,
       '["*", "korrekturen", "*", "nachtrag", "grund"]'::jsonb, '["*", "korrekturen", "*", "nachtrag", "von"]'::jsonb,
       '["*", "korrekturen", "*", "nachtrag", "ts"]'::jsonb,
       '["*", "korrekturen", "*", "gesehen", "von"]'::jsonb, '["*", "korrekturen", "*", "gesehen", "kommentar"]'::jsonb,
       '["*", "korrekturen", "*", "gesehenVon", "*", "von"]'::jsonb, '["*", "korrekturen", "*", "gesehenVon", "*", "kommentar"]'::jsonb,
       '["*", "korrekturen", "*", "zurueckgenommen", "von"]'::jsonb, '["*", "korrekturen", "*", "zurueckgenommen", "grund"]'::jsonb))))
 where grundschluessel = 'state:zeitbefunde'
   and jsonb_typeof(spec) = 'object'
   and not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(spec -> 'ohne') = 'array' then spec -> 'ohne' else '[]' end) x
                    where x ->> 'recht' = 'zeitbefund.details_lesen_1118');
