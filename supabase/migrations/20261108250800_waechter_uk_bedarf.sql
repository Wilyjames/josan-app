-- =============================================================================
-- LAUF 4 · B.k5 · lot ma-heute-srv — LE SERVEUR SAIT MENER LA CLOCHE
-- « Unterkunft-Bedarf offen » (famille uk-bedarf) ; 08.11.2026, décision de B
-- (après la mesure de taille), à la suite de 250500 (ks-beleg-mahnung).
-- =============================================================================
-- LE TROU (constat du tick, 08.11) : la cloche ne naît que si un profil
-- Unterkunft/Einsatzleitung a l'écran OUVERT (UnterkunftWaechter.jsx). Personne
-- au poste : aucun avis quand des gens planifiés loin de chez eux n'ont pas de lit.
--
-- CE QUE FAIT CETTE MIGRATION :
--  ① public._uk_bedarf_soll(p_wochen, p_sd, p_zuordnungen, p_regeln, p_heute) :
--    la RÈGLE, traduite de unterkunft/glocken.js#bedarfGlocken et de ce qu'elle
--    appelle — planEintraegeAb (semaines DÉPLIÉES comme woche.js#unpackWeek :
--    t = titres, d[·][6] = statut du jour, p[·][·][1|2] = gemeldet|abgerechnet),
--    niemandVorOrt (Storniert, Ausfallschicht…), gleicherName (clean + minuscules),
--    baustellenAdresse (clé exacte, sinon nom normalisé NFD sans accents),
--    logic.js#bedarfJeBaustelle / maBedarfStufe (geo.js#naehe : même PLZ = nah,
--    mêmes deux chiffres = mittel, sinon fern ; sans PLZ, même Ort = nah), et
--    bedarfAbStufe de state:unterkunft_regeln. Les nombres suivent le JS
--    (float8 : « +z.geplant || 0 », String(n)). Même identifiant
--    (uk-bedarf:<drole>:<slugig(baustelle)>), même titre, même texte, mêmes
--    lecteurs (dispo:unterkunft, dispo:einsatzleiter), même ziel ; « warnung »
--    devient « info », comme glocke_senden. Fonction PURE (immutable).
--    Ce que la cloche ne lit pas (« frei », unterkunftStatus) n'est pas porté.
--  ② public.uk_bedarf_fuehren() : lit le plan BORNÉ aux semaines à venir
--    (plan:index, puis plan:week:<tag> ; une semaine dont le lundi est lisible
--    et finie avant aujourd'hui (Berlin) n'est pas lue — le navigateur en jette
--    déjà chaque jour ; une semaine sans lundi lisible est gardée, comme le JS),
--    app:stammdaten, state:unterkunft_zuordnungen, state:unterkunft_regeln ;
--    écrit les cloches (upsert sur (empfaenger_id, quelle_id), comme
--    glocke_senden) et RETIRE celles qui ne sont plus dues (zurueckgezogen_am,
--    comme raeumeAuf : jamais de DELETE). Rend {gesetzt, zurueckgezogen, wochen}.
--    Les clés demo: (demo:plan:*, demo:app:stammdaten…) ne sont PAS lues : le
--    tick mène la Production, jamais le monde de démonstration.
--  ③ waechter_uhr_ticken() : le corps de 20261108250500 à l'identique, plus un
--    cinquième bloc qui appelle ② SEULEMENT si 'uk-bedarf' figure dans
--    waechter_uhr.uebernommen (le navigateur se tait exactement à cette
--    condition, serverFuehrt) : jamais deux porteurs.
--  ④ le CHECK waechter_uhr_nur_gefuehrte (250500) est ÉLARGI à cette famille :
--    uebernommen <@ ['ks-beleg-mahnung', 'uk-bedarf']. uk-leerstand et
--    uk-freigabe restent interdites (« aucune famille sans meneur »).
-- CE QU'ELLE NE FAIT PAS : ni aktiv ni uebernommen ; la passation reste au
--  Deploy. Jusque-là, ③ est INERTE. Aucun fichier client.
-- LIMITE CONNUE (dite, non devinée) : baustellenAdresse, quand la clé exacte
--  manque et que DEUX clés du carnet se normalisent pareil avec deux adresses
--  différentes, prend la première dans l'ordre d'insertion de l'objet JS ; jsonb
--  ne garde pas cet ordre — le serveur prend la première dans l'ordre jsonb.
-- DROITS : tout SECURITY DEFINER, search_path '' ; exécutable par PERSONNE
--  (revoke public, anon, authenticated, service_role). Aucun droit neuf.
--
-- DELTA C.rel-trig (jzqg) : une clé PRÉSENTE dont le JSON est illisible (plan:index,
--   une plan:week:* à venir, state:unterkunft_zuordnungen, state:unterkunft_regeln)
--   fait sortir avec { fehler } AVANT la règle et le retrait, comme app:stammdaten ;
--   une clé ABSENTE reste « rien ».
-- Banc : src/__tests__/ma-heute-srv/uk-bedarf-server-pglite.test.js
--  (UKB_MUTANT=1 règle fern/mittel ; =2 retrait ôté ; =3 CHECK ôté).
--
-- ROLLBACK (rejouable) : waechter_uhr_ticken() de 20261108250500 (create or
--   replace) ; le CHECK de 250500 (drop/add waechter_uhr_nur_gefuehrte avec
--   ['ks-beleg-mahnung']) ; drop function public.uk_bedarf_fuehren(),
--   public._uk_bedarf_soll(jsonb, jsonb, jsonb, jsonb, date) et les aides _uk_js_*.
-- =============================================================================

-- ------------------------------------------------------------
-- Les aides : la sémantique JS, pas une autre
-- ------------------------------------------------------------
-- format.js#clean : String(x ?? "").replace(/\s+/g, " ").trim() — \s de JS, exactement
create or replace function public._uk_js_clean(p text)
returns text language sql immutable set search_path = '' as $$
  select regexp_replace(
           regexp_replace(coalesce(p, ''), '[\t\n\u000b\f\r    -     　﻿]+', ' ', 'g'),
           '^ | $', '', 'g');
$$;

-- la valeur JS « truthy » vue comme texte : null/false/0/""/NaN → '' ; string → elle-même ; number → String(n) ; true → 'true'
create or replace function public._uk_js_text(p jsonb)
returns text language sql immutable set search_path = '' as $$
  select case jsonb_typeof(p)
           when 'string' then p #>> '{}'
           when 'number' then case when (p #>> '{}')::float8 = 0 then '' else ((p #>> '{}')::float8)::text end
           when 'boolean' then case when (p #>> '{}')::boolean then 'true' else '' end
           else '' end;
$$;

-- Number(x) || 0 (une chaîne vide → 0, illisible → NaN → 0, true → 1)
create or replace function public._uk_js_zahl(p jsonb)
returns float8 language plpgsql immutable set search_path = '' as $$
declare v float8; t text;
begin
  case jsonb_typeof(p)
    when 'number' then v := (p #>> '{}')::float8;
    when 'boolean' then v := case when (p #>> '{}')::boolean then 1 else 0 end;
    when 'string' then
      t := public._uk_js_clean(p #>> '{}');
      if t = '' then return 0; end if;
      if t !~ '^[+-]?(([0-9]+\.?[0-9]*|\.[0-9]+)([eE][+-]?[0-9]+)?|Infinity)$' then return 0; end if;
      begin v := t::float8;
      exception when others then return case when t like '-%' then '-Infinity'::float8 else 'Infinity'::float8 end;
      end;
    else return 0;
  end case;
  if v = 'NaN'::float8 then return 0; end if;
  return v;
end $$;

-- String(n) d'un nombre JS (float8 : même écriture la plus courte)
create or replace function public._uk_js_zahl_text(p float8)
returns text language sql immutable set search_path = '' as $$
  select case when p = 0 then '0' else p::text end;
$$;

-- la vérité JS (!!x) : objet/tableau → vrai ; "" / 0 / NaN / false / null → faux
create or replace function public._uk_js_wahr(p jsonb)
returns boolean language sql immutable set search_path = '' as $$
  select case jsonb_typeof(p)
           when 'object' then true when 'array' then true
           when 'string' then (p #>> '{}') <> ''
           when 'number' then (p #>> '{}')::float8 <> 0
           when 'boolean' then (p #>> '{}')::boolean
           else false end;
$$;

-- dates.js#dayDate : new Date(chaîne) puis le jour de Berlin (date seule = minuit UTC ;
-- date-heure sans décalage = heure locale ; avec Z/±hh:mm = l'instant). Illisible → null.
create or replace function public._uk_js_berlin_tag(p text)
returns date language plpgsql immutable set search_path = '' as $$
begin
  if p is null then return null; end if;
  if p ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then
    return ((p || 'T00:00:00Z')::timestamptz at time zone 'Europe/Berlin')::date;
  elsif p ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}[T ][0-9]{2}:[0-9]{2}(:[0-9]{2}(\.[0-9]+)?)?$' then
    return (p::timestamp)::date;
  elsif p ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}[T ][0-9]{2}:[0-9]{2}(:[0-9]{2}(\.[0-9]+)?)?(Z|[+-][0-9]{2}:?[0-9]{2})$' then
    return (p::timestamptz at time zone 'Europe/Berlin')::date;
  end if;
  return null;
exception when others then return null;
end $$;

-- geo.js#plzVon : /\b(\d{5})\b/ (frontière de mot ASCII de JS)
create or replace function public._uk_js_plz(p text)
returns text language sql immutable set search_path = '' as $$
  select coalesce(substring(coalesce(p, '') from '(?<![A-Za-z0-9_])([0-9]{5})(?![A-Za-z0-9_])'), '');
$$;

-- geo.js#ortVon
create or replace function public._uk_js_ort(p text)
returns text language plpgsql immutable set search_path = '' as $$
declare v_teile text[]; c text;
begin
  select coalesce(array_agg(public._uk_js_clean(x) order by n), '{}') into v_teile
    from unnest(string_to_array(coalesce(p, ''), ',')) with ordinality u(x, n)
   where public._uk_js_clean(x) <> '';
  c := case when cardinality(v_teile) > 0 then v_teile[cardinality(v_teile)] else public._uk_js_clean(p) end;
  c := regexp_replace(c, '(?<![A-Za-z0-9_])[0-9]{5}(?![A-Za-z0-9_])', '', 'g');
  c := regexp_replace(c, '^[\t\n\u000b\f\r    -     　﻿]+|[\t\n\u000b\f\r    -     　﻿]+$', '', 'g');
  return lower(c);
end $$;

-- geo.js#naehe → 'nah' | 'mittel' | 'fern' | null
create or replace function public._uk_js_naehe(p_ma text, p_bs text)
returns text language plpgsql immutable set search_path = '' as $$
declare p1 text := public._uk_js_plz(p_ma); p2 text := public._uk_js_plz(p_bs); o1 text; o2 text;
begin
  if p1 <> '' and p2 <> '' then
    if p1 = p2 then return 'nah'; end if;
    if left(p1, 2) = left(p2, 2) then return 'mittel'; end if;
    return 'fern';
  end if;
  o1 := public._uk_js_ort(p_ma); o2 := public._uk_js_ort(p_bs);
  if o1 <> '' and o2 <> '' and o1 = o2 then return 'nah'; end if;
  return null;
end $$;

-- fahrgemeinschaft/glocken.js#slugig : trim, toLowerCase, [^a-z0-9äöüß]+ → « - »
create or replace function public._uk_js_slug(p text)
returns text language sql immutable set search_path = '' as $$
  select regexp_replace(
           lower(regexp_replace(coalesce(p, ''), '^[\t\n\u000b\f\r    -     　﻿]+|[\t\n\u000b\f\r    -     　﻿]+$', '', 'g')),
           '[^a-z0-9äöüß]+', '-', 'g');
$$;

-- baustellen-adresse.js#norm : \s+ → « », trim, minuscules, NFD sans diacritiques
create or replace function public._uk_js_bs_norm(p text)
returns text language sql immutable set search_path = '' as $$
  select regexp_replace(normalize(lower(public._uk_js_clean(p)), NFD), '[̀-ͯ]', '', 'g');
$$;

-- baustellen-adresse.js#baustellenAdresse
create or replace function public._uk_js_bs_adresse(p_buch jsonb, p_bs text)
returns text language plpgsql immutable set search_path = '' as $$
declare v jsonb; k text; g text;
begin
  if jsonb_typeof(p_buch) is distinct from 'object' or coalesce(p_bs, '') = '' then return ''; end if;
  v := p_buch -> p_bs;
  if jsonb_typeof(v) = 'string' and public._uk_js_clean(v #>> '{}') <> '' then
    return regexp_replace(v #>> '{}', '^[\t\n\u000b\f\r    -     　﻿]+|[\t\n\u000b\f\r    -     　﻿]+$', '', 'g');
  end if;
  g := public._uk_js_bs_norm(p_bs);
  if g = '' then return ''; end if;
  for k, v in select e.key, e.value from jsonb_each(p_buch) e loop
    if public._uk_js_bs_norm(k) = g and jsonb_typeof(v) = 'string' and public._uk_js_clean(v #>> '{}') <> '' then
      return regexp_replace(v #>> '{}', '^[\t\n\u000b\f\r    -     　﻿]+|[\t\n\u000b\f\r    -     　﻿]+$', '', 'g');
    end if;
  end loop;
  return '';
end $$;

-- ------------------------------------------------------------
-- ① LA RÈGLE (pure)
-- ------------------------------------------------------------
create or replace function public._uk_bedarf_soll(p_wochen jsonb, p_sd jsonb, p_zuordnungen jsonb, p_regeln jsonb, p_heute date)
returns table (o_an text, o_quelle text, o_prio text, o_titel text, o_text text, o_ziel jsonb, o_baustelle text)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  c_leser   constant text[] := array['unterkunft', 'einsatzleiter'];
  v_heute   text := to_char(p_heute, 'YYYY-MM-DD');
  v_ma      jsonb := case when jsonb_typeof(p_sd -> 'mitarbeiter') = 'array' then p_sd -> 'mitarbeiter' else '[]'::jsonb end;
  v_buch    jsonb := p_sd -> 'baustellenAdr';
  v_zuo     jsonb := case when jsonb_typeof(p_zuordnungen) = 'array' then p_zuordnungen else '[]'::jsonb end;
  v_mittel  boolean := coalesce((p_regeln -> 'bedarfAbStufe') = '"mittel"'::jsonb, false);
  w         jsonb;
  b         jsonb;
  r         jsonb;
  d         int;
  v_mon     date;
  v_iso     text;
  v_titel   text;
  v_tag     jsonb;
  v_name    text;
  v_bs      text;
  v_adr     text;
  v_mit     int;
  v_ged     float8;
  v_fehlt   float8;
  v_start   text;
  v_stufe   text;
  v_e       jsonb := '{}'::jsonb;   -- { baustelle : { name : true } } — la Map de planEintraegeAb (clé = le nom tel quel)
  v_n       text;
  v_drole   text;
begin
  -- planEintraegeAb(weeks, mitarbeiter, heute)
  for w in select x from jsonb_array_elements(case when jsonb_typeof(p_wochen) = 'array' then p_wochen else '[]'::jsonb end) x loop
    continue when jsonb_typeof(w) <> 'object';
    v_mon := case when jsonb_typeof(w -> 'monday') = 'string' then public._uk_js_berlin_tag(w ->> 'monday') end;
    for b in select x from jsonb_array_elements(case when jsonb_typeof(w -> 'blocks') = 'array' then w -> 'blocks' else '[]'::jsonb end) x loop
      continue when jsonb_typeof(b) <> 'object';
      for d in 0..6 loop
        v_titel := public._uk_js_text(case when jsonb_typeof(b -> 't') = 'array' then b -> 't' -> d end);
        continue when v_titel = '';
        v_iso := case when v_mon is null then '' else to_char(v_mon + d, 'YYYY-MM-DD') end;
        continue when v_iso <> '' and v_iso collate "C" < v_heute collate "C";
        v_tag := case when jsonb_typeof(b -> 'd') = 'array' then b -> 'd' -> d end;
        -- n°185 : une Schicht storniert ne réclame aucun lit (woche.js#niemandVorOrt)
        if jsonb_typeof(v_tag) = 'array' then
          v_name := public._uk_js_clean(public._uk_js_text(v_tag -> 6));
          continue when v_name = 'Storniert' or v_name ~* '^Ausfallschicht';
        end if;
        for r in select x from jsonb_array_elements(case when jsonb_typeof(b -> 'p') = 'array' then b -> 'p' else '[]'::jsonb end) x loop
          continue when jsonb_typeof(r) <> 'array' or jsonb_typeof(r -> d) <> 'array';
          v_name := public._uk_js_text(r -> d -> 2);
          if v_name = '' then v_name := public._uk_js_text(r -> d -> 1); end if;
          continue when v_name = '';
          v_e := v_e || jsonb_build_object(v_titel, coalesce(v_e -> v_titel, '{}'::jsonb) || jsonb_build_object(v_name, true));
        end loop;
      end loop;
    end loop;
  end loop;

  -- bedarfGlocken : une Baustelle après l'autre, dans l'ordre de .sort()
  for v_bs in select k from jsonb_object_keys(v_e) k order by k collate "C" loop
    v_adr := public._uk_js_bs_adresse(v_buch, v_bs);
    v_mit := 0;
    for v_n in select k from jsonb_object_keys(v_e -> v_bs) k loop
      continue when public._uk_js_clean(v_n) = '';
      -- startVon : le premier Mitarbeiter du même nom (gleicherName)
      select public._uk_js_text(m -> 'start') into v_start
        from jsonb_array_elements(v_ma) with ordinality a(m, n)
       where jsonb_typeof(m) = 'object'
         and lower(public._uk_js_clean(m ->> 'name')) = lower(public._uk_js_clean(v_n))
       order by n limit 1;
      v_start := coalesce(v_start, '');
      -- maBedarfStufe
      if public._uk_js_clean(v_start) = '' or public._uk_js_clean(v_adr) = '' then continue; end if;
      v_stufe := public._uk_js_naehe(v_start, v_adr);
      if v_stufe = 'fern' or (v_stufe = 'mittel' and v_mittel) then v_mit := v_mit + 1; end if;
    end loop;
    -- gedeckt : les Zuordnungen de la Baustelle qui recouvrent [heute, ∞)
    select coalesce(sum(public._uk_js_zahl(z -> 'geplant')), 0) into v_ged
      from jsonb_array_elements(v_zuo) z
     where jsonb_typeof(z) = 'object'
       and not public._uk_js_wahr(z -> 'beendet')
       and lower(public._uk_js_clean(case when jsonb_typeof(z -> 'baustelle') in ('string', 'number', 'boolean') then z ->> 'baustelle' else '' end))
           = lower(public._uk_js_clean(v_bs))
       and left(public._uk_js_text(z -> 'von'), 10) <> ''
       and (left(public._uk_js_text(z -> 'bis'), 10) = '' or left(public._uk_js_text(z -> 'bis'), 10) collate "C" >= v_heute collate "C");
    v_fehlt := greatest(0::float8, v_mit - v_ged);
    continue when not (v_fehlt > 0);
    foreach v_drole in array c_leser loop
      o_an := 'dispo:' || v_drole;
      o_quelle := left('uk-bedarf:' || v_drole || ':' || public._uk_js_slug(v_bs), 160);
      o_prio := 'info';
      o_titel := 'Unterkunft-Bedarf offen';
      o_text := left(v_bs || ': ' || v_mit || ' Personen mit Bedarf, ' || public._uk_js_zahl_text(v_ged)
                || ' Plätze vorgesehen — ' || public._uk_js_zahl_text(v_fehlt) || ' ohne Unterkunft', 2000);
      o_ziel := jsonb_build_object('view', 'unterkunft');
      o_baustelle := v_bs;
      return next;
    end loop;
  end loop;
end $$;

-- ------------------------------------------------------------
-- ② MENER : lire (borné), écrire, retirer
-- ------------------------------------------------------------
create or replace function public.uk_bedarf_fuehren()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_heute   date := (now() at time zone 'Europe/Berlin')::date;
  v_index   jsonb;
  v_wochen  jsonb := '[]'::jsonb;
  v_tag     text;
  v_roh     text;
  v_w       jsonb;
  v_mon     date;
  v_sd      jsonb;
  v_zuo     jsonb;
  v_reg     jsonb;
  v_gesetzt int := 0;
  v_weg     int := 0;
  m         record;
  e         uuid;
  v_id      uuid;
  v_emp     uuid[] := '{}';
  v_q       text[] := '{}';
  -- une valeur KV lue sans lever (illisible → null)
  v_lesen   text;
begin
  perform set_config('josan.intern', 'on', true);   -- la garde des colonnes laisse passer le serveur lui-même
  -- plan:index, puis les semaines à venir seulement (BORNE : une semaine finie n'est pas lue)
  -- C.rel-trig (jzqg) : une clé PRÉSENTE dont le JSON est illisible fait sortir AVANT
  -- la règle et le retrait (comme app:stammdaten) ; une clé ABSENTE reste « rien ».
  select s.value into v_roh from public.app_state s where s.key = 'plan:index';
  begin v_index := v_roh::jsonb; exception when others then
    return jsonb_build_object('fehler', 'plan:index illisible', 'wochen', 0); end;
  if jsonb_typeof(v_index) = 'array' then
    for v_tag in select x #>> '{}' from jsonb_array_elements(v_index) x where jsonb_typeof(x) in ('string', 'number') loop
      -- le lundi d'abord, sans déplier la semaine (le JSON entier ne se lit que si elle est à venir)
      select s.value into v_roh from public.app_state s where s.key = 'plan:week:' || v_tag;
      continue when v_roh is null;
      v_mon := null;
      v_mon := public._uk_js_berlin_tag(substring(v_roh from '"monday"\s*:\s*"([^"]*)"'));
      continue when v_mon is not null and v_mon + 6 < v_heute;
      begin v_w := v_roh::jsonb; exception when others then
        return jsonb_build_object('fehler', 'plan:week:' || v_tag || ' illisible', 'wochen', jsonb_array_length(v_wochen)); end;
      continue when jsonb_typeof(v_w) <> 'object';
      v_wochen := v_wochen || jsonb_build_array(v_w);
    end loop;
  end if;
  select s.value into v_lesen from public.app_state s where s.key = 'app:stammdaten';
  begin v_sd := v_lesen::jsonb; exception when others then v_sd := null; end;
  select s.value into v_lesen from public.app_state s where s.key = 'state:unterkunft_zuordnungen';
  begin v_zuo := v_lesen::jsonb -> 'zuordnungen'; exception when others then
    return jsonb_build_object('fehler', 'state:unterkunft_zuordnungen illisible', 'wochen', jsonb_array_length(v_wochen)); end;
  select s.value into v_lesen from public.app_state s where s.key = 'state:unterkunft_regeln';
  begin v_reg := v_lesen::jsonb; exception when others then
    return jsonb_build_object('fehler', 'state:unterkunft_regeln illisible', 'wochen', jsonb_array_length(v_wochen)); end;
  -- comme UnterkunftWaechter : sans Stammdaten ni Zuordnungen lisibles, on n'émet ni ne retire RIEN
  if jsonb_typeof(v_sd) is distinct from 'object' then
    return jsonb_build_object('fehler', 'app:stammdaten illisible', 'wochen', jsonb_array_length(v_wochen));
  end if;

  for m in select * from public._uk_bedarf_soll(v_wochen, v_sd, v_zuo, case when jsonb_typeof(v_reg) = 'object' then v_reg else '{}'::jsonb end, v_heute) loop
    for e in select * from public.glocke_empfaenger(m.o_an) loop
      v_emp := v_emp || e; v_q := v_q || m.o_quelle;
      insert into public.notifications as n
        (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, absender_id)
      values (e, m.o_an, 'unterkunft_bedarf_offen', m.o_prio::public.notification_prioritaet, m.o_titel, m.o_text, m.o_ziel, m.o_quelle, null)
      on conflict (empfaenger_id, quelle_id) where quelle_id is not null
      do update set
        an = excluded.an, typ = excluded.typ, prioritaet = excluded.prioritaet,
        titel = excluded.titel, text = excluded.text, ziel = excluded.ziel,
        created_at = now(), gelesen_am = null, bestaetigt_am = null,
        abgelehnt_am = null, ablehnung_grund = null, zurueckgezogen_am = null,
        push_gesendet_am = null, push_ergebnis = null, push_versuche = 0,
        push_naechster_versuch = null, push_beansprucht_bis = null, push_rest = null
      where (n.typ, n.prioritaet, n.titel, n.text, n.ziel)
            is distinct from (excluded.typ, excluded.prioritaet, excluded.titel, excluded.text, excluded.ziel)
         or n.zurueckgezogen_am is not null
      returning n.id into v_id;
      if v_id is not null then v_gesetzt := v_gesetzt + 1; end if;
      v_id := null;
    end loop;
  end loop;

  update public.notifications n
     set zurueckgezogen_am = now()
   where n.typ = 'unterkunft_bedarf_offen'
     and n.quelle_id like 'uk-bedarf:%'
     and n.zurueckgezogen_am is null
     and not exists (select 1 from unnest(v_emp, v_q) s(empfaenger, quelle)
                      where s.empfaenger = n.empfaenger_id and s.quelle = n.quelle_id);
  get diagnostics v_weg = row_count;
  return jsonb_build_object('gesetzt', v_gesetzt, 'zurueckgezogen', v_weg, 'wochen', jsonb_array_length(v_wochen));
end $$;

revoke execute on function public._uk_js_clean(text) from public, anon, authenticated, service_role;
revoke execute on function public._uk_js_text(jsonb) from public, anon, authenticated, service_role;
revoke execute on function public._uk_js_zahl(jsonb) from public, anon, authenticated, service_role;
revoke execute on function public._uk_js_zahl_text(float8) from public, anon, authenticated, service_role;
revoke execute on function public._uk_js_wahr(jsonb) from public, anon, authenticated, service_role;
revoke execute on function public._uk_js_berlin_tag(text) from public, anon, authenticated, service_role;
revoke execute on function public._uk_js_plz(text) from public, anon, authenticated, service_role;
revoke execute on function public._uk_js_ort(text) from public, anon, authenticated, service_role;
revoke execute on function public._uk_js_naehe(text, text) from public, anon, authenticated, service_role;
revoke execute on function public._uk_js_slug(text) from public, anon, authenticated, service_role;
revoke execute on function public._uk_js_bs_norm(text) from public, anon, authenticated, service_role;
revoke execute on function public._uk_js_bs_adresse(jsonb, text) from public, anon, authenticated, service_role;
revoke execute on function public._uk_bedarf_soll(jsonb, jsonb, jsonb, jsonb, date) from public, anon, authenticated, service_role;
revoke execute on function public.uk_bedarf_fuehren() from public, anon, authenticated, service_role;

-- ------------------------------------------------------------
-- ③ LE TICK : le corps de 20261108250500 à l'identique, plus le bloc ⑤
-- ------------------------------------------------------------
create or replace function public.waechter_uhr_ticken()
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  u       public.waechter_uhr%rowtype;
  zahlen  jsonb := '{}'::jsonb;
  ok      boolean := true;
  n       int;
  j       jsonb;
begin
  update public.waechter_uhr set letzter_tick = now() where id = 1 returning * into u;
  if not found then
    return 'kein_zustand';
  end if;
  if not u.aktiv then
    return 'aus';
  end if;

  -- ① Die Dokumente, die ablaufen. Sie legt die Erinnerungen an, die ②
  --    danach eskaliert — in dieser Reihenfolge, sonst eskaliert ② eine
  --    Erinnerung, die ① im selben Lauf erst erzeugt hätte.
  if pg_catalog.to_regprocedure('public.dokumente_ablauf_pruefen()') is null then
    zahlen := zahlen || pg_catalog.jsonb_build_object('dokumente_ablauf', 'fehlt');
  else
    begin
      execute 'select public.dokumente_ablauf_pruefen()' into j;
      zahlen := zahlen || pg_catalog.jsonb_build_object('dokumente_ablauf', j);
    exception when others then
      ok := false;
      zahlen := zahlen || pg_catalog.jsonb_build_object('dokumente_ablauf', 'fehler: ' || sqlerrm);
    end;
  end if;

  -- ② Die Eskalation der Erinnerungen (Tankbeleg, Dokument-Ablauf,
  --    Bestätigung, Leistungsnachweis). Stufe 1 → Empfänger und Einsatzplaner,
  --    Stufe 2 → die Eskalations-Rolle, dann ist die Erinnerung zu Ende.
  if pg_catalog.to_regprocedure('public.erinnerungen_verarbeiten()') is null then
    zahlen := zahlen || pg_catalog.jsonb_build_object('erinnerungen', 'fehlt');
  else
    begin
      execute 'select public.erinnerungen_verarbeiten()' into n;
      zahlen := zahlen || pg_catalog.jsonb_build_object('erinnerungen', n);
    exception when others then
      ok := false;
      zahlen := zahlen || pg_catalog.jsonb_build_object('erinnerungen', 'fehler: ' || sqlerrm);
    end;
  end if;

  -- ③ Die Partitionen des Journals. Keine Glocke — aber ohne sie verliert die
  --    Maschine irgendwann ihre Spur, und eine Glocke ohne Spur ist kein
  --    Fortschritt.
  if pg_catalog.to_regprocedure('public.event_log_partitionen_vorbereiten(integer)') is null then
    zahlen := zahlen || pg_catalog.jsonb_build_object('event_log_partitionen', 'fehlt');
  else
    begin
      execute 'select public.event_log_partitionen_vorbereiten(3)';
      zahlen := zahlen || pg_catalog.jsonb_build_object('event_log_partitionen', 'ok');
    exception when others then
      ok := false;
      zahlen := zahlen || pg_catalog.jsonb_build_object('event_log_partitionen', 'fehler: ' || sqlerrm);
    end;
  end if;

  -- ④ 08.11.2026 (B.k5, 250500) : die Tankbeleg-Mahnung — NUR wenn der Server die
  --    Familie führt (uebernommen). Sonst führt sie der Browser, und der Server
  --    schweigt: nie beide (waechterUhr.js#serverFuehrt).
  if 'ks-beleg-mahnung' = any (u.uebernommen) then
    begin
      execute 'select public.ks_beleg_mahnungen_fuehren()' into j;
      zahlen := zahlen || pg_catalog.jsonb_build_object('ks_beleg_mahnung', j);
    exception when others then
      ok := false;
      zahlen := zahlen || pg_catalog.jsonb_build_object('ks_beleg_mahnung', 'fehler: ' || sqlerrm);
    end;
  end if;

  -- ⑤ 08.11.2026 (B.k5, 250800) : der Unterkunft-Bedarf — NUR wenn der Server die
  --    Familie führt (uebernommen). Sonst führt sie der Browser (UnterkunftWaechter),
  --    und der Server schweigt.
  if 'uk-bedarf' = any (u.uebernommen) then
    begin
      execute 'select public.uk_bedarf_fuehren()' into j;
      zahlen := zahlen || pg_catalog.jsonb_build_object('uk_bedarf', j);
    exception when others then
      ok := false;
      zahlen := zahlen || pg_catalog.jsonb_build_object('uk_bedarf', 'fehler: ' || sqlerrm);
    end;
  end if;

  update public.waechter_uhr
     set letzter_lauf = now(),
         letzter_lauf_ok = ok,
         letzter_grund = case when ok then null else 'aufgabe_fehlgeschlagen' end,
         letzte_zahlen = zahlen,
         geaendert_am = now()
   where id = 1;
  return case when ok then 'gelaufen' else 'teilweise' end;
end $$;
revoke execute on function public.waechter_uhr_ticken() from public, anon, authenticated, service_role;

-- ------------------------------------------------------------
-- ④ LE CHECK : élargi à uk-bedarf, et à elle seule
-- ------------------------------------------------------------
alter table public.waechter_uhr drop constraint if exists waechter_uhr_nur_gefuehrte;
alter table public.waechter_uhr add constraint waechter_uhr_nur_gefuehrte
  check (uebernommen <@ array['ks-beleg-mahnung', 'uk-bedarf']::text[]);
comment on constraint waechter_uhr_nur_gefuehrte on public.waechter_uhr is
  'B.k5 (08.11.2026, 250500 puis 250800) : seule une famille que waechter_uhr_ticken() mène peut être uebernommen (aujourd''hui : ks-beleg-mahnung, uk-bedarf). '
  'Chaque migration qui fait mener une famille au serveur élargit ce CHECK à SA famille.';
