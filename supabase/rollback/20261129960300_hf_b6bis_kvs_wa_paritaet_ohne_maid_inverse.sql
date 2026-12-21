-- =============================================================================
-- JAMAIS JOUÉ D'OFFICE.
-- INVERSE de 20261129960300_hf_b6bis_kvs_wa_paritaet_ohne_maid.sql — M9, 30.11.2026 : seulement sur décision,
-- après la pose (la parité recompterait alors chaque clé « <tag>#<maId> » en « fehlt »).
-- Rend public.kvs_wa_paritaet() À L'IDENTIQUE de 20261027010700 (corps recopié octet pour octet, revoke
-- compris). Aucune donnée touchée.
-- =============================================================================

create or replace function public.kvs_wa_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with s as (select '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb as spec),
  q as (select a.value from public.app_state a where a.key = 'state:wa'),
  kv as (
    select e.eintrag_id, e.daten
      from q, s, public.kv4_teile(q.value, s.spec) e
     where public.kv4_lesbar(q.value, s.spec)
  ), t as (select woche_tag || '_' || name_schluessel as kv_id, daten
             from public.wochenplan_versand where daten is not null)
  select jsonb_build_object(
    'unlesbar', (select count(*) from q, s where not public.kv4_lesbar(q.value, s.spec)),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'andere_quelle', (select count(*) from public.wochenplan_versand where daten is null),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.kv_id = kv.eintrag_id)),
    'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv where kv.eintrag_id = t.kv_id)),
    'abweichend', (select count(*) from kv join t on t.kv_id = kv.eintrag_id where t.daten is distinct from kv.daten),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'wa' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_wa_paritaet() from public, anon, authenticated;
