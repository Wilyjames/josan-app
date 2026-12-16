-- =============================================================================
-- 20261216100100 · FIX-SERVEUR 16.12 (audit 3, A5) — NOTIFICATIONS : L'INDEX DES PRÉFIXES, ET LA PURGE DES LUES (écrite, éteinte).
-- Fiche : docs/schalter/notifications-purge-gelesen-1216.md.
--
-- CONSTAT (revérifié, prod en lecture seule le 16.12) :
--   · notifications : 18 680 lignes, 52 203 seq scans, 529 M lignes lues en scan (≈ une table entière par scan).
--   · La base est en collation en_US.UTF-8 : un `quelle_id like 'material-bestand:%'` ne peut PAS utiliser un btree
--     ordinaire. EXPLAIN (sans ANALYZE) d'un `select n.* … where n.quelle_id like '…:%' and n.zurueckgezogen_am is null`
--     = Seq Scan. Les tâches planifiées (retrait des cloches, dédoublonnage) font ce motif ≈ 70 fois dans les migrations ;
--     les scans suivent leurs minutes (mesuré : +2 à :11, +6 à :13, +9 à :15, …).
--   · Une purge EXISTE déjà (l'audit dit « sans purge » : faux) : s2_aufbewahrung_purgen (tâche mensuelle s2-aufbewahrung)
--     efface toutes les notifications de plus de 6 mois (décision de la propriétaire du 03.11.2026). La table date du
--     02.10 : rien n'a encore 6 mois, d'où « 0 ligne de plus de 180 jours ».
-- CE QUE POSE CETTE MIGRATION :
--   ① index notifications_quelle_muster_idx (quelle_id text_pattern_ops) where quelle_id is not null : les LIKE de préfixe
--      passent par l'index. Sans clé : un index ne change aucun résultat (même lignes, même ordre demandé) ; il ne coûte
--      qu'à l'écriture (≈ 1 Mo). Retour : drop index.
--   ② la purge des notifications LUES de plus de N jours (90 par défaut, jamais moins de 30), par paquets (5 000 au plus
--      par passage), en plus de la règle des 6 mois — clé NEUVE read_from["notifications:purge_gelesen_1216"] = "an",
--      AUS par défaut : la fonction ne lit rien et n'efface rien. Jamais une notification qui porte une Quittung
--      (notification_quittungen : confirmation ou refus motivé — preuve gardée jusqu'aux 6 mois). Une trace au Verlauf
--      (event_log, quelle_key fix1216_notif_purge) si des lignes partent. p_anwenden = false : compte seulement.
--   ③ la tâche planifiée notifications-gelesen-purge (chaque nuit, 03:29) — inerte tant que la clé est AUS.
-- AUCUN DELETE n'est lancé par cette migration. Aucune table de paie lue.
-- ROLLBACK : supabase/rollback/20261216100100_notifications_muster_index_purge_inverse.sql (retire la tâche, la fonction,
-- la clé n'a pas de reste ; retire l'index). Les lignes effacées par une purge allumée ne reviennent pas.
-- BANC : src/modules/notifications/__tests__/notif-purge-1216-pglite.test.js
-- =============================================================================

create index if not exists notifications_quelle_muster_idx on public.notifications (quelle_id text_pattern_ops)
  where quelle_id is not null;
comment on index public.notifications_quelle_muster_idx is
  'FIX-SERVEUR 1216 : LIKE de prefixe sur quelle_id (collation en_US : le btree ordinaire ne sert pas).';

create or replace function public.notifications_purge_gelesen_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'notifications:purge_gelesen_1216' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.notifications_purge_gelesen_an() from public, anon, authenticated;
grant execute on function public.notifications_purge_gelesen_an() to service_role;

create or replace function public.notifications_gelesen_purgen(p_anwenden boolean default true, p_tage int default 90, p_max int default 5000)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_grenze timestamptz;
  v_n bigint := 0;
  v_aus jsonb;
begin
  if not public.notifications_purge_gelesen_an() then
    return jsonb_build_object('an', false);
  end if;
  if p_tage is null or p_tage < 30 or p_max is null or p_max < 1 or p_max > 50000 then
    raise exception 'Ungültige Grenze' using errcode = '22023';
  end if;
  v_grenze := now() - make_interval(days => p_tage);
  if p_anwenden then
    with weg as (
      select n.id from public.notifications n
       where n.gelesen_am is not null and n.gelesen_am < v_grenze and n.created_at < v_grenze
         and not exists (select 1 from public.notification_quittungen q where q.notification_id = n.id)
       order by n.created_at
       limit p_max
    ), d as (
      delete from public.notifications n using weg where n.id = weg.id returning 1)
    select count(*) into v_n from d;
  else
    select count(*) into v_n from public.notifications n
     where n.gelesen_am is not null and n.gelesen_am < v_grenze and n.created_at < v_grenze
       and not exists (select 1 from public.notification_quittungen q where q.notification_id = n.id);
  end if;
  v_aus := jsonb_build_object('an', true, 'angewendet', p_anwenden, 'grenze', v_grenze, 'tage', p_tage, 'notifications', v_n);
  if p_anwenden and v_n > 0 then
    insert into public.event_log (am, typ, domaene, aktion, akteur_name, grund, payload, demo, quelle_key)
    values (now(), 'sicherheit.aufbewahrung', 'system', 'notifications_gelesen_purge', 'Server (FIX-SERVEUR)',
            'Gelesene Benachrichtigungen älter als ' || p_tage || ' Tage', v_aus, false, 'fix1216_notif_purge');
  end if;
  return v_aus;
end;
$$;
revoke all on function public.notifications_gelesen_purgen(boolean, int, int) from public, anon, authenticated, service_role;
comment on function public.notifications_gelesen_purgen(boolean, int, int) is
  'FIX-SERVEUR 1216 (cle notifications:purge_gelesen_1216, AUS = rien) : efface les notifications LUES de plus de p_tage jours (>= 30), sans Quittung, par paquets.';

do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    perform cron.schedule('notifications-gelesen-purge', '29 3 * * *', $job$ select public.notifications_gelesen_purgen() $job$);
  else
    raise notice 'pg_cron absent — job "notifications-gelesen-purge" à activer au staging/prod.';
  end if;
end $$;
