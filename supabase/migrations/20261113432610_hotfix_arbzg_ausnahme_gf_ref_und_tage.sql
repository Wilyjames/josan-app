-- =============================================================================
-- HOTFIX ArbZG GF (13.11.2026, ordre M4 …ld01) — L'EXCEPTION DE LA
-- GESCHÄFTSFÜHRUNG, ENREGISTRÉE PAR LA RÉFÉRENCE DU PLAN ET LUE PAR LA PORTE.
-- Extension de 20261112402110 et 20261112402180 (JAMAIS réécrites).
--
--  ① arbzg_ausnahme_setzen_ref(p_ma_ref text, …) : le droit sonder.arbzg_ausnahme
--    d'abord (42501, avant toute lecture). Puis : le plan porte l'id de
--    app:stammdaten (KV), pas l'uuid de public.mitarbeiter. Le pont est
--    mitarbeiter.source_key (20260912170000 l.111), puis id::text. La
--    fonction trouve la personne et appelle arbzg_ausnahme_setzen telle
--    quelle : mêmes contrôles (interrupteur planung:arbzg_streng, droit
--    sonder.arbzg_ausnahme, motif écrit, base légale), même trace.
--    Personne introuvable ou ambiguë : refus (22023), rien n'est écrit.
--  ② arbzg_ausnahmen_tage(p_von, p_bis) : la porte du CLIENT (arbzgSchreiben.js)
--    doit savoir quels (personne, jour) sont couverts, quand un Dispo SANS le
--    droit écrit la semaine (la table ne lui est pas lisible, 402180 ③). La
--    lecture est ÉTROITE : la référence et le jour, ni le motif, ni la base,
--    ni l'auteur. Réservée à qui écrit le plan (schreiben.plan) ou porte
--    sonder.arbzg_ausnahme ; 90 jours au plus par appel.
--
-- Rien n'est retiré, aucune ligne effacée. REVOKE EXECUTE FROM public, anon.
-- Rejouable : create or replace.
-- ROLLBACK : drop function public.arbzg_ausnahme_setzen_ref(text, date, text, text);
--            drop function public.arbzg_ausnahmen_tage(date, date);
-- =============================================================================

-- ① l'enregistrement par la référence du plan ---------------------------------
create or replace function public.arbzg_ausnahme_setzen_ref(p_ma_ref text, p_datum date, p_grund text, p_rechtsgrundlage text)
returns uuid
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare r text := btrim(coalesce(p_ma_ref, '')); ids uuid[];
begin
  -- Le droit AVANT toute lecture de mitarbeiter (relecture A.mig …ld2n) : sans lui,
  -- aucun compte ne peut tester l'existence d'une référence (22023 contre 42501).
  if not coalesce(public.hat_recht('sonder.arbzg_ausnahme'), false) then
    raise exception 'Eine ArbZG-Ausnahme kann nur die Geschäftsführung setzen (sonder.arbzg_ausnahme).' using errcode = '42501';
  end if;
  if r = '' then
    raise exception 'Eine Ausnahme braucht die Person.' using errcode = '22023';
  end if;
  select array_agg(m.id) into ids from public.mitarbeiter m
   where m.source_key = r and m.deleted_at is null;
  if coalesce(array_length(ids, 1), 0) = 0 then
    select array_agg(m.id) into ids from public.mitarbeiter m
     where m.id::text = r and m.deleted_at is null;
  end if;
  if coalesce(array_length(ids, 1), 0) <> 1 then
    raise exception 'Person für die Ausnahme nicht gefunden.' using errcode = '22023';
  end if;
  return public.arbzg_ausnahme_setzen(ids[1], p_datum, p_grund, p_rechtsgrundlage);
end $$;
revoke all on function public.arbzg_ausnahme_setzen_ref(text, date, text, text) from public, anon;
grant execute on function public.arbzg_ausnahme_setzen_ref(text, date, text, text) to authenticated;

-- ② la lecture étroite pour la porte du client --------------------------------
create or replace function public.arbzg_ausnahmen_tage(p_von date, p_bis date)
returns table (ma_ref text, datum date)
language plpgsql stable security definer
set search_path = public, pg_temp
as $$
begin
  if not (coalesce(public.hat_recht('schreiben.plan'), false)
          or coalesce(public.hat_recht('sonder.arbzg_ausnahme'), false)) then
    raise exception 'Keine Berechtigung.' using errcode = '42501';
  end if;
  if p_von is null or p_bis is null or p_bis < p_von or p_bis - p_von > 90 then
    raise exception 'Zeitraum ungültig (höchstens 90 Tage).' using errcode = '22023';
  end if;
  return query
    select distinct coalesce(nullif(m.source_key, ''), m.id::text), a.datum
      from public.arbzg_ausnahmen a
      join public.mitarbeiter m on m.id = a.mitarbeiter_id
     where a.datum between p_von and p_bis;
end $$;
revoke all on function public.arbzg_ausnahmen_tage(date, date) from public, anon;
grant execute on function public.arbzg_ausnahmen_tage(date, date) to authenticated;
