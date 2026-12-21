-- ============================================================
--  VERNETZUNG V5 (17.12.2026, B5) — LES EXÉCUTEURS COMMUNS DES NIVEAUX 2, 3 ET 4 (côté serveur).
--  Clé : read_from['vernetzung:ausfuehrer_1217'] = 'an' ET la maîtresse read_from['concept:vernetzung_1217'] = 'an'.
--  Clé AUS : chaque RPC répond 55000 avant toute lecture ; vernetzung_tick() rend 0 sans rien lire ni écrire.
--  ① table public.zwilling_auftraege : un ordre du Zwilling pour un geste (registre client src/lib/vernetzung/gesten.js).
--     stufe 2 → 'vorschlag' (brouillon : aucune écriture métier, le Büro le reprend à la main ou le jette)
--     stufe 3 → 'wartet_ja' → Ja → 'faellig' (exécuté par le client, puis 'ausgefuehrt' ou 'fehler') ; Nein → 'abgelehnt'
--     stufe 4 → 'einspruch_frist' jusqu'à einspruch_bis → vernetzung_tick → 'faellig' ; Einspruch avant → 'einspruch'
--     après exécution : Rückgängig → 'rueckgaengig' (le client a défait l'écriture par le rueckgaengig du geste).
--  ② le serveur REVÉRIFIE le niveau : vernetzung_stufe(ablauf, schritt) ->> 'wirksam' doit atteindre la stufe demandée (22023).
--     Un ordre a une clé d'unicité (schluessel) : le même fait ne crée jamais deux ordres.
--  ③ RPC (authenticated, Büro : zwilling_regler_garde) : zwilling_auftrag_anlegen, zwilling_auftraege_lesen, zwilling_auftrag_ja,
--     zwilling_auftrag_nein (Grund ; vaut Einspruch pendant le délai), zwilling_auftrag_erledigt, zwilling_auftrag_rueckgaengig.
--  ④ public.vernetzung_tick() (service_role) : passe à 'faellig' les ordres dont le délai d'Einspruch est passé. Job pg_cron
--     « vernetzung-tick » toutes les 15 min, ÉCRIT ici sous garde (sans pg_cron : un avis, rien de posé) ; la coordination
--     l'applique avec la migration.
--  Aucun DELETE. Inverse : supabase/rollback/20261217120400_vernetzung_auftraege_inverse.sql (la table reste).
-- ============================================================

create table if not exists public.zwilling_auftraege (
  id              uuid primary key default gen_random_uuid(),
  schluessel      text not null unique,
  geste           text not null,
  ablauf          text,
  schritt         text,
  entwurf         jsonb not null default '{}'::jsonb,
  stufe           int not null check (stufe between 2 and 4),
  status          text not null check (status in ('vorschlag', 'wartet_ja', 'einspruch_frist', 'faellig', 'ausgefuehrt', 'fehler',
                                                  'abgelehnt', 'einspruch', 'rueckgaengig', 'verworfen')),
  einspruch_bis   timestamptz,
  erstellt_am     timestamptz not null default now(),
  erstellt_von    uuid,
  entschieden_von uuid,
  entschieden_am  timestamptz,
  ausgefuehrt_am  timestamptz,
  rueckgaengig_am timestamptz,
  ergebnis        jsonb,
  grund           text
);
comment on table public.zwilling_auftraege is 'VERNETZUNG V5 (17.12.2026) : ordres du Zwilling (niveaux 2, 3, 4), avec Ja, Einspruch et Rückgängig. Nie löschen.';
alter table public.zwilling_auftraege enable row level security;
revoke all on table public.zwilling_auftraege from public, anon, authenticated;
create index if not exists zwilling_auftraege_status_idx on public.zwilling_auftraege (status, einspruch_bis);

create or replace function public.vernetzung_ausfuehrer_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select (c.value ->> 'concept:vernetzung_1217') = 'an' from public.app_config c where c.key = 'read_from'), false)
     and coalesce((select (c.value ->> 'vernetzung:ausfuehrer_1217') = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.vernetzung_ausfuehrer_an() from public, anon, authenticated;
grant execute on function public.vernetzung_ausfuehrer_an() to service_role;

create or replace function public.vernetzung_auftrag_zeile(a public.zwilling_auftraege)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', a.id, 'schluessel', a.schluessel, 'geste', a.geste, 'ablauf', a.ablauf, 'schritt', a.schritt, 'entwurf', a.entwurf,
    'stufe', a.stufe, 'status', a.status, 'einspruch_bis', a.einspruch_bis, 'erstellt_am', a.erstellt_am, 'entschieden_am', a.entschieden_am,
    'ausgefuehrt_am', a.ausgefuehrt_am, 'rueckgaengig_am', a.rueckgaengig_am, 'ergebnis', a.ergebnis, 'grund', a.grund);
$$;
revoke all on function public.vernetzung_auftrag_zeile(public.zwilling_auftraege) from public, anon, authenticated;

create or replace function public.zwilling_auftrag_anlegen(p_geste text, p_ablauf text, p_schritt text, p_entwurf jsonb, p_stufe int,
                                                          p_schluessel text, p_einspruch_stunden int default 24)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_w int;
  a public.zwilling_auftraege;
begin
  if not public.vernetzung_ausfuehrer_an() then raise exception 'Ausführer ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  if btrim(coalesce(p_geste, '')) = '' or btrim(coalesce(p_schluessel, '')) = '' or char_length(p_schluessel) > 300 then
    raise exception 'Geste oder Schlüssel fehlt' using errcode = '22023';
  end if;
  if p_stufe is null or p_stufe < 2 or p_stufe > 4 then raise exception 'Ungültige Stufe' using errcode = '22023'; end if;
  if p_einspruch_stunden is null or p_einspruch_stunden < 1 or p_einspruch_stunden > 168 then raise exception 'Ungültige Frist' using errcode = '22023'; end if;
  v_w := (public.vernetzung_stufe(p_ablauf, p_schritt, null, null, null, 0) ->> 'wirksam')::int;
  if coalesce(v_w, 0) < p_stufe then raise exception 'Stufe zu hoch für diesen Schritt' using errcode = '22023'; end if;
  select * into a from public.zwilling_auftraege where schluessel = p_schluessel;
  if found then return public.vernetzung_auftrag_zeile(a) || jsonb_build_object('neu', false); end if;
  insert into public.zwilling_auftraege (schluessel, geste, ablauf, schritt, entwurf, stufe, status, einspruch_bis, erstellt_von)
  values (p_schluessel, p_geste, p_ablauf, p_schritt, coalesce(p_entwurf, '{}'::jsonb), p_stufe,
          case p_stufe when 2 then 'vorschlag' when 3 then 'wartet_ja' else 'einspruch_frist' end,
          case when p_stufe = 4 then now() + make_interval(hours => p_einspruch_stunden) end, ich)
  returning * into a;
  return public.vernetzung_auftrag_zeile(a) || jsonb_build_object('neu', true);
end;
$$;

create or replace function public.zwilling_auftraege_lesen(p_status text[] default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
begin
  if not public.vernetzung_ausfuehrer_an() then raise exception 'Ausführer ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  return coalesce((select jsonb_agg(public.vernetzung_auftrag_zeile(a) order by a.erstellt_am desc)
                     from (select * from public.zwilling_auftraege x where p_status is null or x.status = any(p_status)
                            order by x.erstellt_am desc limit 200) a), '[]'::jsonb);
end;
$$;

-- un passage d'état, jugé ici (55000 clé AUS, 22023 état ou ordre inconnu)
create or replace function public.vernetzung_auftrag_schritt(p_id uuid, p_von text[], p_nach text, p_grund text, p_ergebnis jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  a public.zwilling_auftraege;
begin
  if not public.vernetzung_ausfuehrer_an() then raise exception 'Ausführer ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  select * into a from public.zwilling_auftraege where id = p_id for update;
  if not found then raise exception 'Unbekannter Auftrag' using errcode = '22023'; end if;
  if not (a.status = any(p_von)) then raise exception 'Auftrag ist schon %', a.status using errcode = '22023'; end if;
  if p_nach = 'faellig' and a.status = 'einspruch_frist' and a.einspruch_bis > now() then
    raise exception 'Einspruchsfrist läuft noch' using errcode = '22023';
  end if;
  update public.zwilling_auftraege set status = p_nach,
    entschieden_von = case when p_nach in ('faellig', 'abgelehnt', 'einspruch', 'verworfen') then ich else entschieden_von end,
    entschieden_am  = case when p_nach in ('faellig', 'abgelehnt', 'einspruch', 'verworfen') then now() else entschieden_am end,
    ausgefuehrt_am  = case when p_nach in ('ausgefuehrt', 'fehler') then now() else ausgefuehrt_am end,
    rueckgaengig_am = case when p_nach = 'rueckgaengig' then now() else rueckgaengig_am end,
    ergebnis = coalesce(p_ergebnis, ergebnis),
    grund = coalesce(nullif(btrim(coalesce(p_grund, '')), ''), grund)
   where id = p_id returning * into a;
  return public.vernetzung_auftrag_zeile(a);
end;
$$;
revoke all on function public.vernetzung_auftrag_schritt(uuid, text[], text, text, jsonb) from public, anon, authenticated;

create or replace function public.zwilling_auftrag_ja(p_id uuid)
returns jsonb language sql volatile security definer set search_path = '' as $$
  select public.vernetzung_auftrag_schritt(p_id, array['wartet_ja'], 'faellig', null, null);
$$;
create or replace function public.zwilling_auftrag_nein(p_id uuid, p_grund text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  s text;
begin
  if not public.vernetzung_ausfuehrer_an() then raise exception 'Ausführer ist aus' using errcode = '55000'; end if;
  select status into s from public.zwilling_auftraege where id = p_id;
  return public.vernetzung_auftrag_schritt(p_id, array['vorschlag', 'wartet_ja', 'einspruch_frist'],
    case s when 'einspruch_frist' then 'einspruch' when 'vorschlag' then 'verworfen' else 'abgelehnt' end, p_grund, null);
end;
$$;
create or replace function public.zwilling_auftrag_erledigt(p_id uuid, p_ok boolean, p_ergebnis jsonb default null)
returns jsonb language sql volatile security definer set search_path = '' as $$
  select public.vernetzung_auftrag_schritt(p_id, array['faellig'], case when p_ok then 'ausgefuehrt' else 'fehler' end, null, p_ergebnis);
$$;
create or replace function public.zwilling_auftrag_rueckgaengig(p_id uuid, p_grund text default null)
returns jsonb language sql volatile security definer set search_path = '' as $$
  select public.vernetzung_auftrag_schritt(p_id, array['ausgefuehrt'], 'rueckgaengig', p_grund, null);
$$;

create or replace function public.vernetzung_tick()
returns int language plpgsql volatile security definer set search_path = '' as $$
declare
  n int := 0;
begin
  if not public.vernetzung_ausfuehrer_an() then return 0; end if;
  update public.zwilling_auftraege set status = 'faellig' where status = 'einspruch_frist' and einspruch_bis <= now();
  get diagnostics n = row_count;
  return n;
end;
$$;

revoke all on function public.zwilling_auftrag_anlegen(text, text, text, jsonb, int, text, int) from public, anon;
revoke all on function public.zwilling_auftraege_lesen(text[]) from public, anon;
revoke all on function public.zwilling_auftrag_ja(uuid) from public, anon;
revoke all on function public.zwilling_auftrag_nein(uuid, text) from public, anon;
revoke all on function public.zwilling_auftrag_erledigt(uuid, boolean, jsonb) from public, anon;
revoke all on function public.zwilling_auftrag_rueckgaengig(uuid, text) from public, anon;
revoke all on function public.vernetzung_tick() from public, anon, authenticated;
grant execute on function public.zwilling_auftrag_anlegen(text, text, text, jsonb, int, text, int) to authenticated, service_role;
grant execute on function public.zwilling_auftraege_lesen(text[]) to authenticated, service_role;
grant execute on function public.zwilling_auftrag_ja(uuid) to authenticated, service_role;
grant execute on function public.zwilling_auftrag_nein(uuid, text) to authenticated, service_role;
grant execute on function public.zwilling_auftrag_erledigt(uuid, boolean, jsonb) to authenticated, service_role;
grant execute on function public.zwilling_auftrag_rueckgaengig(uuid, text) to authenticated, service_role;
grant execute on function public.vernetzung_tick() to service_role;

-- ④ le tic (écrit ; la coordination l'applique avec la migration) — GARDE : sans pg_cron, rien n'est posé, un avis le dit
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    if exists (select 1 from cron.job where jobname = 'vernetzung-tick') then
      perform cron.unschedule('vernetzung-tick');
    end if;
    perform cron.schedule('vernetzung-tick', '*/15 * * * *', 'select public.vernetzung_tick()');
  else
    raise notice 'pg_cron absent — job "vernetzung-tick" à planifier au staging/prod.';
  end if;
end;
$$;
