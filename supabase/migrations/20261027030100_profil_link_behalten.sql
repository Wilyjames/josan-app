-- =============================================================================
-- 20261027030100_profil_link_behalten.sql — P1, complément
-- =============================================================================
-- Deux comptes sur une même fiche (mesuré en Production, 27.10.2026 : un cas,
-- un compte connecté, l'autre jamais utilisé). Le propriétaire a tranché : le
-- compte utilisé garde la fiche, le script P1 le lie.
--
-- LE TROU : trg_06_mitarbeiter_link recalculait la cible à chaque
-- UPDATE OF mitarbeiter_id, même quand la valeur ne change pas. Pour le compte
-- lié, profil_mitarbeiter_ziel rend null (l'autre compte vise la même fiche) :
-- réenregistrer le profil avec le même id KV aurait détaché le compte lié.
--
-- LA CORRECTION : id KV inchangé → le lien reste tel quel. Le reste de la
-- règle (migration 20261027001100) ne bouge pas.
--
-- ROLLBACK : rejouer la définition de public.profil_mitarbeiter_link_trg()
--            de 20261027001100_profil_mitarbeiter_verknuepfung.sql.
-- =============================================================================

create or replace function public.profil_mitarbeiter_link_trg()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if tg_op = 'UPDATE' and new.mitarbeiter_uuid is distinct from old.mitarbeiter_uuid then
    return new;   -- posé explicitement dans cette écriture : on le garde
  end if;
  if tg_op = 'UPDATE' and new.mitarbeiter_id is not distinct from old.mitarbeiter_id then
    return new;   -- id KV inchangé : le lien existant reste
  end if;
  if tg_op = 'INSERT' and new.mitarbeiter_uuid is not null then
    return new;
  end if;
  new.mitarbeiter_uuid := public.profil_mitarbeiter_ziel(new.id, new.mitarbeiter_id);
  return new;
end;
$$;
revoke all on function public.profil_mitarbeiter_link_trg() from public, anon, authenticated;
