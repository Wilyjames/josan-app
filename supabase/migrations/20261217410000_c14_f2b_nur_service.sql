-- =============================================================================
-- 20261217410000 · C14 (17.12.2026) · SÉCURITÉ ① — PLUS AUCUNE RÉÉCRITURE DE CORPS DE FONCTION PAR DDL DYNAMIQUE DEPUIS UN
-- COMPTE CLIENT. Clé NEUVE read_from["sicherheit:f2b_nur_service_1217"] = "an" (AUS par défaut).
-- Fiche : docs/schalter/sicherheit-f2b-nur-service-1217.md. ÉCRITE SEULEMENT : la coordination l'applique.
--
-- CONSTAT (audit 2, C13 : 20261213700000) : zwilling_f2b_anwenden() et zwilling_f2b_zurueck() sont exécutables par
--   `authenticated` ; la seule garde est netz_frist_mindest_gf() (Geschäftsführung). Un compte GF réécrit donc en prod, par
--   EXECUTE dynamique (zwilling_f2b_greffen / _entgreffen), le corps de 9 à 11 fonctions existantes : ces corps sortent de
--   l'état des migrations et les gardes md5 des migrations suivantes cassent. Le client n'appelle jamais ces deux gestes
--   (aucun appel dans src/) : seuls la pose et les bancs les utilisent.
-- CORRECTION (clé AN seulement) : les deux gestes ne passent que pour le service_role (ou la pose elle-même : aucune
--   identité, rôle de session hors authenticator/anon/authenticated — la même règle que netz_frist_mindest_gf). Tout autre
--   appelant, Geschäftsführung comprise, reçoit { fehler: "42501", text } SANS exception (pour que la trace reste) et une
--   ligne « abgelehnt » dans public.sicherheit_journal_1217 ; aucun corps n'est touché. Un geste permis laisse une ligne
--   « erlaubt » avec les marques posées ou retirées.
-- AUS : c14_f2b_garde() rend faux sans rien écrire, c14_f2b_spur() n'écrit rien : la même sortie qu'hier (banc ①).
-- Les corps : ceux de 20261213700000 (dernière définition), plus UNE ligne en tête et UNE ligne avant le retour.
-- ADDITIF : une table neuve (journal, RLS fermée, jamais effacé), quatre fonctions neuves, deux fonctions redéfinies
--   (mêmes signatures, SECURITY DEFINER, search_path '', mêmes droits). Aucune donnée existante, aucune paie.
-- INVERSE : supabase/rollback/20261217410000_c14_f2b_nur_service_inverse.sql (corps de 700000 à l'octet ; le journal reste).
-- BANC : src/__tests__/c14-securite-1217/1-f2b-nur-service-pglite.test.js
-- =============================================================================

create table if not exists public.sicherheit_journal_1217 (
  id        bigint generated always as identity primary key,
  am        timestamptz not null default clock_timestamp(),
  punkt     text not null check (punkt ~ '^[a-z0-9_]+$'),
  geste     text not null,
  wer       uuid,
  rolle     text,
  ergebnis  text not null check (ergebnis in ('erlaubt', 'abgelehnt')),
  detail    jsonb not null default '{}'::jsonb
);
comment on table public.sicherheit_journal_1217 is
  'C14 (17.12.2026) : Sicherheitsjournal — abgelehnte und erlaubte Gesten (f2b, eine Hand). Nur über RPC / service_role. Nie löschen.';
alter table public.sicherheit_journal_1217 enable row level security;
revoke all on table public.sicherheit_journal_1217 from public, anon, authenticated;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('sicherheit_journal_1217', 'system', 'C14 (17.12) : Sicherheitsjournal der abgelehnten und erlaubten Gesten, nie gelöscht (Spur des Akts).', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;

create or replace function public.c14_f2b_nur_service_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'sicherheit:f2b_nur_service_1217' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.c14_f2b_nur_service_an() from public, anon;
grant execute on function public.c14_f2b_nur_service_an() to authenticated, service_role;

-- vrai = REFUSÉ (et journalisé) ; clé AUS : toujours faux, rien n'est écrit
create or replace function public.c14_f2b_garde(p_geste text)
returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare
  v_rolle text := coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '');
  v_wer uuid := auth.uid();
begin
  if not public.c14_f2b_nur_service_an() then return false; end if;
  if v_rolle = 'service_role' or (v_wer is null and v_rolle = '' and session_user not in ('authenticator', 'anon', 'authenticated')) then
    return false;
  end if;
  insert into public.sicherheit_journal_1217 (punkt, geste, wer, rolle, ergebnis, detail)
  values ('f2b', p_geste, v_wer, nullif(v_rolle, ''), 'abgelehnt', jsonb_build_object('grund', 'nur service_role'));
  return true;
end;
$$;
revoke all on function public.c14_f2b_garde(text) from public, anon, authenticated, service_role;

create or replace function public.c14_f2b_abgelehnt()
returns jsonb language sql immutable security definer set search_path = '' as $$
  select jsonb_build_object('fehler', '42501', 'text', 'Funktionskörper ändert nur der Dienst (service_role). Der Versuch ist im Sicherheitsjournal vermerkt.');
$$;
revoke all on function public.c14_f2b_abgelehnt() from public, anon, authenticated, service_role;

create or replace function public.c14_f2b_spur(p_geste text, p_marken jsonb)
returns void language plpgsql volatile security definer set search_path = '' as $$
begin
  if not public.c14_f2b_nur_service_an() then return; end if;
  insert into public.sicherheit_journal_1217 (punkt, geste, wer, rolle, ergebnis, detail)
  values ('f2b', p_geste, auth.uid(), nullif(coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', ''), ''), 'erlaubt',
          jsonb_build_object('marken', coalesce(p_marken, '[]'::jsonb)));
end;
$$;
revoke all on function public.c14_f2b_spur(text, jsonb) from public, anon, authenticated, service_role;

-- 700000 absente (mondes de banc qui l'écartent) : rien n'est redéfini, comme 200400.
do $c14f$
begin
  if to_regprocedure('public.zwilling_f2b_anwenden()') is null or to_regprocedure('public.zwilling_f2b_zurueck()') is null
     or to_regprocedure('public.netz_frist_mindest_gf()') is null then
    raise notice '20261217410000 : 20261213700000 absente — les gestes f2b ne sont pas redéfinis';
    return;
  end if;
  execute $c14$create or replace function public.zwilling_f2b_anwenden()
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  g record;
  v_out text[] := '{}';
  v_fr boolean := public.zwilling_fristen_wirken_an();
  v_ls boolean := public.zwilling_leitstand_an();
begin
  if public.c14_f2b_garde('anwenden') then return public.c14_f2b_abgelehnt(); end if;   -- C14 ① : clé AN → service_role seul (sinon refus journalisé) ; AUS : rien
  perform public.netz_frist_mindest_gf();
  if not v_fr and not v_ls then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  for g in select * from public.zwilling_f2b_greffen_liste() loop
    continue when (g.teil = 'fristen' and not v_fr) or (g.teil = 'simulator' and not v_ls);
    perform public.zwilling_f2b_greffen(g.fn, g.motiv, g.neu, g.marke);
    v_out := v_out || btrim(g.marke);
  end loop;
  perform public.c14_f2b_spur('anwenden', to_jsonb(v_out));   -- C14 ① : clé AN → la trace des greffes posées ; AUS : rien
  return jsonb_build_object('gesetzt', to_jsonb(v_out));
end;
$$$c14$;
  execute $c14$revoke all on function public.zwilling_f2b_anwenden() from public, anon$c14$;
  execute $c14$grant execute on function public.zwilling_f2b_anwenden() to authenticated, service_role$c14$;
  -- LE RETOUR : toutes les greffes retirées (toujours permis : il rend l'app d'hier). → { entfernt:[marque…] }
  execute $c14$create or replace function public.zwilling_f2b_zurueck()
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  g record;
  v_out text[] := '{}';
begin
  if public.c14_f2b_garde('zurueck') then return public.c14_f2b_abgelehnt(); end if;   -- C14 ① : idem pour le retour (il réécrit aussi des corps)
  perform public.netz_frist_mindest_gf();
  for g in select * from public.zwilling_f2b_greffen_liste() loop
    if public.zwilling_f2b_entgreffen(g.fn, g.motiv, g.neu, g.marke) then v_out := v_out || btrim(g.marke); end if;
  end loop;
  perform public.c14_f2b_spur('zurueck', to_jsonb(v_out));
  return jsonb_build_object('entfernt', to_jsonb(v_out));
end;
$$$c14$;
  execute $c14$revoke all on function public.zwilling_f2b_zurueck() from public, anon$c14$;
  execute $c14$grant execute on function public.zwilling_f2b_zurueck() to authenticated, service_role$c14$;
end
$c14f$;
