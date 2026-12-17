-- =============================================================================
-- 20261214121000 · Z1 AUTO-1214 (15.12.2026), corrigée par REPRISE-L (15.12.2026) — HOTFIX LENTEUR ① : le verdict de garde-fou
--  d'un sujet, UNE fois par instruction.
-- =============================================================================
-- CONSTAT (DOK, prod en lecture seule, track_functions, 15.12 01:34Z, après 20261214120900) : un appel de netz_zwilling_verlauf
--  = 4 006 ms ; public.netz_motor_schutz appelé 1 032 fois pour 491 sujets (305 Abläufe × étapes, 186 signaux) — chaque sujet jugé
--  ~2 fois dans la MÊME instruction (roh : schutz_element, paie ; geld_stufe1 : en direct puis dans netz_kunde_stufe3_geld) :
--  3 356 ms au total sous lui (wortliste 1 751, lohnwort 795, norm 237 …).
-- CE QUE POSE CETTE MIGRATION (additive ; aucune ligne de données ; aucune clé ; ni paie ni plafond touchés) — SEULEMENT si le corps en
--  place de netz_motor_schutz est celui de la prod (20261204200300, md5 06f428a26ac959fa6271d967346ac7b2) et que le noyau n'existe pas
--  encore ; sinon NOTICE et rien (mondes de banc partiels, rejeu) :
--  ① public.schutz_urteil_kern_1214(text, int, text) CRÉÉE : le corps de 20261204200300 recopié À L'OCTET (même en-tête : plpgsql,
--     stable, definer, search_path '' ; mêmes droits : service_role seul). La migration relit son md5 et s'ARRÊTE (exception, rien posé)
--     s'il n'est pas 06f428a26ac959fa6271d967346ac7b2.
--  ② public.netz_motor_schutz(text, int, text) remplacée EN PLACE par une enveloppe (create or replace : même oid, mêmes droits, même
--     en-tête) : le verdict du sujet est rangé dans une variable de session LOCALE à la transaction (josan.nms_<md5 du sujet>) avec son
--     EMPREINTE : statement_timestamp, le réglage netz.echt_alles, et les compteurs d'écriture de la transaction sur les 6 tables que
--     le verdict lit (tagesbericht_ablaeufe, netz_schutz_klassen, netz_motor_einstellungen, app_config, netz_echt_alles,
--     netz_steuerung_versionen). Même empreinte → le verdict rangé ; sinon le noyau ① est appelé. C'est le schéma des caches déjà en
--     place (netz_schutz_cache, netz_echt_alles_lohn_gespeichert : une lecture par instruction, relue dès que la transaction écrit
--     l'une de ses tables).
--  (REPRISE-L, 15.12 : le noyau naissait d'un RENAME du corps en place ; il est maintenant CRÉÉ, pour que l'inverse fasse « drop
--   function » de ce que la migration crée et que les bancs qui lisent les fichiers le voient naître ici — g6-inverse-gardes-1204.)
-- PREUVE : banc src/lib/zwilling/__tests__/netz-schutz-einmal-1214-pglite.test.js — enveloppe = noyau sur tous les sujets (Abläufe ×
--  étapes, signaux, triples du journal, sujets absurdes) ; roh 7/14/28/30, salé, geld_stufe1, eskalation : md5 identiques ; une écriture
--  DANS la même instruction est vue ; appels du noyau < appels de l'enveloppe ; garde, rejeu, inverse.
-- INVERSE : supabase/rollback/20261214121000_netz_schutz_einmal_inverse.sql (netz_motor_schutz rendue au corps de 20261204200300 en
--  place, puis drop function du noyau).
-- =============================================================================
do $g$
begin
  if coalesce((select md5(p.prosrc) from pg_proc p where p.oid = to_regprocedure('public.netz_motor_schutz(text,integer,text)')), '') <> '06f428a26ac959fa6271d967346ac7b2'
     or to_regprocedure('public.schutz_urteil_kern_1214(text,integer,text)') is not null then
    raise notice '20261214121000 : corps attendu de netz_motor_schutz absent (ou déjà posé) — rien posé';
    return;
  end if;
  -- ① le noyau : le corps de 20261204200300, à l'octet
  execute $w$create or replace function public.schutz_urteil_kern_1214(p_ablauf text, p_nr int, p_signal text)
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
$$;$w$;
  execute $w$revoke all on function public.schutz_urteil_kern_1214(text, integer, text) from public, anon, authenticated$w$;
  execute $w$grant execute on function public.schutz_urteil_kern_1214(text, integer, text) to service_role$w$;
  if coalesce((select md5(p.prosrc) from pg_proc p where p.oid = to_regprocedure('public.schutz_urteil_kern_1214(text,integer,text)')), '') <> '06f428a26ac959fa6271d967346ac7b2' then
    raise exception '20261214121000 : le noyau recopié n''est pas le corps de prod (md5) — rien posé';
  end if;
  -- ② l'enveloppe, en place
  execute $w$create or replace function public.netz_motor_schutz(p_ablauf text, p_nr int, p_signal text)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_stempel text := statement_timestamp()::text || '|' || coalesce(current_setting('netz.echt_alles', true), '') || '|' || coalesce((
    select string_agg(coalesce(pg_catalog.pg_stat_get_xact_tuples_inserted(t) + pg_catalog.pg_stat_get_xact_tuples_updated(t) + pg_catalog.pg_stat_get_xact_tuples_deleted(t), 0)::text, ',' order by o)
      from unnest(array[to_regclass('public.tagesbericht_ablaeufe'), to_regclass('public.netz_schutz_klassen'), to_regclass('public.netz_motor_einstellungen'),
                        to_regclass('public.app_config'), to_regclass('public.netz_echt_alles'), to_regclass('public.netz_steuerung_versionen')]) with ordinality u(t, o)), '');
  v_k text := 'josan.nms_' || md5(coalesce(p_ablauf, '') || chr(1) || coalesce(p_nr::text, '') || chr(1) || coalesce(p_signal, '') || chr(1)
                                   || (p_ablauf is null)::text || (p_nr is null)::text || (p_signal is null)::text);
  v_m text := current_setting(v_k, true);
  v_r text;
begin
  if v_m is not null and split_part(v_m, chr(2), 1) = v_stempel and strpos(v_m, chr(2)) > 0 then
    return nullif(split_part(v_m, chr(2), 2), chr(3));
  end if;
  v_r := public.schutz_urteil_kern_1214(p_ablauf, p_nr, p_signal);
  perform set_config(v_k, v_stempel || chr(2) || coalesce(v_r, chr(3)), true);
  return v_r;
end;
$$;$w$;
  execute $w$revoke all on function public.netz_motor_schutz(text, integer, text) from public, anon, authenticated$w$;
  execute $w$grant execute on function public.netz_motor_schutz(text, integer, text) to service_role$w$;
end
$g$;
