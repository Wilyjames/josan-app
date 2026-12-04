-- =============================================================================
-- 20261204200300 · NETZ — LA PAIE CLASSÉE PAR ÉTAPE (M10-A3, 04.12, lot T14 ; clé serveur netz:paie_schritt_1204).
-- BROUILLON M10 — POSÉ PAR M3 SEULEMENT (staging puis prod), après sa revue. Plage 20261204200300–200390 (lot T14).
-- Prérequis : 20261202000520 (netz_motor_schutz en vigueur), 20261202000480 (netz_schutz_cache, netz_schutz_wortliste),
-- 20261204200000 (lot T0 : netz_geld_stufe1_an — la clé T14 ne joue que sous la clé T0 AN).
--
-- LA DÉCISION (la propriétaire, 04.12) : « Paie classée PAR ÉTAPE. Seules les étapes Lohn restent au niveau 1 ; le reste des
--   14 Abläufe « paie » peut passer à 3. » Depuis 20261202000520 (relecture M3 F1/F2), un mot de paie N'IMPORTE OÙ dans un
--   Ablauf, ou l'Ablauf parent classé paie, rendait paie l'Ablauf ET chacune de ses étapes (14 Abläufe, 74 étapes : une seule
--   étape « Lohnabzug » plafonnait fahrzeug_schaden, strafzettel … en entier).
--
-- UNE CLÉ read_from NEUVE, AUS (absente) : netz:paie_schritt_1204. AUS = le juge d'hier À L'OCTET : netz_motor_schutz garde
--   son corps en vigueur (20261202000520) plus des lignes « -- lot T14 » sans effet tant que la clé n'est pas « an ».
--
-- SOUS LA CLÉ AN, ET SEULEMENT SI LA CLÉ DU LOT T0 netz:geld_stufe1_1204 EST AN (sinon une étape d'argent libérée de la paie
--   monterait à 3 : sans T0 la clé T14 n'a AUCUN effet ; ordre d'allumage : T0 d'abord), et sous la décision « tous les
--   Abläufe » en vigueur (netz:schutz_erweitert_1202 AN) :
--   · le geste d'UNE ÉTAPE (nr non nul, modèle lu, étape présente une seule fois) est « paie » si ET SEULEMENT SI l'étape
--     elle-même est une étape Lohn : sa ligne de l'Einstufung est paie (empreinte vivante, OU classe gardée d'empreinte
--     périmée, OU même empreinte fonction|titre déjà classée paie — F2 reste vrai par étape), ou sa fonction / son titre
--     portent un mot de paie (mots de la décision + liste de 000480 : « personal_lohn », « Lohnabzug », Urlaub …), ou le
--     signal du geste est paie. L'étape Lohn reste ≤ 1, jugée avant tout, comme hier.
--   · une étape connue qui n'est PAS Lohn n'hérite plus de la paie de l'Ablauf (mot ailleurs, nom, id, Ablauf parent classé) ;
--     elle garde TOUS ses autres garde-fous : « neu » (non classée ou empreinte périmée : ≤ 1), « extra », ses propres mots
--     §7, sa propre classe (plan, person, signatur, kunde, geld, irreversibel) — l'argent reste ≤ 1 par le lot T0.
--   · le geste au niveau de l'ABLAUF (nr nul : départ, fermeture de l'Ablauf) et le signal seul : INCHANGÉS (un Ablauf qui
--     contient une étape Lohn reste paie à son niveau : le moteur propose le départ, la Leitung clique) — le sens prudent,
--     question posée à la propriétaire.
--   · doute (étape absente du modèle, en double, sans fonction ou sans titre) : le jugement d'hier.
--   Le déclencheur netz_motor_stufen_schutz, netz_motor_stufe_setzen, netz_motor_stufe, netz_zwilling_verlauf(_roh),
--   netz_reglage_schutz ne sont PAS redéfinis : ils appellent le juge (verlauf.schutz porte donc la classe par étape pour le
--   jumeau, sans changement de sa forme).
-- NEUVES : netz_paie_schritt_an(), _tx() (clé lue une fois par instruction), netz_paie_schritt_lohn(text,int,text,jsonb),
--   netz_paie_schritt_wort(int,text,jsonb), netz_paie_schritt_klasse(text,int,text) — service_role seul ;
--   netz_paie_schritt_klassen() — RPC de LECTURE pour la Leitung (ids, numéros, classes ; jamais un nom, un titre, une
--   personne) : la classe du juge par Ablauf et par étape ; 55000 clé AUS d'abord, 42501 hors Leitung.
-- PAIE : aucune table ni fonction de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel n'est lue ; aucun calcul de paie.
-- search_path '', SECURITY DEFINER, droits de netz_motor_schutz réémis À L'IDENTIQUE. Aucune table, aucune donnée. 0 DELETE.
-- Inverse : supabase/rollback/20261204200300_netz_paie_schritt_inverse.sql (JAMAIS JOUÉ D'OFFICE ; 55000 sous la clé).
-- Fiche : docs/schalter/netz-paie-schritt-1204.md · Banc : src/lib/zwilling/__tests__/netz-paie-schritt-1204-pglite.test.js
-- =============================================================================

-- ① la clé ------------------------------------------------------------------------------------------------------------
create or replace function public.netz_paie_schritt_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select value->>'netz:paie_schritt_1204' from public.app_config where key='read_from'),'') = 'an';
$$;
revoke all on function public.netz_paie_schritt_an() from public, anon, authenticated;
grant execute on function public.netz_paie_schritt_an() to service_role;

-- la clé, UNE lecture par instruction (tampon : l'instant de l'instruction + les écritures de la transaction sur app_config —
-- la règle de netz_geld_stufe1_tx, 20261204200000) ; compteur du banc : josan.netz_paie_schritt_lesungen
create or replace function public.netz_paie_schritt_tx()
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_ac regclass := to_regclass('public.app_config');
  v_c text := coalesce(current_setting('josan.netz_paie_schritt', true), '');
  v_stempel text;
  r boolean;
begin
  v_stempel := statement_timestamp()::text || '|'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_ac) + pg_stat_get_xact_tuples_updated(v_ac) + pg_stat_get_xact_tuples_deleted(v_ac), 0)::text;
  if split_part(v_c, '#', 1) = v_stempel and split_part(v_c, '#', 2) in ('t', 'f') then
    return split_part(v_c, '#', 2) = 't';
  end if;
  r := coalesce(public.netz_paie_schritt_an(), false);
  if r then   -- l'argent ≤ 1 d'abord : sans la clé du lot T0 (netz:geld_stufe1_1204 AN), une étape d'argent libérée de la paie monterait à 3 — la clé T14 reste alors sans effet
    r := to_regprocedure('public.netz_geld_stufe1_an()') is not null;   -- (T0 retiré par son inverse : sans effet, jamais d'erreur dans le juge)
    if r then r := coalesce(public.netz_geld_stufe1_an(), false); end if;
  end if;
  perform set_config('josan.netz_paie_schritt_lesungen', (coalesce(nullif(current_setting('josan.netz_paie_schritt_lesungen', true), ''), '0')::int + 1)::text, true);
  perform set_config('josan.netz_paie_schritt', v_stempel || '#' || case when r then 't' else 'f' end, true);
  return r;
end;
$$;
revoke all on function public.netz_paie_schritt_tx() from public, anon, authenticated;
grant execute on function public.netz_paie_schritt_tx() to service_role;

-- ② l'étape est-elle une étape Lohn ? true / false ; null = doute (le juge d'hier décide) ------------------------------
create or replace function public.netz_paie_schritt_lohn(p_ablauf text, p_nr int, p_signal text, p_schritte jsonb)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_n int;
  v_f text;
  v_t text;
  v_txt text;
  v_el text;
begin
  if p_ablauf is null or p_nr is null then
    return null;
  end if;
  select count(*), min(s ->> 'funktion_id'), min(s ->> 'titel') into v_n, v_f, v_t
    from jsonb_array_elements(case when jsonb_typeof(p_schritte) = 'array' then p_schritte else '[]'::jsonb end) s
   where (s ->> 'nr') = p_nr::text;
  if v_n is distinct from 1 or v_f is null or v_t is null then
    return null;   -- étape absente, en double, sans fonction ou sans titre : doute
  end if;
  perform public.netz_schutz_cache(true);                              -- les classes vivantes (déjà chargées par le juge)
  perform public.netz_echt_alles_lohn_gespeichert(null, null, null);   -- les classes paie gardées (déjà chargées par le juge)
  v_el := 'schritt:' || p_ablauf || '#' || p_nr::text;
  v_txt := v_f || ' ' || v_t;
  return coalesce(current_setting('josan.nsk_' || md5(v_el), true), '') = 'paie'
      or coalesce(current_setting('josan.nea_' || md5(v_el), true), '') = 't'
      or coalesce(current_setting('josan.nea_fp' || md5(v_f || '|' || v_t), true), '') = 't'
      or public.netz_echt_alles_lohnwort(v_txt)
      or public.netz_schutz_wortliste(public.netz_echt_alles_norm(v_txt)) is not distinct from 'paie'
      or public.netz_schutz_wortliste(v_txt) is not distinct from 'paie'
      or (p_signal is not null and public.netz_motor_schutz(null, null, p_signal) is not distinct from 'paie');
end;
$$;
revoke all on function public.netz_paie_schritt_lohn(text, int, text, jsonb) from public, anon, authenticated;
grant execute on function public.netz_paie_schritt_lohn(text, int, text, jsonb) to service_role;

-- ③ les mots §7 de l'étape elle-même (fonction, titre) et du signal — sans l'id ni le nom de l'Ablauf --------------------
create or replace function public.netz_paie_schritt_wort(p_nr int, p_signal text, p_schritte jsonb)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select public.netz_schutz_wortliste(coalesce(p_signal, '') || ' ' || coalesce((
    select string_agg(coalesce(s ->> 'funktion_id', '') || ' ' || coalesce(s ->> 'titel', ''), ' ')
      from jsonb_array_elements(case when jsonb_typeof(p_schritte) = 'array' then p_schritte else '[]'::jsonb end) s
     where (s ->> 'nr') = p_nr::text), ''));
$$;
revoke all on function public.netz_paie_schritt_wort(int, text, jsonb) from public, anon, authenticated;
grant execute on function public.netz_paie_schritt_wort(int, text, jsonb) to service_role;

-- ④ la classe PROPRE de l'étape et du signal (empreinte vivante, le cache de 000480), la plus stricte des deux — la règle
--    de netz_schutz_klasse_von sans l'Ablauf parent ; un sujet sans classe valide = « neu » ------------------------------
create or replace function public.netz_paie_schritt_klasse(p_ablauf text, p_nr int, p_signal text)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_folge text[] := array['paie', 'plan', 'person', 'signatur', 'kunde', 'geld', 'unumkehrbar'];
  v_sub text;
  v text;
  v_r text;
  v_neu boolean := false;
begin
  if p_ablauf is null or p_nr is null then return 'neu'; end if;
  perform public.netz_schutz_cache(true);
  foreach v_sub in array array_remove(array[
      'schritt:' || p_ablauf || '#' || p_nr::text,
      case when p_signal is not null then 'signal:' || p_signal end], null) loop
    v := nullif(current_setting('josan.nsk_' || md5(v_sub), true), '');
    if v is null then
      v_neu := true;
    elsif v <> 'frei' and (v_r is null or array_position(v_folge, v) < array_position(v_folge, v_r)) then
      v_r := v;
    end if;
  end loop;
  return coalesce(v_r, case when v_neu then 'neu' else 'frei' end);
end;
$$;
revoke all on function public.netz_paie_schritt_klasse(text, int, text) from public, anon, authenticated;
grant execute on function public.netz_paie_schritt_klasse(text, int, text) to service_role;

-- ④-bis M40-T14F (fusion, greffe de m10/zw-paie-schritt-stufe3-1204 @d2f917e5c6, netz_paie_schritt_natur) : un Ablauf que la
--   LEITUNG a classé « paie » dans l'Einstufung (geaendert_von renseigné — pas l'Einstufung de départ de 000480 ; aussi un modèle
--   recréé sous le même nom) reste paie EN ENTIER : la paie par étape ne libère aucune de ses étapes. Jamais null (le défaut de
--   l'ancien conteneur : null → la garde jouait de travers). Seule la partie « Leitung » est greffée : « le nom dit la paie »
--   contredirait la base A3 (abwesenheit_ersatz#2 libérée) — question à M3.
create or replace function public.netz_paie_schritt_leitung(p_ablauf text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_ablauf is not null and to_regclass('public.netz_schutz_klassen') is not null and exists (
    select 1 from public.netz_schutz_klassen k left join public.tagesbericht_ablaeufe b on b.id = k.element
     where k.art = 'ablauf' and k.kategorie = 'paie' and k.geaendert_von is not null
       and (k.element = p_ablauf or (b.name is not null and public.netz_echt_alles_norm(b.name) = public.netz_echt_alles_norm(
             coalesce((select a.name from public.tagesbericht_ablaeufe a where a.id = p_ablauf), '')))));
$$;
revoke all on function public.netz_paie_schritt_leitung(text) from public, anon, authenticated;
grant execute on function public.netz_paie_schritt_leitung(text) to service_role;

-- ⑤ netz_motor_schutz : le corps EN VIGUEUR (20261202000520) + les lignes « -- lot T14 » -----------------------------------
create or replace function public.netz_motor_schutz(p_ablauf text, p_nr int, p_signal text)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_a public.tagesbericht_ablaeufe;
  v_text text;
  v_extra jsonb := public.netz_motor_werte() -> 'schutz_extra';
  v_cache text := public.netz_schutz_cache(false);   -- M9 (02.12) netz-schutz-erweitert : clé et table lues une fois par instruction (hier : —)
  v_wort text;   -- M9 (02.12) netz-schutz-erweitert : la liste de mots (hier : —)
  v_klasse text;   -- M9 (02.12) netz-schutz-erweitert : le classement explicite (hier : —)
  v_n text;   -- M9 (02.12) netz-echt-alles (relecture M3) : le texte normalisé (NFC) de TOUT l'Ablauf, sous la décision (hier : —)
  v_pe boolean;   -- lot T14 (04.12) netz:paie_schritt_1204 : la paie jugée PAR ÉTAPE — true : l'étape est une étape Lohn ; false : étape connue, pas Lohn ; null : clé AUS, geste au niveau de l'Ablauf (nr nul), doute → le jugement d'hier (hier : —)
begin
  v_text := coalesce(p_ablauf, '') || ' ' || coalesce(p_signal, '');
  if p_ablauf is not null and to_regclass('public.tagesbericht_ablaeufe') is not null then
    select * into v_a from public.tagesbericht_ablaeufe a where a.id = p_ablauf;
    if v_a.id is not null then
      v_text := v_text || ' ' || coalesce(v_a.name, '') || ' '
        || coalesce((select string_agg(coalesce(s ->> 'funktion_id', '') || ' ' || coalesce(s ->> 'titel', ''), ' ')
                       from jsonb_array_elements(case when jsonb_typeof(v_a.schritte) = 'array' then v_a.schritte else '[]'::jsonb end) s
                      where p_nr is null or (s ->> 'nr') = p_nr::text), '');
    end if;
  end if;
  v_text := lower(v_text);
  v_text := replace(replace(replace(replace(v_text, 'ä', 'ae'), 'ö', 'oe'), 'ü', 'ue'), 'ß', 'ss');
  if left(v_cache, 1) = 't' and public.netz_echt_alles_tx() then   -- M9 (02.12) netz-echt-alles (relecture M3 F1/F2) : sous la décision, la paie GAGNE TOUJOURS, jugée AVANT « extra » (réglage ou lot) et toute autre catégorie — mots de la décision, liste de 000480, table (Ablauf parent, étape, signal), classe paie GARDÉE même d'empreinte périmée (hier : « extra » rendu avant la paie ; un Ablauf paie renommé devenait « neu »)
    -- relecture M3 : NFC (2) ; un mot de paie N'IMPORTE OÙ dans l'Ablauf (nom, toute étape, signal) vaut pour l'Ablauf et CHACUNE de
    -- ses étapes ; nom ou empreinte d'étape déjà classés paie, quel que soit l'id (1)
    v_n := v_text || case when p_nr is not null and v_a.id is not null then ' '
             || coalesce((select string_agg(coalesce(s ->> 'funktion_id', '') || ' ' || coalesce(s ->> 'titel', ''), ' ')
                            from jsonb_array_elements(case when jsonb_typeof(v_a.schritte) = 'array' then v_a.schritte else '[]'::jsonb end) s), '') else '' end;
    v_klasse := public.netz_schutz_klasse_von(p_ablauf, p_nr, p_signal);
    if p_nr is not null and v_a.id is not null and public.netz_paie_schritt_tx() then v_pe := public.netz_paie_schritt_lohn(p_ablauf, p_nr, p_signal, v_a.schritte); end if;   -- lot T14 : décision de la propriétaire (04.12) « paie classée PAR ÉTAPE, seules les étapes Lohn restent au niveau 1 » — clé AN, sous la décision « tous les Abläufe », geste d'UNE étape seulement (hier : —)
    if v_pe then return 'paie'; end if;   -- lot T14 : l'étape Lohn reste paie (≤ 1), jugée AVANT « extra », « neu » et toute autre catégorie, comme hier
    if v_pe is false and not public.netz_paie_schritt_leitung(p_ablauf) then null; else   -- lot T14 : étape connue et pas Lohn, dans un Ablauf que la Leitung n'a pas classé paie (greffe M40-T14F) → le jugement « un mot de paie n'importe où dans l'Ablauf, l'Ablauf parent classé paie » ci-dessous ne joue pas pour elle ; sinon il joue, à l'identique
    -- relecture M3 n° 6 (M2) : les mots de la décision jugent le texte AVEC ses accents (« payé », « primé » ne sont pas paie) ; la liste
    -- de 000480, le texte normalisé (hier : les deux sur le texte normalisé)
    if public.netz_echt_alles_lohnwort(v_n) or public.netz_schutz_wortliste(public.netz_echt_alles_norm(v_n)) = 'paie'
       or v_klasse = 'paie' or public.netz_echt_alles_lohn_gespeichert(p_ablauf, p_nr, p_signal)
       or (v_a.id is not null and public.netz_echt_alles_lohn_modell(v_a.name, v_a.schritte)) then
      return 'paie';
    end if;
    end if;   -- lot T14 (fin du « sinon »)
    -- relecture M3 n° 6 (A, décision M3) : un élément NON CLASSÉ (pas de ligne valide, empreinte périmée ; Ablauf, étape ou signal)
    -- reste « neu », plafonné à 1, jusqu'à ce que la Leitung le classe dans l'Einstufung — avant « extra » et avant les mots
    -- §7 (hier : les mots ou « extra » le nommaient autrement, et il montait à 3)
    -- relecture M3 n° 7 (D1) : « neu » jugé SUJET PAR SUJET, avant la règle du plus strict (netz_schutz_klasse_von range « neu » sous
    -- toute catégorie : sous un Ablauf kunde / plan / geld …, une étape ajoutée, retitrée, permutée, numérotée « 01 », un Ablauf
    -- renommé, un signal neuf montaient à 3). Une seule clé vide ou périmée (le cache de 000480 vide la clé d'une empreinte
    -- périmée) ⇒ « neu ». Le geste au niveau de l'Ablauf (nr nul) est « neu » aussi dès qu'UNE étape de son modèle l'est.
    -- (le cache est chargé : netz_schutz_klasse_von ci-dessus) (hier, n° 6 : v_klasse = 'neu' seul)
    if v_klasse = 'neu'
       or (p_ablauf is not null and coalesce(current_setting('josan.nsk_' || md5('ablauf:' || p_ablauf), true), '') = '')
       or (p_ablauf is not null and p_nr is not null and coalesce(current_setting('josan.nsk_' || md5('schritt:' || p_ablauf || '#' || p_nr::text), true), '') = '')
       or (p_signal is not null and coalesce(current_setting('josan.nsk_' || md5('signal:' || p_signal), true), '') = '')
       or (p_ablauf is not null and p_nr is null and v_a.id is not null and exists (
             select 1 from jsonb_array_elements(case when jsonb_typeof(v_a.schritte) = 'array' then v_a.schritte else '[]'::jsonb end) s
              where coalesce(current_setting('josan.nsk_' || md5('schritt:' || p_ablauf || '#' || coalesce(s ->> 'nr', '')), true), '') = '')) then
      return 'neu';
    end if;
  end if;
  if jsonb_typeof(v_extra) = 'array' and exists (
       select 1 from jsonb_array_elements_text(v_extra) x
        where x in (p_ablauf, p_ablauf || '#' || p_nr::text, p_signal)) then
    return 'extra';
  end if;
  if left(v_cache, 1) = 't' then   -- M9 (02.12) netz-schutz-erweitert : clé AN = la plus stricte de (table, liste de mots) ; AUS = les lignes d'hier ci-dessous, inchangées (hier : sans ce bloc)
    if exists (select 1 from unnest(array['jahresabschluss', 'steuer_finanzamt', 'ust_bwa', 'rechnung_verfolgung', 'ausschreibung_angebot']) x
                where x in (p_ablauf, p_ablauf || '#' || p_nr::text, p_signal)) then
      return 'extra';   -- M9 (02.12) netz-schutz-erweitert : schutz_extra du lot, ajouté à celui du réglage (aucune écriture) (hier : —)
    end if;
    v_wort := public.netz_schutz_wortliste(v_text);
    v_klasse := public.netz_schutz_klasse_von(p_ablauf, p_nr, p_signal);
    if v_pe is false and v_wort = 'paie' then v_wort := public.netz_paie_schritt_wort(p_nr, p_signal, v_a.schritte); end if;   -- lot T14 : le mot de paie venait de l'id ou du nom de l'Ablauf — les mots §7 de l'étape elle-même (et du signal) restent jugés (hier : —)
    if v_pe is false and v_klasse = 'paie' then v_klasse := public.netz_paie_schritt_klasse(p_ablauf, p_nr, p_signal); end if;   -- lot T14 : la classe paie venait de l'Ablauf parent — la classe PROPRE de l'étape (et du signal), empreinte vivante (hier : —)
    return case when v_wort = 'paie' or v_klasse = 'paie' then 'paie'   -- la paie gagne toujours (niveau 0)
                when v_wort is not null then v_wort                   -- mots §7 : garde-fou même si la table dit frei
                when v_klasse = 'frei' then null                      -- SEUL chemin vers « sans garde-fou »
                when v_klasse = 'unumkehrbar' then 'irreversibel'
                else v_klasse end;                                    -- catégorie de la table, ou 'neu' (non classé)
  end if;
  if v_text ~ '(lohn|urlaub|abwesen|zeitbefund|stundenzettel|monatsabschluss|gehalts?|entgelt)' then return 'paie'; end if;
  if v_text ~ '(krank|arbeitsunfaehig|ueberstund|mehrarbeit|vorschuss|spesen)'
     or regexp_replace(v_text, 'hu\s*[-/+]\s*au([^a-z]|$)', 'hu_tuev\1', 'g') ~ '(^|[^a-z])au([^a-z]|$)' then return 'paie'; end if;   -- M9 (01.12) netz-steuerung-4 (7) : « HU-AU », « HU+AU » (et « HU - AU », « HU + AU ») échappent aussi à la paie, comme « HU/AU » ; « AU » seul, AU-Bescheinigung, Arbeitsunfähig… restent paie (hier : 'hu\s*/\s*au' — le seul « / »)
  if v_text ~ '(wochenplan|plansperre|planversand)' or v_text ~ '(^|[^a-z])kw([^a-z]|$)' then return 'plan'; end if;   -- M9 (01.12) R4 : Wochenplan / Plansperre / KW = garde-fou « plan », niveau 1 au plus (hier : non couvert)
  if v_text ~ '(abmahn|sanktion|kuendig|entlass|verwarn|einbehalt|retenue|neueinstellung|einstellung|bewerb|austritt|personalakte|disziplin)' then return 'person'; end if;
  if v_text ~ '(unterschrift|unterschreib|signatur|signier)' then return 'signatur'; end if;
  if v_text ~ '(kunde|auftraggeber|angebot|rechnung|nachtrag|ausschreibung|mahnung|lieferschein)' then return 'kunde'; end if;   -- M9 (01.12) R4 : + Lieferschein (hier : sans)
  if v_text ~ '(zahlung|ueberweis|rueckzahl|auszahl|erstatt|bezahl|kaution|tank|strafzettel|bussgeld|koste[n]|bestellung|einkauf)' then return 'geld'; end if;
  if v_text ~ '(loesch|storno|endgueltig|vernicht|abmeld|stilleg|verschrott|verkauf)' then return 'irreversibel'; end if;
  return null;
end;
$$;
revoke all on function public.netz_motor_schutz(text, int, text) from public, anon, authenticated;
grant execute on function public.netz_motor_schutz(text, int, text) to service_role;

-- ⑥ la LECTURE de la classe par étape, pour la Leitung (ids, numéros, classes — jamais un nom, un titre, une personne) -----
create or replace function public.netz_paie_schritt_klassen()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid;
begin
  if not public.netz_paie_schritt_an() then
    raise exception 'Die Einstufung des Lohns je Schritt ist ausgeschaltet (netz:paie_schritt_1204)' using errcode = '55000';
  end if;
  v_wer := public.netz_motor_leitung();   -- 42501 : pas la Leitung, ou le moteur éteint
  return jsonb_build_object('an', true,
    'in_kraft', left(public.netz_schutz_cache(false), 1) = 't' and public.netz_echt_alles_tx() and public.netz_paie_schritt_tx(),   -- false : la clé T0 est AUS ou la décision du 02.12 ne vaut pas — les classes rendues sont alors celles d'hier
    'ablaeufe', coalesce((
      select jsonb_agg(jsonb_build_object('ablauf', a.id, 'klasse', coalesce(public.netz_motor_schutz(a.id, null, null), 'frei'),
               'schritte', coalesce((
                 select jsonb_agg(jsonb_build_object('nr', (s ->> 'nr')::int,
                          'klasse', coalesce(public.netz_motor_schutz(a.id, (s ->> 'nr')::int, null), 'frei')) order by (s ->> 'nr')::int)
                   from jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s
                  where (s ->> 'nr') ~ '^[1-8]$'), '[]'::jsonb)) order by a.id)
        from public.tagesbericht_ablaeufe a where a.archiviert_am is null), '[]'::jsonb));
end;
$$;
revoke all on function public.netz_paie_schritt_klassen() from public, anon;
grant execute on function public.netz_paie_schritt_klassen() to authenticated, service_role;
