-- =============================================================================
-- M2.fautes-serveur · 12.11.2026 — 57014 (statement timeout) de rpc/dokumente_ketten_der_ids :
-- le correctif MINIMAL (proposé par M2.chef-serveur-2, ordre M2). Numéro : réserve M2, à confirmer par A.mig.
-- =============================================================================
-- PROD (lectures M2, 16:40Z) : state:dokumente 6,4 Mo, 638 têtes, chemin des têtes pris ;
-- pg_stat_statements : moyenne 2570 ms, max 7954 ms ; un 57014 à 15:51:12Z (session Mitarbeiter).
-- CAUSE : dans dokumente_ketten_der_ids (20261103171000), pour une session MA restreinte,
--   select … from unnest(v_wurzel) w where w = any (public.dokumente_ma_wurzeln(<toutes les têtes>, false))
-- réévalue dokumente_ma_wurzeln (STABLE) pour CHAQUE racine demandée. Or chaque appel juge toutes
-- les fiches (cellules, périodes, et beteiligt avec namensschluessel par élément) : N racines = N
-- fois le travail entier. Même chose sur le chemin du blob.
-- CORRECTIF : v_ma := dokumente_ma_wurzeln(…) UNE fois, puis le même filtre sur v_ma ; et rien du
-- tout s'il n'y a aucune racine (le résultat était déjà vide). Le RÉSULTAT EST IDENTIQUE : même
-- argument, fonction STABLE dans la même requête, même ordre de unnest. Aucun droit, aucune lecture,
-- aucune donnée ne changent ; pas d'interrupteur (ordre M2 : aucun comportement ne change).
-- Seul le corps de dokumente_ketten_der_ids est redéfini, sur celui de 20261103171000 mot pour mot,
-- à ces trois endroits près (v_ma, et les deux appels).
-- Banc : src/__tests__/m2-ketten-500-1112/ketten-einmal-pglite.test.js (égalité, compte d'appels, coût).
-- ROLLBACK : rejouer dokumente_ketten_der_ids de 20261103171000.
-- =============================================================================

create or replace function public.dokumente_ketten_der_ids(p_ids text[])
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_ganz   boolean := public.app_state_lesbar('state:dokumente');
  v_liste  jsonb;
  v_ver    bigint;
  v_am     timestamptz;
  v_laenge bigint;
  v_wurzel text[];
  v_out    jsonb;
  v_ma     text[];   -- 431340 : les racines de la session MA, calculées UNE fois
begin
  if not v_ganz and not public.dokumente_ma_eingeschraenkt() then return null; end if;
  -- LOT B : Kopf-Zeilen + kv_zeilen, wenn beide Stände DIESE Version tragen
  select a.version, a.updated_at, octet_length(a.value) into v_ver, v_am, v_laenge
    from public.app_state a where a.key = 'state:dokumente' and a.value is not null;
  if not found then return null; end if;
  if public.dokumente_kopf_je_fiche('state:dokumente', v_ver, v_am, v_laenge) is not null
     and exists (select 1 from public.dokumente_zeilen_stand z
                  where z.key = 'state:dokumente' and z.version = v_ver and z.am is not distinct from v_am and z.laenge = v_laenge) then
    select coalesce(array_agg(distinct k.wurzel), '{}'::text[]) into v_wurzel
      from public.dokumente_kopf_zeile k
     where k.key = 'state:dokumente' and k.id = any (coalesce(p_ids, '{}'::text[]));
    if not v_ganz and cardinality(v_wurzel) > 0 then
      -- 431340 : UNE fois (avant : une fois par racine, la fonction STABLE étant réévaluée par ligne de unnest)
      v_ma := public.dokumente_ma_wurzeln(
               (select coalesce(jsonb_agg(k.kopf order by k.pos), '[]'::jsonb)
                  from public.dokumente_kopf_zeile k where k.key = 'state:dokumente'), false);
      select coalesce(array_agg(w), '{}'::text[]) into v_wurzel
        from unnest(v_wurzel) w
       where w = any (v_ma);
    end if;
    v_out := public.dokumente_ketten_zeilen_intern(v_wurzel);
    if v_out is not null then
      return jsonb_build_object('liste', v_out, 'version', v_ver, 'am', v_am);
    end if;
  end if;
  -- der Weg von 20261101566000, Wort für Wort
  select a.value::jsonb, a.version, a.updated_at into v_liste, v_ver, v_am
    from public.app_state a where a.key = 'state:dokumente' and a.value is not null;
  if not found then return null; end if;
  if jsonb_typeof(v_liste) <> 'array' then
    return jsonb_build_object('liste', '[]'::jsonb, 'version', v_ver, 'am', v_am);
  end if;
  select coalesce(array_agg(distinct coalesce(nullif(d.x ->> 'wurzel', ''), d.x ->> 'id')), '{}'::text[]) into v_wurzel
    from jsonb_array_elements(v_liste) d(x)
   where jsonb_typeof(d.x) = 'object' and d.x ->> 'id' = any (coalesce(p_ids, '{}'::text[]));
  if not v_ganz and cardinality(v_wurzel) > 0 then
    v_ma := public.dokumente_ma_wurzeln(v_liste, false);   -- 431340 : UNE fois
    select coalesce(array_agg(w), '{}'::text[]) into v_wurzel
      from unnest(v_wurzel) w where w = any (v_ma);
  end if;
  return jsonb_build_object(
    'liste', coalesce((
      select jsonb_agg(d.dok order by d.n)
        from jsonb_array_elements(v_liste) with ordinality d(dok, n)
       where jsonb_typeof(d.dok) = 'object'
         and coalesce(nullif(d.dok ->> 'wurzel', ''), d.dok ->> 'id') = any (v_wurzel)), '[]'::jsonb),
    'version', v_ver,
    'am', v_am);
end;
$$;
revoke all on function public.dokumente_ketten_der_ids(text[]) from public, anon;
grant execute on function public.dokumente_ketten_der_ids(text[]) to authenticated, service_role;
