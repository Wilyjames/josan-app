-- =============================================================================
-- EXT-32 · 28.10.2026 · Audit 26.10 P08 — LES NOMS DES PIÈCES SANS LEURS OCTETS.
--
-- POURQUOI. `dateiNamen` (src/lib/files.js) ne veut que `name` de chaque
-- `file:<id>`, mais `getViele` rapatrie la valeur entière : la data URL du PDF
-- ou de la photo (jusqu'à 3,4 Mo par pièce) traverse le réseau pour un nom.
--
-- CE QUE FAIT app_state_datei_meta(p_keys) : pour les clés `file:%` demandées
-- (200 au plus), elle rend key, name, type, la longueur de la data URL et le
-- sha256 posé au dépôt. Le serveur lit la valeur, le réseau ne porte que ces
-- quelques champs.
--
-- LES DROITS NE BOUGENT PAS. SECURITY INVOKER : le SELECT sur app_state passe
-- par la RLS de la table (app_state_lesbar), exactement comme un GET de la
-- même clé. Une clé que l'appelant ne lit pas n'est pas rendue. Le client lit
-- alors cette clé pièce par pièce, comme avant, et le refus reste le même.
-- Aucune écriture.
--
-- Rejouable : create or replace, revoke/grant explicites.
--
-- ROLLBACK :
--   drop function if exists public.app_state_datei_meta(text[]);
--   (le client retombe seul sur la lecture groupée de W2 : PGRST202)
-- =============================================================================

create or replace function public.app_state_datei_meta(p_keys text[])
returns table (key text, name text, typ text, groesse bigint, sha256 text)
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
  select s.key,
         j.wert ->> 'name',
         j.wert ->> 'type',
         length(j.wert ->> 'data')::bigint,
         j.wert ->> 'sha256'
    from public.app_state s
   cross join lateral (select s.value::jsonb as wert) j
   where s.key = any ((coalesce(p_keys, '{}'::text[]))[1:200])
     and s.key like 'file:%'
     and s.value is not null
     and jsonb_typeof(j.wert) = 'object';
$$;

comment on function public.app_state_datei_meta(text[]) is
  'EXT-32 (28.10.2026, audit P08) : métadonnées des pièces file:% (name, type, longueur, sha256) sans les octets. '
  'SECURITY INVOKER : la RLS de app_state (app_state_lesbar) décide, comme pour un GET. 200 clés au plus.';

revoke all on function public.app_state_datei_meta(text[]) from public, anon;
grant execute on function public.app_state_datei_meta(text[]) to authenticated, service_role;
