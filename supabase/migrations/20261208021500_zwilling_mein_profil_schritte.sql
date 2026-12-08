-- =============================================================================
-- 20261208021500 · « MEIN DIGITALER ZWILLING » — LES ÉTAPES REÇUES PAR UN PROFIL (M3-DF, 08.12.2026 ;
-- clé zwilling:mein_profil_schritte_1208). BROUILLON M3-DF — POSÉ PAR M3 SEULEMENT, après sa relecture.
-- Prérequis : 20261205112300 (l'écran), 20261206120500 (lot 1 profil), 20261207070500 (lot 2 parties), 20261208021000 (Frist).
--
-- LE CONSTAT (08.12, code + prod) : « Meine Schritte » de tagesbericht_mein_zwilling_lesen ne garde que les étapes dont la
-- FONCTION est l'une des miennes ce jour (titulaire ou remplaçant D1). Une étape donnée à un PROFIL (lot 1) ou à des PARTIES
-- (lot 2) n'y apparaît que chez le porteur de la fonction ; un membre du profil ne la voit pas (il la voit dans « Meine
-- Aufgaben », et les étapes du moteur dans « Vom Netz gestartete Schritte » de Meine Ablauf-Schritte, netz:schritt_profil_1207).
-- Un membre sans fonction ce jour reçoit l'état vide. Les étapes à parties ne sont visibles chez PERSONNE (la tâche d'une partie
-- a l'id « …:folge_<n>:teil_<k> », la lecture cherche « …:folge_<n> »).
--
-- UNE CLÉ read_from NEUVE, AUS (absente) : zwilling:mein_profil_schritte_1208 (lue AUSSI par le client pour l'état vide et le bloc
-- des étapes du moteur). Fiche docs/schalter/zwilling-mein-profil-schritte-1208.md.
--  · AUS : tagesbericht_mein_zwilling_lesen = le corps de 20261205112300 + lignes « -- lot MZP » sans effet (clé lue false ;
--    la ligne Frist ne fait rien sous netz:frist_mindest_1208 AUS) : la réponse d'hier, à l'octet (banc).
--  · AN : « Meine Schritte » reçoit EN PLUS (via « profil » ou « teil ») les étapes ouvertes des chaînes dont l'étape (copie figée)
--    est donnée à MON profil (netz_profil_traegt, lot 1 AN) ou dont une PARTIE est donnée à mon profil (lot 2 AN, la tâche de la
--    partie) — mêmes états ouverts, mêmes exclusions paie / geld (elles restent au niveau 1, décision de la Leitung), même
--    « naechster » ; jamais une étape déjà listée par ma fonction. Ajouté aussi sans fonction ce jour.
--  · Frist : sous netz:frist_mindest_1208 AN, la Frist rendue = la Frist effective (netz_frist_mindest_aufgabe) ; AUS : la deadline.
-- Rien n'est écrit. Aucune table de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel lue. Les gestes restent ceux d'hier
-- (tagesbericht_ablauf_weitergabe_eintragen et ses contrôles serveur, profil et parties compris).
-- Inverse : supabase/rollback/20261208021500_zwilling_mein_profil_schritte_inverse.sql (JAMAIS JOUÉ D'OFFICE ; 55000 sous la clé AN).
-- =============================================================================

do $mzp$
begin
  if to_regprocedure('public.tagesbericht_mein_zwilling_lesen()') is null or to_regprocedure('public.netz_profil_mitglieder(text)') is null
     or to_regprocedure('public.netz_profil_traegt(jsonb,uuid)') is null or to_regprocedure('public.netz_teile_an()') is null
     or to_regprocedure('public.netz_frist_mindest_aufgabe(jsonb,date)') is null then
    raise exception '20261208021500 : 20261205112300, 20261206120500, 20261207070500 et 20261208021000 doivent être posées avant' using errcode = 'P0001';
  end if;
end
$mzp$;

-- ① l'interrupteur
create or replace function public.tagesbericht_mein_profil_schritte_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select value ->> 'zwilling:mein_profil_schritte_1208' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.tagesbericht_mein_profil_schritte_an() from public, anon, authenticated;
grant execute on function public.tagesbericht_mein_profil_schritte_an() to service_role;

-- ② les étapes ouvertes reçues par MON profil ou MES parties (hors étapes de mes fonctions, hors paie / geld)
create or replace function public.tagesbericht_mein_zwilling_profil_schritte(p_ich uuid, p_meine text[])
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_ketten jsonb;
  v_todos jsonb;
  v_roh text;
  v_tmap jsonb;
  v_d jsonb;
  v_s jsonb;
  v_t jsonb;
  v_p jsonb;
  v_id text;
  v_modell text;
  v_nr int;
  v_f text;
  v_k int;
  v_anzahl int;
  v_next jsonb;
  v_kl text;
  v_teile jsonb;
  v_out jsonb := '[]'::jsonb;
begin
  if p_ich is null then return v_out; end if;
  begin
    v_ketten := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
  exception when others then v_ketten := null;
  end;
  if jsonb_typeof(v_ketten) is distinct from 'array' then return v_out; end if;
  select a.value into v_roh from public.app_state a where a.key = 'state:koordination';
  begin
    v_todos := case when coalesce(v_roh, '') = '' then '[]'::jsonb else (v_roh::jsonb) -> 'todos' end;
  exception when others then v_todos := null;
  end;
  if jsonb_typeof(v_todos) is distinct from 'array' then return v_out; end if;
  select coalesce(jsonb_object_agg(t.value ->> 'id', t.value), '{}'::jsonb) into v_tmap
    from (select distinct on (e.value ->> 'id') e.value from jsonb_array_elements(v_todos) e(value)
           where jsonb_typeof(e.value) = 'object' and coalesce(e.value ->> 'id', '') like 'kette:funktion\_folge:%'
           order by e.value ->> 'id') t;
  for v_d in select e.value from jsonb_array_elements(v_ketten) e(value) loop
    continue when jsonb_typeof(v_d) is distinct from 'object' or v_d ->> 'kette' is distinct from 'funktion_folge'
      or coalesce(v_d ->> 'id', '') !~ '^funktion_folge:[a-z0-9_]{2,40}:' or jsonb_typeof(v_d #> '{kontext,folge,schritte}') is distinct from 'array';
    continue when (v_d -> 'abgebrochen') is not null and jsonb_typeof(v_d -> 'abgebrochen') <> 'null';
    v_id := v_d ->> 'id';
    v_modell := coalesce(nullif(v_d #>> '{kontext,folge,modell,id}', ''), split_part(v_id, ':', 2));
    continue when v_modell !~ '^[a-z0-9_]{2,40}$';
    v_anzahl := jsonb_array_length(v_d #> '{kontext,folge,schritte}');
    for v_s in select s.value from jsonb_array_elements(v_d #> '{kontext,folge,schritte}') s(value) loop
      continue when jsonb_typeof(v_s) is distinct from 'object' or jsonb_typeof(v_s -> 'nr') is distinct from 'number'
        or (v_s ->> 'nr') !~ '^[1-8]$';
      v_nr := (v_s ->> 'nr')::int;
      v_f := coalesce(v_s ->> 'funktion_id', '');
      continue when v_f = any (coalesce(p_meine, '{}'::text[]));   -- déjà listée par ma fonction (la lecture d'hier)
      v_kl := coalesce(public.netz_schutz_klasse_von(v_modell, v_nr, null), 'neu');
      continue when v_kl in ('paie', 'geld')
        or exists (select 1 from public.netz_schutz_klassen k where k.kategorie in ('paie', 'geld')
                     and ((k.art = 'ablauf' and k.element = v_modell) or (k.art = 'schritt' and k.element = v_modell || '#' || v_nr)));
      select n.value into v_next from jsonb_array_elements(v_d #> '{kontext,folge,schritte}') n(value)
       where jsonb_typeof(n.value -> 'nr') = 'number' and (n.value ->> 'nr') = (v_nr + 1)::text limit 1;
      v_teile := case when public.netz_teile_an() and jsonb_typeof(v_s -> 'teile') = 'array' then v_s -> 'teile' end;
      if v_teile is not null then
        for v_p, v_k in select q.t, q.o from jsonb_array_elements(v_teile) with ordinality q(t, o) loop
          continue when jsonb_typeof(v_p) is distinct from 'object' or jsonb_typeof(v_p -> 'profil') is distinct from 'string'
            or not (p_ich = any (public.netz_profil_mitglieder(v_p ->> 'profil')));
          v_t := v_tmap -> ('kette:' || v_id || ':folge_' || v_nr || ':teil_' || v_k);
          continue when v_t is null or coalesce(v_t ->> 'status', '') in ('erledigt', 'geprueft', 'storniert', 'verworfen');
          v_out := v_out || jsonb_build_array(jsonb_build_object(
            'kette_id', v_id, 'aufgabe_id', v_t ->> 'id', 'ablauf_id', v_modell,
            'name', coalesce(nullif(v_d #>> '{kontext,folge,modell,name}', ''), (select a.name from public.tagesbericht_ablaeufe a where a.id = v_modell), v_modell),
            'nr', v_nr, 'anzahl', v_anzahl, 'titel', coalesce(nullif(v_p ->> 'titel', ''), v_s ->> 'titel', ''),
            'funktion_id', v_f, 'funktion', (select f.name from public.tagesbericht_funktionen f where f.id = v_f),
            'frist', case when coalesce(v_t ->> 'deadline', '') ~ '^\d{4}-\d{2}-\d{2}' then left(v_t ->> 'deadline', 10) end,
            'naechster', null, 'via', 'teil', 'profil', v_p ->> 'profil', 'teil', v_k, 'teile_anzahl', jsonb_array_length(v_teile)));
        end loop;
      elsif public.netz_profil_traegt(v_s, p_ich) then
        v_t := v_tmap -> ('kette:' || v_id || ':folge_' || v_nr);
        if v_t is not null and coalesce(v_t ->> 'status', '') not in ('erledigt', 'geprueft', 'storniert', 'verworfen') then
          v_out := v_out || jsonb_build_array(jsonb_build_object(
            'kette_id', v_id, 'aufgabe_id', v_t ->> 'id', 'ablauf_id', v_modell,
            'name', coalesce(nullif(v_d #>> '{kontext,folge,modell,name}', ''), (select a.name from public.tagesbericht_ablaeufe a where a.id = v_modell), v_modell),
            'nr', v_nr, 'anzahl', v_anzahl, 'titel', coalesce(v_s ->> 'titel', ''),
            'funktion_id', v_f, 'funktion', (select f.name from public.tagesbericht_funktionen f where f.id = v_f),
            'frist', case when coalesce(v_t ->> 'deadline', '') ~ '^\d{4}-\d{2}-\d{2}' then left(v_t ->> 'deadline', 10) end,
            'naechster', case when v_next is null then null else jsonb_build_object(
                           'nr', v_nr + 1, 'funktion_id', v_next ->> 'funktion_id',
                           'name', (select f.name from public.tagesbericht_funktionen f where f.id = v_next ->> 'funktion_id')) end,
            'via', 'profil', 'profil', v_s ->> 'profil'));
        end if;
      end if;
      v_next := null;
    end loop;
  end loop;
  return v_out;
end;
$$;
revoke all on function public.tagesbericht_mein_zwilling_profil_schritte(uuid, text[]) from public, anon, authenticated;
grant execute on function public.tagesbericht_mein_zwilling_profil_schritte(uuid, text[]) to service_role;

-- ③ la Frist effective de chaque étape listée (clé netz:frist_mindest_1208 AN ; la tâche relue par son id)
create or replace function public.tagesbericht_mein_zwilling_fristen(p_schritte jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_roh text;
  v_todos jsonb;
begin
  if jsonb_typeof(p_schritte) is distinct from 'array' or jsonb_array_length(p_schritte) = 0 then return p_schritte; end if;
  select a.value into v_roh from public.app_state a where a.key = 'state:koordination';
  begin
    v_todos := case when coalesce(v_roh, '') = '' then '[]'::jsonb else (v_roh::jsonb) -> 'todos' end;
  exception when others then v_todos := null;
  end;
  if jsonb_typeof(v_todos) is distinct from 'array' then return p_schritte; end if;
  return (select jsonb_agg(z.e || jsonb_build_object('frist', coalesce(
                     public.netz_frist_mindest_aufgabe((select t from jsonb_array_elements(v_todos) t
                                                         where jsonb_typeof(t) = 'object' and t ->> 'id' = z.e ->> 'aufgabe_id' limit 1),
                                                       case when coalesce(z.e ->> 'frist', '') ~ '^\d{4}-\d{2}-\d{2}$' then (z.e ->> 'frist')::date end)::text,
                     z.e ->> 'frist')) order by z.o)
            from jsonb_array_elements(p_schritte) with ordinality z(e, o));
end;
$$;
revoke all on function public.tagesbericht_mein_zwilling_fristen(jsonb) from public, anon, authenticated;
grant execute on function public.tagesbericht_mein_zwilling_fristen(jsonb) to service_role;

-- >>> lot MZP : le corps de 20261205112300 À L'OCTET + lignes « -- lot MZP » (sans elles : la base, banc)
create or replace function public.tagesbericht_mein_zwilling_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  v_heute date;
  v_funk jsonb := '[]'::jsonb;
  v_meine text[] := '{}';
  v_ketten jsonb;
  v_todos jsonb;
  v_roh text;
  v_tmap jsonb := '{}'::jsonb;
  v_ok boolean := true;
  v_d jsonb;
  v_s jsonb;
  v_t jsonb;
  v_id text;
  v_modell text;
  v_nr int;
  v_f text;
  v_anzahl int;
  v_next jsonb;
  v_kl text;
  v_schritte jsonb := '[]'::jsonb;
  v_auftraege jsonb := '[]'::jsonb;
  v_signale jsonb := '[]'::jsonb;
  v_ich_vertrete jsonb := '[]'::jsonb;
  v_mich_vertreten jsonb := '[]'::jsonb;
  v_mzp boolean := false;   -- lot MZP : la clé zwilling:mein_profil_schritte_1208 (lue après le garde)
begin
  -- le garde commun du module D'ABORD (Audit H : toute RPC tagesbericht_* refuse un Mitarbeiter par 42501, clé ou pas) :
  -- module éteint, anonyme, sans profil, inactif, compte qui n'est ni Büro ni Leitung → 42501
  perform public.tagesbericht_konto();
  if not coalesce((select c.value ->> 'zwilling:mein_zwilling_1205' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Mein digitaler Zwilling ist ausgeschaltet' using errcode = '55000';
  end if;
  v_heute := public.tagesbericht_heute();
  v_mzp := public.tagesbericht_mein_profil_schritte_an();   -- lot MZP

  -- ① mes fonctions du jour : titulaire, ou remplaçant que D1 désigne ce jour (rien d'autre)
  select coalesce(jsonb_agg(jsonb_build_object('funktion_id', t.funktion_id, 'name', f.name, 'als', t.art)
                            order by f.position nulls last, f.name, t.funktion_id), '[]'::jsonb),
         coalesce(array_agg(t.funktion_id), '{}')
    into v_funk, v_meine
    from public.tagesbericht_auftrag_traeger(ich, v_heute) t
    join public.tagesbericht_funktionen f on f.id = t.funktion_id
   where t.art = 'haupt' or t.zu_vertreten;

  -- ② Meine Schritte : les étapes ouvertes de mes fonctions (états de netz_leitstand), sans paie ni geld
  if cardinality(v_meine) > 0 and public.tagesbericht_ablauf_an() then
    begin
      v_ketten := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
    exception when others then v_ketten := null;
    end;
    if jsonb_typeof(v_ketten) is distinct from 'array' then v_ketten := '[]'::jsonb; v_ok := false; end if;
    select a.value into v_roh from public.app_state a where a.key = 'state:koordination';
    begin
      v_todos := case when coalesce(v_roh, '') = '' then '[]'::jsonb else (v_roh::jsonb) -> 'todos' end;
    exception when others then v_todos := null;
    end;
    if jsonb_typeof(v_todos) is distinct from 'array' then v_todos := '[]'::jsonb; v_ok := false; end if;
    select coalesce(jsonb_object_agg(t.value ->> 'id', t.value), '{}'::jsonb) into v_tmap
      from (select distinct on (e.value ->> 'id') e.value from jsonb_array_elements(v_todos) e(value)
             where jsonb_typeof(e.value) = 'object' and coalesce(e.value ->> 'id', '') like 'kette:funktion\_folge:%'
             order by e.value ->> 'id') t;
    for v_d in select e.value from jsonb_array_elements(v_ketten) e(value) loop
      continue when jsonb_typeof(v_d) is distinct from 'object' or v_d ->> 'kette' is distinct from 'funktion_folge'
        or coalesce(v_d ->> 'id', '') !~ '^funktion_folge:[a-z0-9_]{2,40}:' or jsonb_typeof(v_d #> '{kontext,folge,schritte}') is distinct from 'array';
      continue when (v_d -> 'abgebrochen') is not null and jsonb_typeof(v_d -> 'abgebrochen') <> 'null';
      v_id := v_d ->> 'id';
      v_modell := coalesce(nullif(v_d #>> '{kontext,folge,modell,id}', ''), split_part(v_id, ':', 2));
      continue when v_modell !~ '^[a-z0-9_]{2,40}$';
      v_anzahl := jsonb_array_length(v_d #> '{kontext,folge,schritte}');
      for v_s in select s.value from jsonb_array_elements(v_d #> '{kontext,folge,schritte}') s(value) loop
        continue when jsonb_typeof(v_s) is distinct from 'object' or jsonb_typeof(v_s -> 'nr') is distinct from 'number'
          or (v_s ->> 'nr') !~ '^[1-8]$';
        v_nr := (v_s ->> 'nr')::int;
        v_f := coalesce(v_s ->> 'funktion_id', '');
        continue when not (v_f = any (v_meine));
        v_t := v_tmap -> ('kette:' || v_id || ':folge_' || v_nr);
        continue when v_t is null or coalesce(v_t ->> 'status', '') in ('erledigt', 'geprueft', 'storniert', 'verworfen');
        v_kl := coalesce(public.netz_schutz_klasse_von(v_modell, v_nr, null), 'neu');
        -- le juge du Netz (ablauf parent compris), ET la classe enregistrée telle quelle (une classe « périmée » que le juge
        -- rendrait « neu » ne fait jamais apparaître une étape de paie ou d'argent)
        continue when v_kl in ('paie', 'geld')
          or exists (select 1 from public.netz_schutz_klassen k where k.kategorie in ('paie', 'geld')
                       and ((k.art = 'ablauf' and k.element = v_modell) or (k.art = 'schritt' and k.element = v_modell || '#' || v_nr)));
        select n.value into v_next from jsonb_array_elements(v_d #> '{kontext,folge,schritte}') n(value)
         where jsonb_typeof(n.value -> 'nr') = 'number' and (n.value ->> 'nr') = (v_nr + 1)::text limit 1;
        v_schritte := v_schritte || jsonb_build_array(jsonb_build_object(
          'kette_id', v_id, 'aufgabe_id', v_t ->> 'id', 'ablauf_id', v_modell,
          'name', coalesce(nullif(v_d #>> '{kontext,folge,modell,name}', ''),
                           (select a.name from public.tagesbericht_ablaeufe a where a.id = v_modell), v_modell),
          'nr', v_nr, 'anzahl', v_anzahl, 'titel', coalesce(v_s ->> 'titel', ''),
          'funktion_id', v_f, 'funktion', (select f.name from public.tagesbericht_funktionen f where f.id = v_f),
          'frist', case when coalesce(v_t ->> 'deadline', '') ~ '^\d{4}-\d{2}-\d{2}' then left(v_t ->> 'deadline', 10) end,
          'naechster', case when v_next is null then null else jsonb_build_object(
                         'nr', v_nr + 1, 'funktion_id', v_next ->> 'funktion_id',
                         'name', (select f.name from public.tagesbericht_funktionen f where f.id = v_next ->> 'funktion_id')) end));
        v_next := null;
      end loop;
    end loop;
  end if;

  if v_mzp and public.tagesbericht_ablauf_an() then v_schritte := v_schritte || public.tagesbericht_mein_zwilling_profil_schritte(ich, v_meine); end if;   -- lot MZP : + les étapes reçues par MON profil / MES parties (sans fonction ce jour aussi)
  if public.netz_frist_mindest_an() then v_schritte := public.tagesbericht_mein_zwilling_fristen(v_schritte); end if;   -- lot MZP : la Frist effective (clé netz:frist_mindest_1208 ; AUS : la deadline d'hier)

  -- ③ Meine Aufträge : la règle G1 d'aujourd'hui (tagesbericht_auftrag_sicht), le titre de la tâche du même id
  if cardinality(v_meine) > 0 and public.tagesbericht_auftrag_an() then
    select coalesce(jsonb_agg(public.tagesbericht_auftrag_json(s.auftrag_id, s.als, ich)
                              || jsonb_build_object('titel', coalesce(v_tmap2.titel, ''))
                              order by a.erstellt_am, a.id), '[]'::jsonb)
      into v_auftraege
      from public.tagesbericht_auftrag_sicht(ich, v_heute) s
      join public.tagesbericht_auftraege a on a.id = s.auftrag_id
      left join lateral (select e.value ->> 'titel' as titel
                           from jsonb_array_elements(case when jsonb_typeof(v_todos) = 'array' then v_todos
                                                          else coalesce((select case when coalesce(x.value, '') = '' then null
                                                                                     else (x.value::jsonb) -> 'todos' end
                                                                           from public.app_state x where x.key = 'state:koordination'), '[]'::jsonb) end) e(value)
                          where jsonb_typeof(e.value) = 'object' and e.value ->> 'id' = a.id limit 1) v_tmap2 on true;
  end if;

  -- ④ Meine Signale : les signaux actifs de mes fonctions, sans paie (vorrat_ist_lohn) ni classe paie/geld
  if cardinality(v_meine) > 0 then
    select coalesce(jsonb_agg(jsonb_build_object('typ', g.typ, 'funktion_id', g.funktion_id, 'funktion', f.name)
                              order by f.name, g.typ), '[]'::jsonb)
      into v_signale
      from public.tagesbericht_signale g
      join public.tagesbericht_funktionen f on f.id = g.funktion_id and f.archiviert_am is null
     where g.aktiv and g.funktion_id = any (v_meine)
       and not public.tagesbericht_vorrat_ist_lohn(g.typ)
       and coalesce(public.netz_schutz_klasse_von(null, null, g.typ), 'neu') not in ('paie', 'geld')
       and not exists (select 1 from public.netz_schutz_klassen k where k.art = 'signal' and k.element = g.typ and k.kategorie in ('paie', 'geld'));
  end if;

  -- ⑤ Meine Vertretung : qui je remplace (fonction + jour, jamais le titulaire) ; qui me remplace (rang, nom, heute)
  if public.tagesbericht_vertretung_an() then
    -- M3 (11:40Z) : « qui elle remplace » = la fonction, le jour ET le nom affiché du titulaire — rien d'autre de cette
    -- personne (ni uuid, ni Tagesbericht, ni donnée)
    select coalesce(jsonb_agg(z || jsonb_build_object('funktion', f.name, 'titular', coalesce(
             (select nullif(btrim(pr.name), '') from public.tagesbericht_zuordnungen h
                join public.profiles pr on pr.id = h.profil_id
               where h.funktion_id = z ->> 'funktion_id' and h.art = 'haupt' and h.archiviert_am is null
                 and h.gueltig_ab <= (z ->> 'datum')::date and (h.gueltig_bis is null or h.gueltig_bis >= (z ->> 'datum')::date)
               order by h.gueltig_ab desc, pr.name limit 1), 'Inhaber'))
             order by z ->> 'datum', z ->> 'funktion_id'), '[]'::jsonb)
      into v_ich_vertrete
      from jsonb_array_elements(public.tagesbericht_zu_vertreten(ich, v_heute, v_heute + 13)) z
      join public.tagesbericht_funktionen f on f.id = z ->> 'funktion_id';
    select coalesce(jsonb_agg(jsonb_build_object('funktion_id', v.funktion_id, 'funktion', f.name, 'rang', v.rang,
                                'name', coalesce(nullif(btrim(pr.name), ''), 'Vertretung'),
                                'heute', coalesce(public.tagesbericht_traeger_am(v.funktion_id, v_heute) ->> 'traeger' = v.profil_id::text
                                                  and public.tagesbericht_traeger_am(v.funktion_id, v_heute) ->> 'art' = 'vertretung', false))
                              order by f.name, v.rang nulls last, pr.name), '[]'::jsonb)
      into v_mich_vertreten
      from public.tagesbericht_zuordnungen v
      join public.tagesbericht_funktionen f on f.id = v.funktion_id and f.archiviert_am is null
      left join public.profiles pr on pr.id = v.profil_id
     where v.art = 'vertretung' and v.archiviert_am is null and v.profil_id <> ich
       and v.gueltig_ab <= v_heute and (v.gueltig_bis is null or v.gueltig_bis >= v_heute)
       and v.funktion_id in (select h.funktion_id from public.tagesbericht_zuordnungen h
                              where h.profil_id = ich and h.art = 'haupt' and h.archiviert_am is null
                                and h.gueltig_ab <= v_heute and (h.gueltig_bis is null or h.gueltig_bis >= v_heute));
  end if;

  return jsonb_build_object(
    'heute', v_heute,
    'funktionen', v_funk,
    'schritte', v_schritte,
    'schritte_gelesen', v_ok,
    'auftraege', v_auftraege,
    'signale', v_signale,
    'vertretung', jsonb_build_object('ich_vertrete', v_ich_vertrete, 'mich_vertreten', v_mich_vertreten));
end;
$$;
comment on function public.tagesbericht_mein_zwilling_lesen() is
  'Mein digitaler Zwilling (zwilling:mein_zwilling_1205) : nur was die angemeldete Person über ihre Funktionen des Tages betrifft (Schritte ohne Lohn/Geld, Aufträge, Signale, Vertretung). Nur lesen.';
revoke all on function public.tagesbericht_mein_zwilling_lesen() from public, anon;
grant execute on function public.tagesbericht_mein_zwilling_lesen() to authenticated, service_role;
