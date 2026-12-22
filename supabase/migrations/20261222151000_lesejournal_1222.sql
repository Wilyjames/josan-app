-- =============================================================================
-- C2-KONZEPT-RECHTE P2 (22.12.2026) — concept V2 §16.5 : LE JOURNAL DES LECTURES SENSIBLES (qui a ouvert quoi, et quand).
-- Clé serveur read_from["concept:v2_lesejournal_1222"] ; seul « an » allume. AUS : rien ne s'écrit ni ne se lit (55000).
-- =============================================================================
-- DÉJÀ LÀ (20.12, posé en prod hors de supabase/) : public.v2_sicht_audit, une empreinte par dossier V2 lu, effacée après 2 mois
--   (décision du Chef du 20.12). Il ne dit pas QUOI (une empreinte) et ne couvre qu'un écran. CE FICHIER N'Y TOUCHE PAS ; la lecture
--   ci-dessous le montre aussi, s'il existe.
-- ① v2_lesejournal : compte (auth.uid(), posé par le serveur), heure, écran, sorte et empreinte de la chose ouverte. Des contraintes
--    de forme empêchent d'y écrire un nom, un texte ou un montant. RLS fermée : tout passe par les RPC.
-- ② v2_lesejournal_schreiben(lignes) : compte actif ; au plus 50 lignes ; `vor` = il y a combien de secondes (envoi retardé).
-- ③ v2_lesejournal_lesen(jours, compte, max) : sonder.vollzugriff (Geschäftsführung, Administrator).
-- ④ CONSERVATION RÉGLABLE, AUCUN EFFACEMENT PAR DÉFAUT : app_config.key = 'v2_lesejournal' → {"monate": n}. Absent ou null : rien
--    n'est jamais effacé. v2_lesejournal_aufbewahrung_setzen(mois | null) : sonder.vollzugriff, trace au Verlauf. La tâche de nuit
--    (03:47 UTC, si pg_cron est là) n'efface que si un humain a posé une durée.
-- Idempotente. INVERSE : supabase/rollback/20261222151000_lesejournal_1222_inverse.sql
-- =============================================================================

create table if not exists public.v2_lesejournal (
  id      bigint generated always as identity primary key,
  konto   uuid        not null,
  am      timestamptz not null default now(),
  ansicht text        not null check (ansicht ~ '^[a-z][a-z0-9_]{0,40}$'),
  art     text        check (art in ('person', 'akte', 'dossier', 'dokument')),
  objekt  text        check (objekt ~ '^([0-9a-z]{1,8}|kw[0-9]{1,2}-[0-9]{4}-[0-9]{1,4})$'),
  constraint v2_lesejournal_paar check ((art is null) = (objekt is null))
);
comment on table public.v2_lesejournal is '§16.5 (1222) : Lesejournal. Konto, Zeit, Ansicht und Kennung, nie ein Name oder Inhalt. Nur über RPC.';
create index if not exists v2_lesejournal_am_idx on public.v2_lesejournal (am desc);
create index if not exists v2_lesejournal_konto_idx on public.v2_lesejournal (konto, am desc);
alter table public.v2_lesejournal enable row level security;
revoke all on table public.v2_lesejournal from public, anon, authenticated;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('v2_lesejournal', 'betrieb', 'Konzept V2 §16.5 : wer wann welche sensible Ansicht geöffnet hat (Kennungen, kein Inhalt). Entsteht im Betrieb.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;

create or replace function public.v2_lesejournal_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select c.value ->> 'concept:v2_lesejournal_1222' from public.app_config c where c.key = 'read_from'), '') = 'an'
$$;
revoke all on function public.v2_lesejournal_an() from public, anon, authenticated;

-- la durée posée par un humain, en mois ; null = ne rien effacer
create or replace function public.v2_lesejournal_monate()
returns integer language sql stable security definer set search_path = '' as $$
  select case when c.value ->> 'monate' ~ '^[0-9]{1,3}$' and (c.value ->> 'monate')::int between 1 and 120 then (c.value ->> 'monate')::int end
    from (select 1) x left join public.app_config c on c.key = 'v2_lesejournal'
$$;
revoke all on function public.v2_lesejournal_monate() from public, anon, authenticated;

-- ② ---------------------------------------------------------------------------
create or replace function public.v2_lesejournal_schreiben(p_eintraege jsonb)
returns integer language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
  n int;
begin
  if ich is null or not exists (select 1 from public.profiles p where p.id = ich and coalesce(p.aktiv, true)) then
    raise exception 'Nicht angemeldet' using errcode = '42501';
  end if;
  if not public.v2_lesejournal_an() then
    raise exception 'Lesejournal ausgeschaltet' using errcode = '55000';
  end if;
  if jsonb_typeof(p_eintraege) is distinct from 'array' then
    raise exception 'Eintrag ungültig' using errcode = '22023';
  end if;
  if jsonb_array_length(p_eintraege) > 50 then
    raise exception 'Höchstens 50 Einträge' using errcode = '22023';
  end if;
  if exists (select 1 from jsonb_array_elements(p_eintraege) e
              where jsonb_typeof(e) is distinct from 'object' or coalesce(e ->> 'vor', '0') !~ '^[0-9]{1,6}$') then
    raise exception 'Eintrag ungültig' using errcode = '22023';
  end if;
  begin
    insert into public.v2_lesejournal (konto, am, ansicht, art, objekt)
    select ich, now() - make_interval(secs => least(coalesce(e ->> 'vor', '0')::int, 86400)), e ->> 'ansicht', e ->> 'art', e ->> 'objekt'
      from jsonb_array_elements(p_eintraege) e;
    get diagnostics n = row_count;
  exception when check_violation or not_null_violation then
    raise exception 'Eintrag ungültig' using errcode = '22023';   -- la forme refuse tout ce qui n'est pas une empreinte
  end;
  return n;
end;
$$;
revoke all on function public.v2_lesejournal_schreiben(jsonb) from public, anon;
grant execute on function public.v2_lesejournal_schreiben(jsonb) to authenticated;

-- ③ ---------------------------------------------------------------------------
create or replace function public.v2_lesejournal_lesen(p_tage integer default 7, p_konto uuid default null, p_max integer default 200)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_seit timestamptz;
  v_alt  jsonb := '[]'::jsonb;
  v_neu  jsonb;
begin
  if auth.uid() is null or not public.hat_recht('sonder.vollzugriff') then
    raise exception 'Das Lesejournal sehen nur Geschäftsführung und Administrator.' using errcode = '42501';
  end if;
  if not public.v2_lesejournal_an() then
    raise exception 'Lesejournal ausgeschaltet' using errcode = '55000';
  end if;
  if p_tage is null or p_tage not between 1 and 3660 or p_max is null or p_max not between 1 and 1000 then
    raise exception 'Zeitraum oder Anzahl ungültig' using errcode = '22023';
  end if;
  v_seit := now() - make_interval(days => p_tage);
  select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) into v_neu
    from (select j.konto, j.am, j.ansicht, j.art, j.objekt from public.v2_lesejournal j
           where j.am > v_seit and (p_konto is null or j.konto = p_konto) order by j.am desc, j.id desc limit p_max + 1) x;
  if to_regclass('public.v2_sicht_audit') is not null then   -- le journal des dossiers V2 (20.12), s'il est posé
    execute $q$ select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb)
                  from (select a.profil_id konto, a.am, 'v2_dossier' ansicht, null::text art, null::text objekt from public.v2_sicht_audit a
                         where a.am > $1 and ($2 is null or a.profil_id = $2) order by a.am desc, a.id desc limit $3) x $q$
      into v_alt using v_seit, p_konto, p_max + 1;
  end if;
  return (with alle as (
            select e, row_number() over (order by (e ->> 'am')::timestamptz desc) nr from jsonb_array_elements(v_neu || v_alt) e)
    select jsonb_build_object(
      'zeilen', coalesce((select jsonb_agg(a.e || jsonb_build_object('wer', p.email, 'profil', p.drole) order by a.nr)
                            from alle a left join public.profiles p on p.id = (a.e ->> 'konto')::uuid where a.nr <= p_max), '[]'::jsonb),
      'mehr', (select count(*) > p_max from alle),
      'monate', public.v2_lesejournal_monate(),
      'seit_beginn', (select min(j.am) from public.v2_lesejournal j)));
end;
$$;
revoke all on function public.v2_lesejournal_lesen(integer, uuid, integer) from public, anon;
grant execute on function public.v2_lesejournal_lesen(integer, uuid, integer) to authenticated;

-- ④ ---------------------------------------------------------------------------
create or replace function public.v2_lesejournal_aufbewahrung_setzen(p_monate integer)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  if auth.uid() is null or not public.hat_recht('sonder.vollzugriff') then
    raise exception 'Die Aufbewahrung ändern nur Geschäftsführung und Administrator.' using errcode = '42501';
  end if;
  if not public.v2_lesejournal_an() then
    raise exception 'Lesejournal ausgeschaltet' using errcode = '55000';
  end if;
  if p_monate is not null and p_monate not between 1 and 120 then
    raise exception 'Aufbewahrung: 1 bis 120 Monate, oder nie löschen.' using errcode = '22023';
  end if;
  insert into public.app_config (key, value) values ('v2_lesejournal', jsonb_build_object('monate', p_monate))
    on conflict (key) do update set value = excluded.value;
  perform public.log_event('sicherheit.aufbewahrung', 'v2_lesejournal', null, jsonb_build_object('monate', p_monate, 'von', auth.uid()));
  return jsonb_build_object('monate', p_monate);
end;
$$;
revoke all on function public.v2_lesejournal_aufbewahrung_setzen(integer) from public, anon;
grant execute on function public.v2_lesejournal_aufbewahrung_setzen(integer) to authenticated;

-- N'efface QUE si une durée est posée. Rend le nombre de lignes ; p_anwenden = false : compte seulement.
create or replace function public.v2_lesejournal_purgen(p_anwenden boolean default true, p_max integer default 20000)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_monate int := public.v2_lesejournal_monate();
  v_grenze timestamptz;
  v_n bigint := 0;
begin
  if v_monate is null then return jsonb_build_object('monate', null, 'zeilen', 0); end if;
  v_grenze := now() - make_interval(months => v_monate);
  if p_anwenden then
    with weg as (select j.id from public.v2_lesejournal j where j.am < v_grenze order by j.am, j.id limit greatest(1, least(coalesce(p_max, 20000), 50000))),
         d as (delete from public.v2_lesejournal j using weg where j.id = weg.id returning 1)
    select count(*) into v_n from d;
    if v_n > 0 then
      insert into public.event_log (am, typ, domaene, aktion, akteur_name, grund, payload, demo, quelle_key)
      values (now(), 'sicherheit.aufbewahrung', 'system', 'v2_lesejournal_purge', 'Server (V2)', 'Lesejournal: Aufbewahrung ' || v_monate || ' Monate',
              jsonb_build_object('monate', v_monate, 'zeilen', v_n), false, 'v2_lesejournal_purge');
    end if;
  else
    select count(*) into v_n from public.v2_lesejournal j where j.am < v_grenze;
  end if;
  return jsonb_build_object('monate', v_monate, 'zeilen', v_n);
end;
$$;
revoke all on function public.v2_lesejournal_purgen(boolean, integer) from public, anon, authenticated;

do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    perform cron.schedule('v2-lesejournal-purge', '47 3 * * *', $job$ select public.v2_lesejournal_purgen() $job$);
  else
    raise notice 'pg_cron absent — job "v2-lesejournal-purge" à activer au staging/prod.';
  end if;
end $$;
