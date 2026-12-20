-- =============================================================================
-- 20261216100000 · FIX-SERVEUR 16.12 (audit 3, A1, BLOQUANT) — LE JUMEAU NE SE PARLE PLUS À LUI-MÊME.
-- Clé NEUVE : read_from["zwilling:echo_still_1216"] = "an" (AUS par défaut). Fiche : docs/schalter/zwilling-echo-still-1216.md.
--
-- CONSTAT (revérifié dans le code, mesuré en prod le 16.12, lecture seule) :
--   zwilling_fakten_lesen() appelle zwilling_netz_spiegeln() et zwilling_ereignisse_spiegeln() ; chacune réécrit CHAQUE
--   fait ouvert (insert … on conflict do update … letzte_am = now()), une instruction par fait dans la boucle, puis
--   une instruction de fermeture qui ne touche souvent aucune ligne. Chaque instruction (même à 0 ligne : un
--   déclencheur FOR EACH STATEMENT part toujours) déclenche trg_99_zwilling_echtzeit → realtime.send('zwilling') ;
--   chaque poste abonné relit 500 ms plus tard → nouvelle écriture → nouveau signal. Un onglet ouvert suffit.
--   Prod : 2 225 110 signaux le 14.12, 3 506 610 le 15.12, 49 424 en 10 min le 16.12 à 05:55 ; partitions temps réel
--   1,86 Go ; zwilling_fakten : 502 lignes, 2,9 M mises à jour.
--
-- CORRECTION (clé AN seulement ; AUS = les corps d'hier, à l'identique) :
--   ① les trois miroirs (zwilling_netz_spiegeln, zwilling_ereignisse_spiegeln, zwilling_mz_auftraege_spiegeln)
--      n'écrivent une ligne QUE si elle change (… do update … where (colonnes) is distinct from (nouvelles)), ou si sa
--      dernière mesure (letzte_am) a plus de 10 minutes : letzte_am reste « la dernière mesure » à 10 min près
--      (zwilling_frist_rejeu_zaehlen « veraltet » la lit), au lieu d'une écriture par lecture et par poste.
--      zwilling_ereignisse_spiegeln : la liste des événements vus vient de q (une ligne inchangée n'est plus rendue par
--      RETURNING ; sans cela elle serait refermée à tort).
--   ② le signal ne part QUE si une instruction a vraiment changé des lignes, et une seule fois par transaction :
--      trois déclencheurs trg_98_zwilling_echo_{ein,neu,weg} (FOR EACH STATEMENT, REFERENCING NEW/OLD TABLE ; Postgres
--      interdit plusieurs événements avec des tables de transition) sur les mêmes tables que trg_99 ; une mise à jour
--      compte seulement si une ligne diffère hors letzte_am. trg_99 (zwilling_echtzeit_melden) se tait sous la clé AN.
--   Le client (src/modules/zwillingZustand/echtzeit.js, même clé) regroupe en plus les signaux : une relecture au plus
--   toutes les 2 s par abonné.
-- ADDITIF : une fonction de clé, une fonction de déclencheur, trois déclencheurs par table ; quatre fonctions existantes
-- redéfinies (CREATE OR REPLACE, mêmes signatures, SECURITY DEFINER, search_path '', mêmes REVOKE / GRANT). Aucune
-- table, aucune colonne, aucune donnée touchée ; aucune table de paie lue.
-- ROLLBACK : supabase/rollback/20261216100000_zwilling_echo_still_inverse.sql (remet les quatre corps d'hier, retire
-- les déclencheurs et les deux fonctions neuves ; n'efface aucune donnée). Plus simple : clé AUS.
-- BANC : src/modules/zwillingZustand/__tests__/echo-still-1216-pglite.test.js
-- =============================================================================

-- la clé ----------------------------------------------------------------------------------------------------------------
create or replace function public.zwilling_echo_still_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'zwilling:echo_still_1216' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.zwilling_echo_still_an() from public, anon, authenticated;
grant execute on function public.zwilling_echo_still_an() to service_role;

-- ② le signal seulement après un vrai changement, une fois par transaction ------------------------------------------------
create or replace function public.zwilling_echo_melden()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_neu boolean := false;
begin
  if not public.zwilling_echo_still_an() then return null; end if;            -- AUS : trg_99 parle, comme hier
  if coalesce(current_setting('josan.zwilling_echo', true), '') = '1' then return null; end if;   -- déjà dit dans cette transaction
  if tg_op = 'INSERT' then
    select exists (select 1 from neu) into v_neu;
  elsif tg_op = 'DELETE' then
    select exists (select 1 from alt) into v_neu;
  else
    select exists (select to_jsonb(n) - 'letzte_am' from neu n except select to_jsonb(o) - 'letzte_am' from alt o) into v_neu;
  end if;
  if not v_neu then return null; end if;
  perform set_config('josan.zwilling_echo', '1', true);
  if to_regprocedure('realtime.send(jsonb,text,text,boolean)') is null then return null; end if;
  begin
    execute 'select realtime.send($1, $2, $3, true)' using '{}'::jsonb, 'geaendert', 'zwilling';
  exception when others then
    null;   -- le signal est un confort : l'écriture passe toujours
  end;
  return null;
end;
$$;
revoke all on function public.zwilling_echo_melden() from public, anon, authenticated;
comment on function public.zwilling_echo_melden() is
  'FIX-SERVEUR 1216 (cle zwilling:echo_still_1216) : realtime.send({}, geaendert, zwilling) seulement si des lignes ont change (hors letzte_am), une fois par transaction.';

do $$
declare
  t text;
begin
  foreach t in array array['zwilling_fakten', 'zwilling_katalog', 'zwilling_regler_soll', 'zwilling_soll', 'zwilling_frist',
                           'zwilling_profil_traeger', 'zwilling_vertretung'] loop
    if to_regclass('public.' || t) is null then continue; end if;
    execute format('drop trigger if exists trg_98_zwilling_echo_ein on public.%I', t);
    execute format('drop trigger if exists trg_98_zwilling_echo_neu on public.%I', t);
    execute format('drop trigger if exists trg_98_zwilling_echo_weg on public.%I', t);
    execute format('create trigger trg_98_zwilling_echo_ein after insert on public.%I referencing new table as neu '
                   'for each statement execute function public.zwilling_echo_melden()', t);
    execute format('create trigger trg_98_zwilling_echo_neu after update on public.%I referencing old table as alt new table as neu '
                   'for each statement execute function public.zwilling_echo_melden()', t);
    execute format('create trigger trg_98_zwilling_echo_weg after delete on public.%I referencing old table as alt '
                   'for each statement execute function public.zwilling_echo_melden()', t);
  end loop;
end $$;

-- ① les miroirs n'écrivent que ce qui change (corps de 20261213050000 et 20261213731000 ; seules les lignes « 1216 » changent)
create or replace function public.zwilling_netz_spiegeln()
returns int language plpgsql volatile security definer set search_path = '' as $$
declare
  v_ketten jsonb;
  v_todos jsonb;
  v_roh text;
  v_tmap jsonb;
  v_d jsonb;
  v_s jsonb;
  v_t jsonb;
  v_id text;
  v_modell text;
  v_nr int;
  v_kat text;
  v_code text;
  v_eintrag text;
  v_ref text;
  ids text[] := '{}';
  n int := 0;
  v_still boolean := public.zwilling_echo_still_an();   -- 1216 : clé zwilling:echo_still_1216 (AUS : faux, le corps d'hier)
begin
  begin
    v_ketten := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
    select a.value into v_roh from public.app_state a where a.key = 'state:koordination';
    v_todos := case when coalesce(v_roh, '') = '' then '[]'::jsonb else (v_roh::jsonb) -> 'todos' end;
  exception when others then return -1;
  end;
  if jsonb_typeof(v_ketten) is distinct from 'array' or jsonb_typeof(v_todos) is distinct from 'array' then return -1; end if;
  select coalesce(jsonb_object_agg(t.value ->> 'id', t.value), '{}'::jsonb) into v_tmap
    from (select distinct on (e.value ->> 'id') e.value from jsonb_array_elements(v_todos) e(value)
           where jsonb_typeof(e.value) = 'object' and coalesce(e.value ->> 'id', '') like 'kette:funktion\_folge:%' order by e.value ->> 'id') t;
  for v_d in select e.value from jsonb_array_elements(v_ketten) e(value) loop
    continue when jsonb_typeof(v_d) is distinct from 'object' or v_d ->> 'kette' is distinct from 'funktion_folge'
      or coalesce(v_d ->> 'id', '') !~ '^funktion_folge:[a-z0-9_]{2,40}:[A-Za-z0-9_.-]{1,80}$' or jsonb_typeof(v_d #> '{kontext,folge,schritte}') is distinct from 'array';
    continue when (v_d -> 'abgebrochen') is not null and jsonb_typeof(v_d -> 'abgebrochen') <> 'null';
    v_modell := coalesce(nullif(v_d #>> '{kontext,folge,modell,id}', ''), split_part(v_d ->> 'id', ':', 2));
    continue when v_modell !~ '^[a-z0-9_]{2,40}$';
    select a.katalog_id into v_kat from public.zwilling_anker a where a.art = 'modell' and a.element = v_modell;
    for v_s in select s.value from jsonb_array_elements(v_d #> '{kontext,folge,schritte}') s(value) loop
      continue when jsonb_typeof(v_s) is distinct from 'object' or (v_s ->> 'nr') !~ '^[1-8]$';
      v_nr := (v_s ->> 'nr')::int;
      v_t := v_tmap -> ('kette:' || (v_d ->> 'id') || ':folge_' || v_nr);
      continue when v_t is null or coalesce(v_t ->> 'status', '') in ('erledigt', 'geprueft', 'storniert', 'verworfen');
      v_id := lower('netz:' || (v_d ->> 'id') || '#' || v_nr);
      continue when v_id !~ '^[a-z0-9_:.#|-]{3,200}$';
      insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, katalog_id, objekt_art, objekt_ref, titel, daten, frist, schwere)
      values (v_id, 'netz', v_modell, 'kette_schritt_wartet', v_kat, 'ablauf', left(v_d ->> 'id', 200),
              left(coalesce(nullif(v_s ->> 'titel', ''), v_modell), 300),
              jsonb_build_object('name', left(coalesce(nullif(v_d #>> '{kontext,folge,modell,name}', ''), v_modell), 120), 'nr', v_nr::text,
                                 'anzahl', jsonb_array_length(v_d #> '{kontext,folge,schritte}')),
              case when coalesce(v_t ->> 'deadline', '') ~ '^\d{4}-\d{2}-\d{2}' then left(v_t ->> 'deadline', 10)::date end, 'info')
      on conflict (id) do update set titel = excluded.titel, frist = excluded.frist, katalog_id = coalesce(excluded.katalog_id, z.katalog_id),
        offen = true, geschlossen_am = null, letzte_am = now()
        where not v_still or z.letzte_am < now() - interval '10 minutes'
           or (z.titel, z.frist, z.katalog_id, z.offen, z.geschlossen_am)
              is distinct from (excluded.titel, excluded.frist, coalesce(excluded.katalog_id, z.katalog_id), true, null::timestamptz);
      ids := ids || v_id;
      n := n + 1;
    end loop;
  end loop;
  -- ③b (étape 2b) les AUTRES chaînes dans la même file : de chaque dossier ouvert, l'étape qui attend (la première non
  --     faite). L'identifiant du dossier est HACHÉ (un dossier « aufnahme » peut porter un nom) ; le titre est la ligne du
  --     catalogue de cette étape (ancre `kette` <code>#<nr>), jamais le contexte du dossier.
  for v_d in select e.value from jsonb_array_elements(v_ketten) e(value) loop
    continue when jsonb_typeof(v_d) is distinct from 'object'
      or coalesce(v_d ->> 'kette', '') not in ('abwesenheit', 'baustellenende', 'neuer_auftrag', 'aufnahme', 'audit_probe', 'erneuerung_nachweis',
                                               'erneuerung_tuev', 'erneuerung_fuehrerschein', 'erneuerung_material', 'ersatz_schichten')
      or coalesce(v_d ->> 'id', '') = '' or jsonb_typeof(v_d -> 'schritte') is distinct from 'array';
    continue when (v_d -> 'abgebrochen') is not null and jsonb_typeof(v_d -> 'abgebrochen') <> 'null';
    v_code := v_d ->> 'kette';
    select s.ord::int, s.value into v_nr, v_s
      from jsonb_array_elements(v_d -> 'schritte') with ordinality s(value, ord)
     where jsonb_typeof(s.value) = 'object' and coalesce(s.value ->> 'stand', 'offen') <> 'erledigt'
     order by s.ord limit 1;
    continue when not found;
    select a.katalog_id, k.eintrag into v_kat, v_eintrag
      from public.zwilling_anker a left join public.zwilling_katalog k on k.id = a.katalog_id
     where a.art = 'kette' and a.element = v_code || '#' || v_nr;
    v_ref := md5(v_d ->> 'id');
    v_id := 'netz:kette:' || v_code || ':' || v_ref || '#' || v_nr;
    insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, katalog_id, objekt_art, objekt_ref, titel, daten, frist, schwere)
    values (v_id, 'netz', v_code, 'kette_schritt_wartet', v_kat, 'ablauf', v_ref,
            left(coalesce(nullif(btrim(v_eintrag), ''), 'Schritt ' || v_nr), 300),
            jsonb_build_object('kette', v_code, 'nr', v_nr::text, 'anzahl', jsonb_array_length(v_d -> 'schritte'),
                               'stand', left(coalesce(v_s ->> 'stand', 'offen'), 20)),
            null, case when v_s ->> 'stand' in ('fehlgeschlagen', 'blockiert') then 'orange' else 'info' end)
    on conflict (id) do update set titel = excluded.titel, daten = excluded.daten, schwere = excluded.schwere,
      katalog_id = coalesce(excluded.katalog_id, z.katalog_id), offen = true, geschlossen_am = null, letzte_am = now()
      where not v_still or z.letzte_am < now() - interval '10 minutes'
         or (z.titel, z.daten, z.schwere, z.katalog_id, z.offen, z.geschlossen_am)
            is distinct from (excluded.titel, excluded.daten, excluded.schwere, coalesce(excluded.katalog_id, z.katalog_id), true, null::timestamptz);
    ids := ids || v_id;
    n := n + 1;
  end loop;
  update public.zwilling_fakten set offen = false, geschlossen_am = now() where quelle = 'netz' and offen and not (id = any (ids));
  return n;
end;
$$;
revoke all on function public.zwilling_netz_spiegeln() from public, anon, authenticated;
grant execute on function public.zwilling_netz_spiegeln() to service_role;

create or replace function public.zwilling_ereignisse_spiegeln()
returns int language plpgsql volatile security definer set search_path = '' as $$
declare
  v_ketten jsonb;
  v_d jsonb;
  v_k text;
  v_e jsonb := '[]'::jsonb;
  ids text[];
  n int := 0;
  v_still boolean := public.zwilling_echo_still_an();   -- 1216 : clé zwilling:echo_still_1216 (AUS : faux, le corps d'hier)
begin
  -- a) les chaînes ouvertes : neuer_auftrag, baustellenende, aufnahme ; les renouvellements = nachweis_ablauf
  begin
    v_ketten := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
  exception when others then v_ketten := '[]'::jsonb;
  end;
  if jsonb_typeof(v_ketten) = 'array' then
    for v_d in select e.value from jsonb_array_elements(v_ketten) e(value) loop
      continue when jsonb_typeof(v_d) is distinct from 'object' or coalesce(v_d ->> 'id', '') = '' or jsonb_typeof(v_d -> 'schritte') is distinct from 'array';
      continue when (v_d -> 'abgebrochen') is not null and jsonb_typeof(v_d -> 'abgebrochen') <> 'null';
      v_k := v_d ->> 'kette';
      continue when coalesce(v_k, '') not in ('neuer_auftrag', 'baustellenende', 'aufnahme', 'erneuerung_nachweis', 'erneuerung_tuev', 'erneuerung_fuehrerschein');
      continue when not exists (select 1 from jsonb_array_elements(v_d -> 'schritte') s(value)
                                 where jsonb_typeof(s.value) = 'object' and coalesce(s.value ->> 'stand', 'offen') <> 'erledigt');
      v_e := v_e || jsonb_build_object(
        'art', case v_k when 'neuer_auftrag' then 'neuer_auftrag' when 'baustellenende' then 'baustellenende' when 'aufnahme' then 'aufnahme'
                        else 'nachweis_ablauf' end,
        'oa', case v_k when 'neuer_auftrag' then 'projekt' when 'baustellenende' then 'baustelle' when 'aufnahme' then 'person'
                       when 'erneuerung_tuev' then 'fahrzeug' else 'dokument' end,
        'ref', md5(v_d ->> 'id'),
        'titel', case v_k when 'neuer_auftrag' then 'Neuer Auftrag — Baustelle vorbereiten'
                          when 'baustellenende' then 'Baustellenende — Abschluss vorbereiten'
                          when 'aufnahme' then 'Aufnahme — Einstieg vorbereiten'
                          when 'erneuerung_tuev' then 'TÜV läuft ab — Erneuerung vorbereiten'
                          when 'erneuerung_fuehrerschein' then 'Führerscheinkontrolle fällig'
                          else 'Nachweis läuft ab — Erneuerung vorbereiten' end,
        'frist', null);
    end loop;
  end if;
  -- b) Krankmeldung : une demande « krank » encore ouverte (seulement la période ; protégée : ses seuls profils la voient)
  --    Z1 (13.12, décision prudente) : NON recopié — l'existence d'un arrêt maladie est une donnée de santé ; la propriétaire a
  --    refusé rechte:gesundheit_lesen_katalog_1122. Reste réservé à son écran d'origine tant qu'elle n'a pas décidé autrement.
  if false and to_regclass('public.antraege_kv_eintraege') is not null then
    select v_e || coalesce(jsonb_agg(jsonb_build_object(
             'art', 'krankmeldung', 'oa', 'person', 'ref', md5(a.quelle || '|' || a.teil || '|' || a.eintrag_id),
             'titel', 'Ausfall gemeldet' || case when coalesce(a.daten ->> 'von', '') ~ '^\d{4}-\d{2}-\d{2}' then
                        ' · ' || to_char(left(a.daten ->> 'von', 10)::date, 'DD.MM.')
                        || case when coalesce(a.daten ->> 'bis', '') ~ '^\d{4}-\d{2}-\d{2}' and left(a.daten ->> 'bis', 10) <> left(a.daten ->> 'von', 10)
                                then '–' || to_char(left(a.daten ->> 'bis', 10)::date, 'DD.MM.') else '' end else '' end,
             'frist', case when coalesce(a.daten ->> 'von', '') ~ '^\d{4}-\d{2}-\d{2}' then left(a.daten ->> 'von', 10) end)), '[]'::jsonb)
      into v_e
      from public.antraege_kv_eintraege a
     where a.typ = 'krank' and coalesce(a.status, 'offen') in ('offen', 'eingereicht');
  end if;
  -- c) Arbeitsunfall : gemeldet, ni traité ni archivé (seulement la date)
  --    Z1 (13.12, décision prudente) : NON recopié — la table des accidents n'est lue que par son déclarant ; idem santé.
  if false and to_regclass('public.arbeitsunfaelle') is not null then
    select v_e || coalesce(jsonb_agg(jsonb_build_object(
             'art', 'arbeitsunfall', 'oa', 'person', 'ref', md5(u.id::text),
             'titel', 'Arbeitsunfall gemeldet · ' || to_char(u.unfall_am at time zone 'Europe/Berlin', 'DD.MM.YYYY'),
             'frist', null)), '[]'::jsonb)
      into v_e
      from public.arbeitsunfaelle u
     where u.archiviert_am is null and (to_jsonb(u) ->> 'bearbeitet_am') is null;
  end if;
  with q as (
    select distinct on (x.id) x.* from (
      select lower('ereignis:' || (e ->> 'art') || ':' || (e ->> 'oa') || ':' || (e ->> 'ref')) id, e ->> 'art' art, e ->> 'oa' oa,
             e ->> 'ref' ref, left(e ->> 'titel', 300) titel, nullif(e ->> 'frist', '')::date frist
        from jsonb_array_elements(v_e) e) x
     order by x.id
  ), ein as (
    insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, daten, frist, schwere, inhaber, geschuetzt)
    select q.id, 'ereignis', q.art, q.art, q.oa, q.ref, q.titel, jsonb_build_object('spiegel', '1'), q.frist,
           case when q.art in ('arbeitsunfall', 'krankmeldung') then 'rot' else 'orange' end,
           public.zwilling_ereignis_profile(q.art), public.zwilling_geschuetzt(q.art)
      from q
    on conflict (id) do update
      set titel = excluded.titel, frist = excluded.frist, letzte_am = now(),
          daten = (z.daten - 'zu') || jsonb_build_object('spiegel', '1'),
          offen = (z.offen or coalesce(z.daten ->> 'zu', '') = 'spiegel'),
          geschlossen_am = case when z.offen or coalesce(z.daten ->> 'zu', '') = 'spiegel' then null else z.geschlossen_am end
      where not v_still or z.letzte_am < now() - interval '10 minutes'
         or (z.titel, z.frist, z.daten, z.offen)
            is distinct from (excluded.titel, excluded.frist, (z.daten - 'zu') || jsonb_build_object('spiegel', '1'),
                              (z.offen or coalesce(z.daten ->> 'zu', '') = 'spiegel'))
    returning z.id)
  -- 1216, clé AN : une ligne inchangée n'est plus réécrite, donc plus rendue par RETURNING ; la liste des vus vient de q
  -- (AUS : chaque ligne de q est insérée ou réécrite, RETURNING rend exactement q — même résultat qu'hier).
  select case when v_still then (select coalesce(array_agg(q.id), '{}'::text[]) from q) else coalesce(array_agg(ein.id), '{}'::text[]) end,
         case when v_still then (select count(*) from q) else count(*) end
    into ids, n from ein;
  update public.zwilling_fakten set offen = false, geschlossen_am = now(), daten = daten || jsonb_build_object('zu', 'spiegel')
   where quelle = 'ereignis' and daten ->> 'spiegel' = '1' and offen and not (id = any (ids));
  return n;
end;
$$;
revoke all on function public.zwilling_ereignisse_spiegeln() from public, anon, authenticated;
grant execute on function public.zwilling_ereignisse_spiegeln() to service_role;

create or replace function public.zwilling_mz_auftraege_spiegeln()
returns int language plpgsql volatile security definer set search_path = '' as $$
declare
  v_tag date;
  v_kat text[];
  v_p text;
  v_h text;
  ids text[] := '{}';
  r record;
  v_still boolean := public.zwilling_echo_still_an();   -- 1216 : clé zwilling:echo_still_1216 (AUS : faux, le corps d'hier)
begin
  if not public.zwilling_q2_mz_an() then return -1; end if;
  v_tag := public.tagesbericht_heute();
  select public.zwilling_zeile_profile(k.profile) into v_kat from public.zwilling_katalog k where k.id = '7459117e5a';
  if v_kat is not null then
    for r in select a.id, a.funktion_id, a.rolle, a.frist, f.name
               from public.tagesbericht_auftraege a
               join public.tagesbericht_funktionen f on f.id = a.funktion_id
              where (a.erstellt_am at time zone 'Europe/Berlin')::date between v_tag - 60 and v_tag
                and not exists (select 1 from public.tagesbericht_auftrag_empfang e
                                 where e.auftrag_id = a.id and e.ereignis = 'uebernommen')
              order by a.erstellt_am, a.id loop
      v_p := public.zwilling_hp_schritt_profil(r.funktion_id, jsonb_build_object('besitzerRolle', r.rolle));
      continue when v_p is null or not (v_p = any (v_kat));
      v_h := left(md5(r.id), 16);
      insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, katalog_id, objekt_art, objekt_ref, titel, daten,
                                               frist, schwere, inhaber, geschuetzt)
      values ('auftrag:' || v_h, 'ereignis', 'tagesbericht_auftrag', 'auftrag_offen', null, null, v_h,
              left('Auftrag an ' || coalesce(nullif(btrim(r.name), ''), 'Funktion'), 300),
              jsonb_build_object('katalog_zeile', '7459117e5a', 'profil', v_p, 'funktion_id', r.funktion_id),
              (r.frist at time zone 'Europe/Berlin')::date, case when r.frist < now() then 'orange' else 'info' end,
              array[v_p], false)
      on conflict (id) do update set titel = excluded.titel, daten = excluded.daten, frist = excluded.frist,
        schwere = excluded.schwere, inhaber = excluded.inhaber, offen = true, geschlossen_am = null, letzte_am = now()
        where not v_still or z.letzte_am < now() - interval '10 minutes'
           or (z.titel, z.daten, z.frist, z.schwere, z.inhaber, z.offen, z.geschlossen_am)
              is distinct from (excluded.titel, excluded.daten, excluded.frist, excluded.schwere, excluded.inhaber, true, null::timestamptz);
      ids := ids || ('auftrag:' || v_h);
    end loop;
  end if;
  update public.zwilling_fakten set offen = false, geschlossen_am = now()
   where quelle = 'ereignis' and herkunft = 'tagesbericht_auftrag' and offen and not (id = any (ids));
  return cardinality(ids);
end;
$$;
revoke all on function public.zwilling_mz_auftraege_spiegeln() from public, anon, authenticated;
grant execute on function public.zwilling_mz_auftraege_spiegeln() to service_role;

create or replace function public.zwilling_echtzeit_melden()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if public.zwilling_echo_still_an() then return null; end if;   -- 1216, clé AN : trg_98_zwilling_echo_* parle, seulement si des lignes ont changé
  if to_regprocedure('realtime.send(jsonb,text,text,boolean)') is null then return null; end if;
  begin
    execute 'select realtime.send($1, $2, $3, true)' using '{}'::jsonb, 'geaendert', 'zwilling';
  exception when others then
    null;   -- le signal est un confort : l'écriture passe toujours
  end;
  return null;
end;
$$;
revoke all on function public.zwilling_echtzeit_melden() from public, anon, authenticated;
comment on function public.zwilling_echtzeit_melden() is
  'Z1 HF1 ligne 11 : apres une ecriture des tables du Zwilling -> realtime.send({}, geaendert, zwilling, prive). Sans contenu, sans effet sur l ecriture.';
