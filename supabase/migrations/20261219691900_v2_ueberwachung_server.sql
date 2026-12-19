-- =============================================================================
-- 20261219691900_v2_ueberwachung_server (compte 3, K-R8, 19.12.2026) — LA SURVEILLANCE TOURNE AU SERVEUR, MÊME SANS NAVIGATEUR OUVERT
-- (concept 13.3 : « annoncer honnêtement la période non surveillée » ; recette R35 ; LISTE-RESTE-V2 §E R8).
-- Clé serveur concept:v2_ueberwachung_server_1219 (app_config.read_from), AUS par défaut. Elle n'agit qu'avec concept:v2_ueberwachung_1218
-- AN (c'est elle qui écrit le pouls zwilling_melde_puls à chaque publication d'un navigateur).
--  ① zwilling_ueberwachung_luecke : les périodes où un groupe mesuré (quelle, herkunft) n'a plus été publié par AUCUN navigateur depuis
--    plus que la limite (120 minutes). « seit » = le dernier pouls ; « bis » = le retour du pouls (null tant que personne ne mesure).
--    Une seule période ouverte par groupe (index unique partiel) : un second passage ou la reconnexion ne crée aucun doublon.
--  ② zwilling_ueberwachung_waechter(now) : appelé par pg_cron toutes les 15 minutes, SANS CLIENT. Ouvre une période pour un groupe
--    devenu muet, ferme la période d'un groupe dont le pouls est revenu. Il NE FERME AUCUN FAIT et n'écrit jamais `ende` :
--    un groupe muet n'est ni « nicht_mehr_gemeldet » (un navigateur a mesuré et ne redit plus) ni « geschlossen » (une personne a
--    fermé) — ses faits restent « offen », leur état est simplement NON VÉRIFIÉ depuis « seit ». Clé AUS : {aus:true}, rien écrit.
--  ③ zwilling_ueberwachung_luecken_lesen() : lecture pour la Geschäftsführung (tagesbericht_ablauf_konto() = 'leitung') — les périodes
--    (ouvertes d'abord), et pour chacune le nombre de faits NON PROTÉGÉS encore ouverts du groupe. Clé AUS : 55000.
--  ④ le job pg_cron « v2-ueberwachung-waechter » (*/15), posé seulement si pg_cron existe (comme 20261218525000).
-- Aucune porte existante redéfinie (zwilling_fakten_melden, zwilling_ueberwachung_stand, zwilling_fakt_schliessen intactes), aucune
-- table existante modifiée, aucune paie lue, aucun envoi, aucune donnée effacée.
-- Inverse : supabase/rollback/20261219691900_v2_ueberwachung_server_inverse.sql. ÉCRITE SEULEMENT — jamais appliquée par K-R8.
-- =============================================================================

create or replace function public.v2_ueberwachung_server_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'concept:v2_ueberwachung_server_1219' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.v2_ueberwachung_server_an() from public, anon, authenticated;
grant execute on function public.v2_ueberwachung_server_an() to service_role;

-- ① les périodes non surveillées --------------------------------------------------------------------------------------------------
create table if not exists public.zwilling_ueberwachung_luecke (
  id bigint generated always as identity primary key,
  quelle text not null,
  herkunft text not null,
  seit timestamptz not null,
  bis timestamptz,
  erkannt_am timestamptz not null default now(),
  constraint zwilling_ueberwachung_luecke_bis_check check (bis is null or bis >= seit)
);
create unique index if not exists zwilling_ueberwachung_luecke_offen_eins
  on public.zwilling_ueberwachung_luecke (quelle, herkunft) where bis is null;
alter table public.zwilling_ueberwachung_luecke enable row level security;   -- aucune politique : seules les fonctions security definer y touchent
revoke all on table public.zwilling_ueberwachung_luecke from public, anon, authenticated;

-- ② le gardien serveur (pg_cron, sans client) ----------------------------------------------------------------------------------------
create or replace function public.zwilling_ueberwachung_waechter(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_grenze constant interval := interval '120 minutes';   -- Standardwert (fiche docs/schalter) : au-delà, un groupe est « nicht überwacht »
  n_auf int := 0;
  n_zu int := 0;
begin
  if not (public.v2_ueberwachung_server_an() and public.v2_ueberwachung_an()) then
    return jsonb_build_object('aus', true);   -- clé AUS (ou pouls non écrit) : l'indisponibilité est dite, rien n'est écrit
  end if;
  -- le pouls est revenu : la période se ferme au retour du pouls (jamais avant son début)
  with zu as (
    update public.zwilling_ueberwachung_luecke l set bis = p.zuletzt
      from public.zwilling_melde_puls p
     where l.bis is null and p.quelle = l.quelle and p.herkunft = l.herkunft and p.zuletzt > l.seit
    returning 1)
  select count(*) into n_zu from zu;
  -- un groupe muet depuis plus que la limite : une période s'ouvre (une seule par groupe)
  with auf as (
    insert into public.zwilling_ueberwachung_luecke (quelle, herkunft, seit, erkannt_am)
    select p.quelle, p.herkunft, p.zuletzt, p_jetzt
      from public.zwilling_melde_puls p
     where p.zuletzt < p_jetzt - v_grenze
       and not exists (select 1 from public.zwilling_ueberwachung_luecke l where l.quelle = p.quelle and l.herkunft = p.herkunft and l.bis is null)
    on conflict do nothing
    returning 1)
  select count(*) into n_auf from auf;
  return jsonb_build_object('neu', n_auf, 'zurueck', n_zu, 'grenze_minuten', 120);
end;
$$;
revoke all on function public.zwilling_ueberwachung_waechter(timestamptz) from public, anon, authenticated;
grant execute on function public.zwilling_ueberwachung_waechter(timestamptz) to service_role;

-- ③ la lecture, pour la Geschäftsführung -------------------------------------------------------------------------------------------
create or replace function public.zwilling_ueberwachung_luecken_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v jsonb;
begin
  if not public.v2_ueberwachung_server_an() then raise exception 'Server-Überwachung ist aus' using errcode = '55000'; end if;
  if to_regprocedure('public.tagesbericht_ablauf_konto()') is null or public.tagesbericht_ablauf_konto() is distinct from 'leitung' then
    raise exception 'Keine Berechtigung — die Überwachung liest die Geschäftsführung' using errcode = '42501';
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('quelle', x.quelle, 'herkunft', x.herkunft, 'seit', x.seit, 'bis', x.bis,
           'erkannt_am', x.erkannt_am, 'offen', x.offen) order by (x.bis is null) desc, x.seit desc), '[]'::jsonb)
    into v
    from (select l.quelle, l.herkunft, l.seit, l.bis, l.erkannt_am,
                 (select count(*) from public.zwilling_fakten z
                   where z.quelle = l.quelle and z.herkunft = l.herkunft and z.offen and not z.geschuetzt)::int as offen
            from public.zwilling_ueberwachung_luecke l
           order by (l.bis is null) desc, l.seit desc
           limit 200) x;
  return jsonb_build_object('luecken', v, 'grenze_minuten', 120, 'stand', now());
end;
$$;
revoke all on function public.zwilling_ueberwachung_luecken_lesen() from public, anon;
grant execute on function public.zwilling_ueberwachung_luecken_lesen() to authenticated, service_role;

comment on function public.zwilling_ueberwachung_waechter(timestamptz) is
  'K-R8 (19.12.2026) : périodes non surveillées (aucun navigateur ne publie un groupe depuis plus de 120 minutes), calculées au serveur. Ne ferme aucun fait. Clé concept:v2_ueberwachung_server_1219 ; AUS : {aus:true}, rien écrit. Job pg_cron v2-ueberwachung-waechter.';

-- ④ le job pg_cron ----------------------------------------------------------------------------------------------------------------
do $job$
begin
  if to_regprocedure('cron.schedule(text,text,text)') is not null then
    if to_regclass('cron.job') is not null and to_regprocedure('cron.unschedule(text)') is not null
       and exists (select 1 from cron.job where jobname = 'v2-ueberwachung-waechter') then
      perform cron.unschedule('v2-ueberwachung-waechter');
    end if;
    perform cron.schedule('v2-ueberwachung-waechter', '*/15 * * * *', $c$ select public.zwilling_ueberwachung_waechter(now()) $c$);
  else
    raise notice 'pg_cron absent — job "v2-ueberwachung-waechter" à planifier au staging/prod.';
  end if;
end
$job$;
