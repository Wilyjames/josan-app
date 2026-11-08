-- =============================================================================
-- W4 « RLS-Lesen » (27.10.2026) — LE REGISTRE public.dateien SUIT LES RÈGLES
-- DE LECTURE DES FICHIERS
-- =============================================================================
-- BEFUND (question de la Rechte-Einheit, 27.10) : public.dateien recopie
-- chaque file:* du KV AVEC son contenu (source_key = 'file:<id>', inhalt ;
-- 20260912200000:880-905) — AU, documents médicaux, fichiers de paie compris.
-- La policy dateien_select (20260717200000:285) = « créé par moi » ou
-- dateien.select : les règles des fichiers (app_state_datei_urteil, #lohndateien ;
-- app_state_datei_gesundheit, #gesundheitsdateien) n'y valent pas. Halter
-- d'aujourd'hui : administrator, GF, teamleiter, kraftstoff, fuhrpark,
-- verwaltung, ln_manager.
--
-- LE GESTE : une ligne se lit encore comme avant (créée par moi, ou
-- dateien.select) ET :
--  · une ligne venue du KV (source_key) seulement si app_state_lesbar(source_key)
--    — exactement la règle du fichier, avec ses interrupteurs (paie armée en
--    040500, santé en 040800 / Release 3.2) ;
--  · une ligne sans source KV classée 'au' : son auteur, ou le droit de la
--    ligne #gesundheitsdateien quand elle est armée.
-- Aucun nom de rôle : la règle vient de la matrice et des droits nommés.
-- ROLLBACK : drop policy dateien_select on public.dateien ; create policy
--   dateien_select on public.dateien for select to authenticated using
--   (created_by = (select auth.uid()) or (select public.authorize('dateien.select')));
-- =============================================================================

create or replace function public.dateien_register_lesbar(p_source text, p_klassifikation text, p_autor uuid)
returns boolean
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_perm text;
  v_an   boolean;
begin
  if auth.uid() is null then return false; end if;
  if p_autor is not null and p_autor = auth.uid() then return true; end if;
  if nullif(p_source, '') is not null then
    return coalesce(public.app_state_lesbar(p_source), false);
  end if;
  if coalesce(p_klassifikation, '') = 'au' then
    select m.permission, m.scharf into v_perm, v_an from public.app_state_lesematrix m
     where m.grundschluessel = '#gesundheitsdateien';
    if coalesce(v_an, false) then
      return coalesce(public.app_state_lese_recht(v_perm), false);
    end if;
  end if;
  return true;
end;
$$;
revoke all on function public.dateien_register_lesbar(text, text, uuid) from public, anon;
grant execute on function public.dateien_register_lesbar(text, text, uuid) to authenticated, service_role;
comment on function public.dateien_register_lesbar(text, text, uuid) is
  'W4 27.10.2026 : une ligne du registre dateien suit la regle de lecture de son fichier (app_state_lesbar(source_key)) ; une AU sans source : son auteur, ou le droit de #gesundheitsdateien armee.';

drop policy if exists dateien_select on public.dateien;
create policy dateien_select on public.dateien
  for select to authenticated
  using (
    (created_by = (select auth.uid()) or (select public.authorize('dateien.select')))
    and public.dateien_register_lesbar(source_key, klassifikation, created_by)
  );
