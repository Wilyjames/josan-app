-- =============================================================================
-- 20261213700000 · ZWILLING — LOT F2B (Z1, 13.12.2026) : LES FRISTEN AGISSENT AUSSI CÔTÉ SERVEUR, LE SIMULATEUR COMMUN
-- CONNAÎT LES SORTES NEUVES, LA CINQUIÈME BOUCLE (APPRENDRE CHAQUE MOIS).
-- Fiches : docs/schalter/zwilling-fristen-wirken-1213.md (§ serveur), docs/schalter/zwilling-leitstand-voll-1213.md (§ F2B).
-- Repose sur 20261213090000 (Fristen, Regler, simulateur), 20261213140000 (clés du Leitstand et des Fristen) ; tolère
-- 20261213153000 (J3, sorte « baustelle_stopp ») posée ou non.
--
-- ① FRISTEN CÔTÉ SERVEUR (clé zwilling:fristen_wirken_1213). Une aide neuve, zwilling_frist_wirkt_num/_int, lit
--   zwilling_frist_wert (la portée la plus précise) ; clé éteinte, Frist absente, autre unité ou valeur illisible : la
--   valeur d'hier, à l'identique. Elle est greffée — UNE ligne chacune, par remplacement exact dans le texte EN VIGUEUR
--   (pg_get_functiondef, compte vérifié = 1, marque « f2b:<n> » ; aucun corps recopié, rien d'autre ne change) — PAS À LA
--   POSE : par le geste explicite zwilling_f2b_anwenden() (Geschäftsführung ou service_role, clé allumée ; modèle :
--   netz_frist_mindest_anwenden), retiré au caractère près par zwilling_f2b_zurueck(). L'arbre posé garde donc les corps
--   d'hier à l'octet (les bancs qui les épinglent restent verts). Les greffes :
--     f2b:1 netz_motor_vorgang_oeffnen   délai d'une étape d'Ablauf     sorte « schritt », élément « <ablauf>#<nr> », werktage
--     f2b:2 netz_motor_ticken             paliers des relances du Netz   sorte « relance », « netz:<palier> » puis
--                                         (Erinnerung, Vertretung,        « <ablauf>#<nr>:<palier> » (le plus précis l'emporte),
--                                         Leitung, GF)                    werktage ; un palier éteint hier reste éteint
--     f2b:3 aufgabe_eskalation_soll       « Aufgabe eskaliert » (24 h)   « relance », « aufgabe_eskalation », stunden (+ texte)
--     f2b:4 bestaetigung_erinnern         relances de confirmation       « relance », « bestaetigung:1 » (1 j) / « :2 » (3 j), tage
--     f2b:5 bestaetigung_einsatzplanung_erinnern  idem                   « relance », « bestaetigung_einsatzplanung:1 » / « :2 »
--     f2b:6-9 _fz_tuev_soll, _fz_tuev60_soll, _fz_fs_soll, _fz_fs60_soll (les waechter TÜV / Führerschein du serveur)
--                                         avance de l'alerte             « vorwarnung », « <signal>#1..3 », tage ; seuils
--                                         seulement (la priorité reste celle d'hier) ; les trois doivent rester décroissants.
-- ② SIMULATEUR (clé zwilling:leitstand_voll_1213, sous la garde du Regler d'hier). Quatre sortes neuves dans
--   zwilling_szenario_rechnen (greffe f2b:10 : une branche avant « Unbekannte Szenario-Art ») : ausfall_personal, plan,
--   fahrgemeinschaft (l'appareil apporte ses nombres mesurés, le serveur les borne, vérifie leur cohérence et calcule les
--   profils touchés sur le catalogue commun) et ablauf_ausfall (calculé PAR LE SERVEUR : étapes ouvertes du Netz portées par
--   la fonction dans la fenêtre) — posé par le même geste (partie « simulator », clé du Leitstand). Toujours des Übungen
--   (greffe f2b:11 dans zwilling_szenario_speichern) : elles ne
--   s'appliquent pas. Clé éteinte : 22023 « Unbekannte Szenario-Art », comme hier. La contrainte zwilling_szenario.art est
--   élargie (elle garde « baustelle_stopp » de J3).
--   HF3 (arbitrage Z1, 13.12, correction sur place : 700000 n'est posée nulle part) : ausfall_personal, ablauf_ausfall et
--   fahrgemeinschaft sont les sortes de Q6 (640800, 730400 : simuler et exécuter par le même mécanisme) — les greffes f2b:10
--   et f2b:11 ne traitent plus que « plan » (zwilling_f2b_szenario garde ses branches, que rechnen n'appelle plus pour les
--   trois). La contrainte = l'UNION de toutes les sortes (plan_baustelle et ereignis de 640800 compris : une pose avec des
--   lignes existantes ne casse pas). ④ zwilling_prognose_woche reçoit sa ligne tabellen_klassen (betrieb, règle T38/R16).
-- ③ CINQUIÈME BOUCLE (clé zwilling:leitstand_voll_1213). zwilling_prognose_woche : la prévision de la chaîne d'une semaine À
--   VENIR, écrite une fois ; zwilling_lernen_lesen() rend prévisions et Ist des 16 dernières semaines (le client compare,
--   corrige ses seuils et propose un Soll général ; rien ne s'applique seul).
-- ADDITIF : une table neuve (RLS), des fonctions neuves ; les greffes ne se posent que par le geste. AUCUNE table de paie lue, aucun DELETE.
-- Inverse : supabase/rollback/20261213700000_zwilling_f2b_leitstand_inverse.sql (retire les greffes, ferme les portes).
-- =============================================================================

do $pre$
begin
  if to_regprocedure('public.zwilling_frist_wert(text,text,text,text)') is null or to_regprocedure('public.zwilling_fristen_wirken_an()') is null
     or to_regprocedure('public.zwilling_leitstand_an()') is null or to_regprocedure('public.zwilling_szenario_rechnen(text,jsonb)') is null then
    raise exception '20261213700000 : 20261213090000 et 20261213140000 doivent être posées avant';
  end if;
end;
$pre$;

-- ① l'aide : la Frist réglée qui vaut, sinon la valeur d'hier ------------------------------------------------------------
create or replace function public.zwilling_frist_wirkt_num(p_art text, p_element text, p_hier numeric, p_einheit text,
                                                           p_projekt text default null, p_profil text default null)
returns numeric language plpgsql stable security definer set search_path = '' as $$
declare
  v jsonb;
begin
  if p_hier is null or not public.zwilling_fristen_wirken_an() then return p_hier; end if;
  begin
    v := public.zwilling_frist_wert(p_art, p_element, p_projekt, p_profil);
  exception when others then return p_hier;
  end;
  if v is null or (v ->> 'einheit') is distinct from p_einheit or jsonb_typeof(v -> 'wert') is distinct from 'number'
     or (v ->> 'wert')::numeric <= 0 then
    return p_hier;
  end if;
  return (v ->> 'wert')::numeric;
end;
$$;
create or replace function public.zwilling_frist_wirkt_int(p_art text, p_element text, p_hier int, p_einheit text,
                                                           p_projekt text default null, p_profil text default null)
returns int language sql stable security definer set search_path = '' as $$
  select case when p_hier is null then null
              else greatest(1, round(public.zwilling_frist_wirkt_num(p_art, p_element, p_hier::numeric, p_einheit, p_projekt, p_profil)))::int end;
$$;
-- le palier de relance du Netz : la Frist générale du palier, puis celle de l'étape (la plus précise l'emporte)
create or replace function public.zwilling_frist_netz_palier(p_ablauf text, p_nr int, p_palier int, p_hier int)
returns int language plpgsql stable security definer set search_path = '' as $$
declare
  v_name text := (array['erinnerung', 'vertretung', 'leitung', 'gf'])[p_palier];
  v int := p_hier;
begin
  if p_hier is null or v_name is null or not public.zwilling_fristen_wirken_an() then return p_hier; end if;
  v := public.zwilling_frist_wirkt_int('relance', 'netz:' || v_name, v, 'werktage');
  v := public.zwilling_frist_wirkt_int('relance', coalesce(p_ablauf, '') || '#' || coalesce(p_nr::text, '') || ':' || v_name, v, 'werktage');
  return v;
end;
$$;
-- les trois seuils d'un waechter (jours avant l'échéance) : null = aucune Frist réglée → la règle d'hier, à l'identique
create or replace function public.zwilling_frist_waechter_tage(p_signal text, p_hier int[])
returns int[] language plpgsql stable security definer set search_path = '' as $$
declare
  v_basis int[] := p_hier;
  v int[];
  i int;
  v_hat boolean := false;
  w jsonb;
begin
  if not public.zwilling_fristen_wirken_an() then return p_hier; end if;
  if cardinality(v_basis) is distinct from 3 then
    select array(select (t #>> '{}')::int from jsonb_array_elements(k -> 'tage') with ordinality z(t, n) order by n) into v_basis
      from jsonb_array_elements(public.netz_signal_regler_katalog()) k where k ->> 'signal' = p_signal;
  end if;
  if cardinality(v_basis) is distinct from 3 then return p_hier; end if;
  v := v_basis;
  for i in 1..3 loop
    begin w := public.zwilling_frist_wert('vorwarnung', p_signal || '#' || i::text, null, null);
    exception when others then w := null; end;
    if w is not null and (w ->> 'einheit') = 'tage' and jsonb_typeof(w -> 'wert') = 'number' and (w ->> 'wert')::numeric >= 1 then
      v[i] := round((w ->> 'wert')::numeric)::int; v_hat := true;
    end if;
  end loop;
  if not v_hat or not (v[1] > v[2] and v[2] > v[3] and v[3] >= 1) then return p_hier; end if;   -- ordre cassé : hier
  return v;
end;
$$;

do $rv1$
declare f text;
begin
  foreach f in array array['zwilling_frist_wirkt_num(text,text,numeric,text,text,text)', 'zwilling_frist_wirkt_int(text,text,integer,text,text,text)',
                           'zwilling_frist_netz_palier(text,integer,integer,integer)', 'zwilling_frist_waechter_tage(text,integer[])'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
end;
$rv1$;

-- les greffes : remplacement exact dans le texte en vigueur, une seule fois chacune ---------------------------------------
create or replace function public.zwilling_f2b_greffen(p_fn text, p_motiv text, p_neu text, p_marke text, p_soll int default 1)
returns void language plpgsql volatile security definer set search_path = '' as $$
declare
  v_def text;
  v_n int;
begin
  if to_regprocedure(p_fn) is null then raise exception '20261213700000 : % fehlt', p_fn; end if;
  v_def := pg_get_functiondef(to_regprocedure(p_fn));
  if strpos(v_def, p_marke) > 0 then return; end if;   -- déjà greffée (rejouable)
  v_n := (length(v_def) - length(replace(v_def, p_motiv, ''))) / length(p_motiv);
  if v_n <> p_soll then raise exception '20261213700000 : % — Motiv % mal statt %', p_fn, v_n, p_soll; end if;
  execute replace(v_def, p_motiv, p_neu || p_marke);
end;
$$;
revoke all on function public.zwilling_f2b_greffen(text, text, text, text, int) from public, anon, authenticated, service_role;


-- ② le simulateur commun : quatre sortes neuves ---------------------------------------------------------------------------
alter table public.zwilling_szenario drop constraint if exists zwilling_szenario_art_check;
alter table public.zwilling_szenario add constraint zwilling_szenario_art_check
  check (art in ('frist', 'vertretung', 'baustelle_stopp', 'ausfall_personal', 'plan_baustelle', 'ereignis', 'plan',
                 'ablauf_ausfall', 'fahrgemeinschaft'));   -- HF3 (arbitrage Z1, 13.12) : l'UNION des sortes (640800 : plan_baustelle, ereignis)

-- les profils du bureau touchés : les lignes du catalogue des modules nommés
create or replace function public.zwilling_f2b_profile(p_module text[])
returns jsonb language sql stable security definer set search_path = '' as $$
  with z as (select k.id, public.zwilling_zeile_profile(k.profile) p from public.zwilling_katalog k where k.modul = any (p_module))
  select jsonb_build_object(
    'je_profil', coalesce((select jsonb_object_agg(b, n) from (select b, (select count(*) from z where b = any (z.p))::int n
                                                                from unnest(public.zwilling_buero_profile()) b) x where n > 0), '{}'::jsonb),
    'zeilen', (select count(*)::int from z));
$$;

-- les lignes mesurées par l'appareil : [{key, heute, simuliert}] (≤ 12), bornées ; « nur_weniger » : un Ausfall n'ajoute rien
create or replace function public.zwilling_f2b_zeilen(p_z jsonb, p_nur_weniger boolean)
returns jsonb language plpgsql immutable security definer set search_path = '' as $$
begin
  if jsonb_typeof(p_z) is distinct from 'array' or jsonb_array_length(p_z) = 0 or jsonb_array_length(p_z) > 12
     or exists (select 1 from jsonb_array_elements(p_z) e
                 where jsonb_typeof(e) <> 'object' or coalesce(e ->> 'key', '') !~ '^[A-Za-z0-9_:.-]{1,40}$'
                    or (jsonb_typeof(e -> 'heute') not in ('number', 'null')) or jsonb_typeof(e -> 'simuliert') is distinct from 'number'
                    or (e ->> 'simuliert')::numeric < 0 or (e ->> 'simuliert')::numeric > 100000
                    or (jsonb_typeof(e -> 'heute') = 'number' and ((e ->> 'heute')::numeric < 0 or (e ->> 'heute')::numeric > 100000))
                    or (p_nur_weniger and jsonb_typeof(e -> 'heute') = 'number' and e ->> 'key' <> 'offen'
                        and (e ->> 'simuliert')::numeric > (e ->> 'heute')::numeric)) then
    raise exception 'Ungültiges Szenario' using errcode = '22023';
  end if;
  return (select jsonb_agg(jsonb_build_object('key', e ->> 'key',
            'heute', case when jsonb_typeof(e -> 'heute') = 'number' then round((e ->> 'heute')::numeric, 1) end,
            'simuliert', round((e ->> 'simuliert')::numeric, 1)) order by o) from jsonb_array_elements(p_z) with ordinality x(e, o));
end;
$$;

create or replace function public.zwilling_f2b_szenario(p_art text, p_eingaben jsonb)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_z jsonb;
  v_fn text;
  v_tage int;
  v_ab date;
  v_bis date;
  v_schritte int := 0;
  v_ablaeufe int := 0;
begin
  if jsonb_typeof(p_eingaben) is distinct from 'object' then raise exception 'Ungültiges Szenario' using errcode = '22023'; end if;
  if p_art = 'ausfall_personal' then
    v_fn := btrim(coalesce(p_eingaben ->> 'funktion', ''));
    if length(v_fn) not between 1 and 60 or coalesce(p_eingaben ->> 'anzahl', '') !~ '^([1-9]|1[0-9]|20)$' then
      raise exception 'Ungültiges Szenario' using errcode = '22023';
    end if;
    v_z := public.zwilling_f2b_zeilen(p_eingaben -> 'zeilen', true);
    return jsonb_build_object('art', p_art, 'funktion', v_fn, 'anzahl', (p_eingaben ->> 'anzahl')::int, 'zeilen', v_z,
      'baustellen', least(greatest(coalesce((p_eingaben ->> 'baustellen')::int, 0), 0), 500),
      'profile', public.zwilling_f2b_profile(array['einsatzsteuerung', 'bestaetigung', 'durchfuehrung', 'legacy/App.jsx (PlanEdit · Wochenplan)',
                                                   'fahrgemeinschaft', 'unterkunft', 'ln']));
  elsif p_art = 'plan' then
    if length(btrim(coalesce(p_eingaben ->> 'baustelle', ''))) not between 1 and 120 then raise exception 'Ungültiges Szenario' using errcode = '22023'; end if;
    v_z := public.zwilling_f2b_zeilen(p_eingaben -> 'zeilen', false);
    return jsonb_build_object('art', p_art, 'baustelle', btrim(p_eingaben ->> 'baustelle'), 'zeilen', v_z,
      'profile', public.zwilling_f2b_profile(array['einsatzsteuerung', 'legacy/App.jsx (PlanEdit · Wochenplan)', 'unterkunft', 'material',
                                                   'fahrgemeinschaft', 'fuhrpark', 'projekte']));
  elsif p_art = 'fahrgemeinschaft' then
    v_z := public.zwilling_f2b_zeilen(p_eingaben -> 'zeilen', false);
    return jsonb_build_object('art', p_art, 'zeilen', v_z,
      'empfohlen', case when coalesce(p_eingaben ->> 'empfohlen', '') ~ '^[A-Za-z0-9_-]{1,20}$' then p_eingaben ->> 'empfohlen' end,
      'profile', public.zwilling_f2b_profile(array['fahrgemeinschaft', 'fuhrpark']));
  elsif p_art = 'ablauf_ausfall' then
    -- calculé ici : les étapes ouvertes du Netz portées par la fonction, échéance dans la fenêtre ; les Abläufe touchés
    v_fn := btrim(coalesce(p_eingaben ->> 'funktion_id', ''));
    if v_fn !~ '^[a-z0-9_]{2,60}$' or coalesce(p_eingaben ->> 'tage', '10') !~ '^([1-9]|[1-5][0-9]|60)$'
       or coalesce(p_eingaben ->> 'ab_tag', '0') !~ '^([0-9]|[1-2][0-9]|30)$' then
      raise exception 'Ungültiges Szenario' using errcode = '22023';
    end if;
    v_tage := coalesce(p_eingaben ->> 'tage', '10')::int;
    v_ab := (now() at time zone 'Europe/Berlin')::date + coalesce(p_eingaben ->> 'ab_tag', '0')::int;
    v_bis := v_ab + v_tage;
    if to_regclass('public.netz_motor_vorgaenge') is not null then
      execute 'select count(*)::int, count(distinct v.ablauf_id)::int from public.netz_motor_vorgaenge v
                where v.stand = ''offen'' and v.funktion_id = $1 and (v.frist is null or v.frist <= $2)'
        into v_schritte, v_ablaeufe using v_fn, v_bis;
    end if;
    return jsonb_build_object('art', p_art, 'funktion_id', v_fn, 'fenster', jsonb_build_object('von', v_ab, 'bis', v_bis),
      'zeilen', jsonb_build_array(jsonb_build_object('key', 'schritte', 'heute', 0, 'simuliert', v_schritte),
                                  jsonb_build_object('key', 'ablaeufe', 'heute', 0, 'simuliert', v_ablaeufe)),
      'profile', public.zwilling_f2b_profile(array['tagesbericht', 'koordination', 'ketten', 'lib/ketten']));
  end if;
  raise exception 'Unbekannte Szenario-Art' using errcode = '22023';
end;
$$;

do $rv2$
declare f text;
begin
  foreach f in array array['zwilling_f2b_profile(text[])', 'zwilling_f2b_zeilen(jsonb,boolean)', 'zwilling_f2b_szenario(text,jsonb)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
end;
$rv2$;

-- la liste des greffes : (teil, fonction, motif d'hier, texte neuf, marque). « fristen » : clé zwilling:fristen_wirken_1213 ;
-- « simulator » : clé zwilling:leitstand_voll_1213. RIEN n'est greffé à la pose : l'arbre posé garde les corps d'hier à l'octet.
create or replace function public.zwilling_f2b_greffen_liste()
returns table (teil text, fn text, motiv text, neu text, marke text)
language sql immutable security definer set search_path = '' as $$
  select * from (values
    ('fristen', 'public.netz_motor_vorgang_oeffnen(text,integer,text,text,text,uuid)',
    'public.netz_motor_werktage_plus(v_heute, case when jsonb_typeof(v_s -> ''frist_werktage'') = ''number'' then (v_s ->> ''frist_werktage'')::numeric::int else 0 end)',
    'public.netz_motor_werktage_plus(v_heute, coalesce(public.zwilling_frist_wirkt_int(''schritt'', p_ablauf || ''#'' || p_nr::text, case when jsonb_typeof(v_s -> ''frist_werktage'') = ''number'' then (v_s ->> ''frist_werktage'')::numeric::int else 0 end, ''werktage''), 0))',
    '/* f2b:1 */'),
    ('fristen', 'public.netz_motor_ticken()',
    'if v_kette is not null then v_schwelle := v_k_wt; end if;',
    'if v_kette is not null then v_schwelle := v_k_wt; end if; v_schwelle := public.zwilling_frist_netz_palier(r.ablauf_id, r.nr, v_palier, v_schwelle);',
    ' /* f2b:2 */'),
    ('fristen', 'public.aufgabe_eskalation_soll(timestamp with time zone)',
    'if v_geboren is null or v_geboren > p_jetzt - interval ''24 hours'' then continue; end if;',
    'if v_geboren is null or v_geboren > p_jetzt - make_interval(hours => public.zwilling_frist_wirkt_int(''relance'', ''aufgabe_eskalation'', 24, ''stunden'')) then continue; end if;',
    ' /* f2b:3 */'),
    ('fristen', 'public.aufgabe_eskalation_soll(timestamp with time zone)',
    '|| '' hat seit über 24 Stunden nicht reagiert: keine Organisation vorgeschlagen, kein Status gesetzt.''',
    '|| '' hat seit über '' || public.zwilling_frist_wirkt_int(''relance'', ''aufgabe_eskalation'', 24, ''stunden'')::text || '' Stunden nicht reagiert: keine Organisation vorgeschlagen, kein Status gesetzt.''',
    ' /* f2b:3b */'),
    ('fristen', 'public.bestaetigung_erinnern(timestamp with time zone)', 'v_stufe := case when v_tage >= 3 then 2 when v_tage >= 1 then 1 else 0 end;',
    'v_stufe := case when v_tage >= public.zwilling_frist_wirkt_int(''relance'', ''bestaetigung:2'', 3, ''tage'') then 2 when v_tage >= public.zwilling_frist_wirkt_int(''relance'', ''bestaetigung:1'', 1, ''tage'') then 1 else 0 end;',
    ' /* f2b:4 */'),
    ('fristen', 'public.bestaetigung_einsatzplanung_erinnern(timestamp with time zone)', 'v_stufe := case when v_tage >= 3 then 2 when v_tage >= 1 then 1 else 0 end;',
    'v_stufe := case when v_tage >= public.zwilling_frist_wirkt_int(''relance'', ''bestaetigung_einsatzplanung:2'', 3, ''tage'') then 2 when v_tage >= public.zwilling_frist_wirkt_int(''relance'', ''bestaetigung_einsatzplanung:1'', 1, ''tage'') then 1 else 0 end;',
    ' /* f2b:5 */'),
    ('fristen', 'public._fz_tuev_soll(jsonb,timestamp with time zone,boolean)', '-- lot T6a : les paliers et la priorité réglés (zwilling:signal_regler_1204 AN seulement ; AUS : null, la règle d''hier) (hier : —)',
    '-- lot T6a : les paliers et la priorité réglés (zwilling:signal_regler_1204 AN seulement ; AUS : null, la règle d''hier) (hier : —)' || E'\n  v_rt := public.zwilling_frist_waechter_tage(''fahrzeug_tuev_laeuft_ab'', v_rt);', '   -- f2b:6'),
    ('fristen', 'public._fz_tuev60_soll(jsonb,timestamp with time zone)', '-- lot T6a : les paliers et la priorité réglés (zwilling:signal_regler_1204 AN seulement ; AUS : null, la règle d''hier) (hier : —)',
    '-- lot T6a : les paliers et la priorité réglés (zwilling:signal_regler_1204 AN seulement ; AUS : null, la règle d''hier) (hier : —)' || E'\n  v_rt := public.zwilling_frist_waechter_tage(''fahrzeug_tuev_laeuft_ab'', v_rt);', '   -- f2b:7'),
    ('fristen', 'public._fz_fs_soll(jsonb,jsonb,timestamp with time zone)', '-- lot T6a : les paliers et la priorité réglés (zwilling:signal_regler_1204 AN seulement ; AUS : null, la règle d''hier) (hier : —)',
    '-- lot T6a : les paliers et la priorité réglés (zwilling:signal_regler_1204 AN seulement ; AUS : null, la règle d''hier) (hier : —)' || E'\n  v_rt := public.zwilling_frist_waechter_tage(''fuehrerschein_laeuft_ab'', v_rt);', '   -- f2b:8'),
    ('fristen', 'public._fz_fs60_soll(jsonb,jsonb,timestamp with time zone)', '-- lot T6a : les paliers et la priorité réglés (zwilling:signal_regler_1204 AN seulement ; AUS : null, la règle d''hier) (hier : —)',
    '-- lot T6a : les paliers et la priorité réglés (zwilling:signal_regler_1204 AN seulement ; AUS : null, la règle d''hier) (hier : —)' || E'\n  v_rt := public.zwilling_frist_waechter_tage(''fuehrerschein_laeuft_ab'', v_rt);', '   -- f2b:9'),
    ('simulator', 'public.zwilling_szenario_rechnen(text,jsonb)',
    'raise exception ''Unbekannte Szenario-Art'' using errcode = ''22023'';',
    'if p_art = ''plan'' and public.zwilling_leitstand_an() then return public.zwilling_f2b_szenario(p_art, p_eingaben); end if; raise exception ''Unbekannte Szenario-Art'' using errcode = ''22023'';',
    ' /* f2b:10 */'),
    ('simulator', 'public.zwilling_szenario_speichern(text,text,text,jsonb)',
    'v_erg := public.zwilling_szenario_rechnen(p_art, p_eingaben);',
    'if p_art = ''plan'' and p_modus <> ''training'' then raise exception ''Nur als Übung'' using errcode = ''0A000''; end if; v_erg := public.zwilling_szenario_rechnen(p_art, p_eingaben);',
    ' /* f2b:11 */')
  ) x(teil, fn, motiv, neu, marke);
$$;
revoke all on function public.zwilling_f2b_greffen_liste() from public, anon, authenticated, service_role;

-- retirer une greffe : le texte d'hier, au caractère près (absente : rien)
create or replace function public.zwilling_f2b_entgreffen(p_fn text, p_motiv text, p_neu text, p_marke text)
returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare
  v_def text;
begin
  if to_regprocedure(p_fn) is null then return false; end if;
  v_def := pg_get_functiondef(to_regprocedure(p_fn));
  if strpos(v_def, p_neu || p_marke) = 0 then return false; end if;
  execute replace(v_def, p_neu || p_marke, p_motiv);
  return true;
end;
$$;
revoke all on function public.zwilling_f2b_entgreffen(text, text, text, text) from public, anon, authenticated, service_role;

-- LE GESTE : poser les greffes dont la clé est allumée (Geschäftsführung, ou service_role / la pose). Les deux clés
-- éteintes : 55000, rien n'est touché. Rejouable : une greffe déjà posée n'est pas reposée. → { gesetzt:[marque…] }
create or replace function public.zwilling_f2b_anwenden()
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  g record;
  v_out text[] := '{}';
  v_fr boolean := public.zwilling_fristen_wirken_an();
  v_ls boolean := public.zwilling_leitstand_an();
begin
  perform public.netz_frist_mindest_gf();
  if not v_fr and not v_ls then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  for g in select * from public.zwilling_f2b_greffen_liste() loop
    continue when (g.teil = 'fristen' and not v_fr) or (g.teil = 'simulator' and not v_ls);
    perform public.zwilling_f2b_greffen(g.fn, g.motiv, g.neu, g.marke);
    v_out := v_out || btrim(g.marke);
  end loop;
  return jsonb_build_object('gesetzt', to_jsonb(v_out));
end;
$$;
revoke all on function public.zwilling_f2b_anwenden() from public, anon;
grant execute on function public.zwilling_f2b_anwenden() to authenticated, service_role;

-- LE RETOUR : toutes les greffes retirées (toujours permis : il rend l'app d'hier). → { entfernt:[marque…] }
create or replace function public.zwilling_f2b_zurueck()
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  g record;
  v_out text[] := '{}';
begin
  perform public.netz_frist_mindest_gf();
  for g in select * from public.zwilling_f2b_greffen_liste() loop
    if public.zwilling_f2b_entgreffen(g.fn, g.motiv, g.neu, g.marke) then v_out := v_out || btrim(g.marke); end if;
  end loop;
  return jsonb_build_object('entfernt', to_jsonb(v_out));
end;
$$;
revoke all on function public.zwilling_f2b_zurueck() from public, anon;
grant execute on function public.zwilling_f2b_zurueck() to authenticated, service_role;

-- ③ la cinquième boucle : la prévision d'une semaine à venir, puis la comparaison ----------------------------------------
create table if not exists public.zwilling_prognose_woche (
  montag          date not null check (extract(isodow from montag) = 1),
  glied           int  not null check (glied between 1 and 7),
  stunden         numeric check (stunden is null or stunden >= 0),
  geschrieben_am  timestamptz not null default now(),
  geschrieben_von uuid,
  primary key (montag, glied)
);
comment on table public.zwilling_prognose_woche is
  'Z1 F2B (13.12.2026) : la prévision de la chaîne d''une semaine à venir (maillons 1-3), écrite une fois avant la semaine. Nur über RPC. Nie löschen.';
alter table public.zwilling_prognose_woche enable row level security;
revoke all on table public.zwilling_prognose_woche from public, anon, authenticated;

create or replace function public.zwilling_prognose_schreiben(p_montag date, p_glieder jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_neu int := 0;
  k text;
  v jsonb;
  v_n int;
begin
  ich := public.zwilling_leitstand_garde();
  if p_montag is null or extract(isodow from p_montag) <> 1 or p_montag <= public.zwilling_montag_heute()
     or p_montag > public.zwilling_montag_heute() + 14 or jsonb_typeof(p_glieder) is distinct from 'object' then
    raise exception 'Ungültige Woche' using errcode = '22023';
  end if;
  for k, v in select * from jsonb_each(p_glieder) loop
    if k !~ '^[1-3]$' or not (jsonb_typeof(v) = 'null' or (jsonb_typeof(v) = 'number' and (v #>> '{}')::numeric >= 0 and (v #>> '{}')::numeric < 100000)) then
      raise exception 'Ungültiger Wert' using errcode = '22023';
    end if;
  end loop;
  for k, v in select * from jsonb_each(p_glieder) loop
    insert into public.zwilling_prognose_woche (montag, glied, stunden, geschrieben_von)
    values (p_montag, k::int, case when jsonb_typeof(v) = 'null' then null else (v #>> '{}')::numeric end, ich)
    on conflict (montag, glied) do nothing;
    get diagnostics v_n = row_count;
    v_neu := v_neu + v_n;
  end loop;
  return jsonb_build_object('montag', p_montag, 'neu', v_neu);
end;
$$;
revoke all on function public.zwilling_prognose_schreiben(date, jsonb) from public, anon;
grant execute on function public.zwilling_prognose_schreiben(date, jsonb) to authenticated, service_role;

create or replace function public.zwilling_lernen_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.zwilling_leitstand_garde();
  return jsonb_build_object(
    'prognose', coalesce((select jsonb_agg(jsonb_build_object('montag', p.montag, 'glied', p.glied, 'stunden', p.stunden) order by p.montag, p.glied)
                            from public.zwilling_prognose_woche p where p.montag >= public.zwilling_montag_heute() - 112), '[]'::jsonb),
    'ist', coalesce((select jsonb_agg(jsonb_build_object('montag', w.montag, 'glied', w.glied, 'stunden', w.stunden) order by w.montag, w.glied)
                       from public.zwilling_kette_woche w where w.montag >= public.zwilling_montag_heute() - 112), '[]'::jsonb),
    'montag_heute', public.zwilling_montag_heute());
end;
$$;
revoke all on function public.zwilling_lernen_lesen() from public, anon;
grant execute on function public.zwilling_lernen_lesen() to authenticated, service_role;

-- ④ HF3 (arbitrage Z1, 13.12) : la classe de la table neuve (règle T38/R16 ; sans elle, werksreset() refuse — 23514).
--   « betrieb », comme zwilling_kette_woche (20261213500610).
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('zwilling_prognose_woche', 'betrieb', 'Zwilling F2B (13.12) : Prognose der Kette je kommender Woche, einmal geschrieben, aus dem Betrieb.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;
