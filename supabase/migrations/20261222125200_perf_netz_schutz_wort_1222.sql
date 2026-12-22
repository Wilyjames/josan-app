-- =============================================================================
-- 20261222125200 · C2-VITESSE-SERVEUR P6 (22.12.2026, compte 2, accord COORD2) — LE GARDE-FOU DU MOTEUR LIT SA PARTIE « MOTS » EN MÉMOIRE.
-- Clé NEUVE read_from["perf:netz_schutz_wort_1222"] = "an" (AUS par défaut). Fiche : docs/schalter/perf-netz-schutz-wort-1222.md.
-- ÉCRITE SEULEMENT : COORD2 la pose en staging, compare les md5, puis la prod. DÉPEND de 20261222110000 (table netz_wort_memo_1221).
--
-- CONSTAT : netz_schutz_liste juge ses 312 éléments par netz_motor_schutz ; la moitié du temps part dans netz_schutz_wortliste.
-- CE QUI EST GARDÉ : seulement les fonctions PURES de mots (netz_echt_alles_lohnwort, netz_schutz_wortliste, netz_echt_alles_norm :
--   ni table, ni heure, ni appelant, ni clé), dans la table existante netz_wort_memo_1221, avec la MÊME empreinte de code que
--   netz_wort_memo_1221() : si une liste de mots change, aucune ligne ancienne n'est plus lue. Le VERDICT est recalculé à chaque appel
--   (extra, « neu », classes, paie par étape, clés). Mémoire absente, vide, illisible ou d'empreinte différente → calcul complet.
-- REMPLISSAGE : netz_schutz_liste et netz_automatik_heute sont STABLE — l'API les appelle en LECTURE SEULE, elles lisent la mémoire
--   sans pouvoir l'écrire. netz_wort_memo_fuellen_1222() (service_role) la remplit ; cette migration l'appelle une fois, puis un job
--   pg_cron chaque nuit (clé AN seulement). Un texte
--   modifié ensuite est calculé comme hier (seulement lui), et gardé dès qu'un appel qui écrit le juge.
-- AUS : netz_motor_schutz appelle le noyau 1214, intact (md5 06f428a26ac959fa6271d967346ac7b2).
-- ROLLBACK : supabase/rollback/20261222125200_perf_netz_schutz_wort_1222_inverse.sql (enveloppe 20261214121000 à l'octet, fonctions neuves
--   retirées). BANC : src/__tests__/c2-vitesse-serveur-1222/netz-schutz-wort-1222-pglite.test.js
-- =============================================================================

create or replace function public.perf_netz_schutz_wort_1222_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'perf:netz_schutz_wort_1222' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.perf_netz_schutz_wort_1222_an() from public, anon, authenticated;
grant execute on function public.perf_netz_schutz_wort_1222_an() to service_role;

-- p_art = 'liste' : netz_schutz_wortliste(p_t) ; p_art = 'paie' : 'paie' si lohnwort(p_t) ou wortliste(norm(p_t)) = 'paie', sinon null.
-- (Changer l'une de ces deux expressions = changer aussi le préfixe « 1222 » de la clé.)
create or replace function public.schutz_wort_memo_1222(p_art text, p_t text)
returns text
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_s text;
  v_e text;
  v_st text;
  v_c text;
  v_r text;
begin
  begin
    -- l'empreinte du code : la même, dans le même cache d'instruction, que netz_wort_memo_1221()
    v_st := statement_timestamp()::text;
    v_c := coalesce(current_setting('josan.wort_memo_1221', true), '');
    if split_part(v_c, '#', 1) = v_st and split_part(v_c, '#', 2) <> '' then
      v_e := split_part(v_c, '#', 2);
    else
      v_e := md5(coalesce((select string_agg(md5(p.prosrc), '|' order by p.proname) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                            where n.nspname = 'public' and p.proname in ('netz_echt_alles_lohnwort', 'netz_schutz_wortliste', 'netz_echt_alles_norm', 'netz_wort_urteil_1221')), ''));
      perform set_config('josan.wort_memo_1221', v_st || '#' || v_e, true);
    end if;
    v_s := md5(v_e || chr(1) || '1222' || chr(1) || p_art || chr(1) || p_t);
    select m.v3 into v_r from public.netz_wort_memo_1221 m where m.schluessel = v_s;
    if found then return v_r; end if;
  exception when others then v_s := null;   -- mémoire absente ou illisible : calcul complet, rien d'écrit
  end;
  v_r := case when p_art = 'liste' then public.netz_schutz_wortliste(p_t)
              when public.netz_echt_alles_lohnwort(p_t) or public.netz_schutz_wortliste(public.netz_echt_alles_norm(p_t)) = 'paie' then 'paie' end;
  if v_s is not null and current_setting('transaction_read_only', true) is distinct from 'on' then
    begin
      insert into public.netz_wort_memo_1221 (schluessel, v3, zweifel) values (v_s, v_r, null) on conflict (schluessel) do nothing;
    exception when others then null;   -- la mémoire n'est qu'un raccourci : jamais d'effet sur le verdict
    end;
  end if;
  return v_r;
end;
$$;
revoke all on function public.schutz_wort_memo_1222(text, text) from public, anon, authenticated;
grant execute on function public.schutz_wort_memo_1222(text, text) to service_role;

-- Le noyau de 20261214121000 recopié, deux lignes changées (marquées « 1222 ») : les mots passent par la mémoire.
create or replace function public.schutz_urteil_kern_1222(p_ablauf text, p_nr int, p_signal text)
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
    if public.schutz_wort_memo_1222('paie', v_n) = 'paie'   -- 1222 : lohnwort(v_n) or wortliste(norm(v_n)) = 'paie', par la mémoire (hier : les 3 fonctions)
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
    v_wort := public.schutz_wort_memo_1222('liste', v_text);   -- 1222 : la même liste, par la mémoire (hier : netz_schutz_wortliste(v_text))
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
revoke all on function public.schutz_urteil_kern_1222(text, integer, text) from public, anon, authenticated;
grant execute on function public.schutz_urteil_kern_1222(text, integer, text) to service_role;

-- Remplit la mémoire : juge une fois chaque élément vivant (Ablauf, étape, signal) et chaque sujet du journal du moteur (28 jours).
-- N'écrit QUE dans netz_wort_memo_1221. Rejouable ; à relancer après un changement des listes de mots.
create or replace function public.netz_wort_memo_fuellen_1222()
returns integer language plpgsql volatile security definer set search_path = '' as $$
declare
  v_n integer;
begin
  perform public.schutz_urteil_kern_1222(e.ablauf, e.nr, e.signal) from public.netz_schutz_elemente() e;
  perform public.schutz_urteil_kern_1222(v.a, v.n, v.s) from (
    select distinct x.ablauf_id a, x.nr n, x.signal s from public.netz_motor_vorgaenge x where x.eroeffnet_am >= now() - interval '28 days' or x.stand = 'offen') v;
  select count(*)::int into v_n from public.netz_wort_memo_1221;
  return v_n;
end;
$$;
revoke all on function public.netz_wort_memo_fuellen_1222() from public, anon, authenticated;
grant execute on function public.netz_wort_memo_fuellen_1222() to service_role;

-- L'enveloppe netz_motor_schutz (20261214121000), en place, SEULEMENT si elle et le noyau 1214 sont ceux attendus : AN → le noyau 1222.
do $g$
begin
  if coalesce((select md5(p.prosrc) from pg_proc p where p.oid = to_regprocedure('public.netz_motor_schutz(text,integer,text)')), '') not in ('11e0d2f996cab803758350ce5fc3ac0b', '88581ce33fd166a5273e990680de4388')
     or coalesce((select md5(p.prosrc) from pg_proc p where p.oid = to_regprocedure('public.schutz_urteil_kern_1214(text,integer,text)')), '') <> '06f428a26ac959fa6271d967346ac7b2' then
    raise notice '20261222125200 : enveloppe ou noyau 1214 attendus absents — netz_motor_schutz inchangée';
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
  -- C2-VITESSE-SERVEUR 1222 : la clé lue UNE fois par instruction, même empreinte v_stempel (relue dès que la transaction écrit app_config)
  if split_part(coalesce(current_setting('josan.nms_wort_1222', true), ''), chr(2), 1) is distinct from v_stempel then
    perform set_config('josan.nms_wort_1222', v_stempel || chr(2) || public.perf_netz_schutz_wort_1222_an()::text, true);
  end if;
  if split_part(current_setting('josan.nms_wort_1222', true), chr(2), 2) = 'true' then v_r := public.schutz_urteil_kern_1222(p_ablauf, p_nr, p_signal); else   -- C2-VITESSE-SERVEUR 1222
  v_r := public.schutz_urteil_kern_1214(p_ablauf, p_nr, p_signal);
  end if;   -- C2-VITESSE-SERVEUR 1222
  perform set_config(v_k, v_stempel || chr(2) || coalesce(v_r, chr(3)), true);
  return v_r;
end;
$$;$w$;
  execute $w$revoke all on function public.netz_motor_schutz(text, integer, text) from public, anon, authenticated$w$;
  execute $w$grant execute on function public.netz_motor_schutz(text, integer, text) to service_role$w$;
  begin
    perform public.netz_wort_memo_fuellen_1222();
  exception when others then raise notice '20261222125200 : mémoire non remplie (%) — calcul complet en attendant', sqlerrm;
  end;
end
$g$;

-- Chaque nuit, clé AN seulement : la mémoire se remplit d'elle-même après un changement des listes de mots (au plus un jour plus lent, jamais faux).
do $job$
begin
  if to_regprocedure('cron.schedule(text,text,text)') is not null then
    if to_regclass('cron.job') is not null and to_regprocedure('cron.unschedule(text)') is not null
       and exists (select 1 from cron.job where jobname = 'netz-wort-memo-fuellen-1222') then
      perform cron.unschedule('netz-wort-memo-fuellen-1222');
    end if;
    perform cron.schedule('netz-wort-memo-fuellen-1222', '47 2 * * *', $c$ select public.netz_wort_memo_fuellen_1222() where public.perf_netz_schutz_wort_1222_an() $c$);
  else
    raise notice 'pg_cron absent — job "netz-wort-memo-fuellen-1222" à planifier au staging/prod.';
  end if;
end
$job$;
