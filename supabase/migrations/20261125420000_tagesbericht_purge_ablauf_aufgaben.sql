-- =============================================================================
-- 20261125420000 · TAGESBERICHT — PURGE (Q5) : LES TÂCHES DES ÉTAPES DES ABLÄUFE PURGÉS (G2b, correctif (a)).
-- Décision de la propriétaire (verdict k97p de 20261125410000, réserves R1 et R2) : la purge qui efface un dossier
-- d'Ablauf (funktion_folge, state:ketten) efface AUSSI les tâches de ses étapes (state:koordination).
--  · R1 : Art. 13 disait « die Aufgaben der einzelnen Schritte nach den Regeln der Aufgabenverwaltung » — aucune règle
--    de conservation des tâches n'existe (elles ne partent que par todoLoeschen, à la main) ; la trace restait avec
--    son id (modèle + anlass), son refId et son besitzerId.
--  · R2 : l'id du dossier est déterministe (modèle + anlass) ; un Ablauf purgé relancé avec le même modèle et le même
--    anlass retrouvait ses vieilles tâches : étape 1 « schonDa », aucune tâche neuve, le prédécesseur « fait ».
-- La dernière définition de tagesbericht_aufbewahrung_purgen est celle de 20261125410000 : la règle s'ajoute ICI
-- (on ne réécrit jamais une migration posée).
-- =============================================================================
-- CE QUE CE FICHIER FAIT (rejouable ; AUCUNE table, AUCUNE donnée touchée à la pose, AUCUN droit neuf ou retiré) :
--  ⓪ GARDE : la purge de 410000 posée (son corps porte « tagesbericht_ablauf_dossiers ») ; sinon la migration
--    s'arrête (P0001) sans rien poser.
--  ① tagesbericht_aufbewahrung_purgen(date, boolean) : le corps POSÉ PAR 20261125410000 MOT POUR MOT (aucune de ses
--    lignes ne sort, leur ordre est gardé) ; s'y AJOUTE un compte `tagesbericht_ablauf_aufgaben` (vorher, faellig,
--    geloescht, nachher : des nombres) et, au réel seulement, l'effacement des tâches d'étape des dossiers effacés :
--    · QUOI : dans state:koordination.todos, les SEULES tâches d'id « kette:<dossier>:folge_<n> » (n entier) dont le
--      dossier est effacé par CE lancement (même v_weg) — exactement celles qui ont daté la fin du dossier dans
--      410000, donc toutes antérieures à la limite. Un id de dossier qu'une entrée gardée de state:ketten porte encore
--      ne libère aucune tâche. Les autres tâches restent, dans leur ordre ; les autres parts de la clé (ziele,
--      berichte, entscheidungen, …) restent ; aucune autre clé d'app_state n'est écrite.
--    · PRUDENCE (celle de 410000) : state:ketten illisible → rien ; state:koordination absente, vide, illisible, ou
--      todos null → 0 tâche effacée (illisible ou todos null : 410000 n'efface alors aucun dossier non plus).
--    · ÉCRITURE : au réel, state:koordination est lue FOR UPDATE juste après state:ketten (au lieu du seul FOR SHARE,
--      gardé, sans effet de plus) ; UNE écriture, sous la version lue, version + 1 ; PT409 si elle a bougé (jamais
--      le code de sérialisation, règle 20261021225500). À blanc : compté, rien écrit, version comprise.
--    Mêmes verrous qu'avant : service_role seul, à blanc par défaut, la clé propre tagesbericht:aufbewahrung_loeschen,
--    vorher − geloescht = nachher et au réel geloescht = faellig (P0001 sinon, tout est annulé), protocole sans
--    contenu. SECURITY DEFINER, search_path ''.
--  ② le commentaire de la fonction nomme G2b ; les droits répétés MOT POUR MOT (inchangés : ni anon, ni public).
--
-- NON TOUCHÉ (dit dans Art. 13) : les entrées du Verlauf de la App (kette_eroeffnet, kette_schritt_freigegeben,
-- kette_abgebrochen, aufgabe_* ; src/lib/verlauf.js) — elles ne vivent ni dans state:ketten ni dans
-- state:koordination ; les modèles (tagesbericht_ablaeufe).
-- PAIE : aucun lien (aucune table ni fonction Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel).
-- ROLLBACK : supabase/rollback/20261125420000_tagesbericht_purge_ablauf_aufgaben_inverse.sql remet le corps de
-- 20261125410000 À L'OCTET (ce qui a été effacé ne revient pas).
-- Banc : src/modules/tagesbericht/__tests__/purge-ablauf-aufgaben-pglite.test.js
-- =============================================================================

-- ⓪ ---------------------------------------------------------------------------
do $garde$
begin
  if to_regprocedure('public.tagesbericht_aufbewahrung_purgen(date,boolean)') is null
     or position('tagesbericht_ablauf_dossiers' in (select p.prosrc from pg_catalog.pg_proc p
                   where p.oid = to_regprocedure('public.tagesbericht_aufbewahrung_purgen(date,boolean)'))) = 0 then
    raise exception 'Ablauf-Purge (20261125410000_tagesbericht_purge_ablauf) doit être posée avant 20261125420000 : la purge des Abläufe manque'
      using errcode = 'P0001';
  end if;
end
$garde$;

-- ① ---------------------------------------------------------------------------
-- tagesbericht_aufbewahrung_purgen : corps POSÉ PAR 20261125410000 MOT POUR MOT, plus les tâches des étapes (G2b).
create or replace function public.tagesbericht_aufbewahrung_purgen(p_stichtag date default null,
  p_ausfuehren boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  heute date := public.tagesbericht_heute();
  s date := coalesce(p_stichtag, public.tagesbericht_heute());
  aus boolean := coalesce(p_ausfuehren, false);
  grenze date;
  v_ziele uuid[];
  vorher jsonb;
  faellig jsonb;
  nachher jsonb;
  geloescht jsonb;
  n int;
  t text;
  z jsonb;
  -- G2 (20261125410000) : les dossiers Ablauf (funktion_folge) de state:ketten
  v_ketten record;
  v_kliste jsonb;
  v_kroh text;
  v_kroh_da boolean;
  v_kparse jsonb;
  v_todos jsonb;
  v_d jsonb;
  v_i bigint;
  v_pre text;
  v_fin date;
  v_beginn date;
  v_ablauf int := 0;
  v_weg bigint[] := '{}'::bigint[];
  v_neu jsonb;
  -- G2b (20261125420000) : les tâches des étapes des dossiers Ablauf effacés (state:koordination)
  v_kver bigint;
  v_wegids text[] := '{}'::text[];
  v_aufg_alle int := 0;
  v_aufg_weg int := 0;
  v_tneu jsonb;
begin
  if s > heute then
    raise exception 'Stichtag liegt in der Zukunft' using errcode = '22023';
  end if;
  if s < date '2026-01-01' then
    raise exception 'Stichtag vor dem 01.01.2026 (vor dem Tagesbericht)' using errcode = '22023';
  end if;
  grenze := make_date(extract(year from s)::int - 3, 1, 1);
  if aus and not coalesce((select c.value ->> 'tagesbericht:aufbewahrung_loeschen' = 'an'
                             from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Löschen nur mit tagesbericht:aufbewahrung_loeschen = an' using errcode = '42501';
  end if;
  if aus then
    -- RÉEL seulement : les tables de la LISTE FERMÉE, et elles seules ; aucune écriture entre AVANT et APRÈS
    lock table public.tagesbericht_eintraege, public.tagesbericht_tage, public.tagesbericht_erinnerungen,
      public.tagesbericht_rueckmeldungen, public.tagesbericht_faden_gelesen, public.tagesbericht_gf_punkte,
      public.tagesbericht_weitergaben, public.tagesbericht_ziel_messpunkte, public.tagesbericht_ziel_schritte,
      public.tagesbericht_zielgespraech_ziele, public.tagesbericht_zielgespraeche,
      public.tagesbericht_auftrag_empfang,
      public.tagesbericht_ziele, public.tagesbericht_absagen, public.tagesbericht_uebergaben, public.tagesbericht_fenster
      in share row exclusive mode;
  end if;
  -- G2 (20261125270000 ; purge 20261125410000) : un Ablauf est un dossier `funktion_folge` de state:ketten (id
  -- « funktion_folge:… »), PARMI les dossiers des autres chaînes — eux ne sont jamais touchés. Au réel, la ligne
  -- state:ketten est verrouillée (FOR UPDATE) et state:koordination partagée (FOR SHARE) jusqu'à la fin.
  -- FIN DU DÉROULÉ = le dernier fait daté de l'Ablauf, jour de Berlin : interruption (abgebrochen.am), dernière
  -- écriture du dossier (geaendertAm), relais et oui de chaque étape (schritte[].am, schritte[].freigabe.am), tâche de
  -- chaque étape (state:koordination, id kette:<dossier>:folge_<n> : erledigtAm, updatedAt) ; un Ablauf fini se clôt
  -- par la tâche de sa dernière étape. À défaut de tout fait daté : le début (eroeffnetAm). ÉCHU quand
  -- coalesce(fin, début) < grenze (la règle de R4). Une date illisible : le dossier est GARDÉ (jamais effacé à tort).
  -- state:ketten illisible : rien n'est compté ni effacé. state:koordination illisible : AUCUN Ablauf n'est effacé
  -- (les tâches peuvent porter une fin plus tardive — non lu = bloquant).
  if aus then
    select a.value, a.version into v_ketten from public.app_state a where a.key = 'state:ketten' for update;
    -- G2b (20261125420000) : state:koordination VERROUILLÉE aussi (FOR UPDATE : ses tâches d'étape peuvent partir),
    -- sa version gardée pour l'écriture ; l'ordre des verrous : state:ketten, puis state:koordination
    select a.version into v_kver from public.app_state a where a.key = 'state:koordination' for update;
    perform 1 from public.app_state a where a.key = 'state:koordination' for share;
  else
    select a.value, a.version into v_ketten from public.app_state a where a.key = 'state:ketten';
  end if;
  begin
    v_kliste := coalesce(nullif(v_ketten.value, ''), '[]')::jsonb;
  exception when others then
    v_kliste := null;
  end;
  if jsonb_typeof(v_kliste) is distinct from 'array' then
    v_kliste := null;
  end if;
  select a.value, true into v_kroh, v_kroh_da from public.app_state a where a.key = 'state:koordination';
  if coalesce(v_kroh_da, false) is false or coalesce(v_kroh, '') = '' then
    v_todos := '[]'::jsonb;
  else
    begin
      v_kparse := v_kroh::jsonb;
    exception when others then
      v_kparse := null;
    end;
    v_todos := case when jsonb_typeof(v_kparse) = 'object' then coalesce(v_kparse -> 'todos', '[]'::jsonb) end;
    if jsonb_typeof(v_todos) is distinct from 'array' then
      v_todos := null;
    end if;
  end if;
  if v_kliste is not null then
    for v_d, v_i in select o.d, o.i from jsonb_array_elements(v_kliste) with ordinality o(d, i) loop
      continue when jsonb_typeof(v_d) is distinct from 'object' or v_d ->> 'kette' is distinct from 'funktion_folge'
        or left(coalesce(v_d ->> 'id', ''), 15) <> 'funktion_folge:';
      v_ablauf := v_ablauf + 1;
      continue when v_todos is null;
      v_pre := 'kette:' || (v_d ->> 'id') || ':folge_';
      begin
        with stempel(t) as (
          select v_d #>> '{abgebrochen,am}'
          union all select v_d ->> 'geaendertAm'
          union all select s.value ->> 'am' from jsonb_array_elements(
            case when jsonb_typeof(v_d -> 'schritte') = 'array' then v_d -> 'schritte' else '[]'::jsonb end) s(value)
          union all select s.value #>> '{freigabe,am}' from jsonb_array_elements(
            case when jsonb_typeof(v_d -> 'schritte') = 'array' then v_d -> 'schritte' else '[]'::jsonb end) s(value)
          union all select x.t from jsonb_array_elements(v_todos) a(value)
            cross join lateral (values (a.value ->> 'erledigtAm'), (a.value ->> 'updatedAt')) x(t)
           where jsonb_typeof(a.value) = 'object' and left(coalesce(a.value ->> 'id', ''), length(v_pre)) = v_pre
             and substr(a.value ->> 'id', length(v_pre) + 1) ~ '^[0-9]+$'
        )
        select max((st.t::timestamptz at time zone 'Europe/Berlin')::date) into v_fin
          from stempel st where st.t is not null and btrim(st.t) <> '';
        v_beginn := case when coalesce(btrim(v_d ->> 'eroeffnetAm'), '') <> ''
                         then ((v_d ->> 'eroeffnetAm')::timestamptz at time zone 'Europe/Berlin')::date end;
      exception when others then
        continue;   -- une date illisible : le dossier est gardé
      end;
      if coalesce(v_fin, v_beginn) < grenze then
        v_weg := v_weg || v_i;
      end if;
    end loop;
  end if;
  -- E : les objectifs échus (bis < grenze), SAUF ceux qu'un objectif gardé cite (folgt_auf) ou qu'une entrée gardée
  -- cite (ziel_id) — fermeture récursive ; rien n'est réécrit pour en libérer un
  -- E4 (20261125300000 ; purge 20261125360000) : ni ceux qu'un entretien GARDÉ cite (zielgespraech_ziele.ziel_id)
  with recursive bleibt(id) as (
    select x.id from public.tagesbericht_ziele x
     where x.bis >= grenze
        or exists (select 1 from public.tagesbericht_eintraege e join public.tagesbericht_tage g on g.id = e.tag_id
                    where e.ziel_id = x.id and g.datum >= grenze)
        or exists (select 1 from public.tagesbericht_zielgespraech_ziele l join public.tagesbericht_zielgespraeche zg
                     on zg.id = l.gespraech_id where l.ziel_id = x.id and zg.datum >= grenze)
    union
    select x.folgt_auf from public.tagesbericht_ziele x join bleibt b on b.id = x.id where x.folgt_auf is not null
  )
  select coalesce(array_agg(x.id), '{}'::uuid[]) into v_ziele
    from public.tagesbericht_ziele x where x.id not in (select b.id from bleibt b);
  -- AVANT et dû : UNE requête (à blanc, sans verrou, les deux restent cohérents)
  select jsonb_build_object(
           'tagesbericht_eintraege', (select count(*) from public.tagesbericht_eintraege),
           'tagesbericht_tage', (select count(*) from public.tagesbericht_tage),
           'tagesbericht_erinnerungen', (select count(*) from public.tagesbericht_erinnerungen),
           'tagesbericht_rueckmeldungen', (select count(*) from public.tagesbericht_rueckmeldungen),
           'tagesbericht_faden_gelesen', (select count(*) from public.tagesbericht_faden_gelesen),
           'tagesbericht_gf_punkte', (select count(*) from public.tagesbericht_gf_punkte),
           'tagesbericht_weitergaben', (select count(*) from public.tagesbericht_weitergaben),
           'tagesbericht_ziel_messpunkte', (select count(*) from public.tagesbericht_ziel_messpunkte),
           'tagesbericht_ziel_schritte', (select count(*) from public.tagesbericht_ziel_schritte),
           'tagesbericht_zielgespraech_ziele', (select count(*) from public.tagesbericht_zielgespraech_ziele),
           'tagesbericht_zielgespraeche', (select count(*) from public.tagesbericht_zielgespraeche),
           'tagesbericht_auftrag_empfang', (select count(*) from public.tagesbericht_auftrag_empfang),
           'tagesbericht_ziele', (select count(*) from public.tagesbericht_ziele),
           'tagesbericht_absagen', (select count(*) from public.tagesbericht_absagen),
           'tagesbericht_uebergaben', (select count(*) from public.tagesbericht_uebergaben),
           'tagesbericht_fenster', (select count(*) from public.tagesbericht_fenster)),
         jsonb_build_object(
           'tagesbericht_eintraege', (select count(*) from public.tagesbericht_eintraege e
                                        join public.tagesbericht_tage g on g.id = e.tag_id where g.datum < grenze),
           'tagesbericht_tage', (select count(*) from public.tagesbericht_tage g where g.datum < grenze),
           'tagesbericht_erinnerungen', (select count(*) from public.tagesbericht_erinnerungen r where r.tag < grenze),
           'tagesbericht_rueckmeldungen', (select count(*) from public.tagesbericht_rueckmeldungen r where r.datum < grenze),
           'tagesbericht_faden_gelesen', (select count(*) from public.tagesbericht_faden_gelesen r where r.datum < grenze),
           'tagesbericht_gf_punkte', (select count(*) from public.tagesbericht_gf_punkte r where r.datum < grenze),
           'tagesbericht_weitergaben', (select count(*) from public.tagesbericht_weitergaben r where r.datum < grenze),
           'tagesbericht_ziel_messpunkte', (select count(*) from public.tagesbericht_ziel_messpunkte r
                                              where r.datum < grenze or r.ziel_id = any (v_ziele)),
           'tagesbericht_ziel_schritte', (select count(*) from public.tagesbericht_ziel_schritte r where r.ziel_id = any (v_ziele)),
           'tagesbericht_zielgespraech_ziele', (select count(*) from public.tagesbericht_zielgespraech_ziele l
                                                  join public.tagesbericht_zielgespraeche zg on zg.id = l.gespraech_id
                                                 where zg.datum < grenze),
           'tagesbericht_zielgespraeche', (select count(*) from public.tagesbericht_zielgespraeche zg where zg.datum < grenze),
           'tagesbericht_auftrag_empfang', (select count(*) from public.tagesbericht_auftrag_empfang r where r.datum < grenze),
           'tagesbericht_ziele', cardinality(v_ziele),
           'tagesbericht_absagen', (select count(*) from public.tagesbericht_absagen r where r.datum < grenze),
           'tagesbericht_uebergaben', (select count(*) from public.tagesbericht_uebergaben u
                                         join public.tagesbericht_fenster w on w.id = u.fenster_id
                                        where coalesce(w.bis, (w.archiviert_am at time zone 'Europe/Berlin')::date) < grenze
                                           or coalesce(w.bis, w.von) < grenze),
           'tagesbericht_fenster', (select count(*) from public.tagesbericht_fenster r where coalesce(r.bis, r.von) < grenze))
    into vorher, faellig;
  vorher := vorher || jsonb_build_object('tagesbericht_ablauf_dossiers', v_ablauf);
  faellig := faellig || jsonb_build_object('tagesbericht_ablauf_dossiers', cardinality(v_weg));
  -- G2b (20261125420000) : les TÂCHES des étapes des dossiers effacés par CE lancement (v_weg) — id
  -- « kette:<dossier>:folge_<n> » (folgeAufgabeId, src/modules/tagesbericht/ablauf.js), exactement celles qui ont
  -- daté leur fin ci-dessus (même préfixe, même suffixe numérique) : toutes antérieures à la limite. Un id de dossier
  -- qu'une entrée GARDÉE de state:ketten porte encore ne libère aucune tâche. Les autres tâches restent.
  -- Comptés : vorher = toutes les tâches d'étape d'Ablauf (kette:funktion_folge:…:folge_<n>), faellig = celles des
  -- dossiers effacés. state:koordination absente, illisible, ou todos null : 0 (v_todos vide ou nul, rien effacé).
  if cardinality(v_weg) > 0 then
    select coalesce(array_agg(distinct o.d ->> 'id'), '{}'::text[]) into v_wegids
      from jsonb_array_elements(v_kliste) with ordinality o(d, i)
     where o.i = any (v_weg)
       and not exists (select 1 from jsonb_array_elements(v_kliste) with ordinality b(d, i)
                        where not (b.i = any (v_weg)) and jsonb_typeof(b.d) = 'object' and b.d ->> 'id' = o.d ->> 'id');
  end if;
  select count(*) filter (where coalesce(a.value ->> 'id', '') ~ '^kette:funktion_folge:.*:folge_[0-9]+$'),
         count(*) filter (where jsonb_typeof(a.value) = 'object' and exists (select 1 from unnest(v_wegids) w(id)
          where left(coalesce(a.value ->> 'id', ''), length('kette:' || w.id || ':folge_')) = 'kette:' || w.id || ':folge_'
            and substr(a.value ->> 'id', length('kette:' || w.id || ':folge_') + 1) ~ '^[0-9]+$'))
    into v_aufg_alle, v_aufg_weg
    from jsonb_array_elements(case when jsonb_typeof(v_todos) = 'array' then v_todos else '[]'::jsonb end) a(value)
   where jsonb_typeof(a.value) = 'object';
  vorher := vorher || jsonb_build_object('tagesbericht_ablauf_aufgaben', v_aufg_alle);
  faellig := faellig || jsonb_build_object('tagesbericht_ablauf_aufgaben', v_aufg_weg);
  nachher := vorher;   -- à blanc : rien effacé, APRÈS = AVANT par construction (aucune fausse alarme sans verrou)
  geloescht := (select jsonb_object_agg(x.key, 0) from jsonb_each(vorher) x);
  if aus then
    -- EXCEPTION NOMMÉE (Q5) : chaque table de la liste fermée, les lignes qui citent d'abord
    delete from public.tagesbericht_eintraege e using public.tagesbericht_tage g
     where e.tag_id = g.id and g.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_eintraege', n);
    delete from public.tagesbericht_tage g where g.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_tage', n);
    delete from public.tagesbericht_erinnerungen r where r.tag < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_erinnerungen', n);
    delete from public.tagesbericht_rueckmeldungen r where r.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_rueckmeldungen', n);
    delete from public.tagesbericht_faden_gelesen r where r.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_faden_gelesen', n);
    delete from public.tagesbericht_gf_punkte r where r.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_gf_punkte', n);
    delete from public.tagesbericht_weitergaben r where r.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_weitergaben', n);
    delete from public.tagesbericht_ziel_messpunkte r where r.datum < grenze or r.ziel_id = any (v_ziele);
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_ziel_messpunkte', n);
    delete from public.tagesbericht_ziel_schritte r where r.ziel_id = any (v_ziele);
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_ziel_schritte', n);
    -- E4 (20261125300000 ; purge 20261125360000) : un entretien est échu quand son jour (datum) est avant grenze ;
    -- ses liens partent AVANT lui (gespraech_id) et AVANT les objectifs (ziel_id → ziele, sans ON DELETE) ;
    -- un objectif cité par un entretien gardé est dans `bleibt` : jamais 23503
    delete from public.tagesbericht_zielgespraech_ziele l using public.tagesbericht_zielgespraeche zg
     where zg.id = l.gespraech_id and zg.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_zielgespraech_ziele', n);
    delete from public.tagesbericht_zielgespraeche zg where zg.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_zielgespraeche', n);
    -- G1 (20261125260000 ; purge 20261125370000) : le journal de réception (qui a quittancé quel Auftrag, quel jour)
    -- est échu quand son jour (datum) est avant grenze ; aucune table ne le cite ; l'Auftrag lui-même reste
    delete from public.tagesbericht_auftrag_empfang r where r.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_auftrag_empfang', n);
    delete from public.tagesbericht_ziele r where r.id = any (v_ziele);
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_ziele', n);
    delete from public.tagesbericht_absagen r where r.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_absagen', n);
    -- D4 : les Übergabe-Notizen échues AVANT les fenêtres (clé étrangère uebergaben.fenster_id → fenster, sans
    -- ON DELETE) ; toute fenêtre échue (bis < grenze) a ses notes échues aussi (dernier jour = bis)
    -- R4 (20261125390000) : une fenêtre sans fin est échue 3 ans après son DÉBUT (coalesce(bis, von) < grenze) ;
    -- ses notes partent avec elle, quelle que soit leur règle d'avant (aucune fenêtre effacée ne garde de note)
    delete from public.tagesbericht_uebergaben u using public.tagesbericht_fenster w
     where w.id = u.fenster_id and (coalesce(w.bis, (w.archiviert_am at time zone 'Europe/Berlin')::date) < grenze
                                    or coalesce(w.bis, w.von) < grenze);
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_uebergaben', n);
    delete from public.tagesbericht_fenster r where coalesce(r.bis, r.von) < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_fenster', n);
    nachher := jsonb_build_object(
      'tagesbericht_eintraege', (select count(*) from public.tagesbericht_eintraege),
      'tagesbericht_tage', (select count(*) from public.tagesbericht_tage),
      'tagesbericht_erinnerungen', (select count(*) from public.tagesbericht_erinnerungen),
      'tagesbericht_rueckmeldungen', (select count(*) from public.tagesbericht_rueckmeldungen),
      'tagesbericht_faden_gelesen', (select count(*) from public.tagesbericht_faden_gelesen),
      'tagesbericht_gf_punkte', (select count(*) from public.tagesbericht_gf_punkte),
      'tagesbericht_weitergaben', (select count(*) from public.tagesbericht_weitergaben),
      'tagesbericht_ziel_messpunkte', (select count(*) from public.tagesbericht_ziel_messpunkte),
      'tagesbericht_ziel_schritte', (select count(*) from public.tagesbericht_ziel_schritte),
      'tagesbericht_zielgespraech_ziele', (select count(*) from public.tagesbericht_zielgespraech_ziele),
      'tagesbericht_zielgespraeche', (select count(*) from public.tagesbericht_zielgespraeche),
      'tagesbericht_auftrag_empfang', (select count(*) from public.tagesbericht_auftrag_empfang),
      'tagesbericht_ziele', (select count(*) from public.tagesbericht_ziele),
      'tagesbericht_absagen', (select count(*) from public.tagesbericht_absagen),
      'tagesbericht_uebergaben', (select count(*) from public.tagesbericht_uebergaben),
      'tagesbericht_fenster', (select count(*) from public.tagesbericht_fenster));
    -- G2 (20261125410000) : les dossiers Ablauf échus quittent state:ketten, et eux seuls ; les autres entrées
    -- restent, dans leur ordre ; une version de plus (un client qui écrivait sur l'ancienne recharge)
    if cardinality(v_weg) > 0 then
      select coalesce(jsonb_agg(o.d order by o.i), '[]'::jsonb) into v_neu
        from jsonb_array_elements(v_kliste) with ordinality o(d, i) where not (o.i = any (v_weg));
      update public.app_state
         set value = v_neu::text, version = coalesce(v_ketten.version, 0) + 1, updated_at = now()
       where key = 'state:ketten' and version is not distinct from v_ketten.version;
      if not found then
        raise exception 'Ein anderes Gerät war schneller — nichts gelöscht' using errcode = 'PT409';
      end if;
    end if;
    geloescht := geloescht || jsonb_build_object('tagesbericht_ablauf_dossiers', cardinality(v_weg));
    nachher := nachher || jsonb_build_object('tagesbericht_ablauf_dossiers',
      (select count(*) from jsonb_array_elements(coalesce(v_neu, v_kliste, '[]'::jsonb)) o(d)
        where jsonb_typeof(o.d) = 'object' and o.d ->> 'kette' = 'funktion_folge'
          and left(coalesce(o.d ->> 'id', ''), 15) = 'funktion_folge:'));
    -- G2b (20261125420000) : les tâches des étapes des dossiers effacés quittent state:koordination, ELLES SEULES ;
    -- les autres tâches restent, dans leur ordre, et toutes les autres parts de la clé (ziele, berichte, …) aussi ;
    -- une version de plus, sous la version lue FOR UPDATE (un client qui écrivait sur l'ancienne recharge) ; PT409
    if v_aufg_weg > 0 then
      select coalesce(jsonb_agg(a.value order by a.i), '[]'::jsonb) into v_tneu
        from jsonb_array_elements(v_todos) with ordinality a(value, i)
       where not coalesce(jsonb_typeof(a.value) = 'object' and exists (select 1 from unnest(v_wegids) w(id)
             where left(coalesce(a.value ->> 'id', ''), length('kette:' || w.id || ':folge_')) = 'kette:' || w.id || ':folge_'
               and substr(a.value ->> 'id', length('kette:' || w.id || ':folge_') + 1) ~ '^[0-9]+$'), false);
      update public.app_state
         set value = jsonb_set(v_kparse, '{todos}', v_tneu)::text, version = coalesce(v_kver, 0) + 1, updated_at = now()
       where key = 'state:koordination' and version is not distinct from v_kver;
      if not found then
        raise exception 'Ein anderes Gerät war schneller — nichts gelöscht' using errcode = 'PT409';
      end if;
    end if;
    geloescht := geloescht || jsonb_build_object('tagesbericht_ablauf_aufgaben', v_aufg_weg);
    nachher := nachher || jsonb_build_object('tagesbericht_ablauf_aufgaben',
      (select count(*) from jsonb_array_elements(case when jsonb_typeof(coalesce(v_tneu, v_todos)) = 'array'
                                                      then coalesce(v_tneu, v_todos) else '[]'::jsonb end) a(value)
        where jsonb_typeof(a.value) = 'object' and coalesce(a.value ->> 'id', '') ~ '^kette:funktion_folge:.*:folge_[0-9]+$'));
  end if;
  -- COMPTE AVANT / APRÈS, table par table : vorher − geloescht = nachher, et au réel geloescht = faellig
  for t in select x.key from jsonb_each(vorher) x loop
    if (vorher ->> t)::int - (geloescht ->> t)::int <> (nachher ->> t)::int
       or (aus and (geloescht ->> t)::int <> (faellig ->> t)::int) then
      raise exception 'Zählung vor/nach stimmt nicht — nichts gelöscht' using errcode = 'P0001';   -- tout est annulé
    end if;
  end loop;
  z := jsonb_build_object('stichtag', s, 'grenze', grenze, 'ausgefuehrt', aus, 'vorher', vorher,
    'faellig', faellig, 'geloescht', geloescht, 'nachher', nachher);
  insert into public.tagesbericht_loeschprotokoll (stichtag, grenze, ausgefuehrt, zahlen)
  values (s, grenze, aus, z);
  return z;
end;
$$;
comment on function public.tagesbericht_aufbewahrung_purgen(date, boolean) is
  'Tagesbericht A+ (Q5) + A+3 : Aufbewahrungslöschung, GESCHLOSSENE LISTE (tagesbericht_eintraege, _tage, _erinnerungen, _rueckmeldungen, _faden_gelesen, _gf_punkte, _weitergaben, _ziel_messpunkte, _ziel_schritte, _zielgespraech_ziele, _zielgespraeche, _auftrag_empfang, _ziele, _absagen, _fenster, _uebergaben — D4 20261125320000, vor _fenster gelöscht ; E4 20261125360000 : Zielgespräch mit datum vor der Grenze, Verknüpfungen zuerst, vor _ziele ; ein von einem behaltenen Zielgespräch zitiertes Ziel bleibt ; G1 20261125370000 : Empfangsjournal mit datum vor der Grenze, der Auftrag bleibt ; R4 20261125390000 : ein Fenster ohne bis (bis auf Weiteres) mit von vor der Grenze, samt seinen Übergabe-Notizen ; G2 20261125410000 : Ablauf-Dossiers (funktion_folge in state:ketten, sonst nichts dort) mit Ende vor der Grenze — Ende = letzte datierte Tatsache des Ablaufs, sonst sein Beginn ; G2b 20261125420000 : mit jedem gelöschten Ablauf-Dossier die Aufgaben seiner Schritte (state:koordination, kette:<Dossier>:folge_<n>), sonst keine Aufgabe), Tag des Jahres J bis 31.12.(J+3); Übergabe-Notiz: letzter Tag ihres Fensters. Standard: Probelauf (ohne Sperre). Echt nur mit read_from tagesbericht:aufbewahrung_loeschen = an. Stichtag 01.01.2026 bis heute. Nur service_role.';
revoke all on function public.tagesbericht_aufbewahrung_purgen(date, boolean) from public, anon, authenticated;
grant execute on function public.tagesbericht_aufbewahrung_purgen(date, boolean) to service_role;
