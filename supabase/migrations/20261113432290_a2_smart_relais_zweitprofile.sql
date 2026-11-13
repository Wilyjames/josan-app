-- =============================================================================
-- M2.a2-sql (13.11.2026) — FAUTE-A2-sql-05 : LE RELAIS SMART CONNAÎT AUSSI LES
-- PROFILS SECONDAIRES (profiles.droles).
--
-- Constat (audit docs/AUDIT-1113/sql.md, banc rouge sur la prod) : le profil de
-- l'appelant était `drole` seul (smart_relais_mein_profil). Un compte qui tient
-- le profil destinataire dans `droles` reçoit la cloche « dispo:<profil> »
-- (glocke_adressen ajoute droles : 20261029180800 l.17-20 et l.54-56, « les
-- droles sont des droits déjà donnés »), mais sa réponse était refusée (42501),
-- erreur avalée par le client (src/modules/smart/relaisRepository.js:50) : la
-- question restait « wartet », et sa Lage ne lui montrait pas ces questions.
--
-- Ce fichier REMPLACE smart_relais_beantworten(text, text) et smart_relais_lage()
-- (dernière définition 20261112420300, jamais réécrite) : l'appelant est jugé
-- sur drole + droles, par la nouvelle aide smart_relais_meine_profile().
-- smart_relais_stellen et smart_relais_mein_profil restent telles quelles
-- (la question part toujours au nom du profil principal).
-- Aucun droit retiré. Tout reste derrière read_from["smart.staffelstab_lage"]
-- = "ein" (AUS par défaut) : les deux RPC refusent (42501) quand il est AUS,
-- comme avant.
--
-- Rejouable : create or replace, revoke/grant idempotents.
-- ROLLBACK : rejouer les deux fonctions de 20261112420300.
-- =============================================================================

create or replace function public.smart_relais_meine_profile()
returns text[]
language plpgsql
stable security definer
set search_path to ''
as $$
declare
  ich uuid := auth.uid();
  prs text[];
begin
  if not public.smart_staffelstab_lage_an() then
    raise exception 'smart.staffelstab_lage ist aus' using errcode = '42501';
  end if;
  select array(
           select distinct d
             from unnest(array[case when p.role = 'mitarbeiter' then 'mitarbeiter'
                                    else nullif(btrim(coalesce(p.drole, '')), '') end]
                         || coalesce(p.droles, '{}'::text[])) as t(d)
            where nullif(btrim(coalesce(d, '')), '') is not null)
    into prs
    from public.profiles p where p.id = ich and coalesce(p.aktiv, false);
  if ich is null or coalesce(cardinality(prs), 0) = 0 then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  return prs;
end
$$;
revoke all on function public.smart_relais_meine_profile() from public, anon, authenticated;

create or replace function public.smart_relais_beantworten(p_id text, p_antwort text)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $$
declare
  prs text[] := public.smart_relais_meine_profile();
  ich uuid := auth.uid();
  rid text := btrim(coalesce(p_id, ''));
  an  text := btrim(coalesce(p_antwort, ''));
  n   int;
begin
  if char_length(an) not between 1 and 2000 then
    raise exception 'Antwort fehlt' using errcode = '22023';
  end if;
  if not exists (select 1 from public.smart_relais r where r.id = rid) then
    raise exception 'Unbekannter Relais' using errcode = '22023';
  end if;
  if not exists (select 1 from public.smart_relais r where r.id = rid and r.an_profil = any (prs)) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  update public.smart_relais r set antwort = an, beantwortet_am = now(), beantwortet_von = ich
   where r.id = rid and r.an_profil = any (prs) and r.beantwortet_am is null;
  get diagnostics n = row_count;
  return jsonb_build_object('id', rid, 'beantwortet', n);
end
$$;
revoke all on function public.smart_relais_beantworten(text, text) from public, anon;
grant execute on function public.smart_relais_beantworten(text, text) to authenticated;

create or replace function public.smart_relais_lage()
returns jsonb
language plpgsql
stable security definer
set search_path to ''
as $$
declare
  prs text[] := public.smart_relais_meine_profile();
  ich uuid := auth.uid();
begin
  return jsonb_build_object(
    'wartet', coalesce((
      select jsonb_agg(jsonb_build_object('id', r.id, 'von_profil', r.von_profil, 'frage', r.frage, 'angelegt_am', r.angelegt_am)
                       order by r.angelegt_am, r.id)
        from public.smart_relais r where r.an_profil = any (prs) and r.beantwortet_am is null), '[]'::jsonb),
    'meine', coalesce((
      select jsonb_agg(x.o order by x.angelegt_am desc, x.id)
        from (select r.id, r.angelegt_am,
                     jsonb_build_object('id', r.id, 'an_profil', r.an_profil, 'frage', r.frage, 'angelegt_am', r.angelegt_am,
                                        'antwort', r.antwort, 'beantwortet_am', r.beantwortet_am) as o
                from public.smart_relais r where r.von_konto = ich
               order by r.angelegt_am desc, r.id limit 20) x), '[]'::jsonb));
end
$$;
revoke all on function public.smart_relais_lage() from public, anon;
grant execute on function public.smart_relais_lage() to authenticated;
