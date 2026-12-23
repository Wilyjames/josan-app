-- =============================================================================
-- PLANSPIEL-FASSUNG · DIRECT (C2-VITESSE-SERVEUR, 23.12.2026) — LA FILE DE CHAQUE PROFIL, EN UNE LECTURE.
-- La chaîne d'origine se connectait tour à tour avec quinze comptes pour savoir ce que chaque profil a devant lui. Dans l'app, une
-- session reste une session : la direction regarde, elle ne devient pas quelqu'un d'autre. Cette fonction rend, pour les quinze
-- profils du bureau, les faits ouverts que zwilling_fakten_lesen (corps de 20261222130100, à poser avant) servirait à leur titulaire : mêmes conditions, mêmes champs.
--   · LECTURE SEULE (stable) : aucune cloche « neu » posée (elle appartient au titulaire), aucun miroir relancé : l'app lit d'abord
--     zwilling_fakten_lesen, qui met le miroir du Netz à jour (direkt/profileFakten.js).
--   · Direction seulement (zwilling_darf_regeln), sous la même clé que l'état commun (zwilling_zustand_garde : 55000 si éteint).
--   · Un fait PROTÉGÉ (paie, santé : colonne geschuetzt) n'est servi que si celui qui regarde en est lui-même titulaire. Sinon il
--     est COMPTÉ (verdeckt), jamais montré ni tu : « für dein Profil nicht sichtbar ».
--   · Ce qu'un profil reçoit en remplaçant un absent n'y est pas : cela dépend d'une personne et d'un jour, pas du profil.
-- Forme : { fakten: [fait + profile[]], verdeckt: { profil: n }, profile: [les quinze], gelesen_am }.
-- Inverse : supabase/rollback/20261223111000_planspiel_profile_fakten_1223_inverse.sql
-- =============================================================================
create or replace function public.planspiel_profile_fakten_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
  meine text[];
  v_out jsonb;
begin
  ich := public.zwilling_zustand_garde();
  if not public.zwilling_darf_regeln(ich) then raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501'; end if;
  meine := public.zwilling_verteil_profile(ich);
  with sicht as materialized (
    select z.*, (select k.profile from public.zwilling_katalog k where k.id = z.katalog_id) kp
      from public.zwilling_fakten z
     where z.offen and (z.quelle in ('netz', 'ereignis') or z.letzte_am > now() - interval '24 hours')
  ), zeile as materialized (   -- la règle du catalogue, une fois par combinaison de profils
    select d.kp, public.zwilling_zeile_profile(d.kp) zp from (select distinct s.kp from sicht s where s.kp is not null) d
  ), wer as (
    select s.*, array(select p.p from unnest(public.zwilling_buero_profile()) with ordinality p(p, o)
                       where p.p = any (s.inhaber) or (not s.geschuetzt and p.p = any (z.zp)) order by p.o) prof,
           s.geschuetzt and not coalesce(s.inhaber && meine, false) zu
      from sicht s left join zeile z on z.kp = s.kp
  )
  select jsonb_build_object(
      'fakten', coalesce((select jsonb_agg(jsonb_build_object('id', w.id, 'quelle', w.quelle, 'herkunft', w.herkunft, 'regel', w.regel, 'katalog_id', w.katalog_id,
           'objekt_art', w.objekt_art, 'objekt_ref', w.objekt_ref, 'titel', w.titel, 'daten', w.daten, 'frist', w.frist, 'schwere', w.schwere,
           'erste_am', w.erste_am, 'letzte_am', w.letzte_am, 'wirkung_am', w.wirkung_am, 'gemeldet_am', w.gemeldet_am, 'profile', to_jsonb(w.prof)) order by w.frist nulls last, w.erste_am, w.id) from wer w where not w.zu and cardinality(w.prof) > 0), '[]'::jsonb),
      'verdeckt', coalesce((select jsonb_object_agg(v.p, v.n) from (select u.p, count(*) n from wer w cross join lateral unnest(w.prof) u(p) where w.zu group by u.p) v), '{}'::jsonb),
      'profile', to_jsonb(public.zwilling_buero_profile()), 'gelesen_am', now())
    into v_out;
  return v_out;
end;
$$;
revoke all on function public.planspiel_profile_fakten_lesen() from public, anon;
grant execute on function public.planspiel_profile_fakten_lesen() to authenticated, service_role;
