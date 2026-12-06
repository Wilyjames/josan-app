-- =============================================================================
-- 20261206100700 · M10-L (06.12.2026) — Lexoffice : le tic n'appelle plus la fonction de bord toutes les 5 minutes pour des
--  Testläufe qui attendent la clé (mission 21 point 7 ; audit des circuits du 04.12, équipe B, défaut transmis B2 T5).
-- =============================================================================
-- LE DÉFAUT : kraftstoff_lexoffice_ticken (20261201005100, l. 455-458) appelle l'edge dès qu'une ligne wartet / fehler est
--  échue. Une ligne `wartet` avec `trocken_am` (Testlauf re-freigegeben, D4 de 005140) n'est JAMAIS prise par
--  kraftstoff_lexoffice_holen tant que la fonction de bord tourne en mode TROCKEN (aucune clé Lexoffice) — 005150 l. 169 :
--  le tic appelle donc l'edge toutes les 5 minutes, à vide, sans fin.
-- LE CORRECTIF, sous la clé SERVEUR read_from["kraftstoff:lexoffice_tick_trocken_1206"] (AUS = hier) :
--  clé AN, si les SEULES lignes échues sont de ces Testläufe en attente (ni ligne sans trocken_am, ni ligne que holen range
--  dans tous les modes : retirée sans voucher → verworfen, 8 essais → aufgegeben), et si rien ne montre un mode réel depuis
--  une heure (aucune ligne avec POST tenté ou envoi, touchée depuis 60 min), le tic n'appelle qu'UNE fois par heure
--  (retour « testlauf_wartet », rien d'écrit). Le mode de l'edge (clé dans l'environnement de la fonction ou dans l'app)
--  n'est pas lisible ici : l'appel horaire le sonde. Dès qu'un appel réel prend des lignes (post_versucht), la cadence de
--  5 minutes revient d'elle-même.
-- CE QUI CHANGE : le corps de kraftstoff_lexoffice_ticken(), et lui seul : celui de 20261201005100 repris tel quel, plus
--  deux passages marqués « lot tick-trocken (20261206100700) ». Même signature, VOLATILE, SECURITY DEFINER, search_path '',
--  mêmes droits (aucun ; le job pg_cron de 005110 l'appelle en propriétaire).
-- CE QUI NE CHANGE PAS : holen, ergebnis, la table, le job pg_cron, la fonction de bord, l'écran, la paie. Aucune donnée
--  n'est lue ni écrite par ce fichier (aucun DELETE, aucun UPDATE).
-- GARDE (avant toute écriture) : 42883 si la fonction manque (20261201005100 d'abord) ; 55000 si le corps en place n'est ni
--  celui de 20261201005100 (md5 d3e094d5b1351b070bb1b54fba127416) ni celui que pose ce fichier (md5 68411115018866777a2a7d1213b8c774 : rejouable).
-- INVERSE : supabase/rollback/20261206100700_kraftstoff_lexoffice_tick_trocken_inverse.sql (55000 sous la clé AN).
-- Banc : src/__tests__/m10-b-transmis-1206/lexoffice-tick-trocken-pglite.test.js · fiche
--  docs/schalter/kraftstoff-lexoffice-tick-trocken-1206.md
-- =============================================================================
do $tick$
declare
  v_md5 text;
begin
  if to_regprocedure('public.kraftstoff_lexoffice_ticken()') is null then
    raise exception '20261206100700 : kraftstoff_lexoffice_ticken (20261201005100) does not exist' using errcode = '42883';
  end if;
  select md5(p.prosrc) into v_md5 from pg_proc p where p.oid = to_regprocedure('public.kraftstoff_lexoffice_ticken()');
  if v_md5 not in ('d3e094d5b1351b070bb1b54fba127416', '68411115018866777a2a7d1213b8c774') then
    raise exception '20261206100700 : kraftstoff_lexoffice_ticken porte un corps inconnu (md5 %) — ni celui de 20261201005100 ni celui de ce fichier ; rien n''est écrit', v_md5 using errcode = '55000';
  end if;
end
$tick$;

-- kraftstoff_lexoffice_ticken : le corps de 20261201005100 + la cadence horaire des Testläufe en attente (passages marqués)
create or replace function public.kraftstoff_lexoffice_ticken()
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  u public.kraftstoff_lexoffice_uhr;
  v_schluessel text;
  -- lot tick-trocken (20261206100700) : la clé, lue une fois
  v_an boolean := coalesce((select c.value ->> 'kraftstoff:lexoffice_tick_trocken_1206' from public.app_config c where c.key = 'read_from'), '') = 'an';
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
  -- lot tick-trocken (20261206100700) : clé AN, les seules lignes échues sont des Testläufe re-freigegeben qui attendent la
  -- clé Lexoffice (trocken_am : holen en mode TROCKEN ne les prend jamais, D4) et rien ne montre un mode réel depuis une
  -- heure (aucun POST tenté ni envoi récent) : au plus UN appel par heure au lieu d'un toutes les 5 minutes
  if v_an and u.letzter_aufruf is not null and u.letzter_aufruf > now() - interval '60 minutes'
     and not exists (select 1 from public.kraftstoff_lexoffice_belege b
                      where b.status in ('wartet', 'fehler') and b.naechster_versuch <= now()
                        and (b.lease_bis is null or b.lease_bis <= now())
                        and (b.trocken_am is null or b.versuche >= 8
                             or (b.zurueckgezogen_am is not null and b.lexoffice_voucher_id is null)))
     and not exists (select 1 from public.kraftstoff_lexoffice_belege b
                      where (b.post_versucht or b.gesendet_am is not null) and b.aktualisiert_am > now() - interval '60 minutes') then
    return 'testlauf_wartet';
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
$$;
revoke all on function public.kraftstoff_lexoffice_ticken() from public, anon, authenticated, service_role;
