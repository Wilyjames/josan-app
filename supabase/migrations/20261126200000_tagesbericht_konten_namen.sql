-- =============================================================================
-- 20261126200000 · TAGESBERICHT — LES NOMS DES COMPTES BÜRO POUR LA LEITUNG (M9, point 6).
-- Dans « Tagesberichte · Team » (Stamm, Kalender, Lesen, Cockpit, Vertretungsplan), les noms venaient de
-- dispo_team_konten() (20261106140100), qui rend id, email, drole, aktiv — PAS profiles.name : l'écran montrait un
-- nom tiré de l'adresse. Aucune RPC du module ne rend profiles.name à la leitung (tagesbericht_team : l'adresse ;
-- tagesbericht_dialog_vorname : le prénom seul, pour le fil). Cette RPC, NEUVE et étroite, rend le nom seul.
-- =============================================================================
-- CE QUE CE FICHIER FAIT (rejouable ; AUCUNE table, AUCUNE colonne, AUCUNE donnée ; AUCUN DELETE ni DROP ;
-- AUCUN droit du catalogue role_permissions ; aucune fonction existante touchée) :
--  ① tagesbericht_konten_namen() → jsonb [{ profil_id, name }] :
--     · réservée à la leitung : tagesbericht_konto() = 'leitung' (sonder.vollzugriff, profil actif ; module allumé),
--       sinon 42501 — un compte Büro reçoit 42501, un Mitarbeiter, un compte inactif ou anon aussi (tagesbericht_konto) ;
--     · les SEULS comptes Büro actifs (profiles.role = 'disposition', aktiv vrai) dont le nom est rempli ;
--     · le nom seul, bords coupés (jamais l'adresse, le rôle, le drole ni un autre champ) ; trié par nom puis id.
--     SECURITY DEFINER, search_path '' ; STABLE (lecture seule). EXECUTE : authenticated et service_role, comme les
--     autres RPC de lecture du module ; jamais anon ni PUBLIC.
-- CÔTÉ CLIENT (src/modules/tagesbericht/kontenNamen.js, sous tagesbericht:design seulement) : profiles.name s'il est
-- rendu, sinon le nom d'aujourd'hui (tiré de l'adresse). Clé AUS : la RPC n'est jamais appelée.
-- PAIE : aucun lien (aucune table Lohn, Urlaub, Abwesenheit, Zeitbefund ni Stundenzettel lue).
-- ROLLBACK : supabase/rollback/20261126200000_tagesbericht_konten_namen_inverse.sql (retire la fonction seule).
-- BANC : src/modules/tagesbericht/__tests__/m9-konten-namen-pglite.test.js
-- =============================================================================

create or replace function public.tagesbericht_konten_namen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if public.tagesbericht_konto() <> 'leitung' then
    raise exception 'Keine Berechtigung — nur für die Leitung' using errcode = '42501';
  end if;
  return coalesce((select jsonb_agg(jsonb_build_object('profil_id', p.id, 'name', btrim(p.name)) order by btrim(p.name), p.id)
                     from public.profiles p
                    where p.role = 'disposition'
                      and coalesce(p.aktiv, false)
                      and nullif(btrim(coalesce(p.name, '')), '') is not null), '[]'::jsonb);
end;
$$;
comment on function public.tagesbericht_konten_namen() is
  'Tagesbericht (M9, Punkt 6) : [{profil_id, name}] der aktiven Büro-Konten mit gefülltem profiles.name — nur für die Leitung (tagesbericht_konto() = leitung), sonst 42501.';
revoke all on function public.tagesbericht_konten_namen() from public, anon;
grant execute on function public.tagesbericht_konten_namen() to authenticated, service_role;
