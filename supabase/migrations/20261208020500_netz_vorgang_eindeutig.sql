-- =============================================================================
-- 20261208020500 · NETZ — « UN VORGANG PAR IDENTITÉ » (M3-DF, 08.12.2026 ; clé netz:vorgang_eindeutig_1208).
-- BROUILLON M3-DF — POSÉ PAR M3 SEULEMENT (staging puis prod), après sa relecture. Prérequis : 20261202000520 (corps
-- d'hier de netz_motor_vorgang_oeffnen), 20261201001000 (la table).
--
-- LE DÉFAUT (prod, lecture du 08.12) : la clé `anlass` d'un suivi revient une fois PAR SEMAINE (suffixe de date) et sous deux
-- formes (« <sujet>_<date> », « plan_fahrzeug_bedarf_<sujet>_<date> », parfois sans date) : une semaine neuve ouvre un Vorgang
-- de plus pour le même sujet sans clore l'ancien (fahrzeug_nehmen #2 : 13 ouverts pour 9 sujets).
--
-- UNE CLÉ read_from NEUVE, AUS (absente) : netz:vorgang_eindeutig_1208. Fiche docs/schalter/netz-vorgang-eindeutig-1208.md.
--  · L'IDENTITÉ d'un Vorgang = ablauf_id # nr | sujet, le sujet = l'anlass sans le préfixe « plan_fahrzeug_bedarf_ » ou
--    « plan:fahrzeug_bedarf: » et sans le suffixe de date (AAAAMMJJ plausible, séparé par _ . : ou -) — netz_vorgang_identitaet.
--  · AUS : netz_motor_vorgang_oeffnen = le corps de 20261202000520 + UNE ligne « -- lot VE » sans effet (l'aide rend false
--    d'abord) : l'app d'hier, à l'octet (banc : prosrc sans la ligne = la base ; md5 de la batterie avec et sans la migration).
--  · AN : ① le moteur (observation du dossier, relais, démarrage) n'ouvre NI ne rouvre un Vorgang tant qu'un Vorgang OUVERT de
--    même identité existe (réponse null = « rien ouvert », que tous les appelants savent lire : hinfaellig / pas compté).
--  · NETTOYAGE (geste explicite, jamais d'office) : netz_vorgang_eindeutig_bereinigen(p_trocken) — Geschäftsführung (drole ou
--    droles « chefin », actif) ou service_role / session directe de pose ; 42501 sinon.
--      p_trocken = true (défaut) : COMPTAGE À BLANC, rien n'est écrit (clé AUS ou AN) ;
--      p_trocken = false : clé AN exigée (55000 sinon) ; par identité, garde le plus récent (eroeffnet_am, puis date du
--      suffixe, puis anlass, puis id), CLÔT les autres ouverts (stand 'geschlossen', grund 'doppelt_zusammengefuehrt',
--      geschlossen_am now(), geschlossen_von = l'appelant ou 'motor') et trace CHAQUE ligne close dans
--      netz_vorgang_eindeutig_journal (lauf, vorgang, gardé, identité, grund d'avant, heure). Jamais de DELETE.
--    Comptes rendus par profil de l'étape (modèle : profil, « teile:… », ou « ohne ») et par ablauf.
--  · RETOUR : netz_vorgang_eindeutig_zurueck(p_lauf) (même garde) rouvre EXACTEMENT les lignes journalisées (du lauf donné,
--    ou toutes) encore closes par ce geste à la même heure ; grund d'avant rendu ; la ligne de journal est datée zurueck_am.
-- Aucune table de paie lue ; aucune donnée métier modifiée par la migration ; 0 DELETE ; aucun corps du moteur (ticken,
-- ausfuehren) touché.
-- Inverse : supabase/rollback/20261208020500_netz_vorgang_eindeutig_inverse.sql (JAMAIS JOUÉ D'OFFICE ; 55000 sous la clé AN).
-- =============================================================================

do $ve$
begin
  if to_regprocedure('public.netz_motor_vorgang_oeffnen(text,integer,text,text,text,uuid)') is null
     or to_regclass('public.netz_motor_vorgaenge') is null then
    raise exception '20261208020500 : 20261202000520 doit être posée avant' using errcode = 'P0001';
  end if;
end
$ve$;

-- ① l'interrupteur ------------------------------------------------------------------------------------------------------------
create or replace function public.netz_vorgang_eindeutig_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select value ->> 'netz:vorgang_eindeutig_1208' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.netz_vorgang_eindeutig_an() from public, anon, authenticated;
grant execute on function public.netz_vorgang_eindeutig_an() to service_role;

-- ② l'identité normalisée : ablauf # nr | sujet (sans préfixe de plan, sans date finale) -----------------------------------------
create or replace function public.netz_vorgang_identitaet(p_ablauf text, p_nr int, p_anlass text)
returns text
language sql
immutable
security definer
set search_path = ''
as $$
  select coalesce(p_ablauf, '') || '#' || coalesce(p_nr::text, '') || '|'
      || regexp_replace(regexp_replace(regexp_replace(coalesce(p_anlass, ''), '^plan_fahrzeug_bedarf_', ''), '^plan:fahrzeug_bedarf:', ''),
                        '[_.:-]?(19|20)[0-9]{2}(0[1-9]|1[0-2])(0[1-9]|[12][0-9]|3[01])$', '');
$$;
revoke all on function public.netz_vorgang_identitaet(text, int, text) from public, anon, authenticated;
grant execute on function public.netz_vorgang_identitaet(text, int, text) to service_role;

-- la date du suffixe (départage « le plus récent » quand eroeffnet_am est le même) ; null sans date
create or replace function public.netz_vorgang_suffix_datum(p_anlass text)
returns text
language sql
immutable
security definer
set search_path = ''
as $$
  select substring(coalesce(p_anlass, '') from '((19|20)[0-9]{2}(0[1-9]|1[0-2])(0[1-9]|[12][0-9]|3[01]))$');
$$;
revoke all on function public.netz_vorgang_suffix_datum(text) from public, anon, authenticated;
grant execute on function public.netz_vorgang_suffix_datum(text) to service_role;

-- ③ un Vorgang OUVERT de même identité existe-t-il ? clé AUS : false (toujours) ------------------------------------------------
create or replace function public.netz_vorgang_eindeutig_offen(p_ablauf text, p_nr int, p_anlass text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.netz_vorgang_eindeutig_an()
     and exists (select 1 from public.netz_motor_vorgaenge x
                  where x.stand = 'offen' and x.ablauf_id = p_ablauf and x.nr = p_nr
                    and public.netz_vorgang_identitaet(x.ablauf_id, x.nr, x.anlass) = public.netz_vorgang_identitaet(p_ablauf, p_nr, p_anlass));
$$;
revoke all on function public.netz_vorgang_eindeutig_offen(text, int, text) from public, anon, authenticated;
grant execute on function public.netz_vorgang_eindeutig_offen(text, int, text) to service_role;

-- ④ le profil d'une étape au modèle (pour les comptes) : profil | teile:<p1>+<p2> | ohne -----------------------------------------
create or replace function public.netz_vorgang_profil(p_ablauf text, p_nr int)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select coalesce(case when jsonb_typeof(s -> 'profil') = 'string' then s ->> 'profil' end,
                    case when jsonb_typeof(s -> 'teile') = 'array' then 'teile:' || (select string_agg(coalesce(t ->> 'profil', '?'), '+' order by o)
                                                                                      from jsonb_array_elements(s -> 'teile') with ordinality q(t, o)) end)
      from public.tagesbericht_ablaeufe a,
           jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s
     where a.id = p_ablauf and (s ->> 'nr') = p_nr::text
     limit 1), 'ohne');
$$;
revoke all on function public.netz_vorgang_profil(text, int) from public, anon, authenticated;
grant execute on function public.netz_vorgang_profil(text, int) to service_role;

-- ⑤ la garde des deux gestes : Geschäftsführung (chefin, actif) ou service_role / session directe (pose) ----------------------
create or replace function public.netz_vorgang_eindeutig_gf()
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_rolle text := coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '');
  v_wer uuid := auth.uid();
begin
  if v_rolle = 'service_role' then return 'motor'; end if;
  if v_wer is not null and exists (select 1 from public.profiles p where p.id = v_wer and coalesce(p.aktiv, true)
                                     and (p.drole = 'chefin' or 'chefin' = any (coalesce(p.droles, '{}'::text[])))) then
    return v_wer::text;
  end if;
  if v_wer is null and v_rolle = '' and session_user not in ('authenticator', 'anon', 'authenticated') then return 'motor'; end if;
  raise exception 'Keine Berechtigung — nur die Geschäftsführung' using errcode = '42501';
end;
$$;
revoke all on function public.netz_vorgang_eindeutig_gf() from public, anon, authenticated;
grant execute on function public.netz_vorgang_eindeutig_gf() to service_role;

-- ⑥ le journal des lignes closes (jamais effacé par ce lot) ----------------------------------------------------------------------
create table if not exists public.netz_vorgang_eindeutig_journal (
  id              uuid primary key default gen_random_uuid(),
  lauf            uuid not null,
  vorgang_id      uuid not null,
  behalten_id     uuid not null,
  identitaet      text not null,
  grund_vorher    text,
  geschlossen_am  timestamptz not null,
  geschlossen_von text not null,
  zurueck_am      timestamptz
);
create index if not exists netz_vorgang_eindeutig_journal_vorgang on public.netz_vorgang_eindeutig_journal (vorgang_id);
alter table public.netz_vorgang_eindeutig_journal enable row level security;
revoke all on public.netz_vorgang_eindeutig_journal from public, anon, authenticated, service_role;
grant select, insert, update on public.netz_vorgang_eindeutig_journal to service_role;

-- ⑦ le nettoyage : comptage à blanc (défaut) ou clôture journalisée ----------------------------------------------------------
create or replace function public.netz_vorgang_eindeutig_bereinigen(p_trocken boolean default true)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer text := public.netz_vorgang_eindeutig_gf();
  v_lauf uuid;
  v_jetzt timestamptz := now();
  v_n int := 0;
  v_res jsonb;
  v_plan jsonb;
begin
  if not coalesce(p_trocken, true) and not public.netz_vorgang_eindeutig_an() then
    raise exception 'Bereinigen nur mit netz:vorgang_eindeutig_1208 = an (sonst öffnet der Motor die Doppel wieder)' using errcode = '55000';
  end if;
  -- le plan, figé une fois (aucune table temporaire : le comptage à blanc tourne aussi dans une transaction en lecture seule)
  select coalesce(jsonb_agg(jsonb_build_object('id', q.id, 'ablauf_id', q.ablauf_id, 'nr', q.nr, 'identitaet', q.identitaet, 'profil', q.profil,
                                                'behalten', q.behalten, 'grund', q.grund, 'rang', q.rang)), '[]'::jsonb)
    into v_plan
    from (select x.id, x.ablauf_id, x.nr, public.netz_vorgang_identitaet(x.ablauf_id, x.nr, x.anlass) identitaet,
                 public.netz_vorgang_profil(x.ablauf_id, x.nr) profil, first_value(x.id) over w behalten, x.grund, row_number() over w rang
            from public.netz_motor_vorgaenge x
           where x.stand = 'offen'
          window w as (partition by public.netz_vorgang_identitaet(x.ablauf_id, x.nr, x.anlass)
                       order by x.eroeffnet_am desc, public.netz_vorgang_suffix_datum(x.anlass) desc nulls last, x.anlass collate "C" desc, x.id desc)) q;
  v_res := jsonb_build_object(
    'trocken', coalesce(p_trocken, true),
    'offen', (select count(*) from jsonb_array_elements(v_plan)),
    'identitaeten', (select count(distinct e ->> 'identitaet') from jsonb_array_elements(v_plan) e),
    'zu_schliessen', (select count(*) from jsonb_array_elements(v_plan) e where (e ->> 'rang')::int > 1),
    'nach_profil', coalesce((select jsonb_object_agg(profil, jsonb_build_object('offen', n, 'zu_schliessen', z, 'bleiben', n - z))
                               from (select e ->> 'profil' profil, count(*) n, count(*) filter (where (e ->> 'rang')::int > 1) z
                                       from jsonb_array_elements(v_plan) e group by 1) q), '{}'::jsonb),
    'nach_ablauf', coalesce((select jsonb_object_agg(k, z)
                               from (select (e ->> 'ablauf_id') || '#' || (e ->> 'nr') k, count(*) filter (where (e ->> 'rang')::int > 1) z
                                       from jsonb_array_elements(v_plan) e group by 1) q where z > 0), '{}'::jsonb));
  if coalesce(p_trocken, true) then return v_res; end if;
  v_lauf := gen_random_uuid();
  insert into public.netz_vorgang_eindeutig_journal (lauf, vorgang_id, behalten_id, identitaet, grund_vorher, geschlossen_am, geschlossen_von)
  select v_lauf, (e ->> 'id')::uuid, (e ->> 'behalten')::uuid, e ->> 'identitaet', e ->> 'grund', v_jetzt, v_wer
    from jsonb_array_elements(v_plan) e where (e ->> 'rang')::int > 1;
  update public.netz_motor_vorgaenge x
     set stand = 'geschlossen', grund = 'doppelt_zusammengefuehrt', geschlossen_am = v_jetzt, geschlossen_von = v_wer
   where x.stand = 'offen' and x.id in (select (e ->> 'id')::uuid from jsonb_array_elements(v_plan) e where (e ->> 'rang')::int > 1);
  get diagnostics v_n = row_count;
  return v_res || jsonb_build_object('lauf', v_lauf, 'geschlossen', v_n);
end;
$$;
revoke all on function public.netz_vorgang_eindeutig_bereinigen(boolean) from public, anon;
grant execute on function public.netz_vorgang_eindeutig_bereinigen(boolean) to authenticated, service_role;

-- ⑧ le retour : rouvre EXACTEMENT les lignes journalisées encore closes par ce geste ---------------------------------------------
create or replace function public.netz_vorgang_eindeutig_zurueck(p_lauf uuid default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer text := public.netz_vorgang_eindeutig_gf();
  v_n int := 0;
  v_j int := 0;
begin
  with j as (
    select distinct on (l.vorgang_id) l.id, l.vorgang_id, l.grund_vorher, l.geschlossen_am
      from public.netz_vorgang_eindeutig_journal l
     where l.zurueck_am is null and (p_lauf is null or l.lauf = p_lauf)
     order by l.vorgang_id, l.geschlossen_am desc
  ), o as (
    update public.netz_motor_vorgaenge x
       set stand = 'offen', grund = j.grund_vorher, geschlossen_am = null, geschlossen_von = null
      from j
     where x.id = j.vorgang_id and x.stand = 'geschlossen' and x.grund = 'doppelt_zusammengefuehrt' and x.geschlossen_am = j.geschlossen_am
    returning x.id
  )
  select count(*) into v_n from o;
  update public.netz_vorgang_eindeutig_journal l set zurueck_am = now()
   where l.zurueck_am is null and (p_lauf is null or l.lauf = p_lauf);
  get diagnostics v_j = row_count;
  return jsonb_build_object('wieder_offen', v_n, 'journal', v_j, 'von', v_wer);
end;
$$;
revoke all on function public.netz_vorgang_eindeutig_zurueck(uuid) from public, anon;
grant execute on function public.netz_vorgang_eindeutig_zurueck(uuid) to authenticated, service_role;

-- ⑤ · netz_motor_vorgang_oeffnen : le corps de 20261202000520 À L'OCTET + UNE ligne « -- lot VE » (sans elle : la base, banc)
create or replace function public.netz_motor_vorgang_oeffnen(p_ablauf text, p_nr int, p_anlass text, p_signal text,
                                                             p_herkunft text, p_vorschlag uuid)
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_heute date := public.netz_perf_heute();   -- M9 (02.12) netz-perf : le jour du PASSAGE (= tagesbericht_heute() hors tranches) (hier : tagesbericht_heute())
  v_s jsonb;
  v_t jsonb;
  v_id uuid;
begin
  if public.netz_vorgang_eindeutig_offen(p_ablauf, p_nr, p_anlass) then return null; end if;   -- lot VE : clé AN — un Vorgang de MÊME IDENTITÉ (ablauf, nr, sujet sans préfixe ni date) est ouvert : rien n'est ouvert ni rouvert (clé AUS : false, le corps d'hier)
  select s into v_s from public.tagesbericht_ablaeufe a,
         jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s
   where a.id = p_ablauf and a.archiviert_am is null and (s ->> 'nr') = p_nr::text
   limit 1;
  if v_s is null then return null; end if;
  if public.netz_motor_schutz(p_ablauf, p_nr, p_signal) = 'paie' and not public.netz_echt_alles_tx() then return null; end if;   -- M9 (02.12) netz-echt-alles : sous la décision, l'étape de paie est SUIVIE (niveau 1 : proposée, jamais exécutée) (hier : jamais suivie)   -- M9 (01.12) R4 : une étape de paie n'est pas même suivie (hier : suivie, gestes proposés)
  v_t := public.netz_motor_traeger(v_s ->> 'funktion_id', v_heute);
  insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, signal, herkunft, funktion_id, traeger, traeger_art, frist, vorschlag_id, eroeffnet_am)   -- M9 (02.12) netz-perf (hier : eroeffnet_am par défaut)
  values (p_ablauf, p_nr, p_anlass, p_signal, p_herkunft, v_s ->> 'funktion_id', nullif(v_t ->> 'traeger', '')::uuid, v_t ->> 'art',
          public.netz_motor_werktage_plus(v_heute, case when jsonb_typeof(v_s -> 'frist_werktage') = 'number' then (v_s ->> 'frist_werktage')::numeric::int else 0 end),
          p_vorschlag, public.netz_perf_jetzt())   -- M9 (02.12) netz-perf (hier : now() par défaut)
  on conflict (ablauf_id, anlass, nr) do update   -- M9 (01.12) netz-motor-3 A : une étape ARRÊTÉE (nicht_verfolgt ; ou abgelehnt / eingespruch, fermées par motor-2) se rouvre sur la même ligne — la trace de l'arrêt reste au journal (hier : do nothing, plus jamais suivie)
    set stand = 'offen', geschlossen_am = null, geschlossen_von = null, grund = 'wieder_offen', eroeffnet_am = public.netz_perf_jetzt(),   -- M9 (02.12) netz-perf (hier : now())
        signal = excluded.signal, herkunft = excluded.herkunft, funktion_id = excluded.funktion_id, traeger = excluded.traeger,
        traeger_art = excluded.traeger_art, frist = excluded.frist, vorschlag_id = excluded.vorschlag_id
    where public.netz_motor_vorgaenge.stand = 'geschlossen' and public.netz_motor_vorgaenge.grund in ('nicht_verfolgt', 'abgelehnt', 'eingespruch')
  returning id into v_id;
  return v_id;
end;
$$;
revoke all on function public.netz_motor_vorgang_oeffnen(text, int, text, text, text, uuid) from public, anon, authenticated;
grant execute on function public.netz_motor_vorgang_oeffnen(text, int, text, text, text, uuid) to service_role;
