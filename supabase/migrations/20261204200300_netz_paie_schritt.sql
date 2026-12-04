-- =============================================================================
-- 20261204200300 · NETZ — LA PAIE CLASSÉE PAR ÉTAPE + « ALLES AUF STUFE 3 AUSSER LOHN UND GELD » (M10, 04.12, lot T14).
-- BROUILLON M10 — POSÉ PAR M3 SEULEMENT (staging puis prod), après sa revue. Plage 20261204200300–20261204200390 (M10).
-- Prérequis : 20261204200000 (lot T0 : netz_motor_stufe, netz_zwilling_verlauf en vigueur, netz_geld_stufe1_*),
-- 20261202000520 (netz_motor_schutz en vigueur), 20261202000480 (Einstufung, netz_schutz_cache), 20261201003700 (Steuerung).
--
-- LES DÉCISIONS (la propriétaire, 04.12) : « Tout doit se faire le plus automatique possible, au niveau 3. Sauf la paie. » ;
--   l'argent reste ≤ 1 (lot T0) ; la paie est classée PAR ÉTAPE : seules les étapes Lohn restent ≤ 1, un humain décide.
--   Aujourd'hui une seule étape Lohn rend tout l'Ablauf « paie » (netz_motor_schutz : la classe de l'Ablauf parent compte pour
--   chaque étape — relecture M3 F1 —, les mots de paie de N'IMPORTE quelle étape valent pour toutes, une empreinte d'étape paie
--   rend tout le modèle paie). 14 Abläufe : 10 « mixtes » (fahrzeug_schaden, strafzettel, material_verlust, unterkunft_problem,
--   tank_beleg_fehlt, arbeitsunfall, auslagen, projekt_controlling, austritt, neueinstellung) et 4 paie PAR NATURE
--   (absence / remplacement, demande de congé, clôture mensuelle, avance — ids dans la fiche docs/schalter/netz-paie-schritt-1204.md).
--
-- DEUX CLÉS read_from NEUVES, AUS (absentes) :
--   netz:paie_schritt_1204   (serveur) — la classe par étape ; garde canonique
--     coalesce((select value->>'netz:paie_schritt_1204' from public.app_config where key='read_from'),'') = 'an'
--   netz:stufe3_vorschlag_1204 (serveur ET client) — la proposition « Alles auf Stufe 3 außer Lohn und Geld » ; ses RPC
--     exigent les DEUX clés (sinon 55000 ; la lecture rend { aus: true }).
--   AUS = le moteur d'hier À L'OCTET : les trois fonctions redéfinies gardent leur corps en vigueur, plus des lignes
--   « -- lot T14 » sans effet tant que la clé n'est pas « an » (banc : prosrc sans ces lignes = hier, md5 des niveaux du
--   catalogue et d'un passage du moteur = la base, 0 écriture).
--
-- ① LA CLASSE PAR ÉTAPE (netz:paie_schritt_1204 AN, netz:schutz_erweitert_1202 AN — l'Einstufung en vigueur) — netz_motor_schutz
--   (corps de 20261202000520 + lignes « -- lot T14 ») : pour un geste d'ÉTAPE (nr donné, modèle vivant) d'un Ablauf qui n'est PAS
--   paie par nature, la paie se juge sur CETTE étape seulement :
--     · les mots de paie (netz_echt_alles_lohnwort, netz_schutz_wortliste) sur le texte de l'étape (Ablauf id + nom, fonction,
--       titre de l'étape, signal) — plus sur toutes les étapes de l'Ablauf ;
--     · la classe de l'Einstufung : étape et signal ; la classe « paie » de l'Ablauf PARENT ne compte plus pour l'étape (ses
--       autres classes — geld, plan… — comptent comme hier ; un sujet non classé ou périmé reste « neu », ≤ 1) ;
--     · la paie GARDÉE (classe paie d'empreinte périmée, empreinte d'étape classée paie quel que soit l'id) : celle de l'étape
--       et du signal ; plus le nom de l'Ablauf ni les empreintes des AUTRES étapes.
--   GARDE — un Ablauf paie PAR NATURE reste paie en entier (règle d'hier) : son id ou son nom dit la paie (netz_echt_alles_lohnwort
--   ou netz_schutz_wortliste), OU la Leitung l'a classé « paie » dans l'Einstufung (ligne écrite par netz_schutz_einstufen,
--   geaendert_von renseigné ; aussi pour un modèle recréé sous le même nom). netz_paie_schritt_natur(text).
--   L'Einstufung n'est PAS modifiée : une étape classée paie (par la Leitung ou la liste du 02.12) reste paie ; un geste au niveau
--   de l'Ablauf (nr nul) garde la règle d'hier (paie si une étape l'est). La paie reste ≤ 1 (décision), l'argent ≤ 1 (T0).
--   Le jumeau suit sans code neuf pour la classe : verlauf.schutz (netz_zwilling_verlauf_roh) est rendu par netz_motor_schutz_element.
-- ② LA LECTURE PAR ÉTAPE (lot T10) : netz_paie_schritt_klassen() — STABLE, lecture seule, Leitung (netz_steuerung_leitung :
--   42501 / 55000) ; clé AUS : { aus: true }. Pour chaque (ablauf_id, nr) vivant : classe effective (frei, plan, person,
--   signatur, kunde, geld, paie, irreversibel, extra, neu), plafond (0 / 1 / 3), « ganz » (Ablauf paie par nature). Ni nom, ni
--   donnée de paie, ni montant.
-- ③ « ALLES AUF STUFE 3 AUSSER LOHN UND GELD » — une PROPOSITION (netz_stufe3_vorschlag(), lecture, Leitung) ; la Leitung
--   l'applique par netz_stufe3_uebernehmen(grund, version, simulation) et la retire par netz_stufe3_zurueck(grund, version).
--   POURQUOI UNE RPC NEUVE : le chemin existant (netz_steuerung_anwenden) écrit des lignes dans netz_motor_stufen ; une ligne ne
--   s'efface jamais (aucun DELETE, aucun droit) et netz_steuerung_zurueck plafonne les lignes absentes de la version visée à 1 :
--   le retour ne rendrait PAS la version d'avant à l'octet. La décision est donc gardée À PART (netz_stufe3_versionen, une ligne
--   par geste, jamais modifiée) et lue par le juge du niveau (netz_motor_stufe, lignes « -- lot T14 ») : une étape qui monte
--   vaut 3 avant les plafonds — un 0 de la Leitung (Aus) et une ligne de SIGNAL gardent la main, et TOUS les plafonds d'hier
--   s'appliquent ensuite (stufe_max, netz:stufen_1201, paie ≤ 1, argent ≤ 1, « neu » ≤ 1) ; une étape Unterschrift, nicht
--   umkehrbar ou extra est ramenée à ≤ 1 (sous la décision « tous les Abläufe » d'hier, elles tournaient à 3). Le retour éteint
--   la décision : les niveaux d'avant reviennent à l'octet (netz_motor_stufen n'est jamais touchée).
--   La proposition (décision M10 du 04.12, déléguée par la propriétaire) : au niveau 3, toute étape vivante dont la classe
--   effective n'est NI paie, NI geld, NI signatur, NI irreversibel, NI extra, NI neu, et que le garde-fou laisse monter à 3 (la
--   même règle que netz_motor_stufe_setzen), sans 0 de la Leitung ; « kunde » monte (T0-bis). Restent ≤ 1 : Lohn, Geld,
--   Unterschrift, nicht umkehrbar, extra (raison rendue pour chaque étape) ; « neu » ≤ 1 (règle fixe). Lignes de simulation :
--   (schritt, Ablauf#nr, alle, 3) + les lignes d'étape propres à une action (1–2) → 3 ; (schritt, Ablauf#nr, alle, 1) + (2–3) → 1
--   pour Unterschrift / nicht umkehrbar / extra — le jumeau rejoue EXACTEMENT ce que la décision fera.
--   LES GARDES D'HIER, À L'IDENTIQUE : Leitung (netz_steuerung_leitung : 42501 / 55000), motif 3–300 (netz_steuerung_grund :
--   22023), version des réglages (PT409), simulation récente de la même personne, du même changement, sur l'état actuel
--   (netz_steuerung_simulation_pruefen : 55000 / PT409 — la simulation est annoncée par netz_steuerung_simulation_melden avec
--   p_werte = {} et p_stufen = les lignes de la proposition), garde-fou de chaque étape (paie / argent / neu / extra au-dessus
--   de leur plafond : 22023). En plus : netz:geld_stufe1_1204 AN exigée (sinon l'argent ne serait pas ≤ 1 : 55000).
--   TRACE : une version de la Steuerung (netz_steuerung_versionen, art anwenden / zurueck ; netz_motor_einstellungen version + 1
--   par netz_motor_einstellungen_setzen({}) — la valeur des réglages ne change pas) + netz_stufe3_versionen. Le retour d'une
--   version de la Steuerung sur une version d'AVANT la décision l'éteint aussi (la règle de netz_echt_alles_frei).
--   Le jumeau : netz_zwilling_verlauf (corps de 20261204200000 + UNE ligne « -- lot T14 ») rend sous la clé AN
--   { paie_schritt: { an: true, stufe3: [« Ablauf#nr » à 3], stufe1: [≤ 1] } } (décision en vigueur) ; reglerSimulation.stufeVon applique la
--   même règle. AUS : la réponse d'hier ; « stand » inchangé.
--   ATTENTION intégration : 20261204100050 (lot G2) redéfinit aussi netz_zwilling_verlauf — la ligne « -- lot T14 » est à
--   reporter sur le corps qui sera en vigueur (M10).
-- PAIE : aucune table ni fonction de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel n'est lue ; jugement sur les libellés
--   et l'Einstufung seulement. search_path '', SECURITY DEFINER, droits réémis À L'IDENTIQUE. 0 DELETE.
-- Inverse : supabase/rollback/20261204200300_netz_paie_schritt_inverse.sql (JAMAIS JOUÉ D'OFFICE ; 55000 sous une des deux clés).
-- Fiche : docs/schalter/netz-paie-schritt-1204.md · Banc : src/lib/zwilling/__tests__/netz-paie-schritt-1204-pglite.test.js
-- =============================================================================

-- ① les clés ----------------------------------------------------------------------------------------------------------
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

create or replace function public.netz_stufe3_vorschlag_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select value->>'netz:stufe3_vorschlag_1204' from public.app_config where key='read_from'),'') = 'an';
$$;
revoke all on function public.netz_stufe3_vorschlag_an() from public, anon, authenticated;
grant execute on function public.netz_stufe3_vorschlag_an() to service_role;

-- la clé netz:paie_schritt_1204, UNE lecture par instruction (la règle de netz_geld_stufe1_tx) ; compteur du banc :
-- josan.netz_paie_schritt_lesungen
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
  perform set_config('josan.netz_paie_schritt_lesungen', (coalesce(nullif(current_setting('josan.netz_paie_schritt_lesungen', true), ''), '0')::int + 1)::text, true);
  perform set_config('josan.netz_paie_schritt', v_stempel || '#' || case when r then 't' else 'f' end, true);
  return r;
end;
$$;
revoke all on function public.netz_paie_schritt_tx() from public, anon, authenticated;
grant execute on function public.netz_paie_schritt_tx() to service_role;

-- ② la garde : un Ablauf paie PAR NATURE (id ou nom dit la paie ; ou classé « paie » par la Leitung — aussi un modèle recréé
--    sous le même nom). Jugé à la demande, UNE fois par Ablauf et par instruction (tampon : instant + écritures de la
--    transaction sur les modèles et l'Einstufung) ; compteur du banc : josan.netz_paie_schritt_natur_lesungen (Abläufe jugés)
create or replace function public.netz_paie_schritt_natur(p_ablauf text)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_ab regclass := to_regclass('public.tagesbericht_ablaeufe');
  v_kl regclass := to_regclass('public.netz_schutz_klassen');
  v_stempel text;
  v_k text;
  v text;
  a public.tagesbericht_ablaeufe;
  r boolean;
begin
  if p_ablauf is null then
    return false;
  end if;
  v_stempel := statement_timestamp()::text || '|'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_ab) + pg_stat_get_xact_tuples_updated(v_ab) + pg_stat_get_xact_tuples_deleted(v_ab), 0)::text || '|'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_kl) + pg_stat_get_xact_tuples_updated(v_kl) + pg_stat_get_xact_tuples_deleted(v_kl), 0)::text;
  v_k := 'josan.npn_' || md5(p_ablauf);
  v := coalesce(current_setting(v_k, true), '');
  if split_part(v, '#', 1) = v_stempel and split_part(v, '#', 2) in ('t', 'f') then
    return split_part(v, '#', 2) = 't';
  end if;
  select * into a from public.tagesbericht_ablaeufe x where x.id = p_ablauf;
  r := a.id is not null   -- jamais nul (une liste de mots muette rend null : « = 'paie' » serait nul, et la garde aussi)
       and (coalesce(public.netz_paie_schritt_lohnwort(a.id || ' ' || coalesce(a.name, '')), false)
            or public.netz_paie_schritt_lohnliste(a.id || ' ' || coalesce(a.name, ''))
            or exists (select 1 from public.netz_schutz_klassen k left join public.tagesbericht_ablaeufe b on b.id = k.element
                        where k.art = 'ablauf' and k.kategorie = 'paie' and k.geaendert_von is not null
                          and (k.element = a.id or public.netz_echt_alles_norm(b.name) = public.netz_echt_alles_norm(coalesce(a.name, '')))));
  perform set_config(v_k, v_stempel || '#' || case when r then 't' else 'f' end, true);
  perform set_config('josan.netz_paie_schritt_natur_lesungen', (coalesce(nullif(current_setting('josan.netz_paie_schritt_natur_lesungen', true), ''), '0')::int + 1)::text, true);
  return r;
end;
$$;
revoke all on function public.netz_paie_schritt_natur(text) from public, anon, authenticated;
grant execute on function public.netz_paie_schritt_natur(text) to service_role;

-- ②b LE TEMPS (banc ⑧ : passage, proposition) : le jugement d'une étape (netz_motor_schutz), gardé pour l'INSTRUCTION (tampon :
--    instant + écritures de la transaction sur read_from, les modèles, l'Einstufung, les réglages — tout ce qu'il lit) ; la
--    proposition le demande pour 4 actions par étape. Clé netz:paie_schritt_1204 AN seulement (appelé par les lignes « -- lot T14 »
--    de netz_motor_stufe et par la lecture par étape)
-- la liste de mots de la paie (netz_echt_alles_lohnwort, IMMUABLE : le même texte rend toujours le même résultat), gardée par texte
-- pour la transaction (une variable locale, aucune écriture)
create or replace function public.netz_paie_schritt_lohnwort(p_text text)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_k text := 'josan.npl_' || md5(coalesce(p_text, '') || case when p_text is null then '#null' else '' end);
  v text := current_setting(v_k, true);
  r boolean;
begin
  if v in ('t', 'f', 'n') then
    return case v when 't' then true when 'f' then false end;
  end if;
  r := public.netz_echt_alles_lohnwort(p_text);
  perform set_config(v_k, case when r then 't' when not r then 'f' else 'n' end, true);
  return r;
end;
$$;
revoke all on function public.netz_paie_schritt_lohnwort(text) from public, anon, authenticated;
grant execute on function public.netz_paie_schritt_lohnwort(text) to service_role;

-- ②c la PAIE de la liste de mots de 000480 (netz_schutz_wortliste(t) = 'paie'), SEULE : son en-tête et son premier bloc,
--    recopiés À L'OCTET (banc : = le prosrc vivant de netz_schutz_wortliste jusqu'à « return 'paie' »). Même résultat que
--    « netz_schutz_wortliste(t) = 'paie' » pour tout texte (la liste rend 'paie' depuis ce bloc seul, qui passe en premier) ;
--    ses 13 expressions tiennent dans le cache d'expressions de l'instance (32), la liste entière (33) non : passée d'un trait sur
--    tous les textes (netz_paie_schritt_vorwaermen), elle ne recompile rien. Pure.
create or replace function public.netz_paie_schritt_lohnliste_roh(p_text text)
returns boolean
language plpgsql
immutable
security definer
set search_path = ''
as $$
declare
  v text := lower(coalesce(p_text, ''));
begin
  v := replace(replace(replace(replace(v, 'ä', 'ae'), 'ö', 'oe'), 'ü', 'ue'), 'ß', 'ss');
  v := replace(replace(replace(v, 'Ä', 'ae'), 'Ö', 'oe'), 'Ü', 'ue');
  v := replace(replace(v, 'projekt_altlasten_steuer', 'projekt_altlasten'), 'bilanz_eingang', 'eingang');
  -- paie (niveau 0)
  if v ~ '(lohn|loehn|urlaub|abwesen|zeitbefund|stundenzettel|monatsabschluss|gehalts?|gehaelt|entgelt)'
     or v ~ '(gleitzeit|stundenkont|zeitkont|freizeitausgleich|elternzeit|freistellung|fehlzeit|abfindung|bonus|verguetung)'
     or v ~ 'ferien(?!wohnung|haus|unterkunft|park|anlage)' or v ~ '(?<!versicherungs)praemie'
     or v ~ '(nacht|sonntags|feiertags|schicht|erschwernis|ueberstunden)zuschla[g]'
     or v ~ '(krank|arbeitsunfaehig|ueberstund|ueberstd|mehrarbeit|vorschuss|spesen)'
     or regexp_replace(v, 'hu\s*[-/+]\s*au([^a-z]|$)', 'hu_tuev\1', 'g') ~ '(^|[^a-z])e?-?au([^a-z]|$)'
     or v ~ '(^|[^a-z])(lsta|sv|deuv|vl|kug|ue-?std)([^a-z]|$)' or v ~ '(sozialversicher|deuev|minijob|pfaendung|zeiterfass|fehltag|attest|mutterschutz|kurzarbeit|(^|[^a-z])soka)'
     or v ~ '((ist|soll|mehr|minus|plus|fehl|arbeits|ueber|nacht|wochen|monats|ue)-? ?stunden|stunden(nachweis|liste|pruef|erfass|abrechn|bestaetig|stand)|(^|[^a-z])stunden ?(bestaetig|pruef|erfass|eintrag|meld|korrig|abrechn|auszahl))'
     or v ~ '(ausloesung|weihnachtsgeld|verpflegungsmehraufwand|verpflegungspauschale|reisekosten|kilometergeld|kilometerpauschale|vermoegenswirksam|gratifikation|provision)'
     or v ~ '(mitarbeiterdarlehen|arbeitgeberdarlehen|darlehen an (den |die )?mitarbeiter|brueckentag|gesundmeld|tarif(erhoeh|lohn|vertrag|lich|gruppe|bindung))' then
    return true;
  end if;
  return false;
end;
$$;
revoke all on function public.netz_paie_schritt_lohnliste_roh(text) from public, anon, authenticated;
grant execute on function public.netz_paie_schritt_lohnliste_roh(text) to service_role;

-- « netz_schutz_wortliste(netz_echt_alles_norm(t)) = 'paie' », gardé par texte pour la transaction (comme
-- netz_paie_schritt_lohnwort : une variable locale, aucune écriture)
create or replace function public.netz_paie_schritt_lohnliste(p_text text)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_k text := 'josan.npw_' || md5(coalesce(p_text, '') || case when p_text is null then '#null' else '' end);
  v text := current_setting(v_k, true);
  r boolean;
begin
  if v in ('t', 'f') then
    return v = 't';
  end if;
  r := coalesce(public.netz_paie_schritt_lohnliste_roh(public.netz_echt_alles_norm(p_text)), false);
  perform set_config(v_k, case when r then 't' else 'f' end, true);
  return r;
end;
$$;
revoke all on function public.netz_paie_schritt_lohnliste(text) from public, anon, authenticated;
grant execute on function public.netz_paie_schritt_lohnliste(text) to service_role;

-- avant de juger TOUTES les étapes vivantes (lecture par étape, proposition) : les deux listes de la paie (mots de la décision,
-- puis le bloc paie de 000480) passées sur tous les textes d'abord, chacune d'un trait (ses expressions restent compilées ;
-- mêlées à netz_schutz_wortliste, elles sont recompilées à chaque appel) — les textes de netz_paie_schritt_natur et de
-- netz_motor_schutz, à l'identique ; un texte qui différerait ne serait simplement pas gardé (le juge le calcule)
create or replace function public.netz_paie_schritt_vorwaermen()
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_t text[];
begin
  v_t := array(select t.x
     from (select a.id || ' ' || coalesce(a.name, '') x
             from public.tagesbericht_ablaeufe a
            where a.archiviert_am is null and jsonb_typeof(a.schritte) = 'array'
              and exists (select 1 from jsonb_array_elements(a.schritte) x where (x ->> 'nr') ~ '^[1-8]$')
           union all
           select replace(replace(replace(replace(lower(a.id || ' ' || '' || ' ' || coalesce(a.name, '') || ' '
                    || coalesce((select string_agg(coalesce(y ->> 'funktion_id', '') || ' ' || coalesce(y ->> 'titel', ''), ' ')
                                   from jsonb_array_elements(a.schritte) y where (y ->> 'nr') = (x ->> 'nr')), '')),
                    'ä', 'ae'), 'ö', 'oe'), 'ü', 'ue'), 'ß', 'ss')
             from public.tagesbericht_ablaeufe a,
                  jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) x
            where a.archiviert_am is null and (x ->> 'nr') ~ '^[1-8]$') t);
  perform public.netz_paie_schritt_lohnwort(x) from unnest(v_t) x;
  perform public.netz_paie_schritt_lohnliste(x) from unnest(v_t) x;
end;
$$;
revoke all on function public.netz_paie_schritt_vorwaermen() from public, anon, authenticated;
grant execute on function public.netz_paie_schritt_vorwaermen() to service_role;

create or replace function public.netz_paie_schritt_schutz(p_ablauf text, p_nr int, p_signal text)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_ac regclass := to_regclass('public.app_config');
  v_ab regclass := to_regclass('public.tagesbericht_ablaeufe');
  v_kl regclass := to_regclass('public.netz_schutz_klassen');
  v_ei regclass := to_regclass('public.netz_motor_einstellungen');
  v_stempel text;
  v_k text := 'josan.nps_' || md5(jsonb_build_array(p_ablauf, p_nr, p_signal)::text);
  v text := coalesce(current_setting(v_k, true), '');
  r text;
begin
  v_stempel := statement_timestamp()::text || '|'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_ac) + pg_stat_get_xact_tuples_updated(v_ac) + pg_stat_get_xact_tuples_deleted(v_ac), 0)::text || '|'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_ab) + pg_stat_get_xact_tuples_updated(v_ab) + pg_stat_get_xact_tuples_deleted(v_ab), 0)::text || '|'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_kl) + pg_stat_get_xact_tuples_updated(v_kl) + pg_stat_get_xact_tuples_deleted(v_kl), 0)::text || '|'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_ei) + pg_stat_get_xact_tuples_updated(v_ei) + pg_stat_get_xact_tuples_deleted(v_ei), 0)::text;
  if split_part(v, '#', 1) = v_stempel and split_part(v, '#', 2) <> '' then
    return case when left(split_part(v, '#', 2), 1) = '1' then substr(split_part(v, '#', 2), 2) end;
  end if;
  r := public.netz_motor_schutz(p_ablauf, p_nr, p_signal);
  perform set_config(v_k, v_stempel || '#' || case when r is null then '0' else '1' || r end, true);
  return r;
end;
$$;
revoke all on function public.netz_paie_schritt_schutz(text, int, text) from public, anon, authenticated;
grant execute on function public.netz_paie_schritt_schutz(text, int, text) to service_role;

-- ③ la classe de l'Einstufung pour une ÉTAPE : netz_schutz_klasse_von (000480), sauf la classe « paie » de l'Ablauf parent
--    (l'étape juge par sa propre classe ; les autres classes du parent comptent comme hier ; non classé / périmé : « neu »)
create or replace function public.netz_paie_schritt_klasse_von(p_ablauf text, p_nr int, p_signal text)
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
  if p_ablauf is null and p_signal is null then return 'neu'; end if;
  perform public.netz_schutz_cache(true);
  foreach v_sub in array array_remove(array[
      case when p_ablauf is not null then 'ablauf:' || p_ablauf end,
      case when p_ablauf is not null and p_nr is not null then 'schritt:' || p_ablauf || '#' || p_nr::text end,
      case when p_signal is not null then 'signal:' || p_signal end], null) loop
    v := nullif(current_setting('josan.nsk_' || md5(v_sub), true), '');
    if v is null then
      v_neu := true;
    elsif v = 'paie' and p_nr is not null and v_sub = 'ablauf:' || p_ablauf then
      continue;   -- la paie du parent ne passe plus à l'étape
    elsif v <> 'frei' and (v_r is null or array_position(v_folge, v) < array_position(v_folge, v_r)) then
      v_r := v;
    end if;
  end loop;
  return coalesce(v_r, case when v_neu then 'neu' else 'frei' end);
end;
$$;
revoke all on function public.netz_paie_schritt_klasse_von(text, int, text) from public, anon, authenticated;
grant execute on function public.netz_paie_schritt_klasse_von(text, int, text) to service_role;

-- ④ la paie d'UNE étape sous la décision « tous les Abläufe » (le test de 20261202000520, borné à l'étape) : classe paie,
--    mots de paie du texte de l'étape, paie GARDÉE de l'étape ou du signal, empreinte de CETTE étape classée paie (tout id)
create or replace function public.netz_paie_schritt_lohn(p_ablauf text, p_nr int, p_signal text, p_text text, p_klasse text, p_schritte jsonb)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if p_klasse = 'paie' or public.netz_paie_schritt_lohnwort(p_text)
     or public.netz_paie_schritt_lohnliste(p_text) then
    return true;
  end if;
  perform public.netz_echt_alles_lohn_gespeichert(null, null, null);   -- le chargement (une lecture par instruction)
  return (p_nr is not null and coalesce(current_setting('josan.nea_' || md5('schritt:' || p_ablauf || '#' || p_nr::text), true), '') = 't')
      or (p_signal is not null and coalesce(current_setting('josan.nea_' || md5('signal:' || p_signal), true), '') = 't')
      or exists (select 1 from jsonb_array_elements(case when jsonb_typeof(p_schritte) = 'array' then p_schritte else '[]'::jsonb end) s
                  where (s ->> 'nr') = p_nr::text
                    and coalesce(current_setting('josan.nea_fp' || md5((s ->> 'funktion_id') || '|' || (s ->> 'titel')), true), '') = 't');
end;
$$;
revoke all on function public.netz_paie_schritt_lohn(text, int, text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.netz_paie_schritt_lohn(text, int, text, text, text, jsonb) to service_role;

-- ⑤ la classe EFFECTIVE d'une étape et son plafond (le juge, l'argent du lot T0, la décision « tous les Abläufe ») :
--    { klasse, deckel, ganz } — klasse : frei, paie, geld, kunde, plan, person, signatur, irreversibel, extra, neu ; deckel : le
--    plafond du juge (paie 1 sous la décision « tous les Abläufe », 0 sinon ; geld 1 ; neu 1 ; autres 3 sous la décision, 1 sinon)
create or replace function public.netz_paie_schritt_eintrag(p_ablauf text, p_nr int)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_schutz text := public.netz_paie_schritt_schutz(p_ablauf, p_nr, null);
  v_alles boolean := coalesce(public.netz_echt_alles_tx(), false);
  v_geld boolean;
begin
  v_geld := v_schutz is distinct from 'paie' and public.netz_geld_stufe1_tx()
    and (coalesce(v_schutz = 'geld', false)
         or (left(public.netz_schutz_cache(false), 1) = 't' and public.netz_geld_stufe1_klasse(p_ablauf, p_nr, null)));   -- la règle de netz_motor_stufe (lot T0, T0-bis : kunde hors plafond)
  return jsonb_build_object(
    'klasse', case when v_geld then 'geld' else coalesce(v_schutz, 'frei') end,
    'deckel', case when v_schutz = 'paie' then (case when v_alles then 1 else 0 end)
                   when v_geld then 1
                   when v_schutz is null then 3
                   when v_schutz = 'neu' then 1
                   when v_alles then 3 else 1 end,
    'ganz', public.netz_paie_schritt_tx() and public.netz_paie_schritt_natur(p_ablauf));
end;
$$;
revoke all on function public.netz_paie_schritt_eintrag(text, int) from public, anon, authenticated;
grant execute on function public.netz_paie_schritt_eintrag(text, int) to service_role;

-- ⑥ LA LECTURE PAR ÉTAPE (lot T10) — Leitung ; clé AUS : { aus: true } ----------------------------------------------------
create or replace function public.netz_paie_schritt_klassen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_wer uuid;
begin
  if not public.netz_paie_schritt_an() then
    return '{"aus": true}'::jsonb;
  end if;
  v_wer := public.netz_steuerung_leitung();   -- 42501 : pas la Leitung ; 55000 : Steuerung éteinte
  perform public.netz_paie_schritt_vorwaermen();
  return jsonb_build_object('an', true, 'alles', coalesce(public.netz_echt_alles_tx(), false), 'geld_stufe1', public.netz_geld_stufe1_tx(),
    'schritte', coalesce((select jsonb_agg(jsonb_build_object('ablauf_id', s.ablauf_id, 'nr', s.nr) || public.netz_paie_schritt_eintrag(s.ablauf_id, s.nr)
                                           order by s.ablauf_id, s.nr)
                            from (select a.id ablauf_id, (x ->> 'nr')::int nr
                                    from public.tagesbericht_ablaeufe a,
                                         jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) x
                                   where a.archiviert_am is null and (x ->> 'nr') ~ '^[1-8]$'
                                   offset 0) s), '[]'::jsonb));
end;
$$;
revoke all on function public.netz_paie_schritt_klassen() from public, anon;
grant execute on function public.netz_paie_schritt_klassen() to authenticated, service_role;

-- ⑦ la décision « Alles auf Stufe 3 », gardée à part : une ligne par geste, jamais modifiée ------------------------------
create table if not exists public.netz_stufe3_versionen (
  version         int primary key check (version >= 1),
  art             text not null check (art in ('anwenden', 'zurueck')),
  vorher_version  int not null,
  zurueck_auf     int,
  schritte        jsonb not null check (jsonb_typeof(schritte) = 'array'),   -- « Ablauf#nr » qui passent à Stufe 3
  deckel1         jsonb not null default '[]'::jsonb check (jsonb_typeof(deckel1) = 'array'),   -- « Ablauf#nr » ramenés à ≤ 1 (Unterschrift, nicht umkehrbar, extra)
  zeilen          jsonb not null check (jsonb_typeof(zeilen) = 'array'),
  simulation_id   uuid,
  grund           text not null check (length(btrim(grund)) between 3 and 300),
  geaendert_am    timestamptz not null default now(),
  geaendert_von   uuid,
  check ((art = 'zurueck') = (zurueck_auf is not null)),
  check (art = 'zurueck' or simulation_id is not null)
);
alter table public.netz_stufe3_versionen enable row level security;
revoke all on public.netz_stufe3_versionen from public, anon, authenticated, service_role;
grant select on public.netz_stufe3_versionen to service_role;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('netz_stufe3_versionen', 'system', 'Netz (04.12, Los T14) : Entscheidung „Alles auf Stufe 3 außer Lohn und Geld“ (Übernehmen / Zurücksetzen der Leitung), nie geändert.', null, 0)
    on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();
  end if;
end
$kl$;

-- la décision EN VIGUEUR : la dernière ligne est « anwenden », les deux clés sont AN, et aucun retour de la Steuerung n'est
-- revenu depuis sur une version d'AVANT elle → ses étapes (jsonb) ; sinon null
create or replace function public.netz_stufe3_stand()
returns public.netz_stufe3_versionen
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  x public.netz_stufe3_versionen;
begin
  if not (public.netz_paie_schritt_an() and public.netz_stufe3_vorschlag_an()) then
    return null;
  end if;
  select * into x from public.netz_stufe3_versionen v order by v.version desc limit 1;
  if x.art is distinct from 'anwenden'
     or exists (select 1 from public.netz_steuerung_versionen v where v.art = 'zurueck' and v.version > x.version and v.zurueck_auf < x.version) then
    return null;
  end if;
  return x;
end;
$$;
revoke all on function public.netz_stufe3_stand() from public, anon, authenticated;
grant execute on function public.netz_stufe3_stand() to service_role;

-- le niveau que la décision en vigueur donne à une étape : 3 (elle monte), 1 (Unterschrift, nicht umkehrbar, extra : ≤ 1), null
-- (rien). UNE lecture par instruction (tampon : instant + écritures de la transaction sur la décision, les versions de la
-- Steuerung, app_config) ; compteur du banc : josan.netz_stufe3_lesungen
create or replace function public.netz_stufe3_ziel(p_ablauf text, p_nr int)
returns int
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_vs regclass := to_regclass('public.netz_stufe3_versionen');
  v_sv regclass := to_regclass('public.netz_steuerung_versionen');
  v_ac regclass := to_regclass('public.app_config');
  v_stempel text;
  v text;
  x public.netz_stufe3_versionen;
begin
  if p_ablauf is null or p_nr is null or not public.netz_paie_schritt_tx() then
    return null;
  end if;
  v_stempel := statement_timestamp()::text || '|'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_vs) + pg_stat_get_xact_tuples_updated(v_vs) + pg_stat_get_xact_tuples_deleted(v_vs), 0)::text || '|'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_sv) + pg_stat_get_xact_tuples_updated(v_sv) + pg_stat_get_xact_tuples_deleted(v_sv), 0)::text || '|'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_ac) + pg_stat_get_xact_tuples_updated(v_ac) + pg_stat_get_xact_tuples_deleted(v_ac), 0)::text;
  if coalesce(current_setting('josan.netz_stufe3', true), '') <> v_stempel then
    x := public.netz_stufe3_stand();
    if x.version is not null then
      perform set_config('josan.ns3_' || md5(e), v_stempel || '#1', true) from jsonb_array_elements_text(x.deckel1) e;
      perform set_config('josan.ns3_' || md5(e), v_stempel || '#3', true) from jsonb_array_elements_text(x.schritte) e;
    end if;
    perform set_config('josan.netz_stufe3', v_stempel, true);
    perform set_config('josan.netz_stufe3_lesungen', (coalesce(nullif(current_setting('josan.netz_stufe3_lesungen', true), ''), '0')::int + 1)::text, true);
  end if;
  v := coalesce(current_setting('josan.ns3_' || md5(p_ablauf || '#' || p_nr::text), true), '');
  return case when split_part(v, '#', 1) = v_stempel and split_part(v, '#', 2) in ('1', '3') then split_part(v, '#', 2)::int end;
end;
$$;
revoke all on function public.netz_stufe3_ziel(text, int) from public, anon, authenticated;
grant execute on function public.netz_stufe3_ziel(text, int) to service_role;

-- ⑧ la PROPOSITION, calculée au serveur (aucune écriture) : chaque étape vivante, sa classe effective, son niveau actuel
--    (le plus bas des 4 actions), ce qui monte et ce qui reste, et pourquoi ; les lignes de la simulation
create or replace function public.netz_stufe3_plan()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  w jsonb := public.netz_motor_werte();
  v_max int := case when jsonb_typeof(w -> 'stufe_max') = 'number' then greatest(0, least(3, (w ->> 'stufe_max')::numeric::int)) else 1 end;
  v_an boolean := public.netz_motor_schalter('netz:stufen_1201');
  v_x public.netz_stufe3_versionen := public.netz_stufe3_stand();
  r jsonb;
begin
  perform public.netz_paie_schritt_vorwaermen();
  with s as (
    select a.id ablauf_id, (x ->> 'nr')::int nr
      from public.tagesbericht_ablaeufe a,
           jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) x
     where a.archiviert_am is null and (x ->> 'nr') ~ '^[1-8]$'
    offset 0
  ), k as (
    select s.ablauf_id, s.nr, public.netz_paie_schritt_eintrag(s.ablauf_id, s.nr) e,
           (select min((public.netz_motor_stufe(y.a, s.ablauf_id, s.nr, null, false) ->> 'stufe')::int)
              from unnest(array['starten', 'schliessen', 'weitergeben', 'erinnern']) y(a)) jetzt,
           exists (select 1 from public.netz_motor_stufen m where m.stufe = 0
                    and ((m.art = 'ablauf' and m.element = s.ablauf_id) or (m.art = 'schritt' and m.element = s.ablauf_id || '#' || s.nr::text))) aus
      from s
    offset 0
  ), j as (
    select k.ablauf_id, k.nr, k.e ->> 'klasse' klasse, (k.e ->> 'deckel')::int deckel, (k.e ->> 'ganz')::boolean ganz, k.jetzt, k.aus,
           case when k.e ->> 'klasse' = 'paie' then 'lohn'
                when k.e ->> 'klasse' = 'geld' then 'geld'
                when k.e ->> 'klasse' = 'signatur' then 'unterschrift'
                when k.e ->> 'klasse' = 'irreversibel' then 'irreversibel'
                when k.e ->> 'klasse' = 'extra' then 'extra'
                when k.e ->> 'klasse' = 'neu' then 'neu'
                when (k.e ->> 'deckel')::int < 3 then 'schutz'
                when k.aus then 'aus' end bleibt
      from k
  ), z as (
    select j.*, j.bleibt is null hoch, coalesce(j.bleibt in ('unterschrift', 'irreversibel', 'extra'), false) eins,
           case when j.bleibt is null then least(3, v_max, case when v_an then 3 else 1 end)
                when j.bleibt in ('unterschrift', 'irreversibel', 'extra') then least(j.jetzt, 1) else j.jetzt end nachher
      from j
  ), l as (
    select jsonb_build_object('art', 'schritt', 'element', z.ablauf_id || '#' || z.nr::text, 'aktion', 'alle', 'stufe', case when z.hoch then 3 else 1 end) zeile
      from z where z.hoch or z.eins
    union all
    select jsonb_build_object('art', 'schritt', 'element', m.element, 'aktion', m.aktion, 'stufe', case when z.hoch then 3 else 1 end)
      from z join public.netz_motor_stufen m on m.art = 'schritt' and m.element = z.ablauf_id || '#' || z.nr::text
     where m.aktion <> 'alle' and ((z.hoch and m.stufe between 1 and 2) or (z.eins and m.stufe between 2 and 3))
  ), ab as (
    select z.ablauf_id, bool_and(z.hoch and z.nachher = 3) ganz3, bool_or(z.hoch and z.nachher = 3) teil3 from z group by z.ablauf_id
  )
  select jsonb_build_object(
    'version', (select e.version from public.netz_motor_einstellungen e where e.id = 1),
    'alles', coalesce(public.netz_echt_alles_tx(), false), 'geld_stufe1', public.netz_geld_stufe1_tx(),
    'stufe_max', v_max, 'stufen_an', v_an,
    'zeilen', public.netz_steuerung_stufen_norm(coalesce((select jsonb_agg(l.zeile) from l), '[]'::jsonb)),
    'anzahl', jsonb_build_object(
      'schritte', (select count(*)::int from z),
      'auf_3', (select count(*)::int from z where z.hoch and z.nachher = 3),
      'steigen', (select count(*)::int from z where z.hoch and z.jetzt < 3 and z.nachher > z.jetzt),
      'schon_3', (select count(*)::int from z where z.hoch and z.jetzt = 3),
      'sinken', (select count(*)::int from z where z.eins and z.jetzt > 1),
      'auf_1', (select count(*)::int from z where z.eins),
      'bleiben', (select count(*)::int from z where not z.hoch),
      'lohn', (select count(*)::int from z where z.bleibt = 'lohn'),
      'geld', (select count(*)::int from z where z.bleibt = 'geld'),
      'unterschrift', (select count(*)::int from z where z.bleibt = 'unterschrift'),
      'irreversibel', (select count(*)::int from z where z.bleibt = 'irreversibel'),
      'extra', (select count(*)::int from z where z.bleibt = 'extra'),
      'neu', (select count(*)::int from z where z.bleibt = 'neu'),
      'schutz', (select count(*)::int from z where z.bleibt = 'schutz'),
      'aus', (select count(*)::int from z where z.bleibt = 'aus'),
      'ablaeufe', (select count(*)::int from ab),
      'ablaeufe_ganz_3', (select count(*)::int from ab where ab.ganz3),
      'ablaeufe_teil_3', (select count(*)::int from ab where ab.teil3 and not ab.ganz3),
      'ablaeufe_ohne_3', (select count(*)::int from ab where not ab.teil3)),
    'steigen', coalesce((select jsonb_agg(jsonb_build_object('ablauf_id', z.ablauf_id, 'nr', z.nr, 'klasse', z.klasse, 'jetzt', z.jetzt, 'nachher', z.nachher)
                                          order by z.ablauf_id, z.nr) from z where z.hoch and z.jetzt < 3 and z.nachher > z.jetzt), '[]'::jsonb),
    'bleiben', coalesce((select jsonb_agg(jsonb_build_object('ablauf_id', z.ablauf_id, 'nr', z.nr, 'klasse', z.klasse, 'grund', z.bleibt, 'jetzt', z.jetzt,
                                                             'nachher', z.nachher, 'deckel', z.deckel, 'ganz', z.ganz)
                                          order by z.ablauf_id, z.nr) from z where not z.hoch), '[]'::jsonb),
    'aktiv', case when v_x.version is not null then jsonb_build_object('version', v_x.version, 'vorher_version', v_x.vorher_version,
                    'schritte', jsonb_array_length(v_x.schritte), 'deckel1', jsonb_array_length(v_x.deckel1), 'angewendet_am', v_x.geaendert_am) end)
    into r;
  return r;
end;
$$;
revoke all on function public.netz_stufe3_plan() from public, anon, authenticated;
grant execute on function public.netz_stufe3_plan() to service_role;

-- la lecture de la Leitung : la proposition + les 10 dernières versions de la décision (aucun uuid de personne)
create or replace function public.netz_stufe3_vorschlag()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_wer uuid;
begin
  if not (public.netz_paie_schritt_an() and public.netz_stufe3_vorschlag_an()) then
    return '{"aus": true}'::jsonb;
  end if;
  v_wer := public.netz_steuerung_leitung();
  return public.netz_stufe3_plan() || jsonb_build_object('an', true, 'versionen', coalesce((select jsonb_agg(jsonb_build_object('version', v.version, 'art', v.art,
           'vorher_version', v.vorher_version, 'zurueck_auf', v.zurueck_auf, 'schritte', jsonb_array_length(v.schritte), 'grund', v.grund,
           'geaendert_am', v.geaendert_am, 'von_ich', v.geaendert_von is not distinct from v_wer) order by v.version desc)
      from (select * from public.netz_stufe3_versionen x order by x.version desc limit 10) v), '[]'::jsonb));
end;
$$;
revoke all on function public.netz_stufe3_vorschlag() from public, anon;
grant execute on function public.netz_stufe3_vorschlag() to authenticated, service_role;

-- la garde commune aux deux gestes (55000 sous une clé AUS, AVANT toute autre lecture)
create or replace function public.netz_stufe3_garde()
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not (public.netz_paie_schritt_an() and public.netz_stufe3_vorschlag_an()) then
    raise exception '„Alles auf Stufe 3 außer Lohn und Geld“ ist ausgeschaltet (netz:paie_schritt_1204, netz:stufe3_vorschlag_1204)' using errcode = '55000';
  end if;
end;
$$;
revoke all on function public.netz_stufe3_garde() from public, anon, authenticated;
grant execute on function public.netz_stufe3_garde() to service_role;

-- ⑨ ÜBERNEHMEN — les gardes d'hier (Leitung, motif, version PT409, simulation de CE changement, garde-fou de chaque étape)
create or replace function public.netz_stufe3_uebernehmen(p_grund text, p_version int, p_simulation uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid;
  v_grund text;
  e public.netz_motor_einstellungen;
  s public.netz_steuerung_simulationen;
  v_plan jsonb;
  v_zeilen jsonb;
  x jsonb;
  v_schutz text;
  v_ab text;
  v_nr int;
  v_neu int;
begin
  perform public.netz_stufe3_garde();
  v_wer := public.netz_steuerung_leitung();   -- 42501 : pas la Leitung ; 55000 : Steuerung éteinte
  v_grund := public.netz_steuerung_grund(p_grund);   -- 22023 : 3–300 caractères
  if not public.netz_geld_stufe1_an() then
    raise exception 'Erst netz:geld_stufe1_1204 einschalten — sonst stünde Geld auf Stufe 3' using errcode = '55000';
  end if;
  select * into e from public.netz_motor_einstellungen where id = 1 for update;
  if p_version is distinct from e.version then
    raise exception 'Einstellungen inzwischen geändert (Version %)', e.version using errcode = 'PT409';
  end if;
  v_plan := public.netz_stufe3_plan();
  v_zeilen := v_plan -> 'zeilen';
  if jsonb_array_length(v_zeilen) = 0 then
    raise exception 'Nichts zu übernehmen: kein Schritt kann auf Stufe 3' using errcode = '22023';
  end if;
  perform public.netz_steuerung_stufen_pruefen(v_zeilen);   -- 22023 (forme, 500 lignes au plus)
  -- PAS D'APPLICATION SANS LA SIMULATION DE CE CHANGEMENT : p_werte = {}, p_stufen = les lignes de la proposition
  s := public.netz_steuerung_simulation_pruefen(p_simulation, v_wer, e.version, public.netz_steuerung_hash('{}'::jsonb, v_zeilen));
  -- le garde-fou de chaque étape, au serveur (la règle de netz_motor_stufe_setzen ; l'argent du lot T0 ; extra)
  for x in select y from jsonb_array_elements(v_zeilen) y where (y ->> 'stufe')::int > 1 loop   -- une descente (≤ 1) n'a pas de garde-fou
    v_ab := split_part(x ->> 'element', '#', 1);
    v_nr := split_part(x ->> 'element', '#', 2)::int;
    v_schutz := public.netz_motor_schutz_element('schritt', x ->> 'element');
    if v_schutz is not null and 3 > (case when v_schutz = 'paie' then (case when public.netz_echt_alles_tx() then 1 else 0 end) when v_schutz = 'neu' then 1 when v_schutz = 'extra' then 1 when public.netz_echt_alles_tx() then 3 else 1 end) then
      raise exception 'Schutz (%): dieses Element bleibt höchstens auf Stufe %', v_schutz, case when v_schutz = 'paie' and not public.netz_echt_alles_tx() then '0 (Aus)' else '1 (Vorschlagen)' end using errcode = '22023';
    end if;
    if coalesce(v_schutz in ('geld', 'signatur', 'irreversibel'), false) or (left(public.netz_schutz_cache(false), 1) = 't' and public.netz_geld_stufe1_klasse(v_ab, v_nr, null)) then
      raise exception 'Schutz (%): dieses Element bleibt höchstens auf Stufe 1 (Vorschlagen)', case when v_schutz in ('signatur', 'irreversibel') then v_schutz else 'geld' end using errcode = '22023';
    end if;
  end loop;
  perform public.netz_steuerung_ausgangslage();
  perform public.netz_steuerung_freigabe_geben('einstellungen');
  v_neu := (public.netz_motor_einstellungen_setzen('{}'::jsonb, v_grund, e.version) ->> 'version')::int;   -- la valeur ne change pas ; la version oui
  insert into public.netz_steuerung_versionen (version, art, werte, stufen, simulation_id, ergebnis, grund, geaendert_von,
                                               verlauf_stand, verlauf_tage, simuliert_werte, simuliert_stufen)
  values (v_neu, 'anwenden', public.netz_motor_werte(), public.netz_steuerung_stufen_jetzt(), s.id, s.ergebnis, v_grund, v_wer,
          s.verlauf_stand, s.verlauf_tage, coalesce(s.simuliert_werte, '{}'::jsonb), coalesce(s.simuliert_stufen, v_zeilen));
  update public.netz_steuerung_simulationen set verwendet_am = now(), verwendet_version = v_neu where id = s.id;
  insert into public.netz_stufe3_versionen (version, art, vorher_version, schritte, deckel1, zeilen, simulation_id, grund, geaendert_von)
  values (v_neu, 'anwenden', e.version,
          coalesce((select jsonb_agg(distinct y ->> 'element') from jsonb_array_elements(v_zeilen) y where y ->> 'aktion' = 'alle' and y ->> 'stufe' = '3'), '[]'::jsonb),
          coalesce((select jsonb_agg(distinct y ->> 'element') from jsonb_array_elements(v_zeilen) y where y ->> 'aktion' = 'alle' and y ->> 'stufe' = '1'), '[]'::jsonb),
          v_zeilen, s.id, v_grund, v_wer);
  return jsonb_build_object('version', v_neu, 'vorher_version', e.version, 'schritte', (v_plan #> '{anzahl,auf_3}'),
                            'steigen', (v_plan #> '{anzahl,steigen}'), 'auf_1', (v_plan #> '{anzahl,auf_1}'));
end;
$$;
revoke all on function public.netz_stufe3_uebernehmen(text, int, uuid) from public, anon;
grant execute on function public.netz_stufe3_uebernehmen(text, int, uuid) to authenticated, service_role;

-- ⑩ ZURÜCKSETZEN — un clic : la décision s'éteint, la version d'avant revient à l'octet (une descente : sans simulation, comme
--    netz_steuerung_zurueck ; Leitung, motif, version PT409)
create or replace function public.netz_stufe3_zurueck(p_grund text, p_version int)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid;
  v_grund text;
  e public.netz_motor_einstellungen;
  x public.netz_stufe3_versionen;
  v_neu int;
begin
  perform public.netz_stufe3_garde();
  v_wer := public.netz_steuerung_leitung();
  v_grund := public.netz_steuerung_grund(p_grund);
  select * into e from public.netz_motor_einstellungen where id = 1 for update;
  if p_version is distinct from e.version then
    raise exception 'Einstellungen inzwischen geändert (Version %)', e.version using errcode = 'PT409';
  end if;
  x := public.netz_stufe3_stand();
  if x.version is null then
    raise exception 'Nichts zurückzusetzen: „Alles auf Stufe 3“ gilt nicht' using errcode = '22023';
  end if;
  perform public.netz_steuerung_ausgangslage();
  perform public.netz_steuerung_freigabe_geben('einstellungen');
  v_neu := (public.netz_motor_einstellungen_setzen('{}'::jsonb, v_grund, e.version) ->> 'version')::int;
  insert into public.netz_steuerung_versionen (version, art, werte, stufen, zurueck_auf, grund, geaendert_von)
  values (v_neu, 'zurueck', public.netz_motor_werte(), public.netz_steuerung_stufen_jetzt(), x.vorher_version, v_grund, v_wer);
  insert into public.netz_stufe3_versionen (version, art, vorher_version, zurueck_auf, schritte, zeilen, grund, geaendert_von)
  values (v_neu, 'zurueck', e.version, x.vorher_version, '[]'::jsonb, '[]'::jsonb, v_grund, v_wer);
  return jsonb_build_object('version', v_neu, 'zurueck_auf', x.vorher_version);
end;
$$;
revoke all on function public.netz_stufe3_zurueck(text, int) from public, anon;
grant execute on function public.netz_stufe3_zurueck(text, int) to authenticated, service_role;

-- ⑪ pour le jumeau : sous netz:paie_schritt_1204 AN, { paie_schritt: { an: true, stufe3: [Ablauf#nr à 3], stufe1: [Ablauf#nr ≤ 1] } }
--    (la décision en vigueur) ;
--    AUS : '{}' (la réponse de netz_zwilling_verlauf d'hier)
create or replace function public.netz_paie_schritt_verlauf()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  x public.netz_stufe3_versionen;
begin
  if not public.netz_paie_schritt_an() then
    return '{}'::jsonb;
  end if;
  x := public.netz_stufe3_stand();
  return jsonb_build_object('paie_schritt', jsonb_build_object('an', true,
    'stufe3', coalesce((select jsonb_agg(e order by e) from jsonb_array_elements_text(case when x.version is not null then x.schritte else '[]'::jsonb end) e), '[]'::jsonb),
    'stufe1', coalesce((select jsonb_agg(e order by e) from jsonb_array_elements_text(case when x.version is not null then x.deckel1 else '[]'::jsonb end) e), '[]'::jsonb)));
end;
$$;
revoke all on function public.netz_paie_schritt_verlauf() from public, anon, authenticated;
grant execute on function public.netz_paie_schritt_verlauf() to service_role;

-- ⑫ netz_motor_schutz : le corps EN VIGUEUR (20261202000520) + les lignes « -- lot T14 » --------------------------------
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
  v_t14 boolean := false;   -- lot T14 (04.12) netz:paie_schritt_1204 : la paie jugée sur CETTE étape (hier : —)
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
  v_t14 := coalesce(p_nr is not null and v_a.id is not null and left(v_cache, 1) = 't' and public.netz_echt_alles_tx() and public.netz_paie_schritt_tx() and not public.netz_paie_schritt_natur(p_ablauf), false);   -- lot T14 : clé AN, décision « tous les Abläufe », geste d'étape d'un modèle vivant, Ablauf PAS paie par nature
  if left(v_cache, 1) = 't' and public.netz_echt_alles_tx() then   -- M9 (02.12) netz-echt-alles (relecture M3 F1/F2) : sous la décision, la paie GAGNE TOUJOURS, jugée AVANT « extra » (réglage ou lot) et toute autre catégorie — mots de la décision, liste de 000480, table (Ablauf parent, étape, signal), classe paie GARDÉE même d'empreinte périmée (hier : « extra » rendu avant la paie ; un Ablauf paie renommé devenait « neu »)
    -- relecture M3 : NFC (2) ; un mot de paie N'IMPORTE OÙ dans l'Ablauf (nom, toute étape, signal) vaut pour l'Ablauf et CHACUNE de
    -- ses étapes ; nom ou empreinte d'étape déjà classés paie, quel que soit l'id (1)
    if not v_t14 then   -- lot T14 : le texte de TOUT l'Ablauf ne sert qu'à la règle d'hier
    v_n := v_text || case when p_nr is not null and v_a.id is not null then ' '
             || coalesce((select string_agg(coalesce(s ->> 'funktion_id', '') || ' ' || coalesce(s ->> 'titel', ''), ' ')
                            from jsonb_array_elements(case when jsonb_typeof(v_a.schritte) = 'array' then v_a.schritte else '[]'::jsonb end) s), '') else '' end;
    end if;   -- lot T14
    if v_t14 then v_klasse := public.netz_paie_schritt_klasse_von(p_ablauf, p_nr, p_signal); else   -- lot T14 : la classe « paie » de l'Ablauf parent ne passe plus à l'étape
    v_klasse := public.netz_schutz_klasse_von(p_ablauf, p_nr, p_signal);
    end if;   -- lot T14
    -- relecture M3 n° 6 (M2) : les mots de la décision jugent le texte AVEC ses accents (« payé », « primé » ne sont pas paie) ; la liste
    -- de 000480, le texte normalisé (hier : les deux sur le texte normalisé)
    if v_t14 then   -- lot T14 : la paie de CETTE étape (classe, mots, paie gardée de l'étape ou du signal, empreinte de l'étape)
      if public.netz_paie_schritt_lohn(p_ablauf, p_nr, p_signal, v_text, v_klasse, v_a.schritte) then return 'paie'; end if;   -- lot T14
    else   -- lot T14
    if public.netz_echt_alles_lohnwort(v_n) or public.netz_schutz_wortliste(public.netz_echt_alles_norm(v_n)) = 'paie'
       or v_klasse = 'paie' or public.netz_echt_alles_lohn_gespeichert(p_ablauf, p_nr, p_signal)
       or (v_a.id is not null and public.netz_echt_alles_lohn_modell(v_a.name, v_a.schritte)) then
      return 'paie';
    end if;
    end if;   -- lot T14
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
    if v_t14 then v_klasse := public.netz_paie_schritt_klasse_von(p_ablauf, p_nr, p_signal); else   -- lot T14 : la classe « paie » de l'Ablauf parent ne passe plus à l'étape
    v_klasse := public.netz_schutz_klasse_von(p_ablauf, p_nr, p_signal);
    end if;   -- lot T14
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

-- ⑬ netz_motor_stufe : le corps EN VIGUEUR (20261204200000, lot T0) + les lignes « -- lot T14 » -------------------------
create or replace function public.netz_motor_stufe(p_aktion text, p_ablauf text, p_nr int, p_signal text, p_simulation boolean default false)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  w jsonb := public.netz_motor_werte();
  v_null boolean;
  v_st int;
  v_gewollt int;
  v_schutz text;
  v_max int;
  v_standard boolean := false;   -- M9 (02.12) netz-echt-anwenden (F2) : niveau tiré du défaut global (hier : —)
  v_cache text := public.netz_schutz_cache(false);   -- M9 (02.12) netz-schutz-erweitert : read_from lu une fois par instruction (hier : —)
  v_alles boolean;   -- M9 (02.12) netz-echt-alles : la décision « tous les Abläufe » en vigueur, lue (cache de la transaction) pour un geste sous garde-fou seulement (hier : —)
  v_geld boolean;   -- lot T0 (04.12) netz:geld_stufe1_1204 : le geste touche l'argent (geld) — calculé sous la clé AN seulement (hier : —)
  v_s3 int;   -- lot T14 (04.12) : le niveau que « Alles auf Stufe 3 » donne à l'étape (hier : —)
begin
  select bool_or(s.stufe = 0) into v_null from public.netz_motor_stufen s
   where s.aktion in (p_aktion, 'alle')
     and ((s.art = 'ablauf' and s.element = p_ablauf)
       or (s.art = 'schritt' and p_nr is not null and s.element = p_ablauf || '#' || p_nr::text)
       or (s.art = 'signal' and s.element = p_signal));
  if coalesce(v_null, false) then
    v_st := 0;
  else
    select s.stufe into v_st from public.netz_motor_stufen s
     where s.aktion in (p_aktion, 'alle')
       and ((s.art = 'ablauf' and s.element = p_ablauf)
         or (s.art = 'schritt' and p_nr is not null and s.element = p_ablauf || '#' || p_nr::text)
         or (s.art = 'signal' and s.element = p_signal))
     order by case s.art when 'signal' then 0 when 'schritt' then 1 else 2 end, (s.aktion = 'alle')
     limit 1;
    if v_st is null then
      v_st := case when jsonb_typeof(w #> array['stufen_standard', p_aktion]) = 'number'
                   then greatest(0, least(case when (w #>> array['stufen_standard', p_aktion])::numeric::int > 1 then case when public.netz_echt_frei_tx() then 3 else 1 end else 1 end, (w #>> array['stufen_standard', p_aktion])::numeric::int)) else 1 end;   -- M9 (02.12) netz-echt-anwenden R3 : la condition lue UNE fois par transaction (netz_echt_frei_tx, cache set_config local) (hier : netz_echt_standard_frei() à chaque élément)
      v_standard := true;   -- M9 (02.12) netz-echt-anwenden (F2) : la valeur vient du défaut global, pas d'une ligne (hier : —)
    end if;
  end if;
  v_s3 := case when p_nr is not null and not coalesce(v_null, false) then public.netz_stufe3_ziel(p_ablauf, p_nr) end;   -- lot T14 (04.12) : « Alles auf Stufe 3 außer Lohn und Geld » en vigueur (clés netz:paie_schritt_1204 et netz:stufe3_vorschlag_1204 AN) : 3 (l'étape monte) / 1 (Unterschrift, nicht umkehrbar, extra) / null ; un 0 de la Leitung garde la main (hier : —)
  if v_s3 = 3 and not exists (select 1 from public.netz_motor_stufen s where s.art = 'signal' and s.element = p_signal and s.aktion in (p_aktion, 'alle')) then   -- lot T14 : une ligne de SIGNAL garde la main ; tous les plafonds ci-dessous s'appliquent
    v_st := 3;   -- lot T14
    v_standard := false;   -- lot T14 : une décision de la Leitung, pas le défaut global
  elsif v_s3 = 1 then   -- lot T14
    v_st := least(v_st, 1);   -- lot T14 : une descente
  end if;   -- lot T14
  v_gewollt := v_st;
  v_max := case when jsonb_typeof(w -> 'stufe_max') = 'number' then greatest(0, least(3, (w ->> 'stufe_max')::numeric::int)) else 1 end;
  v_st := least(v_st, v_max);
  -- la simulation (mode test) montre ce que les niveaux PROPOSÉS feraient : elle ne lit pas la clé ; le réel, si
  if not coalesce(p_simulation, false) and not (case when left(v_cache, 1) = 't' then substr(v_cache, 2, 1) = 't' else public.netz_motor_schalter('netz:stufen_1201') end) then   -- M9 (02.12) netz-schutz-erweitert : sous AN, la clé netz:stufen_1201 vient du cache de l'instruction (hier : netz_motor_schalter à chaque appel)
    v_st := least(v_st, 1);
  end if;
  if public.netz_paie_schritt_tx() then v_schutz := public.netz_paie_schritt_schutz(p_ablauf, p_nr, p_signal); else   -- lot T14 : clé AN — le même jugement, gardé pour l'instruction (4 actions par étape)
  v_schutz := public.netz_motor_schutz(p_ablauf, p_nr, p_signal);
  end if;   -- lot T14
  if v_schutz is not null then v_alles := public.netz_echt_alles_tx(); end if;   -- M9 (02.12) netz-echt-alles (hier : —)
  if v_schutz = 'paie' then
    v_st := case when v_alles then least(v_st, 1) else 0 end;   -- M9 (02.12) netz-echt-alles : sous la décision « tous les Abläufe », la paie au niveau 1 (le moteur propose, la Leitung décide) ; sinon 0 (M9 (01.12) R4) (hier : 0)
  elsif v_schutz is not null and (not v_alles or v_schutz = 'neu') then   -- M9 (02.12) netz-echt-alles : sous la décision, les autres garde-fous (et « extra ») ne plafonnent plus ; relecture M3 n° 6 (A) : « neu » (non classé) reste ≤ 1 (hier : « neu » sans plafond sous la décision)
    v_st := least(v_st, 1);
  end if;
  if v_schutz is distinct from 'paie' and public.netz_geld_stufe1_tx() then   -- lot T0 (04.12) : décision de la propriétaire « Argent ≤ niveau 1 », clé netz:geld_stufe1_1204 AN seulement ; la paie garde sa règle ci-dessus (hier : —)
    v_geld := coalesce(v_schutz = 'geld', false) or (left(v_cache, 1) = 't' and public.netz_geld_stufe1_klasse(p_ablauf, p_nr, p_signal));   -- lot T0 : le juge rend geld, OU l'Einstufung (empreinte vivante) classe l'Ablauf, l'étape ou le signal geld (kunde hors plafond, T0-bis)
    if v_geld then v_st := least(v_st, 1); end if;   -- lot T0 : ≤ 1, que netz:echt_alles_1202 soit en vigueur ou non
  end if;   -- lot T0
  if v_standard and v_st > 1 and not (left(v_cache, 1) = 't' and v_schutz is null) and not coalesce(v_alles, false) then   -- M9 (02.12) netz-echt-anwenden (F2, décision M3) : le défaut 3 de la décision ne vaut QUE pour un geste darf_3 (clé netz:schutz_erweitert_1202 AN, classé « frei », aucun mot §7) ; tout autre — non classé (« neu »), clé AUS — reste à 1, la paie à 0 (hier : —)
    v_st := least(v_st, 1);   -- M9 (02.12) netz-echt-alles : sous la décision « tous les Abläufe », le défaut 3 vaut pour tout élément (hier : darf_3 seul)
  end if;
  if v_geld and left(v_cache, 1) = 't' then   -- lot T0 : darf_3 faux pour l'argent (hier : —)
    return jsonb_build_object('stufe', v_st, 'gewollt', v_gewollt, 'schutz', v_schutz, 'darf_3', false);   -- lot T0
  end if;   -- lot T0
  if left(v_cache, 1) = 't' then   -- M9 (02.12) netz-schutz-erweitert : sous AN, darf_3 = classé « frei » et aucun mot §7 (hier : —)
    return jsonb_build_object('stufe', v_st, 'gewollt', v_gewollt, 'schutz', v_schutz, 'darf_3', v_schutz is null or (v_schutz not in ('paie', 'neu') and coalesce(v_alles, false)));   -- M9 (02.12) netz-echt-alles : sous la décision, tout sauf la paie peut monter à 3 (hier : v_schutz is null)
  end if;
  return jsonb_build_object('stufe', v_st, 'gewollt', v_gewollt, 'schutz', v_schutz);
end;
$$;
revoke all on function public.netz_motor_stufe(text, text, int, text, boolean) from public, anon, authenticated;
grant execute on function public.netz_motor_stufe(text, text, int, text, boolean) to service_role;

-- ⑭ netz_zwilling_verlauf : le corps EN VIGUEUR (20261204200000, lot T0) + une ligne « -- lot T14 » ----------------------
--    ATTENTION intégration : 20261204100050 (lot G2) redéfinit aussi cette fonction (M10).
create or replace function public.netz_zwilling_verlauf(p_tage int default 28)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_motor_leitung();
  v_roh jsonb;   -- M9 (02.12) netz-perf
  v_salz text;   -- M10 (04.12) lot S-2 (hier : —)
begin
  if not coalesce((select c.value ->> 'netz:zwilling_verlauf_1201' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Der Verlauf für den Zwilling ist ausgeschaltet' using errcode = '55000';
  end if;
  if p_tage is null or p_tage not between 1 and 56 then
    raise exception 'Zeitraum ungültig (1–56 Tage)' using errcode = '22023';
  end if;
  -- M9 (01.12) netz-steuerung-4 (1)/(2) : pseudonymes (un sel par lecture) et empreinte de l'état d'entrée (hier : le corps de lecture ici, uuid tels quels, sans empreinte)
  -- M9 (02.12) netz-perf : roh lu UNE fois (sans sel) ; la réponse pseudonymisée en est tirée par netz_perf_salzen (les mêmes champs, le même
  -- jeton) ; l'empreinte est celle du même document (hier : roh(p_tage, sel) || { stand: md5(roh(p_tage, null)) } — deux lectures)
  v_roh := public.netz_zwilling_verlauf_roh(p_tage, null);
  v_salz := gen_random_uuid()::text;   -- M10 (04.12) lot S-2 : le sel, tiré UNE fois comme hier, nommé pour les clés de schwellen (hier : en ligne)
  return public.netz_perf_salzen(v_roh, v_salz) || jsonb_build_object('stand', md5(v_roh::text))
    || public.netz_geld_stufe1_verlauf(v_salz)   -- lot T0 (04.12) : clé netz:geld_stufe1_1204 AN seulement — { geld_stufe1: { an, geld } } pour le jumeau ; AUS : '{}' (la réponse d'hier) (hier : —)
    || public.netz_paie_schritt_verlauf()   -- lot T14 (04.12) : clé netz:paie_schritt_1204 AN seulement — { paie_schritt: { an, stufe3 } } pour le jumeau ; AUS : '{}' (la réponse d'hier) (hier : —)
    || case when public.netz_signal_schwelle_an() then jsonb_build_object('schwellen', coalesce((select jsonb_object_agg(   -- M10 (04.12) lot S-2 : clé AN seulement (hier : —)
         case when s.signal ~ '[0-9A-Fa-f]{8}' then public.netz_zwilling_pseudo(s.signal, v_salz) else s.signal end, s.stunden)   -- la règle de vorschlaege.quelle (netz_perf_salzen)
         from public.netz_signal_schwellen s where s.stunden > 0), '{}'::jsonb)) else '{}'::jsonb end;   -- M10 (04.12) lot S-2 (fin)
end;
$$;
revoke all on function public.netz_zwilling_verlauf(int) from public, anon;
grant execute on function public.netz_zwilling_verlauf(int) to authenticated, service_role;
