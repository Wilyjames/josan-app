-- =============================================================================
-- 20261223150200 · C2-EINSTELLEN W10 (23.12.2026, compte 2) — QUI PEUT ENVOYER LES LEISTUNGSNACHWEISE AUJOURD'HUI.
-- ÉCRITE SEULEMENT : COORD2 la pose, AVANT la fonction Edge ln-mail.
-- CONSTAT : « abwesend » d'une adresse d'envoi est une case cochée à la main ; le congé approuvé de sa personne n'y change rien, et quand la
--   zuständige et la Vertretung manquent, rien ne part. ln_mail_absender.konto n'est jamais rempli par l'app : le compte se retrouve par son courriel.
-- CE QU'ELLE FAIT : une fonction de LECTURE. Par adresse active : la personne est-elle absente aujourd'hui (zwilling_konto_abwesend, date de
--   Berlin), son compte porte-t-il le profil LN-Management ? Jamais de motif, jamais d'identifiant de compte. Aucune table, aucune écriture.
-- CLÉ SERVEUR : ln:mail_ersatz_lnb_1223. Absente ou autre que « an » : aucune ligne, l'envoi d'hier.
-- DROITS : ln_mail_leser() (qui lit déjà la liste des adresses) et le service.
-- INVERSE : supabase/rollback/20261223150200_ln_mail_absender_heute_1223_inverse.sql. Rejouable.
-- CONTRÔLE (true, puis un nombre : 0 tant que la clé est éteinte) :
--   select to_regprocedure('public.ln_mail_absender_heute_1223()') is not null;
--   select count(*) from public.ln_mail_absender_heute_1223();
-- BANC : src/__tests__/c2-einstellen-1223/ln-mail-ersatz-pglite.test.js
-- =============================================================================
create or replace function public.ln_mail_absender_heute_1223()
returns table (adresse text, weg_heute boolean, ln_management boolean)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_tag date := (pg_catalog.now() at time zone 'Europe/Berlin')::date;
begin
  if coalesce((select c.value ->> 'ln:mail_ersatz_lnb_1223' from public.app_config c where c.key = 'read_from'), '') <> 'an' then return; end if;
  if (select auth.uid()) is not null and not public.ln_mail_leser() then return; end if;
  return query
    select a.adresse,
           k.id is not null and coalesce(public.zwilling_konto_abwesend(k.id, v_tag), false),
           k.id is not null and k.aktiv and 'dispo:lnb' = any (public.glocke_profile_des_kontos(k.id))
      from public.ln_mail_absender a
      left join lateral (
        select p.id, coalesce(p.aktiv, true) as aktiv
          from public.profiles p
          left join auth.users u on u.id = p.id
         where p.id = a.konto or (a.konto is null and lower(u.email) = a.adresse)
         limit 1) k on true
     where a.aktiv
     order by a.adresse;
end;
$$;
revoke all on function public.ln_mail_absender_heute_1223() from public, anon;
grant execute on function public.ln_mail_absender_heute_1223() to authenticated, service_role;
comment on function public.ln_mail_absender_heute_1223() is
  'C2-EINSTELLEN W10 (20261223150200) : adresses d''envoi des LN, absence du jour et profil LN-Management. Lecture seule, clé ln:mail_ersatz_lnb_1223.';
