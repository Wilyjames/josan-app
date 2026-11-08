-- =============================================================================
-- !!! NUMÉRO PROVISOIRE (B.sondes, 08.11.2026) — le vrai numéro est demandé à A
-- !!! par B. Ne pas appliquer, ne pas renuméroter soi-même.
-- =============================================================================
-- LAUF 4 · B.sondes · rouge wortlaut-532-k14 ① (relevé par B.rouges) —
-- public._uk_js_berlin_tag DIT SON FUSEAU, SANS CHANGER SA RÉPONSE.
--
-- 20261108250800_waechter_uk_bedarf.sql:132 (ebafaaf3ce, B.k5) écrit
--   return (p::timestamp)::date;
-- pour une date-heure SANS décalage (« 2026-11-08T23:30:00 »). Le motif est
-- celui que K14 interdit (wortlaut-532-k14 ①), mais la ligne n'est pas fausse :
-- elle ne lit pas un INSTANT, elle lit une heure MURALE, que dates.js#dayDate
-- (new Date(chaîne) sans décalage = heure locale du navigateur, Berlin) prend
-- comme heure de Berlin. Son jour est donc sa date, quel que soit le fuseau de
-- la session.
--
-- La forme « (p::timestamptz at time zone 'Europe/Berlin')::date » serait
-- FAUSSE ici : p sans décalage y est lu dans le fuseau de la SESSION (UTC chez
-- Supabase), et 23:30 devient 00:30 du lendemain à Berlin (mesuré en PGlite,
-- session UTC : 2026-11-08T23:30:00 → 2026-11-09, 2026-07-08T23:30:00 → 07-09).
--
-- CE QUI CHANGE, une expression : l'heure murale est dite de Berlin, puis
-- relue à Berlin —
--   ((p::timestamp at time zone 'Europe/Berlin') at time zone 'Europe/Berlin')::date
-- — même jour que (p::timestamp)::date pour toute heure (le saut d'heure de
-- mars ne change pas de jour), et indépendant du fuseau de la session. Les deux
-- autres branches, le contrat (text → date, illisible → null), les droits
-- (revoke de 250800:421, gardés par create or replace) : inchangés.
-- Rejouable : create or replace. Aucune donnée touchée.
-- ROLLBACK : rejouer _uk_js_berlin_tag de 20261108250800.
-- =============================================================================

create or replace function public._uk_js_berlin_tag(p text)
returns date language plpgsql immutable set search_path = '' as $$
begin
  if p is null then return null; end if;
  if p ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then
    return ((p || 'T00:00:00Z')::timestamptz at time zone 'Europe/Berlin')::date;
  elsif p ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}[T ][0-9]{2}:[0-9]{2}(:[0-9]{2}(\.[0-9]+)?)?$' then
    return ((p::timestamp at time zone 'Europe/Berlin') at time zone 'Europe/Berlin')::date;
  elsif p ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}[T ][0-9]{2}:[0-9]{2}(:[0-9]{2}(\.[0-9]+)?)?(Z|[+-][0-9]{2}:?[0-9]{2})$' then
    return (p::timestamptz at time zone 'Europe/Berlin')::date;
  end if;
  return null;
exception when others then return null;
end $$;
revoke execute on function public._uk_js_berlin_tag(text) from public, anon, authenticated, service_role;
