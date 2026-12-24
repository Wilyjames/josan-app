-- =============================================================================
-- 20261220700400 · SRV2-SCHNELL (24.12.2026, compte 4) — LE JOURNAL DES LECTURES (concept §16.5) : LE FICHIER QUI MANQUAIT.
-- DÉJÀ EN PRODUCTION (empreintes lues le 24.12.) : ce fichier ne sert qu'à une base neuve, pour qu'elle soit pareille. Rien à y poser.
-- CONSTAT : ce texte a été posé depuis docs/plan-1217/compte3/besoins/concept-v2-sicht-audit-1220.sql, sans jamais entrer dans supabase/migrations.
-- CE QU'IL POSE : ce texte, sans un mot changé.
--   Après lui, la classe de la table neuve (garde ①), si aucune n'est dite.
-- GARDE : là où il est déjà posé (production), rien n'est exécuté : des migrations plus récentes ont pu compléter ces fonctions.
-- INVERSE : supabase/rollback/20261220700400_v2_sicht_audit_1220_inverse.sql
-- BANC : src/__tests__/srv2-schnell2-1223/basis-wie-produktion.test.js
-- =============================================================================
do $einmal$
begin
  if to_regprocedure('public.v2_sicht_audit_lesen(integer)') is not null then raise notice '% : schon da, nichts zu tun', 'public.v2_sicht_audit_lesen(integer)'; return; end if;
  execute $srv2$
-- ============================================================
--  BESOIN COORD2 · concept:v2_sicht_audit_1220 (n°105, lot 17, compte 3, 20.12.2026) — concept §16.5 : le journal des lectures.
--  ÉCRIT SEULEMENT : jamais posé par le lot (aucun fichier dans supabase/). Inverse : concept-v2-sicht-audit-1220_inverse.sql.
--  Banc PGlite : src/modules/v2/propagation/__tests__/sicht-audit-1220-pglite.test.js.
--  ① table public.v2_sicht_audit : profil_id (= auth.uid(), posé par le SERVEUR, jamais reçu du client), was (empreinte fnv64 de
--    ce qui a été lu, 16 caractères hexadécimaux), geste, kanal, am. AUCUNE colonne de nom, de rôle, de contenu, de motif, de montant.
--    RLS active, aucun droit de table pour le client (lecture et écriture par RPC seulement).
--  ② v2_sicht_audit_schreiben(p_eintraege jsonb) : compte connecté et actif ; clé concept:v2_sicht_audit_1220 « an » dans
--    app_config.read_from (sinon 55000 : clé remise à « aus » = plus rien n'est écrit) ; au plus 50 lignes par appel ; une ligne
--    mal formée → 22023, rien n'est écrit.
--  ③ v2_sicht_audit_lesen(p_tage int) : droit sonder.vollzugriff (Geschäftsführung, Administrator) ; 1 à 90 jours ; rend des
--    lignes { profil_id, was, geste, kanal, am } — l'identifiant de profil seulement, jamais un nom.
--  ④ CONSERVATION 2 MOIS (décision du Chef, 20.12.2026 22:37Z) : v2_sicht_audit_purgen(p_anwenden boolean default true,
--    p_max int default 5000) efface les lignes dont am < now() - 2 mois, par paquets (5 000 au plus par passage) ; p_anwenden = false :
--    compte seulement. Une trace au Verlauf (event_log, quelle_key v2_sicht_audit_purge ; des nombres seulement, jamais un profil)
--    si des lignes partent. Tâche planifiée « v2-sicht-audit-purge » chaque nuit à 03:41 UTC, posée seulement si pg_cron est là.
--    MÉCANISME REPRIS de supabase/migrations/20261216100100_notifications_muster_index_purge.sql (notifications_gelesen_purgen :
--    p_anwenden, paquets, trace event_log, cron.schedule gardé par pg_extension) ; la règle de 6 mois (s2_aufbewahrung_purgen) n'est
--    pas touchée. La purge ne dépend PAS de la clé : clé remise à « aus », ce qui reste du journal part quand même après 2 mois.
--  Seul DELETE : la purge ④, sur public.v2_sicht_audit seulement. Aucun DROP, aucune paie.
-- ============================================================

create table if not exists public.v2_sicht_audit (
  id        bigint generated always as identity primary key,
  profil_id uuid not null,
  was       text not null check (was ~ '^[0-9a-f]{16}$'),
  geste     text not null check (geste in ('dossier_gelesen', 'verdikt_gelesen', 'export', 'assistent')),
  kanal     text not null check (kanal in ('ansicht', 'export', 'assistent')),
  am        timestamptz not null default now()
);
comment on table public.v2_sicht_audit is '§16.5 (1220) : journal des lectures. Identifiant de profil seulement (jamais un nom). Nur über RPC.';
create index if not exists v2_sicht_audit_am_idx on public.v2_sicht_audit (am);
alter table public.v2_sicht_audit enable row level security;
revoke all on table public.v2_sicht_audit from public, anon, authenticated;

create or replace function public.v2_sicht_audit_schreiben(p_eintraege jsonb)
returns integer language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
  n int;
begin
  if ich is null or not exists (select 1 from public.profiles p where p.id = ich and coalesce(p.aktiv, true)) then
    raise exception 'Nicht angemeldet' using errcode = '42501';
  end if;
  if coalesce((select value ->> 'concept:v2_sicht_audit_1220' from public.app_config where key = 'read_from'), '') <> 'an' then
    raise exception 'Lesejournal ausgeschaltet' using errcode = '55000';
  end if;
  if jsonb_typeof(p_eintraege) is distinct from 'array' or jsonb_array_length(p_eintraege) > 50 then
    raise exception 'Höchstens 50 Einträge' using errcode = '22023';
  end if;
  if exists (select 1 from jsonb_array_elements(p_eintraege) e
              where jsonb_typeof(e) is distinct from 'object'
                 or coalesce(e ->> 'was', '') !~ '^[0-9a-f]{16}$'
                 or coalesce(e ->> 'geste', '') not in ('dossier_gelesen', 'verdikt_gelesen', 'export', 'assistent')
                 or coalesce(e ->> 'kanal', '') not in ('ansicht', 'export', 'assistent')) then
    raise exception 'Eintrag ungültig' using errcode = '22023';
  end if;
  insert into public.v2_sicht_audit (profil_id, was, geste, kanal)
  select ich, e ->> 'was', e ->> 'geste', e ->> 'kanal' from jsonb_array_elements(p_eintraege) e;
  get diagnostics n = row_count;
  return n;
end;
$$;
revoke all on function public.v2_sicht_audit_schreiben(jsonb) from public, anon;
grant execute on function public.v2_sicht_audit_schreiben(jsonb) to authenticated, service_role;

create or replace function public.v2_sicht_audit_lesen(p_tage integer default 7)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null or not public.hat_recht('sonder.vollzugriff') then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if p_tage is null or p_tage < 1 or p_tage > 90 then
    raise exception 'Zeitraum 1 bis 90 Tage' using errcode = '22023';
  end if;
  return coalesce((select jsonb_agg(jsonb_build_object('profil_id', a.profil_id, 'was', a.was, 'geste', a.geste, 'kanal', a.kanal, 'am', a.am) order by a.am desc, a.id desc)
                     from public.v2_sicht_audit a where a.am > now() - make_interval(days => p_tage)), '[]'::jsonb);
end;
$$;
revoke all on function public.v2_sicht_audit_lesen(integer) from public, anon;
grant execute on function public.v2_sicht_audit_lesen(integer) to authenticated, service_role;

-- ④ conservation 2 mois (décision du Chef 20.12.2026)
create or replace function public.v2_sicht_audit_purgen(p_anwenden boolean default true, p_max integer default 5000)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_grenze timestamptz := now() - make_interval(months => 2);
  v_n bigint := 0;
  v_aus jsonb;
begin
  if p_max is null or p_max < 1 or p_max > 50000 then
    raise exception 'Ungültige Grenze' using errcode = '22023';
  end if;
  if p_anwenden then
    with weg as (
      select a.id from public.v2_sicht_audit a where a.am < v_grenze order by a.am, a.id limit p_max
    ), d as (
      delete from public.v2_sicht_audit a using weg where a.id = weg.id returning 1)
    select count(*) into v_n from d;
  else
    select count(*) into v_n from public.v2_sicht_audit a where a.am < v_grenze;
  end if;
  v_aus := jsonb_build_object('angewendet', p_anwenden, 'grenze', v_grenze, 'monate', 2, 'zeilen', v_n);
  if p_anwenden and v_n > 0 then
    insert into public.event_log (am, typ, domaene, aktion, akteur_name, grund, payload, demo, quelle_key)
    values (now(), 'sicherheit.aufbewahrung', 'system', 'v2_sicht_audit_purge', 'Server (V2)',
            'Lesejournal: Aufbewahrung 2 Monate (Entscheid Chef 20.12.2026)', v_aus, false, 'v2_sicht_audit_purge');
  end if;
  return v_aus;
end;
$$;
revoke all on function public.v2_sicht_audit_purgen(boolean, integer) from public, anon, authenticated, service_role;
comment on function public.v2_sicht_audit_purgen(boolean, integer) is
  '§16.5 (1220) : efface les lignes du journal des lectures de plus de 2 mois (décision du Chef 20.12.2026), par paquets.';

do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    perform cron.schedule('v2-sicht-audit-purge', '41 3 * * *', $job$ select public.v2_sicht_audit_purgen() $job$);
  else
    raise notice 'pg_cron absent — job "v2-sicht-audit-purge" à activer au staging/prod.';
  end if;
end $$;
$srv2$;
end
$einmal$;
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('v2_sicht_audit', 'betrieb', 'V2 (20.12.2026) : im Betrieb erfasst, wird mit ihm geleert.', null, 0)
on conflict (tabelle) do nothing;
