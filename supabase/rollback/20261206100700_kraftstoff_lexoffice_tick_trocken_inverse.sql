-- =============================================================================
-- INVERSE de 20261206100700_kraftstoff_lexoffice_tick_trocken.sql (M10-L, mission 21 pt 7, T5) — JAMAIS JOUÉ D'OFFICE.
-- GARDE, avant toute écriture :
--  · 55000 tant que read_from["kraftstoff:lexoffice_tick_trocken_1206"] = "an" (l'éteindre d'abord) ;
--  · 55000 si le corps en place de kraftstoff_lexoffice_ticken n'est ni celui que pose 20261206100700
--    (md5 68411115018866777a2a7d1213b8c774) ni celui que cet inverse rend (md5 d3e094d5b1351b070bb1b54fba127416, rejouable).
-- Fonction ABSENTE (005100⁻¹ déjà joué) : rien n'est fait — l'inverse ne la recrée pas.
-- Sinon : rend à kraftstoff_lexoffice_ticken le corps de 20261201005100 À L'OCTET (prosrc identique ; seul le délimiteur
--  du texte change : $f$), droits réémis à l'identique. Aucune donnée touchée. Rejouable. À jouer AVANT 20261201005100⁻¹.
-- =============================================================================
do $inv$
declare
  v_md5 text;
begin
  if coalesce((select c.value ->> 'kraftstoff:lexoffice_tick_trocken_1206' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'inverse 20261206100700 : la clé kraftstoff:lexoffice_tick_trocken_1206 est AN — l''éteindre d''abord' using errcode = '55000';
  end if;
  if to_regprocedure('public.kraftstoff_lexoffice_ticken()') is null then
    raise notice 'inverse 20261206100700 : kraftstoff_lexoffice_ticken absente — rien à rendre';
    return;
  end if;
  select md5(p.prosrc) into v_md5 from pg_proc p where p.oid = to_regprocedure('public.kraftstoff_lexoffice_ticken()');
  if v_md5 not in ('68411115018866777a2a7d1213b8c774', 'd3e094d5b1351b070bb1b54fba127416') then
    raise exception 'inverse 20261206100700 : kraftstoff_lexoffice_ticken ne porte pas la marque du lot tick-trocken (md5 %) — rien n''est écrit', v_md5 using errcode = '55000';
  end if;
  -- le corps de 20261201005100, à l'octet
  execute $ddl$
create or replace function public.kraftstoff_lexoffice_ticken()
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $f$
declare
  u public.kraftstoff_lexoffice_uhr;
  v_schluessel text;
begin
  if not public.kraftstoff_lexoffice_an() then
    return 'aus';
  end if;
  if not exists (select 1 from public.kraftstoff_lexoffice_belege b
                  where b.status in ('wartet', 'fehler') and b.naechster_versuch <= now()
                    and (b.lease_bis is null or b.lease_bis <= now())) then
    return 'nichts';
  end if;
  select * into u from public.kraftstoff_lexoffice_uhr where id = 1 for update;
  if not found then
    return 'uhr_fehlt';
  end if;
  if u.letzter_aufruf is not null and u.letzter_aufruf > now() - interval '4 minutes' then
    return 'laeuft';
  end if;
  if u.edge_url is null then
    update public.kraftstoff_lexoffice_uhr set letzter_grund = 'url_fehlt' where id = 1;
    return 'url_fehlt';
  end if;
  if to_regprocedure('net.http_post(text,jsonb,jsonb,jsonb,integer)') is null then
    update public.kraftstoff_lexoffice_uhr set letzter_grund = 'pg_net_fehlt' where id = 1;
    return 'pg_net_fehlt';
  end if;
  if to_regclass('vault.decrypted_secrets') is not null then
    execute 'select s.decrypted_secret from vault.decrypted_secrets s where s.name = $1' into v_schluessel
      using 'lexoffice_tankbeleg_schluessel';
  end if;
  if v_schluessel is null then
    update public.kraftstoff_lexoffice_uhr set letzter_grund = 'schluessel_fehlt' where id = 1;
    return 'schluessel_fehlt';
  end if;
  execute 'select net.http_post(url := $1, body := $2, headers := $3, timeout_milliseconds := $4)'
    using u.edge_url, '{"menge":10}'::jsonb,
          jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || v_schluessel),
          120000;
  update public.kraftstoff_lexoffice_uhr set letzter_aufruf = now(), letzter_grund = 'aufgerufen' where id = 1;
  return 'aufgerufen';
end;
$f$;
$ddl$;
  execute 'revoke all on function public.kraftstoff_lexoffice_ticken() from public, anon, authenticated, service_role';
end
$inv$;
