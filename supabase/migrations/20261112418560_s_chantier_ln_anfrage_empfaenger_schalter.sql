-- =============================================================================
-- M1.ba-02 · 12.11.2026 — S-CHANTIER ln-07 : LE MITARBEITER DESTINATAIRE NE VOIT
-- JAMAIS SA DEMANDE DE LN — HINTER DEM SCHALTER read_from["chantier:ln_anfrage_empfaenger"]
-- = "an", STANDARD AUS. Décision du PROPRIÉTAIRE (M2, 13:48Z, bus …msoo) : « le MA
-- destinataire voit SA demande LN, rien d'autre ». Numéro : M1 (NUMEROS.md).
-- =============================================================================
-- CONSTAT (banc ln-rls-16-pglite « CONSTAT ln-07 ») : la policy ln_anfragen_select
--  (20260912160000:802) écrit, dans la sous-requête sur ln_anfrage_empfaenger e,
--    e.anfrage_id = id
--  et `id` s'y résout en e.id : la table des destinataires se compare à ELLE-MÊME.
--  Le Mitarbeiter lit sa ligne de destinataire (1) mais 0 demande. Laissé volontairement
--  au propriétaire par 20261111111000 et 20261111421000 (en-têtes, « même faute »).
-- QUOI :
--  ① chantier_ln_anfrage_empfaenger_an() : read_from["chantier:ln_anfrage_empfaenger"]
--     = "an" (absent = AUS ; rien n'est écrit dans app_config). Motif : chantier_spiegel_fest_an().
--  ② ln_anfragen_select réécrite :
--       authorize('ln.select')
--       OU (AUS et la sous-requête d'AUJOURD'HUI, mot pour mot : e.anfrage_id = e.id)
--       OU (EIN et e.anfrage_id = ln_anfragen.id et e.mitarbeiter_id = eigene_mitarbeiter_id())
--     AUS = exactement aujourd'hui. EIN = le destinataire lit SA demande, et seulement celles
--     où il est destinataire ; ln.select inchangé.
-- DROITS : AUS ne change RIEN. EIN ÉLARGIT une lecture (décision du propriétaire) : le
--  Mitarbeiter lit les lignes de ln_anfragen dont il est destinataire. Aucune écriture,
--  aucune autre policy (ln_anfragen_schreiben, ln_anfrage_empfaenger_* : inchangées).
-- SPERRE : drop/create policy = courte ACCESS EXCLUSIVE sur ln_anfragen. Aucune donnée.
-- REJOUABLE : create or replace ; drop policy if exists + create policy.
-- EINSCHALTEN / ZURÜCK : docs/schalter/chantier-ln-anfrage-empfaenger.md
-- ROLLBACK : la policy de 20260912160000:802 (using authorize('ln.select') or exists
--  (… e.anfrage_id = id and e.mitarbeiter_id = eigene_mitarbeiter_id())), puis
--  drop function if exists public.chantier_ln_anfrage_empfaenger_an().
-- BANC : src/__tests__/m2-s-chantier/ln-anfrage-empfaenger-pglite.test.js ; ln-07 retourné
--  dans ln-rls-16-pglite.test.js.
-- =============================================================================
create or replace function public.chantier_ln_anfrage_empfaenger_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'chantier:ln_anfrage_empfaenger' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.chantier_ln_anfrage_empfaenger_an() from public, anon;
grant execute on function public.chantier_ln_anfrage_empfaenger_an() to authenticated, service_role;

drop policy if exists ln_anfragen_select on public.ln_anfragen;
create policy ln_anfragen_select on public.ln_anfragen
  for select to authenticated
  using (
    (select public.authorize('ln.select'))
    -- AUS : la sous-requête d'aujourd'hui, à l'identique (e.anfrage_id = e.id)
    or (not (select public.chantier_ln_anfrage_empfaenger_an())
        and exists (select 1 from public.ln_anfrage_empfaenger e
                     where e.anfrage_id = e.id
                       and e.mitarbeiter_id = (select public.eigene_mitarbeiter_id())))
    -- EIN : le destinataire lit SA demande
    or ((select public.chantier_ln_anfrage_empfaenger_an())
        and exists (select 1 from public.ln_anfrage_empfaenger e
                     where e.anfrage_id = ln_anfragen.id
                       and e.mitarbeiter_id = (select public.eigene_mitarbeiter_id())))
  );
