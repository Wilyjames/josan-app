-- =============================================================================
-- 20261201002000 · NETZ — LE POSTE DE PILOTAGE (« Leitstand », concept Josan-Netz §9, étape 7 ; décision Q-V du 30.11).
-- M9 (01.12), lot C. BROUILLON — POSÉ PAR M3 SEULEMENT, après son GO. Rien ne s'exécute à la pose.
--
-- CE QUE CE FICHIER POSE : UNE fonction de LECTURE, public.netz_leitstand(p_stichtag date). Aucune table, aucune donnée
-- touchée, aucun DELETE, aucun droit sur un objet existant. EXECUTE à authenticated et service_role (le contrôle est dans
-- la fonction, comme tagesbericht_netz_stand) ; jamais anon.
--
-- CLÉ : read_from["netz:leitstand_1201"] = "an" ; absente ou autre valeur → 55000, AVANT toute autre lecture.
--
-- SOURCES (celles que lisent déjà tagesbericht_netz_lage / tagesbericht_netz_stand et les RPC tagesbericht_ablauf*) :
--   state:ketten (dossiers funktion_folge : id, modèle, copie figée des étapes {nr, funktion_id, frist_werktage}, entrées
--   folge_<n> {stand}, abgebrochen) ; state:koordination (tâches kette:<dossier>:folge_<n> : status, deadline, createdAt,
--   erledigtAm) ; tagesbericht_funktionen, tagesbericht_funktion_abteilungen, tagesbericht_ablaeufe ;
--   tagesbericht_ablauf_traeger(funktion, jour) (la règle D1 : y a-t-il un porteur ce jour-là — on ne rend QUE oui/non) ;
--   tagesbericht_netz_vorschlaege (stand, entschieden_von IS NULL) ; tagesbericht_feiertage_rp.
--   PAIE : aucune table ni fonction de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel n'est lue.
--   JAMAIS RENDU : un nom, un profil, un titre d'étape, un texte d'Anlass, freigabe.von, besitzerId. Seulement des ids de
--   dossier / Ablauf / fonction, la clé d'Abteilung (rolle de tagesbericht_funktion_abteilungen) et des nombres.
--
-- QUI VOIT QUOI (Q-V, filtrage CÔTÉ SERVEUR ; aucune garde neuve : tagesbericht_ablauf_konto() et aktuelle_rollen()) :
--   0. tagesbericht_ablauf_konto() d'abord : anon, compte sans profil ou inactif, Mitarbeiter, clés tagesbericht:modul /
--      tagesbericht:ablauf éteintes → 42501 (la porte de tagesbericht_netz_stand et des Abläufe, inchangée).
--   1. 'leitung' (sonder.vollzugriff : Geschäftsführung, Administrator) → profil « gf » : TOUT.
--   2. compte Büro dont aktuelle_rollen() contient 'einsatzleiter' → profil « einsatzleitung » : la PARTIE PLANNING =
--      chaque dossier dont la copie figée a AU MOINS une étape d'une fonction de l'Einsatzleitung (fonction dont
--      l'Abteilung, rolle_aus_drole('disposition', funktion_abteilungen.rolle), vaut 'einsatzleiter'), EN ENTIER (toutes
--      ses étapes, quelle que soit leur fonction) ; PLUS, ailleurs, les étapes des fonctions de ses autres Abteilungen.
--   3. autre compte Büro dont une Abteilung porte au moins une fonction (rolle_aus_drole('disposition', rolle) ∈
--      aktuelle_rollen()) → profil « abteilung » : SEULEMENT les étapes de ces fonctions (un dossier n'apparaît que si son
--      étape en cours est à elle ; les mesures ne comptent que ses étapes ; les propositions : les Abläufe dont le modèle
--      a une étape à elle).
--   4. tout autre compte Büro (aucune fonction dans ses Abteilungen) → 42501.
--   Les agrégats (Ablauf, fonction, Abteilung, entreprise) sont calculés APRÈS le filtre : chacun voit les totaux de sa part.
--
-- CE QUE LA FONCTION REND (jour = p_stichtag, défaut aujourd'hui à Berlin ; dans [heute − 7 ; heute], 22023 sinon :
-- pas de sondage des porteurs dans le passé lointain ni le futur, comme tagesbericht_ablauf_empfaenger) :
--   l'état vivant de chaque Ablauf en cours (étape en cours : la première dont la tâche n'est pas faite, la lecture de
--   folgeLage / netzStand), vert (avance), orange (en retard), rouge (bloqué), avec UN motif nommé, dans cet ordre :
--     kein_traeger   la fonction de l'étape n'a pas de porteur ce jour-là (tagesbericht_ablauf_traeger vide) — rouge ;
--     verspaetet     la tâche de l'étape est ouverte et sa deadline (jour) est avant le jour — orange ;
--     wartet_mensch  l'étape précédente est faite, la tâche de celle-ci n'est pas posée et le dossier n'a pas le oui
--                    (entrée folge_<n> non « erledigt ») : un relais / un oui humain manque — rouge ;
--     wartet_fakt    le dossier porte le oui de l'étape (folge_<n> « erledigt ») mais sa tâche n'est pas là : le fait
--                    attendu n'est pas observé — rouge ;
--   les blocages agrégés à 5 niveaux (étape, Ablauf, fonction, Abteilung, entreprise) ;
--   les mesures sur 90 jours avant le jour : délai réel en jours ouvrés RP (création → fait de la tâche) par étape et par
--   fonction, part tenue dans les temps (fait au plus tard le jour de sa deadline), goulots (fonctions les plus bloquées),
--   propositions du réseau (offen / angenommen / verworfen) et « fermés automatiquement » (décidés sans personne :
--   entschieden_von IS NULL ; 0 tant que le niveau 3 n'est pas ouvert).
-- Inverse : supabase/rollback/20261201002000_netz_leitstand_inverse.sql (refuse tant que la clé est « an »).
-- Fiche : docs/schalter/netz-leitstand-1201.md. Banc : src/modules/tagesbericht/__tests__/netz-leitstand-pglite.test.js.
-- =============================================================================

do $nl$
begin
  if to_regprocedure('public.tagesbericht_ablauf_konto()') is null
     or to_regprocedure('public.tagesbericht_ablauf_traeger(text,date)') is null
     or to_regclass('public.tagesbericht_netz_vorschlaege') is null
     or to_regclass('public.tagesbericht_funktion_abteilungen') is null
     or to_regprocedure('public.aktuelle_rollen()') is null
     or to_regprocedure('public.rolle_aus_drole(text,text)') is null
     or to_regprocedure('public.tagesbericht_feiertage_rp(integer)') is null then
    raise exception '20261201002000 : Ablauf (20261125270000), Netz 1c (20261128900300) et A03 doivent être posées avant' -- M9 (01.12) : Réserve R2 de M3 ; la garde ne vérifie pas Auftrag (hier : « Ablauf (…), Auftrag (20261125260000), Netz 1c … »)
      using errcode = 'P0001';
  end if;
end
$nl$;

create or replace function public.netz_leitstand(p_stichtag date default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_konto   text;
  v_heute   date;
  v_tag     date;
  v_rollen  text[];
  v_profil  text;
  v_el      boolean := false;
  v_fel     text[] := '{}';   -- les fonctions de l'Einsatzleitung
  v_fabt    text[] := '{}';   -- les fonctions des Abteilungen du compte
  v_abt     jsonb;            -- fonction → clé d'Abteilung (rolle), ou null
  v_meine   text[] := '{}';   -- les clés d'Abteilung du compte (rolle), pour l'en-tête
  v_frei    date[] := '{}';
  v_roh     text;
  v_ketten  jsonb;
  v_todos   jsonb;
  v_tmap    jsonb := '{}'::jsonb;
  v_ok_d    boolean := true;
  v_ok_a    boolean := true;
  v_d       jsonb;
  v_s       jsonb;
  v_t       jsonb;
  v_id      text;
  v_modell  text;
  v_ganz    boolean;
  v_abbr    boolean;
  v_storn   boolean;
  v_vor     boolean;
  v_akt     jsonb;
  v_nr      int;
  v_f       text;
  v_st      text;
  v_motiv   text;
  v_frist   date;
  v_von     date;
  v_bis     date;
  v_wt      int;
  v_lauf    jsonb := '[]'::jsonb;
  v_mess    jsonb := '[]'::jsonb;
  v_fvis    jsonb;
  v_avis    text[];
begin
  -- la clé, AVANT toute autre lecture
  if not coalesce((select c.value ->> 'netz:leitstand_1201' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Der Leitstand des Netzes ist ausgeschaltet' using errcode = '55000';
  end if;
  -- 0. la porte existante (anon, inactif, Mitarbeiter, clés du module → 42501)
  v_konto := public.tagesbericht_ablauf_konto();
  v_heute := public.tagesbericht_heute();
  v_tag := coalesce(p_stichtag, v_heute);

  select coalesce(jsonb_object_agg(f.id, fa.rolle), '{}'::jsonb) into v_abt
    from public.tagesbericht_funktionen f
    left join public.tagesbericht_funktion_abteilungen fa on fa.funktion_id = f.id;

  if v_konto = 'leitung' then
    v_profil := 'gf';                                                         -- 1.
  else
    v_rollen := coalesce(public.aktuelle_rollen(), '{}');
    v_el := 'einsatzleiter' = any (v_rollen);
    select coalesce(array_agg(fa.funktion_id order by fa.funktion_id) filter (where public.rolle_aus_drole('disposition', fa.rolle)::text = 'einsatzleiter'), '{}'),
           coalesce(array_agg(fa.funktion_id order by fa.funktion_id) filter (where public.rolle_aus_drole('disposition', fa.rolle)::text = any (v_rollen)), '{}'),
           coalesce(array_agg(distinct fa.rolle) filter (where public.rolle_aus_drole('disposition', fa.rolle)::text = any (v_rollen)), '{}')
      into v_fel, v_fabt, v_meine
      from public.tagesbericht_funktion_abteilungen fa
      join public.tagesbericht_funktionen f on f.id = fa.funktion_id;
    if v_el then
      v_profil := 'einsatzleitung';                                           -- 2.
    elsif cardinality(v_fabt) > 0 then
      v_profil := 'abteilung';                                                -- 3.
    else
      raise exception 'Keine Berechtigung — den Leitstand sieht die Geschäftsführung, die Einsatzleitung und jede Abteilung für ihre Funktionen'
        using errcode = '42501';                                              -- 4.
    end if;
  end if;

  if v_tag > v_heute or v_tag < v_heute - 7 then
    raise exception 'Stichtag: heute oder höchstens 7 Tage zurück' using errcode = '22023';
  end if;

  select coalesce(array_agg(x), '{}') into v_frei
    from unnest(coalesce(public.tagesbericht_feiertage_rp(extract(year from v_tag)::int - 2), '{}'::date[])
             || coalesce(public.tagesbericht_feiertage_rp(extract(year from v_tag)::int - 1), '{}'::date[])
             || coalesce(public.tagesbericht_feiertage_rp(extract(year from v_tag)::int), '{}'::date[])) x;

  -- les dossiers (state:ketten) et les tâches (state:koordination) : illisibles = « nicht gelesen », rien n'est inventé
  begin
    v_ketten := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
  exception when others then
    v_ketten := null;
  end;
  if jsonb_typeof(v_ketten) is distinct from 'array' then v_ketten := '[]'::jsonb; v_ok_d := false; end if;
  select a.value into v_roh from public.app_state a where a.key = 'state:koordination';
  begin
    v_todos := case when coalesce(v_roh, '') = '' then '[]'::jsonb else (v_roh::jsonb) -> 'todos' end;
  exception when others then
    v_todos := null;
  end;
  if jsonb_typeof(v_todos) is distinct from 'array' then v_todos := '[]'::jsonb; v_ok_a := false; end if;
  select coalesce(jsonb_object_agg(t.value ->> 'id', t.value), '{}'::jsonb) into v_tmap
    from (select distinct on (e.value ->> 'id') e.value from jsonb_array_elements(v_todos) e(value)
           where jsonb_typeof(e.value) = 'object' and coalesce(e.value ->> 'id', '') like 'kette:funktion\_folge:%'
           order by e.value ->> 'id') t;

  for v_d in select e.value from jsonb_array_elements(case when v_ok_a then v_ketten else '[]'::jsonb end) e(value) loop
    continue when jsonb_typeof(v_d) is distinct from 'object' or v_d ->> 'kette' is distinct from 'funktion_folge'
      or coalesce(v_d ->> 'id', '') !~ '^funktion_folge:[a-z0-9_]{2,40}:' or jsonb_typeof(v_d #> '{kontext,folge,schritte}') is distinct from 'array';
    v_id := v_d ->> 'id';
    v_modell := coalesce(nullif(v_d #>> '{kontext,folge,modell,id}', ''), split_part(v_id, ':', 2));
    continue when v_modell !~ '^[a-z0-9_]{2,40}$';
    v_ganz := v_profil = 'gf' or (v_el and exists (select 1 from jsonb_array_elements(v_d #> '{kontext,folge,schritte}') s(value)
                                                   where s.value ->> 'funktion_id' = any (v_fel)));
    v_abbr := (v_d -> 'abgebrochen') is not null and jsonb_typeof(v_d -> 'abgebrochen') <> 'null';
    v_storn := false; v_vor := true; v_akt := null;
    for v_s in select s.value from jsonb_array_elements(v_d #> '{kontext,folge,schritte}') with ordinality s(value, i) order by s.i loop
      continue when jsonb_typeof(v_s) is distinct from 'object' or jsonb_typeof(v_s -> 'nr') is distinct from 'number'
        or (v_s ->> 'nr') !~ '^[1-8]$';
      v_nr := (v_s ->> 'nr')::int;
      v_f := coalesce(v_s ->> 'funktion_id', '');
      v_t := v_tmap -> ('kette:' || v_id || ':folge_' || v_nr);
      if v_t is not null and coalesce(v_t ->> 'status', '') in ('erledigt', 'geprueft') then
        v_st := 'erledigt';
        -- la mesure : création → fait (jours de Berlin), en jours ouvrés RP ; seulement une étape visible
        if v_ganz or v_f = any (v_fabt) then
          begin
            v_von := ((v_t ->> 'createdAt')::timestamptz at time zone 'Europe/Berlin')::date;
            v_bis := ((v_t ->> 'erledigtAm')::timestamptz at time zone 'Europe/Berlin')::date;
            v_frist := case when coalesce(v_t ->> 'deadline', '') ~ '^\d{4}-\d{2}-\d{2}' then left(v_t ->> 'deadline', 10)::date end;
          exception when others then
            v_von := null; v_bis := null; v_frist := null;
          end;
          if v_bis is not null and v_bis between v_tag - 90 and v_tag then
            v_wt := case when v_von is not null and v_bis >= v_von and v_bis - v_von <= 400 then
                      (select count(*)::int from generate_series(v_von + 1, v_bis, interval '1 day') g(x)
                        where extract(isodow from g.x) < 6 and not (g.x::date = any (v_frei))) end;
            v_mess := v_mess || jsonb_build_object('ablauf_id', v_modell, 'nr', v_nr, 'funktion_id', v_f,
              'werktage', v_wt, 'frist_werktage', case when jsonb_typeof(v_s -> 'frist_werktage') = 'number' then (v_s ->> 'frist_werktage')::numeric end,
              'im_soll', case when v_frist is not null then v_bis <= v_frist end);
          end if;
        end if;
      elsif v_t is not null and coalesce(v_t ->> 'status', '') in ('storniert', 'verworfen') then
        v_st := 'storniert'; v_storn := true;
      elsif v_t is not null then
        v_st := 'offen';
      elsif v_vor then
        v_st := 'wartet';
      else
        v_st := 'spaeter';
      end if;
      if v_akt is null and v_st in ('offen', 'wartet', 'spaeter') then
        v_akt := jsonb_build_object('nr', v_nr, 'funktion_id', v_f, 'stand', v_st,
          'deadline', case when v_t is not null and coalesce(v_t ->> 'deadline', '') ~ '^\d{4}-\d{2}-\d{2}$' then v_t ->> 'deadline'
                           when v_t is not null and coalesce(v_t ->> 'deadline', '') ~ '^\d{4}-\d{2}-\d{2}T' then left(v_t ->> 'deadline', 10) end,
          'ja', exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v_d -> 'schritte') = 'array' then v_d -> 'schritte' else '[]'::jsonb end) e(value)
                         where e.value ->> 'code' = 'folge_' || v_nr and e.value ->> 'stand' = 'erledigt'));
      end if;
      v_vor := v_st = 'erledigt';
    end loop;
    continue when v_abbr or v_storn or v_akt is null or v_akt ->> 'stand' = 'spaeter';
    v_f := v_akt ->> 'funktion_id';
    continue when not (v_ganz or v_f = any (v_fabt));
    v_motiv := case
      when not exists (select 1 from public.tagesbericht_ablauf_traeger(v_f, v_tag)) then 'kein_traeger'
      when v_akt ->> 'stand' = 'offen' and (v_akt ->> 'deadline') is not null and (v_akt ->> 'deadline')::date < v_tag then 'verspaetet'
      when v_akt ->> 'stand' = 'wartet' and (v_akt ->> 'ja')::boolean then 'wartet_fakt'
      when v_akt ->> 'stand' = 'wartet' then 'wartet_mensch'
    end;
    v_lauf := v_lauf || jsonb_build_object('dossier', v_id, 'ablauf_id', v_modell, 'nr', (v_akt ->> 'nr')::int, 'funktion_id', v_f,
      'abteilung', v_abt ->> v_f, 'motiv', v_motiv,
      'farbe', case when v_motiv is null then 'gruen' when v_motiv = 'verspaetet' then 'orange' else 'rot' end,
      'frist', v_akt ->> 'deadline');
  end loop;

  -- les fonctions montrées dans le réseau vivant : toutes (gf) ; sinon les siennes, plus celles des dossiers visibles
  select coalesce(jsonb_agg(z order by z ->> 'funktion_id'), '[]'::jsonb) into v_fvis
    from (select jsonb_build_object('funktion_id', f.id, 'abteilung', v_abt ->> f.id,
                   'farbe', case when count(x.*) filter (where x.farbe = 'rot') > 0 then 'rot'
                                 when count(x.*) filter (where x.farbe = 'orange') > 0 then 'orange' else 'gruen' end,
                   'laufend', count(x.*), 'verspaetet', count(x.*) filter (where x.motiv = 'verspaetet'),
                   'kein_traeger', count(x.*) filter (where x.motiv = 'kein_traeger'),
                   'wartet_mensch', count(x.*) filter (where x.motiv = 'wartet_mensch'),
                   'wartet_fakt', count(x.*) filter (where x.motiv = 'wartet_fakt')) z
            from (select f0.id from public.tagesbericht_funktionen f0
                   where f0.archiviert_am is null and (v_profil = 'gf' or f0.id = any (v_fabt) or (v_el and f0.id = any (v_fel)))
                  union
                  select l.value ->> 'funktion_id' from jsonb_array_elements(v_lauf) l(value)) f(id)
            left join jsonb_to_recordset(v_lauf) x(funktion_id text, motiv text, farbe text) on x.funktion_id = f.id
           group by f.id) q;

  -- les modèles dont les propositions sont comptées
  v_avis := case when v_profil = 'gf' then null else
    coalesce((select array_agg(a.id) from public.tagesbericht_ablaeufe a
               where exists (select 1 from jsonb_array_elements(a.schritte) s(value)
                              where s.value ->> 'funktion_id' = any (v_fabt) or (v_el and s.value ->> 'funktion_id' = any (v_fel)))), '{}') end;

  return jsonb_build_object(
    'stichtag', to_char(v_tag, 'YYYY-MM-DD'),
    'profil', v_profil,
    'abteilungen', to_jsonb(coalesce(v_meine, '{}')),
    'gelesen', jsonb_build_object('dossiers', v_ok_d, 'aufgaben', v_ok_a),
    'netz', jsonb_build_object(
      'gruen', (select count(*) from jsonb_to_recordset(v_lauf) x(farbe text) where x.farbe = 'gruen'),
      'orange', (select count(*) from jsonb_to_recordset(v_lauf) x(farbe text) where x.farbe = 'orange'),
      'rot', (select count(*) from jsonb_to_recordset(v_lauf) x(farbe text) where x.farbe = 'rot'),
      'funktionen', v_fvis,
      'laeufe', coalesce((select jsonb_agg(l.value order by case l.value ->> 'farbe' when 'rot' then 0 when 'orange' then 1 else 2 end, l.value ->> 'dossier')
                            from jsonb_array_elements(v_lauf) l(value)), '[]'::jsonb)),
    'blockaden', jsonb_build_object(
      'schritte', coalesce((select jsonb_agg(g.o order by g.a, g.n) from (
                     select x.ablauf_id a, x.nr n, jsonb_build_object('ablauf_id', x.ablauf_id, 'nr', x.nr, 'funktion_id', x.funktion_id,
                     'laufend', count(*), 'verspaetet', count(*) filter (where x.motiv = 'verspaetet'),
                     'kein_traeger', count(*) filter (where x.motiv = 'kein_traeger'), 'wartet_mensch', count(*) filter (where x.motiv = 'wartet_mensch'),
                     'wartet_fakt', count(*) filter (where x.motiv = 'wartet_fakt')) o
                     from jsonb_to_recordset(v_lauf) x(ablauf_id text, nr int, funktion_id text, motiv text)
                    group by x.ablauf_id, x.nr, x.funktion_id having count(*) filter (where x.motiv is not null) > 0) g), '[]'::jsonb),
      'ablaeufe', coalesce((select jsonb_agg(g.o order by g.a) from (
                     select x.ablauf_id a, jsonb_build_object('ablauf_id', x.ablauf_id,
                     'laufend', count(*), 'verspaetet', count(*) filter (where x.motiv = 'verspaetet'),
                     'kein_traeger', count(*) filter (where x.motiv = 'kein_traeger'), 'wartet_mensch', count(*) filter (where x.motiv = 'wartet_mensch'),
                     'wartet_fakt', count(*) filter (where x.motiv = 'wartet_fakt')) o
                     from jsonb_to_recordset(v_lauf) x(ablauf_id text, motiv text) group by x.ablauf_id) g), '[]'::jsonb),
      'funktionen', coalesce((select jsonb_agg(f.value order by f.value ->> 'funktion_id') from jsonb_array_elements(v_fvis) f(value)
                     where (f.value ->> 'laufend')::int > 0), '[]'::jsonb),
      'abteilungen', coalesce((select jsonb_agg(g.o order by g.a nulls last) from (
                     select x.abteilung a, jsonb_build_object('abteilung', x.abteilung,
                     'laufend', count(*), 'verspaetet', count(*) filter (where x.motiv = 'verspaetet'),
                     'kein_traeger', count(*) filter (where x.motiv = 'kein_traeger'), 'wartet_mensch', count(*) filter (where x.motiv = 'wartet_mensch'),
                     'wartet_fakt', count(*) filter (where x.motiv = 'wartet_fakt')) o
                     from jsonb_to_recordset(v_lauf) x(abteilung text, motiv text) group by x.abteilung) g), '[]'::jsonb),
      'betrieb', (select jsonb_build_object('laufend', count(*), 'verspaetet', count(*) filter (where x.motiv = 'verspaetet'),
                     'kein_traeger', count(*) filter (where x.motiv = 'kein_traeger'), 'wartet_mensch', count(*) filter (where x.motiv = 'wartet_mensch'),
                     'wartet_fakt', count(*) filter (where x.motiv = 'wartet_fakt'))
                    from jsonb_to_recordset(v_lauf) x(motiv text))),
    'masse', jsonb_build_object(
      'fenster_tage', 90,
      'schritte', coalesce((select jsonb_agg(g.o order by g.a, g.n) from (
                     select m.ablauf_id a, m.nr n, jsonb_build_object('ablauf_id', m.ablauf_id, 'nr', m.nr, 'funktion_id', m.funktion_id,
                     'n', count(*), 'mittel_werktage', round(avg(m.werktage), 1), 'frist_werktage', max(m.frist_werktage),
                     'mit_frist', count(m.im_soll), 'im_soll', count(*) filter (where m.im_soll)) o
                     from jsonb_to_recordset(v_mess) m(ablauf_id text, nr int, funktion_id text, werktage int, frist_werktage numeric, im_soll boolean)
                    group by m.ablauf_id, m.nr, m.funktion_id) g), '[]'::jsonb),
      'funktionen', coalesce((select jsonb_agg(g.o order by g.f) from (
                     select m.funktion_id f, jsonb_build_object('funktion_id', m.funktion_id, 'n', count(*),
                     'mittel_werktage', round(avg(m.werktage), 1), 'mit_frist', count(m.im_soll), 'im_soll', count(*) filter (where m.im_soll)) o
                     from jsonb_to_recordset(v_mess) m(funktion_id text, werktage int, im_soll boolean) group by m.funktion_id) g), '[]'::jsonb),
      'im_soll_anteil', (select case when count(m.im_soll) > 0 then round((count(*) filter (where m.im_soll))::numeric / count(m.im_soll), 3) end
                           from jsonb_to_recordset(v_mess) m(im_soll boolean)),
      'engpaesse', coalesce((select jsonb_agg(jsonb_build_object('funktion_id', e.f ->> 'funktion_id', 'blockiert', e.b, 'verspaetet', e.v, 'laufend', e.l)
                     order by e.b desc, e.v desc, e.l desc, e.f ->> 'funktion_id')
                     from (select f.value f, (f.value ->> 'kein_traeger')::int + (f.value ->> 'wartet_mensch')::int + (f.value ->> 'wartet_fakt')::int b,
                                  (f.value ->> 'verspaetet')::int v, (f.value ->> 'laufend')::int l
                             from jsonb_array_elements(v_fvis) f(value)
                            order by 2 desc, 3 desc, 4 desc, f.value ->> 'funktion_id' limit 5) e
                    where e.b + e.v > 0), '[]'::jsonb),
      'signale', (select jsonb_build_object('offen', count(*) filter (where v.stand = 'offen'),
                     'angenommen', count(*) filter (where v.stand = 'angenommen'), 'verworfen', count(*) filter (where v.stand = 'verworfen'),
                     'automatisch_geschlossen', count(*) filter (where v.stand <> 'offen' and v.entschieden_von is null))
                    from public.tagesbericht_netz_vorschlaege v
                   where (v_avis is null or v.ablauf_id = any (v_avis))
                     and (v.erstellt_am at time zone 'Europe/Berlin')::date between v_tag - 90 and v_tag)));
end;
$$;
revoke all on function public.netz_leitstand(date) from public, anon;
grant execute on function public.netz_leitstand(date) to authenticated, service_role;
comment on function public.netz_leitstand(date) is
  'Netz-Leitstand (Konzept §9, Q-V): lebendes Netz, Blockaden auf 5 Ebenen, 4 Gründe, Kennzahlen — serverseitig gefiltert (GF alles, Einsatzleitung Planungsteil, Abteilung ihre Funktionen). Nur IDs und Zahlen. Schalter netz:leitstand_1201 fehlt = 55000.';
