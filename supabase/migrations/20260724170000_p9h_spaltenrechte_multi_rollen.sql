-- =============================================================================
-- 20260724170000_p9h_spaltenrechte_multi_rollen.sql — droits COLONNE et
-- multi-profils (24.07).
-- =============================================================================
-- Suite de P9g (authorize() multi-rôles). Il restait un contrôle qui ne
-- regardait QUE le rôle principal : pruefe_spalten_rechte(), le trigger qui
-- décide, colonne par colonne, ce qu'un rôle a le droit de MODIFIER dans le
-- planning (plan_spalten_rechte, §3.2.3).
--
-- Conséquence avec un compte multi-profils (droles[], P8) : un compte
-- [lohn, einsatzleiter] basculé sur « Einsatzleitung » se serait vu REFUSER
-- l'écriture des colonnes du plan — le trigger ne voyait que 'lohn'. Erreur
-- « Rolle »lohn« darf die Plan-Spalte »status« nicht ändern » alors que le
-- compte en a parfaitement le droit. Invisible tant que le planning écrit
-- dans le KV ; bloquant dès que les tables deviennent le chemin d'écriture.
--
-- Correctif : spalte_erlaubt() accepte la permission si l'UN QUELCONQUE des
-- rôles du compte (claim user_roles, sinon user_role) l'accorde — même règle
-- que authorize(). La signature (p_rolle, p_spalte) est CONSERVÉE : les
-- appels existants de spalte_pruefen() restent valides, p_rolle sert de
-- repli pour les jetons émis avant P9g.
-- =============================================================================

create or replace function public.spalte_erlaubt(p_rolle text, p_spalte text)
returns boolean
language sql
stable
security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.plan_spalten_rechte r
    where r.spalte = p_spalte
      and r.darf_schreiben
      and (
        r.rolle::text = p_rolle                      -- repli : jeton mono-rôle
        or r.rolle::text = any (public.jwt_rollen()) -- tous les profils du compte
      )
  )
$$;

grant execute on function public.spalte_erlaubt(text, text) to authenticated, service_role;

-- Message d'erreur : nommer TOUS les profils examinés, sinon le diagnostic
-- envoie sur une fausse piste (« mon compte a pourtant le droit »).
create or replace function public.spalte_pruefen(p_rolle text, p_spalte text, p_geaendert boolean)
returns void
language plpgsql
stable
security definer set search_path = public, pg_temp
as $$
declare
  v_alle text;
begin
  if p_geaendert and not public.spalte_erlaubt(p_rolle, p_spalte) then
    v_alle := coalesce(array_to_string(public.jwt_rollen(), ', '), '');
    if v_alle = '' then v_alle := coalesce(p_rolle, '—'); end if;
    raise exception 'Profile »%« dürfen die Plan-Spalte »%« nicht ändern (plan_spalten_rechte)', v_alle, p_spalte
      using errcode = '42501';
  end if;
end $$;

grant execute on function public.spalte_pruefen(text, text, boolean) to authenticated, service_role;
