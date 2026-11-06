-- =============================================================================
-- AUDIT-DROITS A6 (06.11.2026, lot admin-a5) — LA SORTIE D'UNE FICHE NE COUPE
-- QUE LES COMPTES MITARBEITER.
-- =============================================================================
-- BEFUND : s2_profile_austritt_abgleichen (20261103180310) désactivait TOUT
--  profil relié à une fiche sortie, quel que soit son rôle. Le constat d'origine
--  (S2) ne visait que role = mitarbeiter. Un Teamleiter (mitarbeiter.write) qui
--  pose ou sort une fiche dont le source_key = le mitarbeiter_id d'un compte
--  Dispo (p. ex. la GF, aussi salariée) désactivait ce compte plus haut placé.
--  Mesure de prod demandée à A par C ; correction préventive (§0 (4)).
--
-- WAS : même fonction, + « and p.role::text = 'mitarbeiter' ». Les comptes
--  Disposition ne sont plus touchés par la sortie d'une fiche ; leur
--  désactivation reste le geste setActive (admin-accounts).
-- NICHT GEÄNDERT : trigger trg_62, cron, signature, droits.
-- ROLLBACK : réappliquer ② de 20261103180310_s2_profil_folgt_austritt.sql.
-- Bank : src/__tests__/audit-droits/a6-tl-deaktiviert-gf-ueber-fiche-pglite.test.js
-- =============================================================================
create or replace function public.s2_profile_austritt_abgleichen(p_mitarbeiter uuid default null)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_heute date := (now() at time zone 'Europe/Berlin')::date;
  v_ids uuid[];
begin
  with ziel as (
    select distinct p.id
      from public.profiles p
      join public.mitarbeiter m
        on (p.mitarbeiter_uuid = m.id
            or (p.mitarbeiter_uuid is null
                and nullif(btrim(coalesce(p.mitarbeiter_id, '')), '') is not null
                and (btrim(p.mitarbeiter_id) = m.source_key
                     or 'ma:' || btrim(p.mitarbeiter_id) = m.source_key
                     or btrim(p.mitarbeiter_id) = m.id::text)))
     where p.aktiv is distinct from false
       and p.role::text = 'mitarbeiter'
       and lower(coalesce(p.email, '')) not like '%@josan-test.invalid'
       and (p_mitarbeiter is null or m.id = p_mitarbeiter)
       and public.s2_profil_ausgetreten(m, v_heute)
  ), weg as (
    update public.profiles p set aktiv = false
      from ziel where p.id = ziel.id
    returning p.id
  )
  select coalesce(array_agg(id order by id), '{}') into v_ids from weg;

  if cardinality(v_ids) > 0 then
    insert into public.event_log (am, typ, domaene, aktion, akteur_name, grund, payload, demo, quelle_key)
    values (now(), 'sicherheit.profile_ausgetreten', 'zugaenge', 'profile_ausgetreten', 'Server (S2)',
            'Fiche ausgetreten (aktiv = false oder Austritt vorbei) : Konto deaktiviert. Reaktivierung nur von Hand.',
            jsonb_build_object('anzahl', cardinality(v_ids), 'profile', to_jsonb(v_ids), 'heute', v_heute,
                               'mitarbeiter', p_mitarbeiter),
            false, 's2_profil_austritt');
  end if;
  return cardinality(v_ids);
end $$;
revoke all on function public.s2_profile_austritt_abgleichen(uuid) from public, anon, authenticated;
grant execute on function public.s2_profile_austritt_abgleichen(uuid) to service_role;
