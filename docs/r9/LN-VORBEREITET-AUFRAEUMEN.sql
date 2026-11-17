-- =============================================================================
-- « VORBEREITETE LN AUFRÄUMEN » — runbook R9 (17.11.2026)
-- Ordre du propriétaire (17.11, 11:40Z, via M6) : « les LN vorbereitet doivent
-- être désormais sur commande, l'app ne doit pas le faire automatiquement ; tout
-- ce qui traîne dans l'app en ce moment doit être gelöscht ».
--
-- CE QUE FAIT CE PASSAGE : il ARCHIVE (état « archiviert », pas à verlauf) toutes
-- les fiches non archivées des chaînes LNW (vorlage LNW%) JAMAIS UTILISÉES.
-- AUCUN DELETE : chaque fiche reste dans state:dokumente, elle sort des listes
-- actives. Même mécanique que l'audit Q14c du 04.11 (20261104100300) : la porte
-- public.dokument_setzen (toutes ses gardes, lignes, miroir, tête), la
-- sauvegarde dans audit_q14c_laeufe / audit_q14c_sicherung, le retour par
-- public.audit_q14c_lnw_rueckweg(lauf). Aucun objet neuf dans la base.
--
-- UNE CHAÎNE EST « JAMAIS UTILISÉE » quand AUCUNE de ses fiches présentes ne porte :
--   · une signature, une Rückgabe, une décision ;
--   · un état autre que « Entwurf », « zu ergänzen », « archiviert » (donc ni
--     gesendet, ni zurück erhalten, ni unterschrieben, ni abgelehnt) ;
--   · une sortie ou une circulation (ausgabe, verteilt, umlauf, rueckmeldung,
--     eingang, sammelverantwortlicher) ;
--   · une quittance d'une Pflichtangabe ;
--   · un champ rempli à la main (couche autre que plan / befund / beleg).
-- ET quand aucun de ses Kästen n'a de LN papier reçu dans state:ln (un rec avec
-- un statut sous « <Kasten>|<jour> ») : décision M6 du 17.11, par prudence.
-- C'est la règle de lnZeitraum.js#benutztGruende (le ménage existant), jugée sur
-- TOUTE la chaîne. Une chaîne qui porte un seul de ces signes n'est pas touchée.
--
-- CE QUI N'EST PAS TOUCHÉ : les chaînes utilisées ; les Papier-LN (state:ln, et
-- les fiches dont la vorlage ne commence pas par LNW) ; les Checklisten et tout
-- autre document ; les lignes de dokumente_versionen (versions remplacées déjà
-- sorties du texte) ; le plan ; les interrupteurs.
-- « COMMANDÉ » : au 17.11 12:2xZ, en prod, aucun Kasten ne porte « LN vorbereitet
-- (App) » et les deux choix du LN-Manager sont « Papier » : aucune pièce
-- commandée n'existe. Le contrôle ⓪c le re-vérifie ; s'il rend autre chose que
-- 0, NE PAS LANCER et me le dire (il faudra exclure ces Kästen).
--
-- MESURE PROD (lecture seule, 17.11 12:2xZ) : 138 chaînes LNW ; 24 déjà
-- archivées ; 9 utilisées (gardées) ; 3 gardées pour un papier du même Kasten
-- (14 fiches) ; 102 jamais utilisées = 170 fiches à archiver, ~1,8 Mo des 7,6 Mo.
--
-- ORDRE : staging d'abord (⓪ → ① → ② → ③, puis ④ pour prouver le retour, puis ②
-- de nouveau si l'on veut laisser le staging rangé), ensuite la prod.
-- À lancer en service_role / postgres. Chaque bloc numéroté est UN envoi.
-- =============================================================================


-- ⓪ ÉTAT AVANT (lecture seule) ------------------------------------------------
-- ⓪a les interrupteurs : les trois doivent être "an".
select value::jsonb ->> 'ln:vorbereitet_nur_auf_wunsch' as nur_auf_wunsch,
       value::jsonb ->> 'ln:auf_kommando'               as auf_kommando,
       value::jsonb ->> 'ln:menage'                     as menage
  from public.app_config where key = 'read_from';

-- ⓪b le texte suit-il les lignes ? (veraltet doit être false ; sinon attendre une minute)
select key, veraltet from public.dokumente_blob_stand where key = 'state:dokumente';

-- ⓪c rien de commandé : doit rendre 0 et 0.
select (select count(*) from public.schichten s where s::text ~ 'vorbereitet')                         as kaesten_mit_ln_vorbereitet,
       (select count(*) from public.app_state a, jsonb_each(a.value::jsonb) e
         where a.key = 'state:ln' and e.key ~ '\|lnart$' and e.value ->> 'art' = 'vorbereitet')        as ln_manager_wahl_vorbereitet;

-- ⓪d la liste avant : fiches et octets par état (à garder pour le contrôle ③).
select d ->> 'zustand' as zustand, count(*) as fiches, sum(length(d::text)) as zeichen
  from public.app_state a, jsonb_array_elements(a.value::jsonb) d
 where a.key = 'state:dokumente' and d ->> 'vorlage' like 'LNW%'
 group by 1 order by 1;


-- ① VORSCHAU (lecture seule) --------------------------------------------------
-- Rend, par classe : chaînes, fiches non archivées, par état. Noter les deux
-- nombres de la ligne « 6 UNBENUTZT » (ketten, fiches) : ce sont les valeurs
-- ATTENDUES du passage ②.
with f as (
  select x.id, x.wurzel as w, x.zustand as z, x.daten_text, x.daten_text::jsonb as d
    from public.dokumente_vorversionen_plan_text(
           (select a.value from public.app_state a where a.key = 'state:dokumente')) x
   where (x.daten_text::jsonb ->> 'vorlage') like 'LNW%'),
m as (
  select f.*,
    (public.dokumente_versionen_etwas((f.daten_text::json) -> 'unterschriften')
      or public.dokumente_versionen_etwas((f.daten_text::json) -> 'rueckgabe')
      or public.dokumente_versionen_etwas((f.daten_text::json) -> 'entscheidungen')) as sig,
    exists (select 1 from unnest(array['ausgabe','verteilt','umlauf','rueckmeldung','eingang','sammelverantwortlicher']) k
             where f.d -> k is not null and f.d -> k not in ('null'::jsonb, '[]'::jsonb, '{}'::jsonb, 'false'::jsonb, '""'::jsonb)) as uml,
    exists (select 1 from jsonb_each(case when jsonb_typeof(f.d -> 'felder') = 'object' then f.d -> 'felder' else '{}'::jsonb end) e
             where jsonb_typeof(e.value) = 'object' and coalesce(e.value ->> 'wert', '') <> ''
               and coalesce(e.value ->> 'schicht', '') not in ('plan', 'befund', 'beleg')) as hand,
    exists (select 1 from jsonb_array_elements(case when jsonb_typeof(f.d -> 'zuErgaenzen') = 'array' then f.d -> 'zuErgaenzen' else '[]'::jsonb end) q
             where (q ? 'quittung' and q -> 'quittung' <> 'null'::jsonb) or q ->> 'quittiert' = 'true' or q ->> 'erledigt' = 'true') as quit,
    exists (select 1 from public.app_state a, jsonb_each(a.value::jsonb) e
             where a.key = 'state:ln' and jsonb_typeof(e.value) = 'object' and coalesce(e.value ->> 'st', '') <> ''
               and coalesce(f.d ->> 'baustelle', '') <> '' and left(e.key, length(f.d ->> 'baustelle') + 1) = (f.d ->> 'baustelle') || '|'
               and substr(e.key, length(f.d ->> 'baustelle') + 2) ~ '^[0-9]+$') as papier
    from f),
k as (
  select w, bool_and(z = 'archiviert') as tot,
         bool_or(sig) as sig, bool_or(z not in ('Entwurf', 'zu ergänzen', 'archiviert')) as zust,
         bool_or(uml) as uml, bool_or(hand) as hand, bool_or(quit) as quit, bool_or(papier) as papier
    from m group by w)
select case when k.tot then '0 schon archiviert'
            when k.sig or k.zust then '1 BLEIBT signiert / gesendet / entschieden'
            when k.uml then '2 BLEIBT Ausgabe / Umlauf / Eingang'
            when k.quit or k.hand then '3 BLEIBT von Hand ausgefüllt / quittiert'
            when k.papier then '4 BLEIBT Papier-LN desselben Kastens liegt vor'
            else '6 UNBENUTZT → archivieren' end                       as klasse,
       count(distinct k.w)                                             as ketten,
       count(*) filter (where m.z <> 'archiviert')                     as fiches,
       count(*) filter (where m.z = 'Entwurf')                         as entwurf,
       count(*) filter (where m.z = 'zu ergänzen')                     as zu_ergaenzen,
       round(sum(length(m.daten_text)) filter (where m.z <> 'archiviert') / 1024.0) as ko
  from k join m on m.w = k.w
 group by 1 order by 1;


-- ② LE PASSAGE (une transaction ; écrit) ---------------------------------------
-- Remplir les TROIS valeurs de la première ligne du bloc do :
--   v_lauf     : un nom jamais employé (ex. 'ln-aufraeumen-staging-1', 'ln-aufraeumen-prod-1') ;
--   v_ketten   : « ketten » de la ligne 6 de la Vorschau ① ;
--   v_fiches   : « fiches » de la ligne 6 de la Vorschau ①.
-- Si l'un des deux nombres ne correspond plus au moment du passage : exception,
-- RIEN n'est écrit. Si dokument_setzen refuse une seule fiche : exception, rien
-- n'est gardé (tout le bloc est une transaction).
-- Après une exception, la session reste dans la transaction avortée : envoyer
--   rollback;
-- avant tout autre envoi. Prouvé sur PGlite, schéma complet :
-- src/__tests__/hf17/ln-vorbereitet-aufraeumen-pglite.test.js (le fichier est joué tel quel).
begin;
do $$
declare
  v_lauf    text    := 'ln-aufraeumen-REMPLIR';   -- ← à remplir
  v_ketten  integer := -1;                        -- ← à remplir (prod 17.11 : 102)
  v_fiches  integer := -1;                        -- ← à remplir (prod 17.11 : 170)
  v_key     text    := 'state:dokumente';
  v_grund   text    := 'Vorbereitete LN aufräumen (Eigentümer 17.11.2026): automatisch vorbereitet, nie benutzt — archiviert, nicht gelöscht';
  v_jetzt   text    := to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
  v_text    text;
  v_ver     bigint;
  v_j       jsonb;
  v_res     jsonb;
  v_k       integer;
  v_f       integer;
  v_n       integer := 0;
  r         record;
begin
  if v_lauf like '%REMPLIR%' or v_ketten < 0 or v_fiches < 0 then
    raise exception 'ln-aufraeumen : remplir v_lauf, v_ketten, v_fiches' using errcode = '22023';
  end if;
  if exists (select 1 from public.audit_q14c_laeufe l where l.lauf = v_lauf) then
    raise exception 'ln-aufraeumen : lauf % déjà passé', v_lauf using errcode = '23505';
  end if;
  if exists (select 1 from public.schichten s where s::text ~ 'vorbereitet')
     or exists (select 1 from public.app_state a, jsonb_each(a.value::jsonb) e
                 where a.key = 'state:ln' and e.key ~ '\|lnart$' and e.value ->> 'art' = 'vorbereitet') then
    raise exception 'ln-aufraeumen : un LN vorbereitet est commandé — ne pas archiver à l''aveugle' using errcode = 'P0001';
  end if;

  -- Personne n'écrit la clé pendant le passage ; puis le texte rejoint les lignes.
  perform 1 from public.app_state a where a.key = v_key for update;
  perform public.dokumente_blob_nachziehen(v_key);
  select a.value into v_text from public.app_state a where a.key = v_key;

  create temp table ln_aufraeumen_tmp on commit drop as
  with f as (
    select x.id, x.wurzel as w, x.zustand as z, x.daten_text, x.daten_text::jsonb as d
      from public.dokumente_vorversionen_plan_text(v_text) x
     where (x.daten_text::jsonb ->> 'vorlage') like 'LNW%'),
  m as (
    select f.*,
      (public.dokumente_versionen_etwas((f.daten_text::json) -> 'unterschriften')
        or public.dokumente_versionen_etwas((f.daten_text::json) -> 'rueckgabe')
        or public.dokumente_versionen_etwas((f.daten_text::json) -> 'entscheidungen')) as sig,
      exists (select 1 from unnest(array['ausgabe','verteilt','umlauf','rueckmeldung','eingang','sammelverantwortlicher']) k
               where f.d -> k is not null and f.d -> k not in ('null'::jsonb, '[]'::jsonb, '{}'::jsonb, 'false'::jsonb, '""'::jsonb)) as uml,
      exists (select 1 from jsonb_each(case when jsonb_typeof(f.d -> 'felder') = 'object' then f.d -> 'felder' else '{}'::jsonb end) e
               where jsonb_typeof(e.value) = 'object' and coalesce(e.value ->> 'wert', '') <> ''
                 and coalesce(e.value ->> 'schicht', '') not in ('plan', 'befund', 'beleg')) as hand,
      exists (select 1 from jsonb_array_elements(case when jsonb_typeof(f.d -> 'zuErgaenzen') = 'array' then f.d -> 'zuErgaenzen' else '[]'::jsonb end) q
               where (q ? 'quittung' and q -> 'quittung' <> 'null'::jsonb) or q ->> 'quittiert' = 'true' or q ->> 'erledigt' = 'true') as quit,
      exists (select 1 from public.app_state a, jsonb_each(a.value::jsonb) e
                 where a.key = 'state:ln' and jsonb_typeof(e.value) = 'object' and coalesce(e.value ->> 'st', '') <> ''
                   and coalesce(f.d ->> 'baustelle', '') <> '' and left(e.key, length(f.d ->> 'baustelle') + 1) = (f.d ->> 'baustelle') || '|'
                   and substr(e.key, length(f.d ->> 'baustelle') + 2) ~ '^[0-9]+$') as papier
      from f),
  k as (
    select w from m group by w
    having not bool_and(z = 'archiviert')
       and not bool_or(sig) and not bool_or(z not in ('Entwurf', 'zu ergänzen', 'archiviert'))
       and not bool_or(uml) and not bool_or(hand) and not bool_or(quit) and not bool_or(papier))
  select m.id, m.w as wurzel, m.z as zustand, m.daten_text
    from m join k on k.w = m.w where m.z <> 'archiviert';

  select count(distinct t.wurzel), count(*) into v_k, v_f from ln_aufraeumen_tmp t;
  if v_k is distinct from v_ketten or v_f is distinct from v_fiches then
    raise exception 'ln-aufraeumen : attendu % chaînes / % fiches, trouvé % / % — rien n''est écrit', v_ketten, v_fiches, v_k, v_f
      using errcode = 'P0001';
  end if;

  -- La sauvegarde d'abord : la clé entière, puis chaque fiche touchée, au caractère près.
  insert into public.audit_q14c_laeufe (lauf, key, kv_version, vorher_text)
    select v_lauf, v_key, a.version, a.value from public.app_state a where a.key = v_key;
  insert into public.audit_q14c_sicherung (lauf, quelle, key, id, wurzel, art, grund, daten_text, zustand_vorher)
    select v_lauf, 'state', v_key, t.id, t.wurzel, 'ln_vorbereitet_unbenutzt', v_grund, t.daten_text, t.zustand
      from ln_aufraeumen_tmp t;

  for r in select * from ln_aufraeumen_tmp t order by t.wurzel, t.id loop
    v_j := r.daten_text::jsonb;
    v_j := v_j || jsonb_build_object(
      'zustand', 'archiviert',
      'geaendertAm', v_jetzt,
      'verlauf', (case when jsonb_typeof(v_j -> 'verlauf') = 'array' then v_j -> 'verlauf' else '[]'::jsonb end)
                 || jsonb_build_array(jsonb_build_object('von', r.zustand, 'nach', 'archiviert', 'am', v_jetzt,
                                                         'wer', 'Koordination (LN aufräumen)', 'grund', v_grund)));
    select a.version into v_ver from public.app_state a where a.key = v_key;
    v_res := public.dokument_setzen(v_key, v_j::text, v_ver);
    if not coalesce((v_res ->> 'ok')::boolean, false) then
      raise exception 'ln-aufraeumen : dokument_setzen % → % — rien n''est gardé', r.id, v_res using errcode = 'P0001';
    end if;
    v_n := v_n + 1;
  end loop;

  update public.audit_q14c_laeufe
     set ergebnis = jsonb_build_object('art', 'ln_vorbereitet_unbenutzt', 'ketten', v_k, 'fiches', v_f, 'archiviert', v_n)
   where lauf = v_lauf;
  raise notice 'ln-aufraeumen % : % chaînes, % fiches archivées', v_lauf, v_k, v_n;
end $$;
commit;


-- ③ CONTRÔLE (lecture seule) ---------------------------------------------------
-- ③a le passage est inscrit, avec son compte.
select lauf, am, ergebnis from public.audit_q14c_laeufe order by am desc limit 3;
-- ③b la Vorschau ① relancée : la ligne « 6 UNBENUTZT » a disparu ; « 0 schon
--     archiviert » a gagné les chaînes ; les lignes « BLEIBT » n'ont pas bougé.
-- ③c la liste après : aucun DELETE — le nombre TOTAL de fiches LNW est celui de ⓪d ;
--     seules « Entwurf » et « zu ergänzen » ont baissé, « archiviert » a monté d'autant.
select d ->> 'zustand' as zustand, count(*) as fiches
  from public.app_state a, jsonb_array_elements(a.value::jsonb) d
 where a.key = 'state:dokumente' and d ->> 'vorlage' like 'LNW%'
 group by 1 order by 1;
-- ③d les lignes et le texte disent la même chose (veraltet = false après une minute au plus).
select key, veraltet from public.dokumente_blob_stand where key = 'state:dokumente';
-- ③e rien d'autre n'a bougé : les documents non LNW, par état, comme avant le passage.
select d ->> 'zustand' as zustand, count(*) as fiches
  from public.app_state a, jsonb_array_elements(a.value::jsonb) d
 where a.key = 'state:dokumente' and coalesce(d ->> 'vorlage', '') not like 'LNW%'
 group by 1 order by 1;
-- À l'écran (bureau, après rechargement) : LN-Postfach, Baustellen-Postfach et
-- Datencenter ne montrent plus ces pièces dans les listes actives ; une pièce
-- signée ou envoyée y est toujours.


-- ④ RETOUR (écrit ; seulement si l'on veut défaire) ----------------------------
-- Remet chaque fiche du passage telle qu'elle était (par dokument_setzen), au caractère près.
--   select public.audit_q14c_lnw_rueckweg('ln-aufraeumen-REMPLIR');
-- Puis ③c : les nombres de ⓪d sont revenus.
-- La sauvegarde (audit_q14c_sicherung) se garde : ne pas la vider.
