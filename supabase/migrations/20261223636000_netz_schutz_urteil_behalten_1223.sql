-- =============================================================================
-- 20261223636000 · SRV2-SCHNELL (23.12.2026, compte 4, ordre du Chef : la lenteur du Leitwerk) — LE VERDICT DE PROTECTION GARDÉ D'UNE DEMANDE À L'AUTRE.
-- ÉCRITE SEULEMENT : COORD2 la pose. AUCUN VERDICT NE CHANGE : schutz_urteil_kern_1222 / 1214 (la paie, l'argent, « neu ») ne sont pas touchées.
--
-- CONSTAT (PostgreSQL 17.6, monde inventé, ouverture du Leitwerk rejouée) : netz_zwilling_verlauf prend à elle seule un cinquième du temps de la base
--   (2,1 s à la moitié des appels en production le 23.12.). Plus de la moitié va à environ 3 200 verdicts, recalculés à CHAQUE demande alors que rien
--   n'a changé depuis la précédente. Pendant ce temps kv_zeilen_lesen, kv_tabellen_lesen et plan_wochen_lesen attendent leur tour.
-- CORRECTIF : une petite table garde le verdict de chaque sujet avec l'empreinte de TOUT ce dont il dépend. Même empreinte → le verdict gardé ;
--   autre empreinte → jugé comme hier, puis gardé. L'empreinte (netz_schutz_abdruck_1223), prise une fois par instruction :
--   · la version physique (xmin, ctid, fichier) de chaque ligne des cinq petites tables lues par le juge, et de la carte des clés ;
--     toute écriture change la version de sa ligne, y compris dans la transaction en cours ;
--   · la version de chaque fonction du juge : une migration qui en change une vide la mémoire toute seule.
-- ÉCRITURE : une seule transaction à la fois écrit la mémoire (verrou essayé, jamais attendu) ; les autres jugent sans garder. Une lecture seule n'écrit pas.
-- CE QUI NE CHANGE PAS : signature, type, STABLE, SECURITY DEFINER, search_path vide, droits. La table ne porte que des empreintes et la classe, aucun texte,
--   aucun nom ; fermée à tous ; elle peut être vidée à tout moment.
-- GARDE : un corps inattendu (md5) de netz_motor_schutz est laissé tel quel, avec un avertissement.
-- ORDRE DES RETOURS : ce retour-ci AVANT celui de 20261223625000.
-- ROLLBACK : supabase/rollback/20261223636000_netz_schutz_urteil_behalten_1223_inverse.sql
-- BANC : src/__tests__/srv2-schnell2-1223/schutz-behalten.test.js
-- =============================================================================
create table if not exists public.netz_schutz_urteile_1223 (
  schluessel text primary key,   -- md5(Ablauf, étape, signal) : la même que dans netz_motor_schutz
  abdruck text not null,         -- l'état dont dépend le verdict
  urteil text,                   -- la classe (paie, geld, kunde, neu, … ou null)
  am timestamptz not null default now()
);
alter table public.netz_schutz_urteile_1223 enable row level security;   -- aucune politique : seules les fonctions SECURITY DEFINER y touchent
revoke all on table public.netz_schutz_urteile_1223 from public, anon, authenticated;
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('netz_schutz_urteile_1223', 'system', 'Mémoire technique du juge de protection (SRV2-SCHNELL, 23.12.2026) : se reconstruit toute seule, peut se vider.', null, 0)
on conflict (tabelle) do nothing;

create or replace function public.netz_schutz_abdruck_1223()
 returns text language sql stable security definer set search_path to ''
as $f$
  select md5(concat_ws('|',
    (select string_agg(x.xmin::text || x.ctid::text, ',' order by x.ctid) from public.tagesbericht_ablaeufe x), 'a',
    (select string_agg(x.xmin::text || x.ctid::text, ',' order by x.ctid) from public.netz_schutz_klassen x), 'k',
    (select string_agg(x.xmin::text || x.ctid::text, ',' order by x.ctid) from public.netz_motor_einstellungen x), 'e',
    (select string_agg(x.xmin::text || x.ctid::text, ',' order by x.ctid) from public.netz_echt_alles x), 'd',
    (select string_agg(x.xmin::text || x.ctid::text, ',' order by x.ctid) from public.netz_steuerung_versionen x), 'v',
    (select x.xmin::text || x.ctid::text from public.app_config x where x.key = 'read_from'), 'c',
    (select string_agg(coalesce(pg_catalog.pg_relation_filenode(t)::text, '-'), ',' order by o)
       from unnest(array['public.tagesbericht_ablaeufe', 'public.netz_schutz_klassen', 'public.netz_motor_einstellungen', 'public.netz_echt_alles',
                         'public.netz_steuerung_versionen', 'public.app_config']::regclass[]) with ordinality u(t, o)), 'f',
    (select string_agg(p.xmin::text || p.ctid::text, ',' order by p.oid) from pg_catalog.pg_proc p
      where p.pronamespace = 'public'::regnamespace and p.proname = any (array[
        'schutz_urteil_kern_1214', 'schutz_urteil_kern_1222', 'schutz_wort_memo_1222', 'perf_netz_schutz_wort_1222_an', 'netz_motor_schutz',
        'netz_motor_werte', 'netz_motor_standard', 'netz_schutz_cache', 'netz_schutz_klasse_von', 'netz_schutz_wortliste',
        'netz_echt_alles_an', 'netz_echt_alles_frei', 'netz_echt_alles_tx', 'netz_echt_alles_norm', 'netz_echt_alles_lohnwort',
        'netz_echt_alles_lohn_gespeichert', 'netz_echt_alles_lohn_modell', 'netz_geld_stufe1_an', 'netz_paie_schritt_an', 'netz_paie_schritt_tx',
        'netz_paie_schritt_lohn', 'netz_paie_schritt_klasse', 'netz_paie_schritt_leitung', 'netz_paie_schritt_wort']::name[]))));
$f$;
revoke all on function public.netz_schutz_abdruck_1223() from public, anon, authenticated;

create or replace function public.netz_schutz_merken_1223(p_schluessel text, p_abdruck text, p_urteil text)
 returns void language plpgsql volatile security definer set search_path to ''
as $f$
begin
  -- une seule transaction écrit à la fois, jamais d'attente ; une transaction en lecture seule ou à vue figée n'écrit pas
  if p_abdruck is null or current_setting('transaction_read_only', true) = 'on' or current_setting('transaction_isolation', true) <> 'read committed'
     or not pg_catalog.pg_try_advisory_xact_lock(1223636, 0) then return; end if;
  insert into public.netz_schutz_urteile_1223 as m (schluessel, abdruck, urteil) values (p_schluessel, p_abdruck, p_urteil)
  on conflict (schluessel) do update set abdruck = excluded.abdruck, urteil = excluded.urteil, am = now() where m.abdruck is distinct from excluded.abdruck;
end;
$f$;
revoke all on function public.netz_schutz_merken_1223(text, text, text) from public, anon, authenticated;

do $srv2$
declare
  v text := (select replace(p.prosrc, E'\r', '') from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.netz_motor_schutz(text,integer,text)'));
begin
  if position('SRV2 20261223636000' in coalesce(v, '')) > 0 then return; end if;   -- déjà posée
  if md5(coalesce(v, '')) <> 'f0fa82e3a7c4ba53b364b6b2bf3566e4' then
    raise warning 'SRV2 20261223636000 : netz_motor_schutz n''est pas le corps attendu (md5 %), laissée telle quelle', md5(v);
    return;
  end if;
  execute $srv2neu$create or replace function public.netz_motor_schutz(p_ablauf text, p_nr integer, p_signal text)
 returns text language plpgsql stable security definer set search_path to ''
as $function$
declare   -- SRV2 20261223625000 · SRV2 20261223636000
  v_a text;   -- SRV2 636000 : l'empreinte de l'état dont dépend un verdict
  -- SRV2 1223 : la même empreinte qu'hier (heure de l'instruction, sceau, lignes écrites par la transaction dans les six tables), écrite sans sous-requête
  t1 regclass := to_regclass('public.tagesbericht_ablaeufe');
  t2 regclass := to_regclass('public.netz_schutz_klassen');
  t3 regclass := to_regclass('public.netz_motor_einstellungen');
  t4 regclass := to_regclass('public.app_config');
  t5 regclass := to_regclass('public.netz_echt_alles');
  t6 regclass := to_regclass('public.netz_steuerung_versionen');
  v_stempel text := statement_timestamp()::text || '|' || coalesce(current_setting('netz.echt_alles', true), '') || '|'
    || coalesce(pg_catalog.pg_stat_get_xact_tuples_inserted(t1) + pg_catalog.pg_stat_get_xact_tuples_updated(t1) + pg_catalog.pg_stat_get_xact_tuples_deleted(t1), 0)::text || ','
    || coalesce(pg_catalog.pg_stat_get_xact_tuples_inserted(t2) + pg_catalog.pg_stat_get_xact_tuples_updated(t2) + pg_catalog.pg_stat_get_xact_tuples_deleted(t2), 0)::text || ','
    || coalesce(pg_catalog.pg_stat_get_xact_tuples_inserted(t3) + pg_catalog.pg_stat_get_xact_tuples_updated(t3) + pg_catalog.pg_stat_get_xact_tuples_deleted(t3), 0)::text || ','
    || coalesce(pg_catalog.pg_stat_get_xact_tuples_inserted(t4) + pg_catalog.pg_stat_get_xact_tuples_updated(t4) + pg_catalog.pg_stat_get_xact_tuples_deleted(t4), 0)::text || ','
    || coalesce(pg_catalog.pg_stat_get_xact_tuples_inserted(t5) + pg_catalog.pg_stat_get_xact_tuples_updated(t5) + pg_catalog.pg_stat_get_xact_tuples_deleted(t5), 0)::text || ','
    || coalesce(pg_catalog.pg_stat_get_xact_tuples_inserted(t6) + pg_catalog.pg_stat_get_xact_tuples_updated(t6) + pg_catalog.pg_stat_get_xact_tuples_deleted(t6), 0)::text;
  v_s text := md5(coalesce(p_ablauf, '') || chr(1) || coalesce(p_nr::text, '') || chr(1) || coalesce(p_signal, '') || chr(1)
                                   || (p_ablauf is null)::text || (p_nr is null)::text || (p_signal is null)::text);
  v_k text := 'josan.nmsf_' || left(v_s, 2);   -- SRV2 1223 : 256 cases au lieu d'un réglage par sujet (chaque sortie de fonction reparcourt tous les réglages de la transaction)
  v_m text := coalesce(current_setting(v_k, true), '');
  v_p int;
  v_r text;
begin
  if split_part(v_m, chr(2), 1) = v_stempel then
    v_p := strpos(v_m, chr(2) || v_s || '=');
    if v_p > 0 then return nullif(split_part(substr(v_m, v_p + 34), chr(2), 1), chr(3)); end if;
  end if;
  -- SRV2 636000 : le verdict déjà rendu par une demande précédente, tant que RIEN de ce dont il dépend n'a changé (empreinte prise une fois par instruction)
  v_a := current_setting('josan.nms_abdruck_1223', true);
  if split_part(coalesce(v_a, ''), chr(2), 1) is distinct from v_stempel then
    v_a := v_stempel || chr(2) || public.netz_schutz_abdruck_1223();
    perform set_config('josan.nms_abdruck_1223', v_a, true);
  end if;
  v_a := split_part(v_a, chr(2), 2);
  select m.urteil into v_r from public.netz_schutz_urteile_1223 m where m.schluessel = v_s and m.abdruck = v_a;
  if not found then
  -- C2-VITESSE-SERVEUR 1222 : la clé lue UNE fois par instruction, même empreinte v_stempel (relue dès que la transaction écrit app_config)
  if split_part(coalesce(current_setting('josan.nms_wort_1222', true), ''), chr(2), 1) is distinct from v_stempel then
    perform set_config('josan.nms_wort_1222', v_stempel || chr(2) || public.perf_netz_schutz_wort_1222_an()::text, true);
  end if;
  if split_part(current_setting('josan.nms_wort_1222', true), chr(2), 2) = 'true' then v_r := public.schutz_urteil_kern_1222(p_ablauf, p_nr, p_signal); else   -- C2-VITESSE-SERVEUR 1222
  v_r := public.schutz_urteil_kern_1214(p_ablauf, p_nr, p_signal);
  end if;   -- C2-VITESSE-SERVEUR 1222
  perform public.netz_schutz_merken_1223(v_s, v_a, v_r);
  end if;   -- SRV2 636000
  v_m := coalesce(current_setting(v_k, true), '');   -- SRV2 1223 : relue, le verdict a pu en juger un autre et remplir la même case
  perform set_config(v_k, case when split_part(v_m, chr(2), 1) = v_stempel then v_m else v_stempel end || chr(2) || v_s || '=' || coalesce(v_r, chr(3)), true);
  return v_r;
end;
$function$$srv2neu$;
end
$srv2$;
