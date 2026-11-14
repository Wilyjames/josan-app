-- =============================================================================
-- D6 (14.11.2026, M2.a2-droits) · « STUNDEN OHNE PERSON » — rattacher une heure à sa
-- personne, PAR L'APP (réponse du propriétaire, 14.11 04:00Z : pas d'outil SQL ;
-- concept OUI M4 04:17Z). INTERRUPTEUR, AUS par défaut.
-- =============================================================================
-- CONSTAT : la personne d'une heure (miroir ist_zeiten.mitarbeiter_id, lu par la paie)
--  est le maId de la CASE de state:ist, sinon celui de la CELLULE du planning
--  (kvs_ist_person, 20261104080000). Une case sans maId dont la cellule n'en a pas
--  non plus n'a personne ; une case sans maId dont la cellule en a un change de
--  personne en silence si le planning est réaffecté plus tard.
--
-- CE QUE FAIT CETTE MIGRATION (additive, rien n'est retiré à personne) :
--  ⓪ DROIT NEUF sonder.ist_person_zuordnen (art sonder, groupe Lohn), standard
--    [master, chefin, lohn] (= administrator, geschaeftsfuehrung, lohn), master
--    inamovible. Semis au PREMIER passage seulement ; ON CONFLICT DO NOTHING.
--  ① public.ist_person_zuordnen(p_version bigint, p_eintraege jsonb) → jsonb :
--    - read_from["zeit:ist_person_zuordnen"] doit valoir « an », sinon 42501 ;
--    - compte connecté, profil actif, hat_recht_fuer(auth.uid(), 'sonder.ist_person_zuordnen'),
--      sinon 42501 ;
--    - p_eintraege : tableau de 1 à 500 objets {key, maId, quelle?} (quelle = 'plan' | 'hand') ;
--    - state:ist relue VERROUILLÉE (FOR UPDATE) ; version <> p_version → 40001, rien n'est écrit ;
--    - pour CHAQUE entrée, refus nommé (tout ou rien, 22023, rien n'est écrit) si : la case est
--      absente, la case porte DÉJÀ un maId (on ne change jamais la personne d'une heure),
--      le maId est inconnu (kv_mitarbeiter_id nul), la CELLULE du plan porte une AUTRE personne
--      (elle gagne toujours : décision M4 14.11), la date de la case est illisible, ou
--      son mois de paie est clos (lohnmonat_geschlossen) ;
--    - UNE écriture de state:ist (compare-and-swap sur la version) : SEULS maId et la marque
--      « zugeordnet: true » sont ajoutés aux cases nommées (les écrivains de l'app gardent le maId
--      d'une case marquée quand sa cellule n'en a pas : zeitbefund/istMaId.js, repository.js) ; le miroir ist_zeiten suit par le déclencheur existant ;
--      les gardes de state:ist (trg_15z, R1) jugent l'écriture comme aujourd'hui ;
--    - log_event('ist_person_zugeordnet', 'app_state', null, {key, maId, quelle, von}) par case,
--      dans la MÊME transaction. Aucun nom, aucune heure dans la trace.
--    REVOKE ALL FROM public, anon ; GRANT EXECUTE TO authenticated.
--  Aucun déclencheur, aucune table neuve, jamais DELETE. Sous AUS, rien ne change : la RPC
--  refuse et l'écran ne montre pas le bouton.
--
-- ROLLBACK :
--   drop function if exists public.ist_person_zuordnen(bigint, jsonb);
--   delete from public.role_permissions where permission = 'sonder.ist_person_zuordnen';
--   delete from public.rechte_katalog where recht = 'sonder.ist_person_zuordnen';
--   (les maId posés restent : chacun désigne la personne choisie, avec sa trace)
-- Fiche : docs/schalter/zeit-ist-person-zuordnen.md
-- Banc : src/__tests__/d6-ist-maid/ist-person-zuordnen-pglite.test.js
-- =============================================================================

-- ⓪ le droit réglable (modèle 20261113432960 sonder.josan_ki)
do $do$
declare
  v_erster boolean := true;
begin
  if to_regclass('public.rechte_katalog') is not null then
    v_erster := not exists (select 1 from public.rechte_katalog where recht = 'sonder.ist_person_zuordnen');
    insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
      ('sonder.ist_person_zuordnen', 'sonder', 'Lohn', 'Stunden ohne Person zuordnen',
       'Ordnet in der Zeiterfassung Stunden, die keiner Person zugeordnet sind, einer Person zu (nur Stunden ohne Person, nicht in einem abgeschlossenen Monat). Wirkt nur, wenn der Schalter „zeit:ist_person_zuordnen“ an ist.',
       array['master', 'chefin', 'lohn']::text[], array['master']::text[])
    on conflict (recht) do nothing;
  end if;
  if v_erster then
    insert into public.role_permissions (rolle, permission) values
      ('administrator',      'sonder.ist_person_zuordnen'),
      ('geschaeftsfuehrung', 'sonder.ist_person_zuordnen'),
      ('lohn',               'sonder.ist_person_zuordnen')
    on conflict do nothing;
  end if;
end
$do$;

-- ① la porte d'écriture
create or replace function public.ist_person_zuordnen(p_version bigint, p_eintraege jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  ich       uuid := auth.uid();
  v_rf      jsonb;
  v_text    text;
  v_vers    bigint;
  v_ist     jsonb;
  e         jsonb;
  v_key     text;
  v_ma      text;
  v_quelle  text;
  v_fall    jsonb;
  m         text[];
  v_datum   date;
  v_fehler  text[] := array[]::text[];
  v_gesetzt jsonb := '[]'::jsonb;
  v_zelle   uuid;
  g         jsonb;
begin
  select c.value into v_rf from public.app_config c where c.key = 'read_from';
  if v_rf is null or jsonb_typeof(v_rf) <> 'object' or coalesce(v_rf ->> 'zeit:ist_person_zuordnen', '') <> 'an' then
    raise exception 'zeit:ist_person_zuordnen ist aus' using errcode = '42501';
  end if;
  if ich is null
     or not exists (select 1 from public.profiles p where p.id = ich and coalesce(p.aktiv, true))
     or not coalesce(public.hat_recht_fuer(ich, 'sonder.ist_person_zuordnen'), false) then
    raise exception 'Keine Berechtigung — Stunden ohne Person zuordnen (sonder.ist_person_zuordnen)' using errcode = '42501';
  end if;
  if p_version is null or p_eintraege is null or jsonb_typeof(p_eintraege) <> 'array'
     or jsonb_array_length(p_eintraege) = 0 or jsonb_array_length(p_eintraege) > 500 then
    raise exception 'ist_person_zuordnen : Version und 1 bis 500 Einträge nötig' using errcode = '22023';
  end if;

  select s.value, s.version into v_text, v_vers from public.app_state s where s.key = 'state:ist' for update;
  if v_text is null then
    raise exception 'ist_person_zuordnen : state:ist fehlt — nichts wurde geschrieben' using errcode = '22023';
  end if;
  if v_vers <> p_version then
    raise exception 'IST_INZWISCHEN_GEAENDERT : die Stunden wurden inzwischen geändert (Version %, erwartet %) — bitte neu laden. Nichts wurde geschrieben.', v_vers, p_version
      using errcode = '40001';
  end if;
  begin
    v_ist := v_text::jsonb;
  exception when others then
    raise exception 'ist_person_zuordnen : state:ist ist nicht lesbar — nichts wurde geschrieben' using errcode = '22023';
  end;
  if jsonb_typeof(v_ist) <> 'object' then
    raise exception 'ist_person_zuordnen : state:ist ist kein Objekt — nichts wurde geschrieben' using errcode = '22023';
  end if;

  for e in select x from jsonb_array_elements(p_eintraege) x loop
    v_key := case when jsonb_typeof(e) = 'object' then nullif(btrim(coalesce(e ->> 'key', '')), '') end;
    v_ma := case when jsonb_typeof(e) = 'object' then nullif(btrim(coalesce(e ->> 'maId', '')), '') end;
    v_quelle := case when jsonb_typeof(e) = 'object' and e ->> 'quelle' = 'plan' then 'plan' else 'hand' end;
    v_fall := case when v_key is not null then v_ist -> v_key end;
    if v_key is null or v_fall is null or jsonb_typeof(v_fall) <> 'object' then
      v_fehler := v_fehler || (coalesce(v_key, '?') || ' : fall_fehlt');
      continue;
    end if;
    if nullif(btrim(coalesce(v_fall ->> 'maId', '')), '') is not null then
      v_fehler := v_fehler || (v_key || ' : hat_schon_person');
      continue;
    end if;
    if v_ma is null or public.kv_mitarbeiter_id(v_ma) is null then
      v_fehler := v_fehler || (v_key || ' : person_unbekannt');
      continue;
    end if;
    -- la cellule du plan qui porte DÉJÀ une autre personne gagne (décision M4 14.11 04:43Z) :
    -- refus nommé, la ligne reste à l'écran avec le conflit (même lecture que le miroir, kvs_ist_person)
    v_zelle := (public.kvs_ist_person(v_key, v_fall - 'maId')).mid;
    if v_zelle is not null and v_zelle is distinct from public.kv_mitarbeiter_id(v_ma) then
      v_fehler := v_fehler || (v_key || ' : zelle_hat_andere_person');
      continue;
    end if;
    m := regexp_match(v_key, '^(.*)_(\d+)_(\d+)_(\d+)$');
    v_datum := case when m is not null and m[3]::int between 0 and 6 then public.plan_montag_aus_tag(m[1]) + m[3]::int end;
    if v_datum is null then
      v_fehler := v_fehler || (v_key || ' : datum_unbekannt');
      continue;
    end if;
    if public.lohnmonat_geschlossen(to_char(v_datum, 'YYYY-MM'), '') then
      v_fehler := v_fehler || (v_key || ' : monat_geschlossen');
      continue;
    end if;
    v_ist := jsonb_set(v_ist, array[v_key], v_fall || jsonb_build_object('maId', v_ma, 'zugeordnet', true));
    v_gesetzt := v_gesetzt || jsonb_build_array(jsonb_build_object('key', v_key, 'maId', v_ma, 'quelle', v_quelle));
  end loop;

  if cardinality(v_fehler) > 0 then
    raise exception 'ist_person_zuordnen : % Eintrag/Einträge abgelehnt — nichts wurde geschrieben : %', cardinality(v_fehler), array_to_string(v_fehler, ' ; ')
      using errcode = '22023';
  end if;

  update public.app_state s
     set value = v_ist::text, version = v_vers + 1, updated_at = now()
   where s.key = 'state:ist' and s.version = v_vers;
  if not found then
    raise exception 'IST_INZWISCHEN_GEAENDERT : nichts wurde geschrieben' using errcode = '40001';
  end if;

  for g in select x from jsonb_array_elements(v_gesetzt) x loop
    perform public.log_event('ist_person_zugeordnet', 'app_state', null,
      jsonb_build_object('key', g ->> 'key', 'maId', g ->> 'maId', 'quelle', g ->> 'quelle', 'von', ich));
  end loop;
  return jsonb_build_object('ok', true, 'version', v_vers + 1, 'zugeordnet', jsonb_array_length(v_gesetzt));
end $$;
revoke all on function public.ist_person_zuordnen(bigint, jsonb) from public, anon;
grant execute on function public.ist_person_zuordnen(bigint, jsonb) to authenticated;

comment on function public.ist_person_zuordnen(bigint, jsonb) is
  'D6 (14.11.2026) : Stunden ohne Person — pose le maId sur des cases de state:ist qui n''en ont pas, seulement si read_from[zeit:ist_person_zuordnen] = an et avec sonder.ist_person_zuordnen ; jamais sur une case qui a déjà un maId ni dans un mois clos ; tout ou rien ; journalisé (ist_person_zugeordnet).';
