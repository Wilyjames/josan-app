-- =============================================================================
-- PLAN KV, ÉTAPE 3 — la cloche peut cesser d'écrire state:notifv2
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 26.10.2026) : read_from.notifications =
-- tables ; la table notifications porte 1 840 lignes ; state:notifv2 (272 Ko,
-- 807 avis) est pourtant réécrit 5 638 fois depuis le 22.10 — la façade
-- (modules/notifications/repository.js) écrit la table PUIS une copie au KV,
-- « pour le temps réel des autres navigateurs et les lecteurs directs ».
--
-- Le temps réel de la table existe déjà (data/realtimeTabellen.js). Restent
-- les lecteurs qui ne peuvent pas lire la table sous sa RLS (chacun n'y voit
-- que SES lignes) : l'émetteur qui se relit (meldungenVomTyp, les sentinelles)
-- et le Postfach général de l'Administrator (postfachUnion). Cette migration
-- leur donne une porte :
--  · glocke_meldungen(p_typen) : un avis par quelle_id, non retiré, sous LA
--    MÊME RÈGLE que la clé du KV (app_state_lesbar('state:notifv2')) — on ne
--    lit pas plus qu'avant ;
--  · glocke_kv_paritaet() : KV ↔ table, comptes seulement (service).
-- L'interrupteur est côté client (backendFlag.kvAus) : read_from
-- 'notifications:kv' = 'aus'. Absent = l'écriture au KV continue, comme
-- aujourd'hui.
--
-- ROLLBACK :
--   drop function if exists public.glocke_kv_paritaet();
--   drop function if exists public.glocke_meldungen(text[]);
-- =============================================================================

create or replace function public.glocke_meldungen(p_typen text[] default null)
returns table (
  id uuid, quelle_id text, an text, typ text, prioritaet text, titel text, text text,
  ziel jsonb, deadline timestamptz, daten jsonb, created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null then
    raise exception 'Nicht angemeldet' using errcode = '28000';
  end if;
  if not public.app_state_lesbar('state:notifv2') then
    return;
  end if;
  return query
    select distinct on (n.quelle_id)
           n.id, n.quelle_id, n.an, n.typ, n.prioritaet::text, n.titel, n.text,
           n.ziel, n.deadline, n.daten, n.created_at
      from public.notifications n
     where n.quelle_id is not null
       and n.zurueckgezogen_am is null
       and n.typ <> 'push_probe'
       and (p_typen is null or n.typ = any (p_typen))
     order by n.quelle_id, n.created_at desc, n.id;
end;
$$;
revoke all on function public.glocke_meldungen(text[]) from public, anon;
grant execute on function public.glocke_meldungen(text[]) to authenticated, service_role;

create or replace function public.glocke_kv_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with kv as (
    select e.eintrag_id
      from public.app_state a, public.kv_eintraege(a.value, 'liste') e
     where a.key = 'state:notifv2' and public.kv_lesbar(a.value, 'liste')
  ), t as (
    select distinct quelle_id from public.notifications
     where quelle_id is not null and zurueckgezogen_am is null and typ <> 'push_probe'
  )
  select jsonb_build_object(
    'unlesbar', (select count(*) from public.app_state a where a.key = 'state:notifv2' and not public.kv_lesbar(a.value, 'liste')),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'nur_kv', (select count(*) from kv where not exists (select 1 from t where t.quelle_id = kv.eintrag_id)),
    'nur_tabelle', (select count(*) from t where not exists (select 1 from kv where kv.eintrag_id = t.quelle_id)))
$$;
revoke all on function public.glocke_kv_paritaet() from public, anon, authenticated;
