-- =============================================================================
-- W2 STUFE D — file:* ET foto:* AUSSI DANS SUPABASE STORAGE (bucket privé
-- `kv-dateien`), COUPÉ PAR DÉFAUT.
-- =============================================================================
-- CE QUI EST LU DANS LE CODE (27.10.2026). Les binaires vivent dans app_state :
-- `file:<id>` ({ name, type, data: dataURL, sha256 }, lib/files.js saveFile ;
-- aussi ln/, dateien/, demo/) et `foto:<id>` (le portrait, une dataURL ;
-- `foto:d:<email>` pour un accès Disposition). Leur RLS est celle de toute
-- clé de app_state (20260813120000, 20260902180000, 20261016090000,
-- 20261016091000) :
--   · LIRE   : app_state_lesbar(key)    — pour file:/foto: le repli « true »
--     aujourd'hui, ou la matrice de lecture si une clé y est armée ;
--   · ÉCRIRE : app_state_schreibbar(key) (insert ET update) ;
--   · EFFACER : aucune policy DELETE — on « efface » en écrivant JSON null.
--   · anon : rien. Le préfixe `demo:` se juge comme la clé nue
--     (app_state_grundschluessel).
--
-- CE QUI CHANGE.
--  · le bucket PRIVÉ `kv-dateien` (JSON seulement, 8 Mo par objet : une
--    dataURL plafonne à 3,4 Mo, files.js prepFile) ;
--  · le nom d'un objet EST la clé KV (`file:<id>`, `foto:<id>`,
--    `demo:file:<id>`…) : les policies le jugent par LES MÊMES fonctions que
--    app_state — kv_dateien_lesbar / kv_dateien_schreibbar ci-dessous, qui
--    n'ajoutent que la garde « c'est bien une clé file:/foto: » ;
--  · select / insert / update pour `authenticated`, PAS de delete (comme
--    app_state : l'effacement d'une pièce, Art. 17, dépose `wert: null`) ;
--    rien pour anon. service_role (script d'übernahme) passe outre la RLS.
--  · l'application n'y écrit que si app_config.read_from.dateien vaut
--    `dual` ou `storage` (lib/dateienSpeicher.js) : défaut `kv`, INCHANGÉE.
--  · sans schéma `storage` (banc PGlite, base nue), seules les deux
--    fonctions naissent ; bucket et policies attendent le vrai Storage.
--
-- ROLLBACK :
--   drop policy if exists kv_dateien_lesen on storage.objects;
--   drop policy if exists kv_dateien_einfuegen on storage.objects;
--   drop policy if exists kv_dateien_aendern on storage.objects;
--   (le bucket et ses objets restent : ils ne sont pas lus tant que
--    read_from.dateien <> 'storage' ; les vider est une décision à part)
--   drop function if exists public.kv_dateien_lesbar(text);
--   drop function if exists public.kv_dateien_schreibbar(text);
-- =============================================================================

create or replace function public.kv_dateien_lesbar(p_name text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select coalesce(p_name ~ '^(demo:)?(file|foto):', false) and public.app_state_lesbar(p_name);
$$;
comment on function public.kv_dateien_lesbar(text) is
  'W2 Stufe D : un objet du bucket kv-dateien se lit comme la clé app_state du même nom (app_state_lesbar), et seulement pour file:/foto:.';

create or replace function public.kv_dateien_schreibbar(p_name text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select coalesce(p_name ~ '^(demo:)?(file|foto):', false) and public.app_state_schreibbar(p_name);
$$;
comment on function public.kv_dateien_schreibbar(text) is
  'W2 Stufe D : un objet du bucket kv-dateien s''écrit comme la clé app_state du même nom (app_state_schreibbar), et seulement pour file:/foto:.';

revoke all on function public.kv_dateien_lesbar(text) from public, anon;
revoke all on function public.kv_dateien_schreibbar(text) from public, anon;
grant execute on function public.kv_dateien_lesbar(text) to authenticated, service_role;
grant execute on function public.kv_dateien_schreibbar(text) to authenticated, service_role;

do $$
begin
  if to_regclass('storage.buckets') is null or to_regclass('storage.objects') is null then
    raise notice 'kv-dateien : pas de schéma storage ici, bucket et policies non posés';
    return;
  end if;

  insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('kv-dateien', 'kv-dateien', false, 8388608, array['application/json'])
  on conflict (id) do update
    set public = false, file_size_limit = excluded.file_size_limit,
        allowed_mime_types = excluded.allowed_mime_types;

  execute 'drop policy if exists kv_dateien_lesen on storage.objects';
  execute $p$create policy kv_dateien_lesen on storage.objects for select to authenticated
             using (bucket_id = 'kv-dateien' and public.kv_dateien_lesbar(name))$p$;
  execute 'drop policy if exists kv_dateien_einfuegen on storage.objects';
  execute $p$create policy kv_dateien_einfuegen on storage.objects for insert to authenticated
             with check (bucket_id = 'kv-dateien' and public.kv_dateien_schreibbar(name))$p$;
  execute 'drop policy if exists kv_dateien_aendern on storage.objects';
  execute $p$create policy kv_dateien_aendern on storage.objects for update to authenticated
             using (bucket_id = 'kv-dateien' and public.kv_dateien_schreibbar(name))
             with check (bucket_id = 'kv-dateien' and public.kv_dateien_schreibbar(name))$p$;
end $$;
