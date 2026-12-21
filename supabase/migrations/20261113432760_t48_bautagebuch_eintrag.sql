-- =============================================================================
-- 20261112418470 · T48 (file commune, priorité haute, validé par le propriétaire 12.11 07:45Z)
-- BAUTAGEBUCH DE CHANTIER — le Sakra écrit le jour de SA Baustelle ; l'Einsatzleitung complète
-- et libère, élément par élément, ce qui part chez l'Auftraggeber. — M1.ba-15.
-- =============================================================================
-- BEFUND (prod @ed6b4c7ad0, constat M1.ba-04 docs/BA04-TL-TAG-1112) : rien de ce que le chantier
-- VOIT n'a de place. grep Wetter|Behinderung|Leistungsstand = 0 hors démo ; le Bautagebuch
-- (dokumentation/buecher/einsatzleitung.js:173) est une chronique DÉRIVÉE du plan.
--
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée existante touchée) :
--  ① la table public.bautagebuch_eintraege : une entrée par Baustelle et par jour. RLS ACTIVÉE,
--    AUCUNE policy, tout REVOKÉ : seules les RPC SECURITY DEFINER ci-dessous la lisent ou l'écrivent.
--    Jamais de DELETE : `archiviert_am`. Sa classe dans tabellen_klassen est posée ICI.
--  ② l'interrupteur read_from["doku:bautagebuch"] = "an" ; ABSENT = AUS : toute RPC refuse (42501).
--  ③ QUI : (a) le Sakra de CETTE Schicht — la règle existante app_state_ma_sakra_der_schicht
--    (EXT-20, la même que pour les Ist-Zeiten) ; (b) le bureau qui tient déjà le droit EXISTANT
--    baustellen.write (Administrator, Geschäftsführung, Einsatzleitung, Einsatzplaner, Teamleiter).
--    AUCUN droit neuf, AUCUN droit retiré.
--  ④ LA BAUSTELLE EST LUE PAR LE SERVEUR dans la semaine du plan (titre du jour du bloc), jamais
--    prise du client : un Sakra ne peut pas écrire le chantier d'un autre en changeant un nom.
--  ⑤ correction = l'ancienne valeur est gardée (korrekturen), jamais d'écrasement silencieux
--    (comme zeitbefund.korrigieren). Un élément dont le contenu change PERD sa libération : le
--    bureau a libéré l'ancien texte, pas le nouveau.
--  ⑥ RPC :
--    · bautagebuch_schreiben(id, week, bi, d, eintrag)   Sakra de la Schicht ou bureau
--    · bautagebuch_schicht_lesen(week, bi, d)             Sakra de la Schicht ou bureau
--    · bautagebuch_liste(von, bis)                        bureau
--    · bautagebuch_freigeben(id, schluessel, frei)        bureau
--
-- ROLLBACK (rejouable) : enlever le schalter (read_from - 'doku:bautagebuch') suffit à tout éteindre.
--   Complet : drop function if exists public.bautagebuch_schreiben(uuid, text, int, int, jsonb),
--     public.bautagebuch_schicht_lesen(text, int, int), public.bautagebuch_liste(date, date),
--     public.bautagebuch_freigeben(uuid, text, boolean), public.bautagebuch_an(),
--     public.bautagebuch_wer(text, int, int), public.bautagebuch_ort(text, int, int),
--     public.bautagebuch_elemente(jsonb), public.bautagebuch_pruefen(jsonb);
--   (la table et sa classe restent : on archive, on ne supprime pas.)
-- Fiche : docs/schalter/doku-bautagebuch.md
-- Bancs : src/modules/bautagebuch/__tests__/t48-bautagebuch-pglite.test.js
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create table if not exists public.bautagebuch_eintraege (
  id                   uuid primary key,
  baustelle            text not null check (length(btrim(baustelle)) between 1 and 200),
  baustelle_schluessel text not null,
  tag                  date not null,
  week_tag             text not null check (length(week_tag) between 1 and 40),
  block                int  not null check (block between 0 and 999),
  tag_index            int  not null check (tag_index between 0 and 6),
  wetter               text,
  temperatur           numeric(4,1),
  leistung             text,
  behinderungen        jsonb not null default '[]'::jsonb,
  maengel              jsonb not null default '[]'::jsonb,
  fotos                jsonb not null default '[]'::jsonb,
  personal             jsonb not null default '[]'::jsonb,
  freigaben            jsonb not null default '[]'::jsonb,
  verfasser_profil     uuid not null,
  verfasser_name       text,
  verfasser_rolle      text not null check (verfasser_rolle in ('sakra', 'buero')),
  erstellt_am          timestamptz not null default now(),
  geaendert_profil     uuid,
  geaendert_am         timestamptz not null default now(),
  korrekturen          jsonb not null default '[]'::jsonb,
  archiviert_am        timestamptz
);
create unique index if not exists bautagebuch_eintraege_tag_uidx
  on public.bautagebuch_eintraege (baustelle_schluessel, tag) where archiviert_am is null;
create index if not exists bautagebuch_eintraege_tag_idx on public.bautagebuch_eintraege (tag);
comment on table public.bautagebuch_eintraege is
  'T48 (12.11.2026) : Bautagebuch der Baustelle — je Baustelle und Tag Wetter, Leistung, Behinderungen, Mängel, Fotos, Personal. Vom Sakra der Schicht geschrieben, von der Einsatzleitung ergänzt und je Element für den Auftraggeber freigegeben. Nur über RPC. Nie löschen, archivieren.';
alter table public.bautagebuch_eintraege enable row level security;
revoke all on public.bautagebuch_eintraege from public, anon, authenticated;
grant all on public.bautagebuch_eintraege to service_role;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('bautagebuch_eintraege', 'betrieb',
   'T48 (12.11.2026) : Bautagebuch der Baustelle, je Tag vom Sakra geschrieben. Saisie du quotidien : part avec la sortie d usine.',
   null, 0)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- ② ---------------------------------------------------------------------------
create or replace function public.bautagebuch_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'doku:bautagebuch' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
comment on function public.bautagebuch_an() is
  'T48 : read_from["doku:bautagebuch"] = "an". Absent = AUS : jede Bautagebuch-RPC lehnt ab.';
revoke all on function public.bautagebuch_an() from public, anon;
grant execute on function public.bautagebuch_an() to authenticated, service_role;

-- ④ la Schicht (semaine, bloc, jour) → la Baustelle et le jour, LUS DANS LE PLAN.
create or replace function public.bautagebuch_ort(p_week text, p_bi int, p_d int)
returns table (baustelle text, tag date)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_w jsonb;
  v_t jsonb;
  v_bs text;
begin
  if p_week is null or p_bi is null or p_d is null or p_d < 0 or p_d > 6 or p_bi < 0 then
    raise exception 'Eingabe ungültig — keine Schicht' using errcode = '22023';
  end if;
  select public.app_state_ma_json(s.value) into v_w from public.app_state s where s.key = 'plan:week:' || p_week;
  if v_w is null or jsonb_typeof(v_w -> 'blocks') <> 'array' or jsonb_typeof(v_w -> 'blocks' -> p_bi) <> 'object' then
    raise exception 'Diese Schicht gibt es im Plan nicht' using errcode = '22023';
  end if;
  v_t := v_w -> 'blocks' -> p_bi -> 't';
  if jsonb_typeof(v_t) = 'array' then
    v_bs := nullif(btrim(coalesce(v_t ->> p_d, '')), '');
    if v_bs is null then
      select nullif(btrim(x.v), '') into v_bs from jsonb_array_elements_text(v_t) with ordinality x(v, nr)
       where btrim(x.v) <> '' order by x.nr limit 1;
    end if;
  end if;
  if v_bs is null then
    raise exception 'Diese Schicht hat keine Baustelle im Plan' using errcode = '22023';
  end if;
  if nullif(v_w ->> 'monday', '') is null then
    raise exception 'Diese Woche hat kein Datum im Plan' using errcode = '22023';
  end if;
  baustelle := v_bs;
  tag := ((v_w ->> 'monday')::timestamptz at time zone 'Europe/Berlin')::date + p_d;
  return next;
end;
$$;
revoke execute on function public.bautagebuch_ort(text, int, int) from public, anon, authenticated;
grant execute on function public.bautagebuch_ort(text, int, int) to service_role;

-- ③ qui appelle, pour CETTE Schicht : 'sakra', 'buero', ou 42501.
create or replace function public.bautagebuch_wer(p_week text, p_bi int, p_d int)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  p public.profiles;
begin
  if not public.bautagebuch_an() then
    raise exception 'Bautagebuch ist ausgeschaltet' using errcode = '42501';
  end if;
  if ich is null then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if public.hat_recht_fuer(ich, 'baustellen.write') then return 'buero'; end if;
  select * into p from public.profiles x where x.id = ich;
  if found and public.team_ma_konto(ich) and p_week is not null
     and public.app_state_ma_sakra_der_schicht(p_week, p_bi, p_d,
           nullif(btrim(coalesce(p.mitarbeiter_id, '')), ''), public.app_state_ma_namensschluessel(p.name)) then
    return 'sakra';
  end if;
  raise exception 'Keine Berechtigung — das Bautagebuch schreibt der Sakra dieser Schicht oder die Einsatzleitung'
    using errcode = '42501';
end;
$$;
revoke execute on function public.bautagebuch_wer(text, int, int) from public, anon, authenticated;
grant execute on function public.bautagebuch_wer(text, int, int) to service_role;

-- La forme d'une entrée (les mots du serveur sont ceux de l'écran, logic.js#eintragFehler).
create or replace function public.bautagebuch_pruefen(p jsonb)
returns void
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_x jsonb;
  v_ids text[];
begin
  if p is null or jsonb_typeof(p) <> 'object' then
    raise exception 'Eingabe ungültig — kein Eintrag' using errcode = '22023';
  end if;
  if p ? 'wetter' and jsonb_typeof(p -> 'wetter') <> 'null'
     and (p ->> 'wetter') not in ('sonnig', 'bewölkt', 'Regen', 'Schnee', 'Frost', 'Sturm') then
    raise exception 'Wetter: bitte aus der Liste wählen' using errcode = '22023';
  end if;
  if p ? 'temperatur' and jsonb_typeof(p -> 'temperatur') <> 'null'
     and (jsonb_typeof(p -> 'temperatur') <> 'number' or (p ->> 'temperatur')::numeric not between -40 and 60) then
    raise exception 'Temperatur: eine Zahl zwischen -40 und 60 °C' using errcode = '22023';
  end if;
  if length(coalesce(p ->> 'leistung', '')) > 4000 then
    raise exception 'Leistung: höchstens 4000 Zeichen' using errcode = '22023';
  end if;
  if p ? 'behinderungen' then
    if jsonb_typeof(p -> 'behinderungen') <> 'array' or jsonb_array_length(p -> 'behinderungen') > 20 then
      raise exception 'Behinderungen: höchstens 20' using errcode = '22023';
    end if;
    for v_x in select * from jsonb_array_elements(p -> 'behinderungen') loop
      if nullif(btrim(coalesce(v_x ->> 'id', '')), '') is null or length(v_x ->> 'id') > 64
         or coalesce(v_x ->> 'art', '') not in ('zug_verspaetet', 'sperrpause_verkuerzt', 'material_fehlt', 'wetter', 'sonstiges')
         or length(coalesce(v_x ->> 'text', '')) > 1000 then
        raise exception 'Behinderung: Art aus der Liste wählen, Text höchstens 1000 Zeichen' using errcode = '22023';
      end if;
      if v_x ->> 'art' = 'sonstiges' and nullif(btrim(coalesce(v_x ->> 'text', '')), '') is null then
        raise exception 'Behinderung „Sonstiges“: bitte kurz beschreiben' using errcode = '22023';
      end if;
    end loop;
  end if;
  if p ? 'maengel' then
    if jsonb_typeof(p -> 'maengel') <> 'array' or jsonb_array_length(p -> 'maengel') > 20 then
      raise exception 'Mängel: höchstens 20' using errcode = '22023';
    end if;
    for v_x in select * from jsonb_array_elements(p -> 'maengel') loop
      if nullif(btrim(coalesce(v_x ->> 'id', '')), '') is null or length(v_x ->> 'id') > 64
         or nullif(btrim(coalesce(v_x ->> 'text', '')), '') is null or length(v_x ->> 'text') > 1000 then
        raise exception 'Mangel: bitte kurz beschreiben (höchstens 1000 Zeichen)' using errcode = '22023';
      end if;
    end loop;
  end if;
  if p ? 'fotos' then
    if jsonb_typeof(p -> 'fotos') <> 'array' or jsonb_array_length(p -> 'fotos') > 12 then
      raise exception 'Fotos: höchstens 12 je Tag' using errcode = '22023';
    end if;
    for v_x in select * from jsonb_array_elements(p -> 'fotos') loop
      if nullif(btrim(coalesce(v_x ->> 'id', '')), '') is null or length(v_x ->> 'id') > 64
         or nullif(btrim(coalesce(v_x ->> 'datei', '')), '') is null or length(v_x ->> 'datei') > 200
         or length(coalesce(v_x ->> 'name', '')) > 200 then
        raise exception 'Foto: ungültige Datei' using errcode = '22023';
      end if;
    end loop;
  end if;
  if p ? 'personal' then
    if jsonb_typeof(p -> 'personal') <> 'array' or jsonb_array_length(p -> 'personal') > 60 then
      raise exception 'Personal: höchstens 60 Personen' using errcode = '22023';
    end if;
    for v_x in select * from jsonb_array_elements(p -> 'personal') loop
      if nullif(btrim(coalesce(v_x ->> 'name', '')), '') is null or length(v_x ->> 'name') > 120
         or length(coalesce(v_x ->> 'funktion', '')) > 40 then
        raise exception 'Personal: jeder Eintrag braucht einen Namen' using errcode = '22023';
      end if;
    end loop;
  end if;
  -- un id d'élément ne sert qu'une fois dans son entrée (la libération se fait par id)
  select array_agg(i) into v_ids from (
    select j ->> 'id' i from jsonb_array_elements(coalesce(p -> 'behinderungen', '[]'::jsonb)) j
    union all select j ->> 'id' from jsonb_array_elements(coalesce(p -> 'maengel', '[]'::jsonb)) j
    union all select j ->> 'id' from jsonb_array_elements(coalesce(p -> 'fotos', '[]'::jsonb)) j) s;
  if coalesce(array_length(v_ids, 1), 0) <> (select count(distinct u) from unnest(coalesce(v_ids, '{}'::text[])) u) then
    raise exception 'Eingabe ungültig — doppelte Element-Id' using errcode = '22023';
  end if;
end;
$$;
revoke execute on function public.bautagebuch_pruefen(jsonb) from public, anon, authenticated;
grant execute on function public.bautagebuch_pruefen(jsonb) to service_role;

-- Les éléments libérables d'une entrée : clef → contenu. La libération suit le CONTENU.
create or replace function public.bautagebuch_elemente(e jsonb)
returns table (schluessel text, inhalt jsonb)
language sql
immutable
set search_path = ''
as $$
  select 'wetter', jsonb_build_object('wetter', e -> 'wetter', 'temperatur', e -> 'temperatur')
   where coalesce(e ->> 'wetter', e ->> 'temperatur') is not null
  union all
  select 'leistung', e -> 'leistung' where nullif(btrim(coalesce(e ->> 'leistung', '')), '') is not null
  union all
  select 'personal', e -> 'personal' where jsonb_typeof(e -> 'personal') = 'array' and jsonb_array_length(e -> 'personal') > 0
  union all
  select 'behinderung:' || (x ->> 'id'), x from jsonb_array_elements(coalesce(e -> 'behinderungen', '[]'::jsonb)) x
  union all
  select 'mangel:' || (x ->> 'id'), x from jsonb_array_elements(coalesce(e -> 'maengel', '[]'::jsonb)) x
  union all
  select 'foto:' || (x ->> 'id'), x from jsonb_array_elements(coalesce(e -> 'fotos', '[]'::jsonb)) x;
$$;
revoke execute on function public.bautagebuch_elemente(jsonb) from public, anon, authenticated;
grant execute on function public.bautagebuch_elemente(jsonb) to service_role;

-- ⑥ ---------------------------------------------------------------------------
create or replace function public.bautagebuch_schreiben(p_id uuid, p_week text, p_bi int, p_d int, p_eintrag jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_rolle text;
  v_ort record;
  v_name text;
  alt public.bautagebuch_eintraege;
  neu public.bautagebuch_eintraege;
  v_alt jsonb;
  v_neu jsonb;
  v_korr jsonb := '[]'::jsonb;
  v_frei jsonb;
  v_neue_beh jsonb;
  f text;
begin
  v_rolle := public.bautagebuch_wer(p_week, p_bi, p_d);
  if p_id is null then raise exception 'Eingabe ungültig — keine Eintrags-Id' using errcode = '22023'; end if;
  perform public.bautagebuch_pruefen(p_eintrag);
  select * into v_ort from public.bautagebuch_ort(p_week, p_bi, p_d);
  select x.name into v_name from public.profiles x where x.id = auth.uid();

  select * into alt from public.bautagebuch_eintraege a
   where a.archiviert_am is null and a.baustelle_schluessel = public.app_state_ma_namensschluessel(v_ort.baustelle)
     and a.tag = v_ort.tag
   for update;
  if not found then
    -- un id déjà pris par une AUTRE Baustelle ou un autre jour : refus, jamais un écrasement
    if exists (select 1 from public.bautagebuch_eintraege a where a.id = p_id) then
      raise exception 'Eingabe ungültig — diese Eintrags-Id gehört zu einem anderen Tag' using errcode = '22023';
    end if;
    insert into public.bautagebuch_eintraege (id, baustelle, baustelle_schluessel, tag, week_tag, block, tag_index,
      wetter, temperatur, leistung, behinderungen, maengel, fotos, personal,
      verfasser_profil, verfasser_name, verfasser_rolle, geaendert_profil)
    values (p_id, v_ort.baustelle, public.app_state_ma_namensschluessel(v_ort.baustelle), v_ort.tag, p_week, p_bi, p_d,
      nullif(p_eintrag ->> 'wetter', ''), (p_eintrag ->> 'temperatur')::numeric, nullif(btrim(coalesce(p_eintrag ->> 'leistung', '')), ''),
      coalesce(p_eintrag -> 'behinderungen', '[]'::jsonb), coalesce(p_eintrag -> 'maengel', '[]'::jsonb),
      coalesce(p_eintrag -> 'fotos', '[]'::jsonb), coalesce(p_eintrag -> 'personal', '[]'::jsonb),
      auth.uid(), v_name, v_rolle, auth.uid())
    returning * into neu;
    return to_jsonb(neu) || jsonb_build_object('neue_behinderungen', neu.behinderungen, 'neu', true);
  end if;

  -- L'entrée du jour existe (le Sakra et la Einsatzleitung écrivent LA MÊME) : chaque champ envoyé
  -- remplace le sien, l'ancienne valeur part dans `korrekturen`. Un champ absent reste tel quel.
  v_alt := to_jsonb(alt);
  v_neu := v_alt;
  foreach f in array array['wetter', 'temperatur', 'leistung', 'behinderungen', 'maengel', 'fotos', 'personal'] loop
    if p_eintrag ? f then
      v_neu := jsonb_set(v_neu, array[f],
        case when f in ('behinderungen', 'maengel', 'fotos', 'personal') then coalesce(nullif(p_eintrag -> f, 'null'::jsonb), '[]'::jsonb)
             when f = 'leistung' then coalesce(to_jsonb(nullif(btrim(coalesce(p_eintrag ->> f, '')), '')), 'null'::jsonb)
             when f = 'wetter' then coalesce(to_jsonb(nullif(p_eintrag ->> f, '')), 'null'::jsonb)
             else coalesce(p_eintrag -> f, 'null'::jsonb) end);
      if (v_neu -> f) is distinct from (v_alt -> f) then
        v_korr := v_korr || jsonb_build_object('feld', f, 'vorher', v_alt -> f, 'nachher', v_neu -> f,
                                              'wer', v_name, 'rolle', v_rolle, 'am', now());
      end if;
    end if;
  end loop;
  if jsonb_array_length(v_korr) = 0 then
    return v_alt || jsonb_build_object('neue_behinderungen', '[]'::jsonb, 'neu', false, 'schon', true);   -- le même envoi rejoué
  end if;
  -- la libération ne survit qu'à un contenu inchangé
  select coalesce(jsonb_agg(k), '[]'::jsonb) into v_frei
    from jsonb_array_elements_text(alt.freigaben) k
   where exists (select 1 from public.bautagebuch_elemente(v_alt) a join public.bautagebuch_elemente(v_neu) b
                   on a.schluessel = b.schluessel and a.inhalt = b.inhalt where a.schluessel = k);
  select coalesce(jsonb_agg(x), '[]'::jsonb) into v_neue_beh
    from jsonb_array_elements(v_neu -> 'behinderungen') x
   where not exists (select 1 from jsonb_array_elements(alt.behinderungen) y where y ->> 'id' = x ->> 'id');
  update public.bautagebuch_eintraege a set
    wetter = v_neu ->> 'wetter', temperatur = (v_neu ->> 'temperatur')::numeric, leistung = v_neu ->> 'leistung',
    behinderungen = v_neu -> 'behinderungen', maengel = v_neu -> 'maengel', fotos = v_neu -> 'fotos',
    personal = v_neu -> 'personal', freigaben = v_frei, korrekturen = a.korrekturen || v_korr,
    geaendert_profil = auth.uid(), geaendert_am = now()
   where a.id = alt.id
  returning * into neu;
  return to_jsonb(neu) || jsonb_build_object('neue_behinderungen', v_neue_beh, 'neu', false);
end;
$$;
revoke execute on function public.bautagebuch_schreiben(uuid, text, int, int, jsonb) from public, anon;
grant execute on function public.bautagebuch_schreiben(uuid, text, int, int, jsonb) to authenticated, service_role;

create or replace function public.bautagebuch_schicht_lesen(p_week text, p_bi int, p_d int)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_ort record;
begin
  perform public.bautagebuch_wer(p_week, p_bi, p_d);
  select * into v_ort from public.bautagebuch_ort(p_week, p_bi, p_d);
  return (select to_jsonb(a) from public.bautagebuch_eintraege a
           where a.archiviert_am is null and a.tag = v_ort.tag
             and a.baustelle_schluessel = public.app_state_ma_namensschluessel(v_ort.baustelle));
end;
$$;
revoke execute on function public.bautagebuch_schicht_lesen(text, int, int) from public, anon;
grant execute on function public.bautagebuch_schicht_lesen(text, int, int) to authenticated, service_role;

create or replace function public.bautagebuch_liste(p_von date, p_bis date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if public.bautagebuch_wer(null, null, null) <> 'buero' then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if p_von is null or p_bis is null or p_bis < p_von or p_bis - p_von > 400 then
    raise exception 'Zeitraum ungültig (höchstens 400 Tage)' using errcode = '22023';
  end if;
  return coalesce((select jsonb_agg(to_jsonb(a) order by a.tag, a.baustelle)
                     from public.bautagebuch_eintraege a
                    where a.archiviert_am is null and a.tag between p_von and p_bis), '[]'::jsonb);
end;
$$;
revoke execute on function public.bautagebuch_liste(date, date) from public, anon;
grant execute on function public.bautagebuch_liste(date, date) to authenticated, service_role;

create or replace function public.bautagebuch_freigeben(p_id uuid, p_schluessel text, p_frei boolean)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  alt public.bautagebuch_eintraege;
  neu public.bautagebuch_eintraege;
  v_frei jsonb;
  v_name text;
begin
  if public.bautagebuch_wer(null, null, null) <> 'buero' then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if p_frei is null then raise exception 'Eingabe ungültig' using errcode = '22023'; end if;
  select * into alt from public.bautagebuch_eintraege a where a.id = p_id and a.archiviert_am is null for update;
  if not found then raise exception 'Diesen Bautagebuch-Eintrag gibt es nicht' using errcode = '22023'; end if;
  if not exists (select 1 from public.bautagebuch_elemente(to_jsonb(alt)) e where e.schluessel = p_schluessel) then
    raise exception 'Dieses Element gibt es im Eintrag nicht' using errcode = '22023';
  end if;
  if (alt.freigaben ? p_schluessel) = p_frei then return to_jsonb(alt); end if;   -- déjà ainsi
  select x.name into v_name from public.profiles x where x.id = auth.uid();
  v_frei := case when p_frei then alt.freigaben || to_jsonb(p_schluessel) else alt.freigaben - p_schluessel end;
  update public.bautagebuch_eintraege a set freigaben = v_frei,
    korrekturen = a.korrekturen || jsonb_build_object('feld', 'freigabe', 'element', p_schluessel, 'nachher', p_frei,
                                                     'wer', v_name, 'rolle', 'buero', 'am', now())
   where a.id = alt.id
  returning * into neu;
  return to_jsonb(neu);
end;
$$;
revoke execute on function public.bautagebuch_freigeben(uuid, text, boolean) from public, anon;
grant execute on function public.bautagebuch_freigeben(uuid, text, boolean) to authenticated, service_role;
