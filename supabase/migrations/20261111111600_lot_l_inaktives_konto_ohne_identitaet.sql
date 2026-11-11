-- =============================================================================
-- LOT L (sécurité, 11.11.2026) · 7 — un compte DÉSACTIVÉ ne garde plus son
-- identité. DERRIÈRE INTERRUPTEUR (AUS par défaut).
--
-- Désactiver un compte (profiles.aktiv = false, edge admin-accounts) ne le
-- bannit pas côté Auth : son jeton vit jusqu'à expiration et se rafraîchit.
-- authorize() le traite bien (rollen_von rend '{}'), mais deux identités ne
-- regardaient pas « aktiv » :
--   · eigene_mitarbeiter_id() — la base de toutes les branches « c'est à moi »
--     des politiques (lohn_abrechnungen, ma_dokumente, zuweisungen, …) et de
--     rpc_schicht_antwort, woche_bestaetigen, kraftstoff_anfrage_einreichen… ;
--   · app_state_drole() — « session Dispo » (c15_e22_14_zu, matrices).
-- Mesuré (banc l7) : un Mitarbeiter désactivé lit encore sa fiche, ses
-- affectations, et reste « lui » pour ses collègues.
--
-- Correction : les deux fonctions, reprises mot pour mot (mêmes attributs :
-- sql, stable, SECURITY DEFINER, search_path, grants conservés), ne rendent
-- plus rien pour un profil inactif QUAND l'interrupteur est EIN.
-- INTERRUPTEUR read_from.inaktiv_ohne_identitaet = 'ein' (absent = AUS = avant,
-- mot pour mot). Pourquoi un interrupteur : « désactivé » sert peut-être
-- aussi, dans la maison, à mettre en pause un compte dont le titulaire doit
-- encore lire ses fiches de paie. Décision du propriétaire.
-- Coût : une lecture d'app_config par clé primaire, comme rollen_von.
-- Idempotente. Aucune donnée touchée.
-- =============================================================================
create or replace function public.eigene_mitarbeiter_id()
returns uuid
language sql
stable security definer
set search_path to 'public', 'pg_temp'
as $$
  select p.mitarbeiter_uuid from public.profiles p where p.id = auth.uid()
     and (coalesce(p.aktiv, true)
          or coalesce((select c.value ->> 'inaktiv_ohne_identitaet' from public.app_config c
                        where c.key = 'read_from'), '') <> 'ein')
$$;

create or replace function public.app_state_drole()
returns text
language sql
stable security definer
set search_path to 'public', 'pg_temp'
as $$
  select case when coalesce(p.role, '') = 'mitarbeiter' then null
              else nullif(btrim(coalesce(p.drole, '')), '') end
    from public.profiles p
   where p.id = auth.uid()
     and (coalesce(p.aktiv, true)
          or coalesce((select c.value ->> 'inaktiv_ohne_identitaet' from public.app_config c
                        where c.key = 'read_from'), '') <> 'ein')
   limit 1;
$$;
