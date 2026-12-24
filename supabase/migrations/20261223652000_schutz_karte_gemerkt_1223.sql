-- 20261223652000 (23.12.2026) C2-VITESSE-SERVEUR : L'OUVERTURE NE JUGE PLUS 252 FOIS LES MÊMES ÉTAPES.
--  AVANT : netz_eskalation_lesen redemandait à netz_reglage_schutz le verdict de chaque étape de chaque Ablauf, à chaque ouverture : 1,63 s vue du navigateur
--  en production le 23.12. Ces verdicts ne changent que si un modèle, une classe, un réglage ou une clé change.
--  LE GESTE : la carte des verdicts est gardée avec l'état exact de ce que le juge lit. MÊME RÉPONSE. Le juge et chaque écriture restent comme avant.
--  Aucune donnée métier, aucun droit, aucune clé, aucune tâche modifiés.
--  GARDE : un corps inattendu (md5) : rien n'est posé, avec un avertissement.
--  RETOUR : supabase/rollback/20261223652000_schutz_karte_gemerkt_1223_inverse.sql
do $c2$
declare
  c_weit constant text := '([1-9]|[1-3][0-9]|40)';   -- jumeau_nr_filter_setzen(true) écrit ce filtre à la place de [1-8] dans le corps
  v_da text := (select replace(p.prosrc, E'\r', '') from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.netz_eskalation_lesen()'));
begin
  if exists (select 1 from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.netz_eskalation_lesen()') and position('20261223652000' in p.prosrc) > 0) then return; end if;
  if md5(replace(v_da, c_weit, '[1-8]')) is distinct from 'f786337ffe9f13742b7b99263e53d3e6' then
    raise warning '20261223652000 : corps inattendu (netz_eskalation_lesen), rien n''est posé'; return;
  end if;
  create table if not exists public.netz_schutz_karte_gemerkt_1223 (
    id    int primary key check (id = 1),
    stand text not null,
    karte jsonb not null,
    am    timestamptz not null default now()
  );
  alter table public.netz_schutz_karte_gemerkt_1223 enable row level security;
  revoke all on table public.netz_schutz_karte_gemerkt_1223 from public, anon, authenticated;
  comment on table public.netz_schutz_karte_gemerkt_1223 is 'Interner Merker (20261223652000): das Schutz-Urteil je Schritt und der Stand seiner Eingaben. Leeren kostet nur eine volle Rechnung.';
  if to_regclass('public.tabellen_klassen') is not null then   -- sans classe, la remise à zéro d'usine refuserait la table
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('netz_schutz_karte_gemerkt_1223', 'system', 'Technischer Merker der Schutz-Urteile je Ablauf-Schritt (C2-VITESSE-SERVEUR, 23.12.2026) : keine Fachdaten, entsteht von selbst neu.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
  execute $c2neu$CREATE OR REPLACE FUNCTION public.netz_schutz_karte_1223(p_nr text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
-- 20261223652000 (C2-VITESSE-SERVEUR) : { "ablauf#nr" : verdict de netz_reglage_schutz }. Le juge lui-même n'est pas touché, et chaque écriture le redemande.
-- Le stand porte tout ce que le juge lit : modèles, fonctions, classes, réglages du moteur, clés, décision « echt alles », et le corps de ses fonctions.
-- Avec l'heure : un calcul complet chaque heure, quoi qu'il arrive. Un juge en panne (« unbekannt ») n'est jamais gardé.
declare
  v_stand text;
  v_out jsonb;
  v_frei boolean := coalesce(current_setting('netz.echt_alles', true), '') = '';   -- un réglage de transaction change le juge : rien n'est gardé ni relu
begin
  if v_frei then
    select md5(concat_ws('|', p_nr, date_trunc('hour', now()),
        (select md5(string_agg(a.id || a.xmin::text || a.ctid::text, '|' order by a.id collate "C")) from public.tagesbericht_ablaeufe a),
        (select md5(string_agg(f.id || f.xmin::text || f.ctid::text, '|' order by f.id collate "C")) from public.tagesbericht_funktionen f),
        (select md5(string_agg(k.art || ':' || k.element || k.xmin::text || k.ctid::text, '|' order by k.art collate "C", k.element collate "C")) from public.netz_schutz_klassen k),
        (select string_agg(e.xmin::text || e.ctid::text, '|' order by e.ctid) from public.netz_motor_einstellungen e),
        (select string_agg(e.xmin::text || e.ctid::text, '|' order by e.ctid) from public.netz_echt_alles e),
        (select md5(string_agg(v.xmin::text || v.ctid::text, '|' order by v.ctid)) from public.netz_steuerung_versionen v),
        (select c.xmin::text || c.ctid::text from public.app_config c where c.key = 'read_from'),
        (select md5(string_agg(p.oid::text || p.xmin::text, '|' order by p.oid)) from pg_catalog.pg_proc p
          where p.pronamespace = 'public'::regnamespace and p.proname ~ '^(netz_(schutz|motor|reglage|echt|paie|geld|wort)|schutz_|schluessel_gemerkt|perf_|zwilling_alle_sinne)')))
      into v_stand;
    select g.karte into v_out from public.netz_schutz_karte_gemerkt_1223 g where g.id = 1 and g.stand = v_stand;
    if found then return v_out; end if;
  end if;
  v_out := coalesce((select jsonb_object_agg(a.id || '#' || (s ->> 'nr'), public.netz_reglage_schutz(a.id, (s ->> 'nr')::int))
                 from public.tagesbericht_ablaeufe a
                 cross join lateral jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s
                where a.archiviert_am is null and (s ->> 'nr') ~ p_nr), '{}'::jsonb);
  -- écrire seulement si c'est possible tout de suite : jamais dans une lecture seule, jamais en attendant un autre poste
  if v_frei and current_setting('transaction_read_only') <> 'on' and not exists (select 1 from jsonb_each_text(v_out) x where x.value = 'unbekannt')
     and pg_catalog.pg_try_advisory_xact_lock(20261223, 652000) then
    insert into public.netz_schutz_karte_gemerkt_1223 as g (id, stand, karte, am) values (1, v_stand, v_out, now())
    on conflict (id) do update set stand = excluded.stand, karte = excluded.karte, am = excluded.am;
  end if;
  return v_out;
end;
$function$$c2neu$;
  revoke all on function public.netz_schutz_karte_1223(text) from public, anon, authenticated;
  execute replace($c2neu$CREATE OR REPLACE FUNCTION public.netz_eskalation_lesen()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_wer uuid := public.netz_eskalation_leitung();
  w jsonb := public.netz_motor_werte();
begin
  return jsonb_build_object(
    'max_werktage', 60,
    'paliers', jsonb_build_array('erinnerung', 'vertretung', 'leitung', 'gf'),
    'standard', case when jsonb_typeof(w -> 'paliers') = 'object' then w -> 'paliers' else '{}'::jsonb end,
    -- le juge en vigueur pour chaque étape (null : « frei » explicite) — l'écran refuse comme le serveur, avant la simulation
    'schutz', public.netz_schutz_karte_1223('^[1-8]$')   -- 20261223652000 : la même carte, gardée ; le filtre des numéros reste ici, où jumeau_nr_filter_setzen le change
                ,
    'ketten', coalesce((select jsonb_agg(jsonb_build_object('ablauf_id', x.ablauf_id, 'nr', x.nr, 'kette', x.kette, 'version', x.version)
                         order by x.ablauf_id collate "C", x.nr) from public.netz_eskalation_ketten x), '[]'::jsonb),
    'liste', coalesce((select jsonb_agg(jsonb_build_object('version', x.version, 'art', x.art, 'ablauf_id', x.ablauf_id, 'nr', x.nr,
                         'alt', x.alt, 'neu', x.neu, 'zurueck_auf', x.zurueck_auf, 'quelle', x.quelle, 'ergebnis', x.ergebnis,
                         'grund', x.grund, 'geaendert_am', x.geaendert_am, 'von_ich', x.geaendert_von is not distinct from v_wer,
                         'gilt', k.version is not distinct from x.version)
                         order by x.version desc)
                 from (select * from public.netz_eskalation_versionen order by version desc limit 50) x
                 left join public.netz_eskalation_ketten k on k.ablauf_id = x.ablauf_id and k.nr = x.nr), '[]'::jsonb));
end;
$function$$c2neu$, '[1-8]', case when position(c_weit in v_da) > 0 then c_weit else '[1-8]' end);
end $c2$;
