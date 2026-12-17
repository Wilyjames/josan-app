-- ============================================================
--  VERNETZUNG V2 (17.12.2026, B5) — LES LECTEURS SERVEUR PASSENT PAR LE LECTEUR UNIQUE (public.vernetzung_stufe, 20261217120000).
--  Clé : read_from['vernetzung:leser_1217'] = 'an' ET la maîtresse read_from['concept:vernetzung_1217'] = 'an'.
--  ① public.vernetzung_leser_an() → boolean : les deux clés « an ». Toute autre valeur, ligne absente → faux.
--  ② public.zwilling_autonomie_darf(p_id, p_noetig) : clé AN → le niveau « wirksam » de vernetzung_stufe(Katalogzeile p_id,
--     domaine de l'autopilote dont le bereich est zwilling_selbst_bereich(p_id)) ; clé AUS → le corps d'aujourd'hui (20261213090000), recopié mot pour mot.
--  ③ public.autopilot_darf(p_domaene, p_noetig) : clé AN → le niveau « wirksam » de vernetzung_stufe(domaine) ; clé AUS → le
--     corps d'aujourd'hui (20261214120400), recopié mot pour mot. Les gardes de clés de l'autopilote restent les mêmes.
--  Tant que V3 n'est pas posé, autopilot_darf rend la même réponse par les deux chemins. zwilling_autonomie_darf peut différer
--  pour une ligne SANS réglage propre : l'ordre unique (Katalogzeile → domaine → défaut) remplace l'ordre propre au catalogue
--  (défaut d'art avant le bereich) ; le bereich « projekte » n'a pas de domaine d'autopilote et tombe au défaut. Choix B5 noté
--  dans docs/stand-1217/B.md (V2) ; le banc PGlite montre chaque cas.
--  Aucune table, aucun DELETE, signatures et droits inchangés. Inverse : supabase/rollback/20261217120100_vernetzung_leser_inverse.sql.
-- ============================================================

create or replace function public.vernetzung_leser_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select (c.value ->> 'concept:vernetzung_1217') = 'an' from public.app_config c where c.key = 'read_from'), false)
     and coalesce((select (c.value ->> 'vernetzung:leser_1217') = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.vernetzung_leser_an() from public, anon, authenticated;
grant execute on function public.vernetzung_leser_an() to service_role;

-- pour les exécuteurs à venir (service_role seulement) : « cette ligne peut-elle agir à ce niveau ? » ; clé AUS : jamais
create or replace function public.zwilling_autonomie_darf(p_id text, p_noetig int)
returns boolean language sql stable security definer set search_path = '' as $$
  select case when public.vernetzung_leser_an()
    then public.zwilling_regler_an() and p_noetig between 1 and 4
         and coalesce((public.vernetzung_stufe(null, null, p_id, (select d from unnest(array['netz', 'plan', 'terrain', 'ln', 'geld', 'res', 'verw', 'komm']) d
                                                               where public.autopilot_bereich(d) = public.zwilling_selbst_bereich(p_id) limit 1), null, 0) ->> 'wirksam')::int, 0) >= p_noetig
    else public.zwilling_regler_an() and p_noetig between 1 and 4 and coalesce(public.zwilling_autonomie_stufe(p_id), 0) >= p_noetig end;
$$;
revoke all on function public.zwilling_autonomie_darf(text, int) from public, anon, authenticated;
grant execute on function public.zwilling_autonomie_darf(text, int) to service_role;

create or replace function public.autopilot_darf(p_domaene text, p_noetig int)
returns boolean language sql stable security definer set search_path = '' as $$
  select case when p_noetig is null or p_noetig < 1 or p_noetig > 5 or public.autopilot_bereich(p_domaene) is null then false
    else coalesce((select (c.value ->> 'zwilling:autopilot_1214') = 'an'
                      and (p_domaene = 'netz' or (c.value ->> ('autopilot:' || p_domaene || '_1214')) = 'an')
                     from public.app_config c where c.key = 'read_from'), false)
         and case when public.vernetzung_leser_an()
               then coalesce((public.vernetzung_stufe(null, null, null, p_domaene, null, 0) ->> 'wirksam')::int, 0) >= p_noetig
               else coalesce(public.autopilot_stufe(p_domaene), 0) >= p_noetig end end;
$$;
revoke all on function public.autopilot_darf(text, int) from public, anon, authenticated;
grant execute on function public.autopilot_darf(text, int) to service_role;

comment on function public.vernetzung_leser_an() is
  'VERNETZUNG V2 (17.12.2026) : vrai si read_from concept:vernetzung_1217 et vernetzung:leser_1217 valent « an ».';
