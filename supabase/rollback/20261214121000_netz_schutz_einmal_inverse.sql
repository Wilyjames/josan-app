-- =============================================================================
-- INVERSE de 20261214121000_netz_schutz_einmal.sql (REPRISE-L, 15.12.2026) — netz_motor_schutz rendue EN PLACE au corps de
-- 20261204200300 À L'OCTET (même oid, mêmes droits), puis DROP FUNCTION du noyau public.schutz_urteil_kern_1214(text, int, text) que
-- la migration a créé. SEULEMENT si l'enveloppe de 121000 (md5 11e0d2f996cab803758350ce5fc3ac0b) ET le noyau (md5 06f428a26ac959fa6271d967346ac7b2)
-- sont en place ; sinon NOTICE et rien. S'arrête (exception, rien rendu) si le corps rendu n'a pas le md5 de prod.
-- Aucune donnée touchée. Jamais joué d'office.
-- =============================================================================
do $g$
begin
  if coalesce((select md5(p.prosrc) from pg_proc p where p.oid = to_regprocedure('public.schutz_urteil_kern_1214(text,integer,text)')), '') <> '06f428a26ac959fa6271d967346ac7b2'
     or coalesce((select md5(p.prosrc) from pg_proc p where p.oid = to_regprocedure('public.netz_motor_schutz(text,integer,text)')), '') <> '11e0d2f996cab803758350ce5fc3ac0b' then
    raise notice 'inverse 20261214121000 : enveloppe ou noyau absent — rien rendu';
    return;
  end if;
  execute $w$create or replace function public.netz_motor_schutz(p_ablauf text, p_nr int, p_signal text)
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
  execute $w$revoke all on function public.netz_motor_schutz(text, integer, text) from public, anon, authenticated$w$;
  execute $w$grant execute on function public.netz_motor_schutz(text, integer, text) to service_role$w$;
  if coalesce((select md5(p.prosrc) from pg_proc p where p.oid = to_regprocedure('public.netz_motor_schutz(text,integer,text)')), '') <> '06f428a26ac959fa6271d967346ac7b2' then
    raise exception 'inverse 20261214121000 : le corps rendu n''est pas celui de 20261204200300 (md5) — rien rendu';
  end if;
  execute $w$drop function public.schutz_urteil_kern_1214(text, integer, text)$w$;
end
$g$;
