-- =============================================================================
-- 20261223144100 · C2-BLOCKADEN (23.12.2026, ordre COORD2 17:10) — « Zuordnungsvorschläge suchen » AU SERVEUR, chaque heure.
-- À poser par COORD2, après 20261223140000 (zwilling_blockaden_schalter). Clé zuordnung:suchen_server_1223, AUS : rien n'est lu ni écrit.
--
-- LE DÉFAUT (production, 23.12. 17:08) : 98 Tankbelege et 14 pièces de demande au registre, 0 cherchable, 0 proposition depuis toujours. Leur
--   entrée au registre crée un lien ouvert vers leur propre Beleg ou leur propre demande, et la recherche sautait toute pièce qui a un lien ouvert.
-- LA RÈGLE : ce lien-là ne compte plus comme « déjà rangé ». Un lien vers autre chose, ou une proposition qui attend, compte toujours.
-- LES INDICES (chacun écrit en toutes lettres sur la proposition, avec le score) :
--   Schicht de la demande 90 · A-Nummer sur la pièce 85 · véhicule et jour, une seule Fahrt 80 (plusieurs : 50) · même ticket déjà rangé 70 ·
--   la personne n'était qu'à un endroit 60. Chaque indice de plus : + 5, au plus 98.
-- JAMAIS UNE ZUORDNUNG : la proposition est un lien non confirmé ; une personne dit Ja ou Nein. Rien n'est supprimé.
-- Inverse : supabase/rollback/20261223144100_zuordnung_suchen_server_1223_inverse.sql · Banc : src/__tests__/c2-blockaden-1223/zuordnung-pglite.test.js
-- =============================================================================
create table if not exists public.zuordnung_suche_1223 (
  wurzel     text primary key,
  stand      text not null check (stand in ('vorschlag', 'kein_treffer', 'zugeordnet')),
  grund      text,
  geprueft_am timestamptz not null default now()
);
comment on table public.zuordnung_suche_1223 is 'C2-BLOCKADEN (23.12.2026) : je Dokument, wann zuletzt eine Zuordnung gesucht wurde und warum es keinen Treffer gab. Kein Name, kein Betrag. Nur über RPC.';
alter table public.zuordnung_suche_1223 enable row level security;
revoke all on table public.zuordnung_suche_1223 from public, anon, authenticated;
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('zuordnung_suche_1223', 'betrieb', 'C2-BLOCKADEN (23.12.2026) : je Dokument der letzte Suchlauf und sein Grund; nur Schlüssel und feste Sätze.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;

create or replace function public.zuordnung_wort_1223(p text)   -- le pliage des noms de l'app (« klein ») : forme composée, minuscules, ß = ss
returns text language sql immutable set search_path = '' as $$
  select replace(lower(normalize(btrim(coalesce(p, '')), NFC)), 'ß', 'ss');
$$;
revoke all on function public.zuordnung_wort_1223(text) from public, anon, authenticated;

-- les pièces à chercher et ce qu'on trouve ; ne modifie rien
create or replace function public.zuordnung_kandidaten_1223(p_hoechstens int)
returns table (wurzel text, stand text, grund_art text, grund text, treffer jsonb)
language sql stable security definer set search_path = '' as $$
  with fr as materialized (
    select a.value::jsonb v from public.app_state a where a.key = 'state:fuelreq'
  ), anf as materialized (
    select distinct on (e ->> 'id') e ->> 'id' id, e from fr, jsonb_array_elements(coalesce(fr.v -> 'anfragen', '[]'::jsonb)) e where jsonb_typeof(e) = 'object'
  ), tx as materialized (
    select distinct on (e ->> 'id') e ->> 'id' id, e ->> 'anfrageId' anfrage from fr, jsonb_array_elements(coalesce(fr.v -> 'transaktionen', '[]'::jsonb)) e where jsonb_typeof(e) = 'object'
  ), bel as materialized (
    select distinct on (e ->> 'id') e ->> 'id' id, e, tx.anfrage from fr, jsonb_array_elements(coalesce(fr.v -> 'belege', '[]'::jsonb)) e left join tx on tx.id = e ->> 'transaktionId'
     where jsonb_typeof(e) = 'object'
  ), zei as materialized (
    select e ->> 'wurzel' w, e #>> '{ziel,art}' art, e #>> '{ziel,id}' zid, e ->> 'herkunft' her, coalesce(e ->> 'geschlossenAm', '') <> '' zu, coalesce(e ->> 'bestaetigt', '') = 'true' ja,
           -- le lien de l'entrée : la pièce vise son propre Beleg ou sa propre demande, et personne ne l'a posé
           e ->> 'herkunft' = 'quelle' and ((e #>> '{ziel,art}' = 'beleg' and e ->> 'wurzel' = 'tb:' || (e #>> '{ziel,id}'))
             or (e #>> '{ziel,art}' = 'antrag' and e ->> 'wurzel' = 'anf:' || (e #>> '{ziel,id}'))) eintrag
      from public.app_state a, jsonb_array_elements(coalesce(nullif(a.value, ''), '[]')::jsonb) e where a.key = 'state:dokumentregister_zeiger' and jsonb_typeof(e) = 'object'
  ), rang as materialized (   -- le seul lien ouvert est celui de l'entrée ; les pièces les moins récemment regardées d'abord
    select r.e ->> 'wurzel' w, coalesce(r.e ->> 'name', '') name, r.e #>> '{herkunft,modul}' modul, r.o
      from public.app_state a, jsonb_array_elements(coalesce(nullif(a.value, ''), '[]')::jsonb) with ordinality r(e, o)
      left join public.zuordnung_suche_1223 s on s.wurzel = r.e ->> 'wurzel'
     where a.key = 'state:dokumentregister' and r.e #>> '{herkunft,modul}' in ('tb', 'anf') and coalesce(r.e ->> 'geloescht', 'false') <> 'true' and coalesce(r.e ->> 'wurzel', '') <> ''
       and not exists (select 1 from zei z where z.w = r.e ->> 'wurzel' and not z.zu and not z.eintrag)
     order by s.geprueft_am nulls first, r.o limit least(greatest(coalesce(p_hoechstens, 200), 0), 200)
  ), st as materialized (
    select g.w, g.name, g.o, b.e be, a.e ae, case when g.modul = 'tb' then b.id else (select x.id from bel x where x.anfrage = a.id and coalesce(x.e ->> 'geloescht', 'false') <> 'true' order by x.id limit 1) end beleg,
           case when g.modul = 'tb' then b.e ->> 'erfasstVon' else a.e ->> 'name' end wer,
           left(case when g.modul = 'tb' then b.e ->> 'createdAt' else a.e ->> 'createdAt' end, 10) eintag,
           case when coalesce(a.e ->> 'fahrzeugId', '') in ('', 'privat') then null else a.e ->> 'fahrzeugId' end fz
      from rang g
      left join bel b on g.modul = 'tb' and b.id = substr(g.w, 4)
      left join anf a on a.id = case when g.modul = 'tb' then b.anfrage else substr(g.w, 5) end
  ), schicht as materialized (   -- les Schichten que la demande nomme : « <semaine>_<Kasten>_<jour>_<ligne> »
    select st.w, m[1] wtag, m[2]::int bi, m[3]::int d, public.zuordnung_wort_1223(regexp_replace(st.ae #>> '{schichtInfo,baustelle}', '\s+', ' ', 'g')) soll
      from st cross join lateral (select st.ae ->> 'schichtId' sid
             union select f ->> 'schichtId' from jsonb_array_elements(case when jsonb_typeof(st.ae -> 'fahrten') = 'array' then st.ae -> 'fahrten' else '[]'::jsonb end) f) s
      cross join lateral regexp_match(coalesce(s.sid, ''), '^(.+)_([0-9]{1,4})_([0-6])_[0-9]{1,4}$') m where m is not null
  ), tag as materialized (   -- les jours où la voiture a roulé pour cette demande : ceux des Schichten, sinon le jour noté, sinon celui du dépôt
    select distinct c.w, w.monday + c.d tag from schicht c join public.plan_wochen w on w.tag = c.wtag and w.deleted_at is null
    union
    select st.w, case when st.ae #>> '{schichtInfo,datum}' ~ '^\d{4}-(0\d|1[0-2])-([0-2]\d|3[01])' then public.netz_plan_berlin_tag(to_jsonb(left(st.ae #>> '{schichtInfo,datum}', 10)))::date
                      when coalesce(st.ae ->> 'createdAt', '') <> '' then nullif(public.netz_plan_berlin_tag(st.ae -> 'createdAt'), '')::date end
      from st where not exists (select 1 from schicht c join public.plan_wochen w on w.tag = c.wtag and w.deleted_at is null where c.w = st.w)
  ), wochen as materialized (
    select w.id, w.tag, w.monday from public.plan_wochen w
     where w.deleted_at is null and w.monday is not null
       and (exists (select 1 from tag t where t.tag between w.monday and w.monday + 6)
            or exists (select 1 from st where st.eintag between to_char(w.monday, 'YYYY-MM-DD') and to_char(w.monday + 6, 'YYYY-MM-DD')))
  ), plan as materialized (   -- un jour d'un Kasten ; « da » : prévu et pas annulé (règles tagGeplant et statusWirkung de l'app)
    select w.tag || '|' || b.block_index k, w.tag wtag, b.block_index bi, w.monday, s.wochentag d, w.monday + s.wochentag tag, s.id sid,
           btrim(regexp_replace(coalesce(s.roh ->> 2, ''), '\s+', ' ', 'g')) anr, n.titel, public.zuordnung_wort_1223(n.titel) wort,
           lower(btrim(regexp_replace(coalesce(s.roh ->> 6, ''), '\s+', ' ', 'g'))) not in ('storniert', 'ausfallschicht', 'ausfallschicht unbezahlt', 'ausfallschicht nicht bezahlt')
             and (n.titel <> '' or public.netz_plan_js_wahr(s.roh -> 0) or public.netz_plan_js_wahr(s.roh -> 1) or public.netz_plan_js_wahr(s.roh -> 2)) da_name,
           public.netz_plan_js_wahr(s.roh -> 0) or public.netz_plan_js_wahr(s.roh -> 1) or public.netz_plan_js_wahr(s.roh -> 2)
             or lower(coalesce(s.roh -> 15 ->> 'geplant', '')) in ('true', '1', 'x') geplant,
           lower(btrim(coalesce(s.roh ->> 6, ''))) ~ '^(storniert|ausfallschicht)' weg
      from wochen w join public.plan_bloecke b on b.woche_id = w.id join public.schichten s on s.block_id = b.id
      cross join lateral (select btrim(regexp_replace(coalesce(nullif(btrim(coalesce(b.kasten -> 't' ->> s.wochentag, '')), ''),
          (select x from jsonb_array_elements_text(case when jsonb_typeof(b.kasten -> 't') = 'array' then b.kasten -> 't' else '[]'::jsonb end) with ordinality y(x, o) where btrim(coalesce(x, '')) <> '' order by o limit 1), ''),
          '\s+', ' ', 'g')) titel) n
     where s.wochentag between 0 and 6 and jsonb_typeof(s.roh) = 'array'
  ), kasten as materialized (   -- la A-Nummer d'un Kasten : celle de son premier jour qui en a une
    select distinct on (p.k) p.k, p.bi, p.wtag, p.monday, upper(p.anr) anr from plan p where p.anr <> '' order by p.k, p.d
  ), fahrt as materialized (   -- les deux magasins des Fahrten ; la même Fahrt des deux côtés ne compte qu'une fois
    select x.fz, x.tag, x.wort, min(x.zeit) zeit, min(x.name) name from (
      select e ->> 'fahrzeugId' fz, left(e ->> 'datum', 10) tag, public.zuordnung_wort_1223(regexp_replace(e ->> 'baustelle', '\s+', ' ', 'g')) wort, coalesce(e ->> 'abfahrtZeit', '') zeit, btrim(regexp_replace(e ->> 'baustelle', '\s+', ' ', 'g')) name
        from public.app_state a, jsonb_array_elements(coalesce(nullif(a.value, ''), '{}')::jsonb -> 'fahrten') e where a.key = 'state:fahrgemeinschaft' and jsonb_typeof(coalesce(nullif(a.value, ''), '{}')::jsonb -> 'fahrten') = 'array'
      union all
      select e ->> 'fahrzeugId', left(e ->> 'datum', 10), public.zuordnung_wort_1223(regexp_replace(e ->> 'baustelle', '\s+', ' ', 'g')), coalesce(e ->> 'abfahrtZeit', ''), btrim(regexp_replace(e ->> 'baustelle', '\s+', ' ', 'g'))
        from public.app_state a, jsonb_array_elements(case when jsonb_typeof(coalesce(nullif(a.value, ''), '[]')::jsonb) = 'array' then coalesce(nullif(a.value, ''), '[]')::jsonb else '[]'::jsonb end) e
       where a.key = 'state:fahrgemeinschaften' and e ->> 'status' in ('Bestätigt', 'Änderung erforderlich', 'Problem', 'Beendet')) x
     where coalesce(x.fz, '') not in ('', 'privat') and coalesce(x.wort, '') <> '' group by x.fz, x.tag, x.wort
  ), roll as materialized (   -- la voiture de la demande, ses Fahrten ces jours-là, et leur Kasten au plan
    select st.w, f.tag, f.zeit, f.name, p.k, p.titel from st join tag t on t.w = st.w join fahrt f on f.fz = st.fz and f.tag = to_char(t.tag, 'YYYY-MM-DD')
      left join plan p on p.tag = t.tag and p.wort = f.wort and p.geplant and not p.weg
  ), ziele as materialized (
    select r.w, count(distinct r.k) n from roll r where r.k is not null group by r.w
  ), indiz as (
    select c.w, p.k, 'schicht' art, 90 pkt, '' zeit, 'Die Anfrage nennt diese Schicht: ' || p.titel || ' am ' || to_char(p.tag, 'DD.MM.YYYY') txt, jsonb_build_object('tag', p.tag) werte
      from schicht c join plan p on p.wtag = c.wtag and p.bi = c.bi and p.d = c.d and not p.weg and (c.soll = '' or c.soll = p.wort)   -- un autre nom à cette place : un autre Kasten
    union all
    select r.w, r.k, 'fahrt', case when z.n = 1 then 80 else 50 end, r.zeit,
           'Dieses Fahrzeug hatte am ' || to_char(r.tag::date, 'DD.MM.YYYY') || case when z.n = 1 then ' genau eine Fahrt: ' else ' mehrere Fahrten, eine davon: ' end || r.titel, jsonb_build_object('tag', r.tag, 'fahrten', z.n)
      from roll r join ziele z on z.w = r.w where r.k is not null
    union all
    select st.w, k.k, 'klausel19', 85, '', 'Gleiche A-Nummer auf dem Dokument, im Einsatzzeitraum des Kastens', jsonb_build_object('anr', k.anr, 'tage', jsonb_build_array(st.eintag), 'gelesenIn', 'name')
      from st join kasten k on st.eintag between to_char(k.monday, 'YYYY-MM-DD') and to_char(k.monday + 6, 'YYYY-MM-DD') and position(k.anr in upper(st.name)) > 0
       and upper(st.name) ~ ('(^|[^A-Z0-9-])' || regexp_replace(k.anr, '([.*+?^${}()|\[\]\\])', '\\\1', 'g') || '(?![A-Z0-9-])')
    union all
    select x.w, min(x.k), 'schichtDesTages', 60, '', 'Die ablegende Person war an diesem Tag auf genau einem Kasten eingeplant', jsonb_build_object('person', min(x.wer), 'tag', min(x.eintag))
      from (select distinct st.w, st.wer, st.eintag, p.k from st join plan p on to_char(p.tag, 'YYYY-MM-DD') = st.eintag and p.da_name join public.schicht_zeilen z on z.schicht_id = p.sid
             where btrim(coalesce(st.wer, '')) <> '' and jsonb_typeof(z.roh) = 'array'
               and public.zuordnung_wort_1223(st.wer) = public.zuordnung_wort_1223(coalesce(nullif(btrim(regexp_replace(coalesce(z.roh ->> 2, ''), '\s+', ' ', 'g')), ''), btrim(regexp_replace(coalesce(z.roh ->> 1, ''), '\s+', ' ', 'g'))))) x
     group by x.w having count(*) = 1
    union all
    select st.w, z.zid, 'aehnlichesStueck', 70, '', 'Ein bereits zugeordnetes Dokument mit gleichem Lieferanten, Betrag und Tag', jsonb_build_object('wurzel', min(z.w))
      from st join bel o on o.id <> st.be ->> 'id' and public.zuordnung_wort_1223(o.e ->> 'tankstelle') = public.zuordnung_wort_1223(st.be ->> 'tankstelle') and o.e ->> 'belegBetrag' = st.be ->> 'belegBetrag'
             and left(o.e ->> 'createdAt', 10) = st.eintag
      join zei z on z.w = 'tb:' || o.id and z.art = 'kasten' and z.ja and not z.zu
     where st.w like 'tb:%' and btrim(coalesce(st.be ->> 'tankstelle', '')) <> '' and coalesce(st.be ->> 'belegBetrag', '0') !~ '^-?0*(\.0*)?$' group by st.w, z.zid
  ), je as (   -- une phrase par sorte d'indice et par Kasten
    select distinct on (i.w, i.k, i.art) i.* from indiz i order by i.w, i.k, i.art, i.zeit, i.txt
  ), wahl as (
    select j.w, j.k, least(98, max(j.pkt) + 5 * (count(*) - 1))::int pkt, min(nullif(j.zeit, '')) zeit, jsonb_agg(jsonb_build_object('art', j.art, 'text', j.txt, 'werte', j.werte) order by j.pkt desc, j.art) ind,
           exists (select 1 from zei z where z.w = j.w and z.art = 'kasten' and z.zid = j.k and z.zu) nein
      from je j group by j.w, j.k
  ), gut as (
    select w.*, row_number() over (partition by w.w order by w.pkt desc, w.zeit nulls last, w.k) nr, count(*) over (partition by w.w) n from wahl w where not w.nein
  ), fertig as (   -- déjà rangé par une personne dans le Kraftstoff (une proposition de la machine, pas encore libérée, ne compte pas)
    select st.w from st join public.app_state a on a.key = 'state:tankbelegzuordnung'
      cross join lateral (select case when jsonb_typeof(coalesce(nullif(a.value, ''), '{}')::jsonb) = 'object' then coalesce(nullif(a.value, ''), '{}')::jsonb -> st.beleg end z) x
     where jsonb_typeof(x.z) = 'object' and (coalesce(x.z ->> 'automatisch', 'false') <> 'true' or x.z ->> 'status' = 'freigegeben')
       and (coalesce(x.z ->> 'baustelleKey', '') <> '' or jsonb_array_length(case when jsonb_typeof(x.z -> 'ziele') = 'array' then x.z -> 'ziele' else '[]'::jsonb end) > 0)
  ), warum as (
    select st.w, case
        when coalesce(st.be, st.ae) is null then 'quelle'
        when exists (select 1 from wahl x where x.w = st.w) then 'verworfen'
        when st.fz is null and exists (select 1 from schicht c where c.w = st.w) then 'schicht'
        when st.fz is null then 'fahrzeug'
        when not exists (select 1 from roll r where r.w = st.w) then 'fahrt'
        else 'plan' end art,
      (select to_char(min(t.tag), 'DD.MM.YYYY') from tag t where t.w = st.w) tag from st
  )
  select st.w, case when f.w is not null then 'zugeordnet' when g.t is not null then 'vorschlag' else 'kein_treffer' end,
         case when f.w is null and g.t is null then case u.art when 'quelle' then 'die Quelle ist nicht mehr da' when 'verworfen' then 'schon von einer Person verworfen' when 'schicht' then 'die Schicht der Anfrage steht nicht mehr im Plan'
           when 'fahrzeug' then 'kein Fahrzeug eingetragen' when 'fahrt' then 'das Fahrzeug hatte an dem Tag keine Fahrt' else 'die Fahrt führt zu keiner Baustelle im Plan' end end,
         case when f.w is null and g.t is null then 'kein Treffer, weil ' || case u.art when 'quelle' then 'die Quelle im Kraftstoff nicht mehr da ist' when 'verworfen' then 'eine Person den Vorschlag schon verworfen hat'
           when 'schicht' then 'die Schicht der Anfrage nicht mehr im Plan steht' when 'fahrzeug' then 'kein Fahrzeug eingetragen ist'
           when 'fahrt' then 'das Fahrzeug am ' || coalesce(u.tag, 'unbekannten Tag') || ' keine Fahrt hatte' else 'die Fahrt am ' || coalesce(u.tag, 'unbekannten Tag') || ' zu keiner Baustelle im Plan führt' end end,
         case when f.w is null then g.t end
    from st join warum u on u.w = st.w left join fertig f on f.w = st.w
    left join lateral (select jsonb_agg(jsonb_build_object('ziel', x.k, 'indizien', jsonb_build_array(jsonb_build_object('art', 'treffer',
               'text', 'Sicherheit ' || x.pkt || ' von 100' || case when x.n > 1 then ', Möglichkeit ' || x.nr || ' von ' || x.n else '' end, 'werte', jsonb_build_object('punkte', x.pkt, 'nr', x.nr, 'von', x.n))) || x.ind) order by x.nr) t
             from gut x where x.w = st.w) g on true
   order by st.o;
$$;
revoke all on function public.zuordnung_kandidaten_1223(int) from public, anon, authenticated;
grant execute on function public.zuordnung_kandidaten_1223(int) to service_role;

-- le passage : le serveur chaque heure, et le bouton « Vorschläge suchen » (droit d'écrire les documents)
create or replace function public.zuordnung_suchen_1223(p_hoechstens int default 200)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  c_zeiger constant text := 'state:dokumentregister_zeiger';
  v_jetzt text := to_char(now() at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
  v_alt jsonb; v_neu jsonb; v_dazu jsonb; v_offen int; v_k uuid;
  n_zu int; n_neu int; n_gepr int; n_fertig int; v_ohne jsonb;
begin
  if auth.uid() is not null and not coalesce(public.authorize('dateien.write'), false) then raise exception 'Keine Berechtigung für Dokumente' using errcode = '42501'; end if;
  if not public.zwilling_blockaden_schalter('zuordnung:suchen_server_1223') then return jsonb_build_object('aus', true); end if;
  perform pg_advisory_xact_lock(hashtext('zuordnung_suchen_1223'));
  begin
    if not exists (select 1 from public.app_state a where a.key = 'state:fuelreq') or not exists (select 1 from public.app_state a where a.key = 'state:dokumentregister')
       or not exists (select 1 from public.plan_wochen w where w.deleted_at is null) then return jsonb_build_object('nicht_gelesen', true); end if;
    select coalesce(nullif(a.value, ''), '[]')::jsonb into v_alt from public.app_state a where a.key = c_zeiger for update;
    if v_alt is null or jsonb_typeof(v_alt) <> 'array' then return jsonb_build_object('nicht_gelesen', true); end if;

    -- une personne a choisi : les autres possibilités du même document se ferment, avec la raison
    select coalesce(jsonb_agg(case when t.weg then t.e || jsonb_build_object('geschlossenAm', v_jetzt, 'geschlossenVon', 'Zwilling', 'grund', 'Eine andere Zuordnung wurde bestätigt') else t.e end order by t.o), '[]'::jsonb), count(*) filter (where t.weg)
      into v_neu, n_zu
      from (select e, o, coalesce(e ->> 'herkunft' = 'vorschlag' and e ->> 'gesetztVon' = 'Zwilling' and coalesce(e ->> 'bestaetigt', '') <> 'true' and coalesce(e ->> 'geschlossenAm', '') = ''
                     and e ->> 'wurzel' in (select j ->> 'wurzel' from jsonb_array_elements(v_alt) j
                                             where j #>> '{ziel,art}' = 'kasten' and j ->> 'bestaetigt' = 'true' and coalesce(j ->> 'geschlossenAm', '') = ''), false) weg
              from jsonb_array_elements(v_alt) with ordinality x(e, o)) t;

    with k as materialized (select row_number() over () o, c.* from public.zuordnung_kandidaten_1223(p_hoechstens) c),
    merk as (
      insert into public.zuordnung_suche_1223 as s (wurzel, stand, grund, geprueft_am) select k.wurzel, k.stand, k.grund, clock_timestamp() from k
      on conflict (wurzel) do update set stand = excluded.stand, grund = excluded.grund, geprueft_am = excluded.geprueft_am returning 1
    ), neu as (
      select k.o, t.o o2, jsonb_build_object('id', k.wurzel || '>kasten:' || (t.e ->> 'ziel') || '>betrifft', 'wurzel', k.wurzel, 'ziel', jsonb_build_object('art', 'kasten', 'id', t.e ->> 'ziel'), 'rolle', 'betrifft',
               'version', 'aktuell', 'zeitraum', null, 'sids', null, 'gesetztVon', 'Zwilling', 'gesetztAm', v_jetzt, 'bestaetigt', false, 'herkunft', 'vorschlag', 'stand', null,
               'geschlossenAm', null, 'geschlossenVon', null, 'grund', null, 'indizien', t.e -> 'indizien') z
        from k cross join lateral jsonb_array_elements(k.treffer) with ordinality t(e, o) where k.stand = 'vorschlag'
    )
    select coalesce((select jsonb_agg(n.z order by n.o, n.o2) from neu n where not exists (select 1 from jsonb_array_elements(v_alt) x where x ->> 'id' = n.z ->> 'id')), '[]'::jsonb),
           (select count(*) from merk), (select count(*) from k where k.stand = 'zugeordnet'),
           (select coalesce(jsonb_agg(jsonb_build_object('grund', x.grund_art, 'anzahl', x.n) order by x.n desc, x.erst), '[]'::jsonb) from (select k.grund_art, count(*) n, min(k.o) erst from k where k.stand = 'kein_treffer' group by 1) x)
      into v_dazu, n_gepr, n_fertig, v_ohne;
  exception when invalid_text_representation or invalid_parameter_value or untranslatable_character then
    return jsonb_build_object('nicht_gelesen', true);   -- un magasin illisible : rien n'est écrit, et c'est dit
  end;
  n_neu := jsonb_array_length(v_dazu);
  if n_neu > 0 or n_zu > 0 then
    v_neu := v_neu || v_dazu;
    update public.app_state a set value = v_neu::text, version = coalesce(a.version, 0) + 1, updated_at = now() where a.key = c_zeiger;
    perform public.verlauf_schreiben('dokumentregister_vorschlaege', 'dateien', 'Zwilling', 'system', 'vorschlaege', null, null, null, null,
      jsonb_build_object('geprueft', n_gepr, 'gesetzt', n_neu, 'geschlossen', n_zu, 'quelle', 'server'));
  end if;
  -- une seule question groupée pour la Verwaltung, retirée quand plus rien n'attend
  select count(*) into v_offen from jsonb_array_elements(v_neu) e where e ->> 'herkunft' = 'vorschlag' and coalesce(e ->> 'bestaetigt', '') <> 'true' and coalesce(e ->> 'geschlossenAm', '') = '';
  if v_offen = 0 then
    perform set_config('josan.intern', 'on', true);
    update public.notifications n set zurueckgezogen_am = now() where n.quelle_id = 'dokumentregister_vorschlag:sammel' and n.zurueckgezogen_am is null;
    perform set_config('josan.intern', '', true);
  elsif n_neu > 0 then
    foreach v_k in array public.zwilling_verteil_konten(coalesce(public.zwilling_ersatz_profil('verwaltung'), 'verwaltung')) loop
      perform public.notification_upsert(v_k, 'dokumentregister_vorschlag', 'info', 'Zuordnungen zu bestätigen',
        case when v_offen = 1 then '1 Vorschlag wartet' else v_offen || ' Vorschläge warten' end || ' auf ein Ja oder Nein.', jsonb_build_object('view', 'datencenter'), 'dokumentregister_vorschlag:sammel');
    end loop;
  end if;
  return jsonb_build_object('geprueft', n_gepr, 'gesetzt', n_neu, 'geschlossen', n_zu, 'zugeordnet', n_fertig, 'offen', v_offen, 'ohne', v_ohne);
end;
$$;
revoke all on function public.zuordnung_suchen_1223(int) from public, anon;
grant execute on function public.zuordnung_suchen_1223(int) to authenticated, service_role;

do $job$
begin
  if to_regprocedure('cron.schedule(text,text,text)') is not null then
    if to_regclass('cron.job') is not null and to_regprocedure('cron.unschedule(text)') is not null and exists (select 1 from cron.job where jobname = 'zuordnung-suchen') then
      perform cron.unschedule('zuordnung-suchen');
    end if;
    perform cron.schedule('zuordnung-suchen', '51 * * * *', $c$ select public.zuordnung_suchen_1223(200) $c$);
  else
    raise notice 'pg_cron absent — job "zuordnung-suchen" à planifier au staging/prod.';
  end if;
end
$job$;
