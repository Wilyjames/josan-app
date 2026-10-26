-- =============================================================================
-- PLAN KV, ÉTAPE 12a — state:conf2 → wochen_bestaetigungen + schicht_bestaetigungen
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 26.10.2026) : state:conf2 = 110 Ko,
-- 90 entrées « <semaine>_<nom> » → { gedeckt, schichten, ts }, 375 versions
-- depuis le 22.10. Les deux tables existent depuis le 12.09
-- (20260912140000, « une ligne = la réponse d'un homme sur une Schicht »,
-- RLS plan.select / ist_eigener_name) et portent 0 ligne.
--
-- LE MIROIR NE RÉÉCRIT PAS LA CORRESPONDANCE : il rappelle
-- uebernahme_bestaetigungen() (20260912140000 §16.3), la reprise idempotente
-- (on conflict) déjà relue qui sait lire state:conf ET state:conf2, résoudre
-- la semaine (plan_wochen) et l'homme (namens_schluessel). Une seule règle de
-- correspondance, pas deux qui divergeraient.
-- Ce que la reprise ne fait pas, le miroir ne le fait pas non plus : elle
-- n'efface rien. La parité le dit (`ueberzaehlig`) au lieu de le cacher.
--
-- ROLLBACK :
--   drop trigger if exists trg_95_kvs_bestaetigungen on public.app_state;
--   delete from public.kv_spiegel_quellen where domaene = 'bestaetigungen';
--   drop function if exists public.kvs_bestaetigungen_paritaet();
--   drop function if exists public.kvs_bestaetigungen(text, text, bigint, text);
-- =============================================================================

create or replace function public.kvs_bestaetigungen(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_n int;
begin
  if p_neu is null then return jsonb_build_object('geschrieben', 0); end if;
  v_n := public.uebernahme_bestaetigungen();
  return jsonb_build_object('geschrieben', v_n);
end;
$$;
revoke all on function public.kvs_bestaetigungen(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_bestaetigungen_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with kv as (
    select split_part(e.eintrag_id, '_', 1) tag,
           public.namens_schluessel(substring(e.eintrag_id from length(split_part(e.eintrag_id, '_', 1)) + 2)) nk
      from public.app_state a, public.kv_eintraege(a.value, 'objekt') e
     where a.key = 'state:conf2' and public.kv_lesbar(a.value, 'objekt') and jsonb_typeof(e.daten) = 'object'
  ), t as (select woche_tag, namens_schluessel from public.wochen_bestaetigungen)
  select jsonb_build_object(
    'unlesbar', (select count(*) from public.app_state a where a.key = 'state:conf2' and not public.kv_lesbar(a.value, 'objekt')),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.woche_tag = kv.tag and t.namens_schluessel = kv.nk)),
    'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv where kv.tag = t.woche_tag and kv.nk = t.namens_schluessel)),
    'schicht_antworten', (select count(*) from public.schicht_bestaetigungen),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'bestaetigungen' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_bestaetigungen_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('bestaetigungen', 'state:conf2', false, 'kvs_bestaetigungen', 'kvs_bestaetigungen_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

drop trigger if exists trg_95_kvs_bestaetigungen on public.app_state;
create trigger trg_95_kvs_bestaetigungen
  after insert or update on public.app_state
  for each row when (new.key in ('state:conf2', 'state:conf'))
  execute function public.kv_spiegel_trg('bestaetigungen');
