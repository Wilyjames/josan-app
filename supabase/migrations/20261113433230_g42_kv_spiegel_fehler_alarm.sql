-- 20261113433230 · D5 alarme kv_spiegel_fehler · RENUMÉROTÉE par A.mig (14.11.2026, train 41, décision M4 Q1) : ex-20261111429920 (source @0e8d0888bb, corps md5 3ba54d44).
-- Corps TEL QUEL ci-dessous, seul cet en-tête est ajouté. Le numéro ancien n'a jamais été posé.
-- =============================================================================
-- K4 G42 (AUDIT-1111, docs/AUDIT-1111/serveur.md:85) — KV_SPIEGEL_FEHLER SANS ALARME.
-- =============================================================================
-- LE CONSTAT : les miroirs KV → tables (kv_spiegel_trg, kv4_spiegeln, kvs_*,
--  kv_lese_form_trg, kv_spiegel_angleichen) écrivent leurs échecs dans
--  public.kv_spiegel_fehler (domaine, clé, version, sqlstate ; jamais la valeur).
--  Aucune tâche cron, aucune edge, aucun écran ne la lit : une ligne de miroir
--  perdue (23514 hors liste, 23502 NULL…) reste invisible. MINEURE (exploitation).
--
-- LE CANAL : la cloche du serveur (public.notifications), exactement comme les
--  avis que le serveur émet déjà seul (dokumente_ablauf_pruefen,
--  ks_beleg_mahnungen_fuehren) : une ligne par profil de
--  glocke_empfaenger('dispo:chefin'), upsert sur (empfaenger_id, quelle_id).
--  `dispo:chefin` : l'adresse que l'app donne déjà aux incidents de DONNÉE
--  (src/lib/backup.js, restauration / sauvegarde / tableaux remis à zéro) ;
--  `dispo:master` ne s'adresse pas (doctrine n°59), l'Administrator est atteint
--  par glocke_empfaenger (drole master) comme pour toute adresse dispo:*. La
--  cloche porte ensuite le push (chaîne push existante), sans rien de neuf.
--  Le planificateur : pg_cron, comme la Wächter-Uhr et g6-event-log-pflege.
--  On ne greffe PAS waechter_uhr_ticken() : son interrupteur `aktiv` appartient
--  au Deploy et à la passation des familles de cloches ; l'alarme a le sien.
--
-- CE QUE FAIT CETTE MIGRATION :
--  ① kv_spiegel_fehler_alarm_stand : UNE ligne, la mémoire du dernier passage
--     (letzte_id = plus grand id déjà annoncé). Aucune table de pointeurs
--     générique n'existe dans le schéma ; celle-ci est minimale. Posée au
--     max(id) actuel : l'historique n'est pas re-sonné (la requête de volume de
--     la fiche le montre à A).
--  ② kv_spiegel_fehler_alarm() : SECURITY DEFINER, search_path '', exécutable
--     par PERSONNE (cron seul). Interrupteur read_from["kv.spiegel_fehler_alarm"]
--     = 'ein' ; sinon « aus » et AUCUNE écriture. EIN : compte les lignes
--     id > letzte_id ; s'il y en a, UNE alarme agrégée (quelle_id
--     kv-spiegel-fehler:<dernier id>) : nombre, première/dernière heure (Berlin),
--     domaines et sqlstates avec leurs nombres. Jamais `meldung` (le message
--     Postgres peut citer la ligne refusée), jamais `eintrag`. Puis avance
--     letzte_id. Un passage sans nouvelle ligne n'écrit aucune cloche.
--     Si la table a été vidée (sortie d'usine : max(id) < letzte_id), la
--     mémoire repart de 0.
--  ③ pg_cron 'kv-spiegel-fehler-alarm' toutes les heures (minute 17) ; PGlite
--     n'a pas pg_cron : NOTICE.
--
-- CE QU'ELLE NE FAIT PAS : aucune ligne de kv_spiegel_fehler n'est supprimée ni
--  modifiée ; aucun droit sur une table existante ne change ; aucun déclencheur
--  sur app_state ; AUS (défaut) = mot pour mot aujourd'hui (aucune cloche).
--
-- INTERRUPTEUR : docs/schalter/kv-spiegel-fehler-alarm.md
-- ROLLBACK :
--   update public.app_config set value = value - 'kv.spiegel_fehler_alarm' where key = 'read_from';
--   select cron.unschedule('kv-spiegel-fehler-alarm');
--   drop function if exists public.kv_spiegel_fehler_alarm();
--   delete from public.tabellen_klassen where tabelle = 'kv_spiegel_fehler_alarm_stand';
--   drop table if exists public.kv_spiegel_fehler_alarm_stand;
-- Rejouable : create if not exists / on conflict do nothing / create or replace.
-- Banc : src/__tests__/zero-g42-1111/kv-spiegel-fehler-alarm-pglite.test.js
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create table if not exists public.kv_spiegel_fehler_alarm_stand (
  id                  int primary key default 1 check (id = 1),
  letzte_id           bigint not null default 0,
  letzter_lauf        timestamptz,
  letzte_alarm_am     timestamptz,
  letzte_alarm_quelle text,
  letzte_anzahl       int
);
comment on table public.kv_spiegel_fehler_alarm_stand is
  'G42 (AUDIT-1111) : mémoire du dernier passage de kv_spiegel_fehler_alarm() — le plus grand id de kv_spiegel_fehler déjà annoncé. Une seule ligne, aucune donnée de personne.';

insert into public.kv_spiegel_fehler_alarm_stand (id, letzte_id)
select 1, coalesce((select max(f.id) from public.kv_spiegel_fehler f), 0)
on conflict (id) do nothing;

alter table public.kv_spiegel_fehler_alarm_stand enable row level security;
revoke all on public.kv_spiegel_fehler_alarm_stand from public, anon, authenticated, service_role;

insert into public.tabellen_klassen (tabelle, klasse, begruendung)
values ('kv_spiegel_fehler_alarm_stand', 'system',
        'G42 (AUDIT-1111) : le pointeur de l alarme des miroirs KV (dernier id annonce). Pur fonctionnement, il se vide avec kv_spiegel_fehler.')
on conflict (tabelle) do nothing;

-- ② ---------------------------------------------------------------------------
create or replace function public.kv_spiegel_fehler_alarm()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  st       public.kv_spiegel_fehler_alarm_stand%rowtype;
  v_max    bigint;
  v_von    bigint;
  v_n      int;
  v_erst   timestamptz;
  v_letzt  timestamptz;
  v_dom    text;
  v_sql    text;
  v_quelle text;
  v_text   text;
  v_e      uuid;
  v_glocken int := 0;
begin
  if coalesce((select c.value ->> 'kv.spiegel_fehler_alarm'
                 from public.app_config c where c.key = 'read_from'), '') <> 'ein' then
    return pg_catalog.jsonb_build_object('ergebnis', 'aus');
  end if;

  insert into public.kv_spiegel_fehler_alarm_stand (id, letzte_id) values (1, 0)
  on conflict (id) do nothing;
  select * into st from public.kv_spiegel_fehler_alarm_stand where id = 1 for update;

  v_max := coalesce((select max(f.id) from public.kv_spiegel_fehler f), 0);
  v_von := case when v_max < st.letzte_id then 0 else st.letzte_id end;   -- table vidée : on repart de 0

  select count(*)::int, min(f.am), max(f.am)
    into v_n, v_erst, v_letzt
    from public.kv_spiegel_fehler f
   where f.id > v_von and f.id <= v_max;

  if v_n = 0 then
    update public.kv_spiegel_fehler_alarm_stand
       set letzter_lauf = now(), letzte_id = v_max
     where id = 1;
    return pg_catalog.jsonb_build_object('ergebnis', 'still', 'neu', 0);
  end if;

  select pg_catalog.string_agg(d.domaene || ' ×' || d.n, ', ' order by d.n desc, d.domaene)
    into v_dom
    from (select f.domaene, count(*) as n
            from public.kv_spiegel_fehler f
           where f.id > v_von and f.id <= v_max
           group by f.domaene
           order by count(*) desc, f.domaene
           limit 5) d;
  select pg_catalog.string_agg(s.sqlstate || ' ×' || s.n, ', ' order by s.n desc, s.sqlstate)
    into v_sql
    from (select coalesce(f.sqlstate, '?') as sqlstate, count(*) as n
            from public.kv_spiegel_fehler f
           where f.id > v_von and f.id <= v_max
           group by 1
           order by count(*) desc, 1
           limit 5) s;

  v_quelle := 'kv-spiegel-fehler:' || v_max;
  v_text := v_n || ' Fehler zwischen '
         || pg_catalog.to_char(v_erst at time zone 'Europe/Berlin', 'DD.MM.YYYY HH24:MI') || ' und '
         || pg_catalog.to_char(v_letzt at time zone 'Europe/Berlin', 'DD.MM.YYYY HH24:MI')
         || '. Bereiche: ' || coalesce(v_dom, '?')
         || '. Codes: ' || coalesce(v_sql, '?') || '.';

  for v_e in select e from public.glocke_empfaenger('dispo:chefin') e loop
    insert into public.notifications as n
      (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, absender_id)
    values (v_e, 'dispo:chefin', 'kv_spiegel_fehler', 'wichtig'::public.notification_prioritaet,
            'KV-Spiegel: ' || v_n || ' Fehler', pg_catalog.left(v_text, 500),
            '{"view":"diagnose"}'::jsonb, v_quelle, null)
    on conflict (empfaenger_id, quelle_id) where quelle_id is not null do nothing;
    if found then v_glocken := v_glocken + 1; end if;
  end loop;

  update public.kv_spiegel_fehler_alarm_stand
     set letzte_id = v_max, letzter_lauf = now(), letzte_alarm_am = now(),
         letzte_alarm_quelle = v_quelle, letzte_anzahl = v_n
   where id = 1;

  return pg_catalog.jsonb_build_object('ergebnis', 'alarm', 'neu', v_n, 'quelle', v_quelle,
    'erste', v_erst, 'letzte', v_letzt, 'glocken', v_glocken);
end $$;

comment on function public.kv_spiegel_fehler_alarm() is
  'G42 (AUDIT-1111) : read_from["kv.spiegel_fehler_alarm"]=''ein'' → une cloche agrégée (dispo:chefin) pour les nouvelles lignes de kv_spiegel_fehler depuis le dernier passage (nombre, heures, domaines, sqlstates ; jamais la valeur ni le message). Sinon « aus », aucune écriture. Ne supprime rien.';
revoke execute on function public.kv_spiegel_fehler_alarm() from public, anon, authenticated, service_role;

-- ③ ---------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    perform cron.schedule('kv-spiegel-fehler-alarm', '17 * * * *',
      $job$ select public.kv_spiegel_fehler_alarm() $job$);
  else
    raise notice 'pg_cron absent — job "kv-spiegel-fehler-alarm" à activer au staging/prod.';
  end if;
end $$;
