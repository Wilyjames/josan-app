-- =============================================================================
-- 20261128420000 (28.11.2026, M3, lot URLAUB-FERIES) — LES FÉRIÉS DES RÉGLAGES
-- POUR QUI ACCORDE UN CONGÉ.
--
-- Décision de la propriétaire (28.11) : « Les congés ou fériés suivent les
-- réglages dans l'app. » Décision du coordinateur : la seule vérité est la liste
-- Lohn › Konditionen (state:lohnsaetze → zuschlaege.feiertage), celle que lit le
-- férié payé non travaillé (Lohnart 1004) ; qui accorde un congé décompte selon
-- elle.
--
-- CONSTAT : la liste vit dans state:lohnsaetze (lecture : lohn.saetze_lesen —
-- administrator, geschaeftsfuehrung, lohn). Un Teamleiter ou la Verwaltung qui
-- accorde un Urlaub (sonder.antrag_urlaub) ne la lit pas : le client décompte
-- alors sur le calendrier codé (Hessen), quels que soient les réglages.
--
-- CETTE FONCTION rend la SEULE liste des dates (jsonb, tableau de « AAAA-MM-JJ »)
-- — jamais un taux, un montant, ni une autre clé de state:lohnsaetze. Liste
-- absente ou illisible : [] (le client retombe alors, comme le lecteur de la
-- paie, sur le calendrier de la maison).
-- GARDES (42501) : interrupteur read_from["lohn:urlaub_feiertage_einstellungen_1128"]
-- ≠ 'an' ; pas de compte ; profil absent, inactif ou Mitarbeiter ; pas le droit
-- EXISTANT de l'accord de congé (sonder.antrag_urlaub). Aucun droit neuf.
-- EXECUTE : authenticated seulement (anon, public : retiré).
-- Lecture seule. Rejouable (create or replace).
-- BANC : src/__tests__/urlaub-land-vertrag-1128/hausfeiertage-lesen-pglite.test.js
-- ROLLBACK : drop function if exists public.urlaub_hausfeiertage_lesen();
-- =============================================================================

create or replace function public.urlaub_hausfeiertage_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v jsonb;
begin
  if not coalesce((select c.value ->> 'lohn:urlaub_feiertage_einstellungen_1128' = 'an'
                     from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'urlaub_hausfeiertage_lesen: interrupteur AUS' using errcode = '42501';
  end if;
  if auth.uid() is null
     or not exists (select 1 from public.profiles p
                     where p.id = auth.uid() and p.aktiv is true and coalesce(p.role, '') <> 'mitarbeiter')
     or not public.authorize('sonder.antrag_urlaub') then
    raise exception 'urlaub_hausfeiertage_lesen: kein Recht' using errcode = '42501';
  end if;
  begin
    select a.value into v from public.app_state a where a.key = 'state:lohnsaetze';
  exception when others then
    v := null;
  end;
  return coalesce((select jsonb_agg(d #>> '{}' order by d #>> '{}')
                     from jsonb_array_elements(case when jsonb_typeof(v -> 'zuschlaege' -> 'feiertage') = 'array'
                                                    then v -> 'zuschlaege' -> 'feiertage' else '[]'::jsonb end) d
                    where jsonb_typeof(d) = 'string'), '[]'::jsonb);
end;
$$;

revoke all on function public.urlaub_hausfeiertage_lesen() from public, anon;
grant execute on function public.urlaub_hausfeiertage_lesen() to authenticated;

comment on function public.urlaub_hausfeiertage_lesen() is
  'Les dates de la liste Lohn › Konditionen (state:lohnsaetze.zuschlaege.feiertage) et RIEN d''autre, pour qui accorde un congé (sonder.antrag_urlaub, profil actif, non Mitarbeiter) ; 42501 sinon, et tant que read_from["lohn:urlaub_feiertage_einstellungen_1128"] ≠ ''an''. 28.11.2026.';
