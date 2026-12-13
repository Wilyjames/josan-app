-- =============================================================================
-- 20261213630800 · MESURE 327 — Statistiker « Wirtschaftlichkeit jeder aktiven Baustelle aktuell » (clé
-- zwilling:messung_alles_1213). La Wirtschaftlichkeit se calcule à l'écran à chaque ouverture : rien ne garde QUAND elle
-- a été regardée. PLUS PETITE SAISIE : le geste « Wirtschaftlichkeit geprüft » par chantier (public.zwilling_messung_geste,
-- art wirtschaft_geprueft, ref = id du projet), un bouton dans « Mein Regelkreis » du Statistiker.
-- Source des chantiers actifs : state:projekte (non supprimé, non archivé). Chaque chantier actif est rendu avec la date
-- de son dernier geste (« seit ») ; sans geste, sans date (« noch nie geprüft »). La Frist (7 Tage, réglable) se juge à
-- l'écran. Aucun montant lu.
-- ADDITIF : une fonction neuve. Inverse : supabase/rollback/20261213630800_zwilling_messung_wirtschaft_inverse.sql.
-- =============================================================================
create or replace function public.zwilling_messung_q_wirtschaft(p_profil text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_p jsonb;
  v_basis int; v_f jsonb;
begin
  if p_profil is distinct from 'statistiker' or not public.zwilling_messung_darf(p_profil) then
    raise exception 'Nur für die Statistik' using errcode = '42501';
  end if;
  v_p := public.zwilling_messung_kv('state:projekte');
  if v_p is null or jsonb_typeof(v_p) <> 'array' then return null; end if;
  with aktiv as (
    select x ->> 'id' as id, left(coalesce(nullif(btrim(x ->> 'titel'), ''), nullif(btrim(x ->> 'name'), ''), nullif(btrim(x ->> 'kunde'), ''), 'Projekt'), 60) as titel
      from jsonb_array_elements(v_p) x
     where jsonb_typeof(x) = 'object' and coalesce(x ->> 'id', '') ~ '^[A-Za-z0-9_:.#|-]{1,200}$'
       and not public.zwilling_messung_weg(x -> 'geloescht') and not public.zwilling_messung_weg(x -> 'archiviert')
  )
  select count(*), coalesce(jsonb_agg(jsonb_build_object('id', 'wirtschaft:' || a.id,
           'text', a.titel || case when g.am is null then ' · noch nie geprüft' else '' end,
           'seit', g.am, 'geste', 'wirtschaft_geprueft', 'ref', a.id) order by g.am nulls first, a.titel), '[]'::jsonb)
    into v_basis, v_f
    from aktiv a
    left join lateral (select max(m.am) as am from public.zwilling_messung_geste m where m.art = 'wirtschaft_geprueft' and m.ref = a.id) g on true;
  return jsonb_build_object('basis', v_basis, 'faelle', v_f);
end;
$$;
revoke all on function public.zwilling_messung_q_wirtschaft(text) from public, anon, authenticated;
grant execute on function public.zwilling_messung_q_wirtschaft(text) to service_role;
