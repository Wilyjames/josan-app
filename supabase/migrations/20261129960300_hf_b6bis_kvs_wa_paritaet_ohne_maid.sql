-- =============================================================================
-- 20261129960300 · HOTFIX 30.11.2026 — B6bis (4/4) : LA PARITÉ kvs_wa_paritaet NE COMPTE PLUS LES CLÉS
--   « <tag>#<maId> » DE state:wa. M9, sur décision de la coordination (lot B6bis-2, ①).
-- =============================================================================
-- CONSTAT (même banc que 20261129960200) : la parité lit state:wa entière ; chaque clé « <tag>#<maId> » (que le
--   miroir ne pose pas, 960200) comptait en « fehlt » — la parité n'était plus jamais juste après un envoi —, et
--   l'erreur de miroir qu'une telle clé laissait avant 960200 comptait en « fehler_24h ».
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée ; aucune table ; signature, SECURITY DEFINER, search_path,
--   volatilité et droits inchangés) :
--   public.kvs_wa_paritaet() : sa DERNIÈRE définition (20261027010700, la seule) À L'IDENTIQUE, plus le filtre
--   (lignes marquées « 960300 B6bis ») : l'entrée « kv » écarte les ids « <tag>#… » (^[^_#]+#), donc ni « kv »,
--   ni « fehlt », ni « abweichend » ne les comptent ; « fehler_24h » écarte l'erreur dont l'empreinte
--   (kv_spiegel_fehler.eintrag = left(md5(id), 12), celle de kvs_wa) est celle d'une clé « # » de state:wa.
-- CE QUI NE CHANGE PAS : les clés par nom ; « unlesbar », « tabelle », « andere_quelle », « ueberzaehlig » ;
--   toute autre erreur de miroir (elle compte comme avant) ; les droits.
-- INVERSE (JAMAIS JOUÉ D'OFFICE) : supabase/rollback/20261129960300_hf_b6bis_kvs_wa_paritaet_ohne_maid_inverse.sql
--   (le corps de 20261027010700, octet pour octet).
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
       and e.eintrag_id !~ '^[^_#]+#'   -- 960300 B6bis : la clé « <tag>#<maId> » n'est pas un envoi par nom (kvs_wa 960200 ne la mirrore pas)
  ), rauten as (   -- 960300 B6bis : l'empreinte (kv_spiegel_fehler.eintrag) des clés « <tag>#<maId> » de state:wa
    select left(md5(e.eintrag_id), 12) as eintrag
      from q, s, public.kv4_teile(q.value, s.spec) e
     where public.kv4_lesbar(q.value, s.spec) and e.eintrag_id ~ '^[^_#]+#'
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
                    where f.domaene = 'wa' and f.am > now() - interval '24 hours'
                      and not exists (select 1 from rauten r where r.eintrag = f.eintrag)))   -- 960300 B6bis : l'erreur d'une clé « # » (avant 960200) ne compte pas
$$;
revoke all on function public.kvs_wa_paritaet() from public, anon, authenticated;

