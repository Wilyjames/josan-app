-- =============================================================================
-- C2-KONZEPT-RECHTE (23.12.2026) — PLANSPIEL EN DIRECT : CE QUE LE PROFIL NE VOIT PAS, DIT PAR LA BASE.
-- =============================================================================
-- LE DÉFAUT : une table que la RLS refuse ne rend pas d'erreur, elle rend ZÉRO ligne. La page dirait « 0 Stunden » à un profil qui
--   n'a pas le droit de lire les heures. Aucune règle n'est recopiée ici : la base compare ce que l'appelant voit à ce qui existe.
-- ① planspiel_lese_sicht_1223(tables, clés) : SECURITY INVOKER, lecture seule, comptes du bureau. Par table ET par clé, un seul mot :
--     offen = tout est visible · teil = une partie · zu = des lignes existent, aucune n'est visible · leer = la table est vraiment vide ·
--     tuer  = aucun compte ne lit cette table directement (il faut sa fonction) · unbekannt = pas jugé (table absente, vue, erreur).
--   Clés (app_state) : le verdict de la porte de lecture de l'app elle-même (kv_tabellen_lesen), sans la valeur.
-- ② planspiel_zeilen_vergleich_1223(table, visibles) : SECURITY DEFINER, rend un mot, jamais un nombre ni une ligne. Jugé exactement
--   jusqu'à 2000 lignes ; au-delà, une table visible est dite « offen » (la part cachée d'une grande table n'est pas cherchée).
-- Aucune table, aucune donnée, aucun droit changé. Idempotente. INVERSE : supabase/rollback/20261222152000_planspiel_lese_sicht_1223_inverse.sql
-- =============================================================================

-- ⓪ un compte ACTIF du bureau ? (app_state_drole seule laisse passer un compte désactivé tant que inaktiv_ohne_identitaet n'est pas « ein »)
create or replace function public.planspiel_buero_aktiv_1223()
returns boolean language sql stable security definer set search_path = '' as $$
  select public.app_state_drole() is not null and exists (select 1 from public.profiles p where p.id = auth.uid() and coalesce(p.aktiv, true))
$$;
revoke all on function public.planspiel_buero_aktiv_1223() from public, anon, authenticated;

create or replace function public.planspiel_zeilen_vergleich_1223(p_tabelle text, p_sichtbar integer)
returns text language plpgsql stable security definer set search_path = '' as $$
declare
  v_oid oid;
  v_art "char";
  v_da  integer;
begin
  if not public.planspiel_buero_aktiv_1223() then return null; end if;
  if p_tabelle is null or p_tabelle !~ '^[a-z][a-z0-9_]{0,62}$' then return 'unbekannt'; end if;
  select c.oid, c.relkind into v_oid, v_art from pg_catalog.pg_class c
   where c.relnamespace = 'public'::regnamespace and c.relname = p_tabelle;
  if v_oid is null or v_art not in ('r', 'p') then return 'unbekannt'; end if;
  if not pg_catalog.has_table_privilege('authenticated', v_oid, 'SELECT') then return 'tuer'; end if;
  execute pg_catalog.format('select count(*)::int from (select 1 from public.%I limit 2001) x', p_tabelle) into v_da;
  return case when v_da = 0 then 'leer'
              when coalesce(p_sichtbar, 0) = 0 then 'zu'
              when v_da > 2000 or p_sichtbar >= v_da then 'offen'
              else 'teil' end;
end
$$;
revoke all on function public.planspiel_zeilen_vergleich_1223(text, integer) from public, anon;
grant execute on function public.planspiel_zeilen_vergleich_1223(text, integer) to authenticated;

-- ③ parmi ces clés, celles qui existent et que ce compte ne lit pas : la porte dit « absente » quand la PART d'un compte est vide.
create or replace function public.planspiel_schluessel_zu_1223(p_schluessel text[])
returns text[] language sql stable security definer set search_path = '' as $$
  select coalesce(array_agg(a.key order by a.key), '{}'::text[]) from public.app_state a
   where public.planspiel_buero_aktiv_1223() and a.key = any (p_schluessel) and not public.app_state_lesbar(a.key)
$$;
revoke all on function public.planspiel_schluessel_zu_1223(text[]) from public, anon;
grant execute on function public.planspiel_schluessel_zu_1223(text[]) to authenticated;

create or replace function public.planspiel_lese_sicht_1223(p_tabellen text[], p_schluessel text[] default '{}'::text[])
returns jsonb language plpgsql stable security invoker set search_path = '' as $$
declare
  v_t   text;
  v_n   integer;
  v_wort text;
  v_tab jsonb := '{}'::jsonb;
  v_key jsonb := '{}'::jsonb;
  v_zu  text[];
begin
  if public.planspiel_zeilen_vergleich_1223('app_config', 0) is null then   -- le compagnon ne répond qu'à un compte actif du bureau
    raise exception 'Nur für das Büro' using errcode = '42501';
  end if;
  if coalesce(cardinality(p_tabellen), 0) > 200 or coalesce(cardinality(p_schluessel), 0) > 200 then
    raise exception 'Zu viele Tabellen oder Schlüssel' using errcode = '22023';
  end if;
  foreach v_t in array coalesce(p_tabellen, '{}'::text[]) loop
    continue when v_t is null;
    v_wort := public.planspiel_zeilen_vergleich_1223(v_t, 0);   -- leer, tuer, unbekannt : rien à compter
    if v_wort = 'zu' then
      begin
        execute format('select count(*)::int from (select 1 from public.%I limit 2001) x', v_t) into v_n;
        v_wort := public.planspiel_zeilen_vergleich_1223(v_t, v_n);
      exception
        when insufficient_privilege then v_wort := 'zu';
        when query_canceled then raise;
        when others then v_wort := 'unbekannt';
      end;
    end if;
    v_tab := v_tab || jsonb_build_object(v_t, v_wort);
  end loop;
  if coalesce(cardinality(p_schluessel), 0) > 0 then
    v_zu := public.planspiel_schluessel_zu_1223(p_schluessel);
    -- une clé refusée n'est pas dans la réponse de la porte ; « eigen » = la part de ce compte
    select coalesce(jsonb_object_agg(s.k, case when r.key is null then 'zu' when r.da is false then case when s.k = any (v_zu) then 'zu' else 'leer' end when r.quelle = 'eigen' then 'teil' else 'offen' end), '{}'::jsonb)
      into v_key
      from (select distinct k from unnest(p_schluessel) k where k is not null) s
      left join (select l.key, l.da, l.quelle   -- la porte prend au plus 60 clés à la fois
                   from (select array_agg(x.k) ks from (select k, (row_number() over (order by k) - 1) / 50 g from (select distinct k from unnest(p_schluessel) k where k is not null) d) x group by x.g) t
                   cross join lateral public.kv_tabellen_lesen(t.ks) l) r on r.key = s.k;
  end if;
  return jsonb_build_object('tabellen', v_tab, 'schluessel', v_key);
end
$$;
revoke all on function public.planspiel_lese_sicht_1223(text[], text[]) from public, anon;
grant execute on function public.planspiel_lese_sicht_1223(text[], text[]) to authenticated;
comment on function public.planspiel_lese_sicht_1223(text[], text[]) is
  'Planspiel im Direktbetrieb (1223): je Tabelle und Schlüssel, ob das Profil alles, einen Teil oder nichts sieht. Nur Wörter, keine Zeile, keine Zahl.';
