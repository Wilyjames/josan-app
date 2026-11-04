-- =============================================================================
-- LOT G2 · PERF 03.11.2026 — DIE SPIEGEL VON app_state SCHREIBEN NUR NOCH, WAS
-- SICH ÄNDERT : trg_95_kv_spiegel (Bestätigungen, kv4) UND trg_96_kv_lese_form.
-- =============================================================================
-- BEFUND (Prod 03.11., lesend : pg_get_functiondef, md5(prosrc), EXPLAIN
-- ANALYZE der reinen Funktionen ; gemessen in PGlite mit ALLEN Migrationen,
-- Schalter read_from / kv_spiegel wie Prod, Werte in Prod-Grösse und -Gestalt —
-- Bank src/__tests__/lot-g2/) :
--  · trg_95_kv_spiegel → kvs_bestaetigungen_voll → kvs_bestaetigungen →
--    uebernahme_bestaetigungen() : bei JEDER Schreibung von state:conf2 ODER
--    state:conf die GANZE Übernahme — alle Einträge beider Schlüssel (Prod :
--    130 Wochen-Einträge, 486 Schicht-Antworten, 61 v1-Einträge), je Eintrag
--    ein « insert … on conflict do update … where distinct » mit vier
--    Nachschlagungen (schichten, schicht_zeilen, plan_wochen, mitarbeiter) und
--    dem BEFORE-INSERT-Auslöser trg_04_created_by (feuert auch ohne Einfügen).
--    PGlite : 118 ms (conf2), 133 ms (conf) je Schreibung ; geschrieben wird
--    fast nie mehr als eine Zeile (20261031099520 : « where distinct »).
--  · trg_96_kv_lese_form → kvl_form(spec, wert, kvl_entitaeten(…)) : die ganze
--    Lese-Form neu, über die SQL-Funktionen kvl_teil / kvl_zusammensetzen /
--    kvl_ordnung / kv4_id — je Teil, je Eintrag ein Funktionsaufruf, die
--    Entitäten als ein jsonb-Feld, das jeder Teil ganz durchsucht.
--    Prod (EXPLAIN ANALYZE, warm) : state:material ≈ 300 ms, fuhrpark ≈ 300,
--    msgs ≈ 130, fuelreq ≈ 130, koordination ≈ 65, conf2 ≈ 35 ms ;
--    PGlite : material 164, fuhrpark 168, msgs 116, unterkunft_entscheidungen
--    102, personalakte 59, fuelreq 49, conf2 34, koordination 25 ms.
--  · kv4_spiegeln (alle kv4-Domänen) ist schon eine Differenz alt/neu, zerlegt
--    aber beide Werte mit kv4_teile → kv4_id (SQL-Funktion mit Aggregat, nicht
--    einbettbar) je Listeneintrag : state:msgs (463 Einträge) 59 ms.
--
-- WAS (geschriebene Zeilen, Fehlermeldungen, Lese-Form IDENTISCH) :
--  ① kvs_bestaetigungen : mit altem Wert (UPDATE) ruft sie
--    uebernahme_bestaetigungen_aenderungen() statt der ganzen Übernahme ;
--    ohne alten Wert (INSERT, kv_spiegel_angleichen) die ganze, wie bisher.
--    uebernahme_bestaetigungen_aenderungen : EINE mengenbasierte Abfrage
--    (bestaetigungen_abweichende_gruppen) findet die Gruppen (woche_tag,
--    namens_schluessel), in denen die ganze Übernahme etwas schreiben WÜRDE —
--    eine Zeile fehlt, oder ihr Tupel aus der « where distinct »-Klausel
--    (wörtlich dieselben Ausdrücke, dieselben Nachschlagungen) unterscheidet
--    sich. Dann laufen DIESELBEN zwei Schleifen wie in
--    uebernahme_bestaetigungen (wörtlich), in derselben Reihenfolge, nur über
--    die Einträge dieser Gruppen. Warum gleich : Zeilen verschiedener Gruppen
--    sind disjunkt (unique (woche_tag, namens_schluessel[, schicht_key]) ;
--    source_key ist aus dem Eintragsschlüssel abgeleitet, also gruppenrein) ;
--    in einer Gruppe, in der kein Eintrag gegen den liegenden Stand schreibt,
--    schreibt auch die Folge nichts (der Stand ändert sich nie) ; jede andere
--    Gruppe läuft ganz, wie vorher. Nicht « alt gegen neu » : der Vergleich ist
--    « neu gegen Spiegel » — er heilt also auch, was die ganze Übernahme
--    heilte (Zeile per Kaskade weg, Schlüssel einer Schicht neu auflösbar,
--    Spiegel vorher AUS, Fehler einer früheren Schreibung).
--    Fehler : wirft die Erkennung (ungültiges Datum, kein Objekt …), läuft die
--    ganze Übernahme — dieselbe Meldung an derselben Stelle ; ein ungültiger
--    Eintrag ohne Zeile ist eine Gruppe und wirft in derselben Schleife.
--    josan.intern : wie vorher 'on', am Ende ''.
--  ② kv4_spiegeln : zerlegt alt und neu mit kv_spiegel_teile statt kv4_teile —
--    wörtlich kv4_teile (dieselben Formen, Meldungen, Reihenfolge), nur die
--    Kennung der Liste (kv4_id) als Ausdruck für die Fälle « id » und
--    « Feldname » ; eine zusammengesetzte Kennung (Feldliste) ruft kv4_id wie
--    vorher. Der Rest der Funktion wörtlich.
--  ③ kv_lese_form_trg : die Form kommt aus kv_lese_form_berechnen(domaene,
--    spec, wert) — dieselbe Form (o, r, w) wie kvl_form(spec, wert,
--    kvl_entitaeten(domaene, text)), in einem Durchgang je Teil, ohne
--    Entitäten-Feld, ohne Funktionsaufruf je Eintrag. Sie kennt die Formen
--    liste / objekt / wert (alle Lese-Domänen in Prod ausser verf (objekt2)
--    und notifstatus) ; für alles andere — und für jeden Wert, bei dem
--    kv4_teile werfen würde — gibt sie NULL zurück, und es rechnet kvl_form
--    wie bisher (dieselbe Meldung in kv_spiegel_fehler). Der Rest des
--    Auslösers wörtlich (die Form-Zeile wird bei jeder Schreibung neu
--    geschrieben : kv_version, updated_at — der Lese-Speicher kv_lese_wert
--    hängt an beiden).
--
-- NICHT GEÄNDERT : uebernahme_bestaetigungen (die ganze, für INSERT und
--  Angleichen), kvs_bestaetigungen_voll, kv_spiegel_trg, kv4_teile, kv4_id,
--  kvl_form / kvl_teil / kvl_zusammensetzen / kvl_ordnung (die Lesepforte,
--  Lot C), die Auslöser selbst (Ereignisse, WHEN, Reihenfolge),
--  trg_96_kv_zeilen_form / trg_97_u1 (Lot G — kv_zeilen_form_bauen rechnet
--  seinerseits kvl_form, conf2 ≈ 25 ms : dort, nicht hier), dokument* (Lot B),
--  die Domänen mit eigener Differenz (kv_aenderungen : zeitbefunde, ist …).
--  Keine Policy, kein GRANT an Rollen, keine Tabelle, keine Daten.
--
-- GEMESSEN (PGlite, Bank lot-g2, Basis = origin/zug5 mit 176000, N=100 je Schlüssel,
--  1700 Schritte ; Mediane je Schreibung, ganze UPDATE-Anweisung, vorher → nachher ;
--  WAL = pg_wal_lsn_diff je Schreibung) :
--  state:conf2 382 → 141 ms (kv_spiegel_trg 276 → 60, kv_lese_form_trg 33 → 6 ; der Rest :
--  kv_zeilen_form_trg 45 + kv_zeilen_blob_nachziehen 8 = Lot G) ; state:conf 285 → 75 ;
--  msgs 347 → 149 ; material 346 → 48 ; fuhrpark 319 → 65 ; unterkunft_entscheidungen 217 → 52 ;
--  personalakte 159 → 40 ; fuelreq 144 → 56 ; koordination 62 → 25 ; verwaltung 107 → 84 ;
--  app:stammdaten 40 → 43 (Rauschen, kein kv4-Teil berührt). Maschine geteilt (Last ≈ 30) :
--  absolute Zeiten hoch, das Verhältnis zählt. WAL : gleich (±6 Byte) — schon vorher schrieb
--  « where distinct » keine unveränderte Zeile ; der Gewinn ist Rechenzeit (Sperrdauer).
--
-- WELTEN : jeder Schritt nur, wenn die Basis die Prod-Fassung trägt
-- (md5(prosrc) wie Prod 03.11.) oder schon diese (Marke « LOT G2 ») — sonst
-- NOTICE, nichts geändert (wie 20261103120000). REJOUABLE : create or replace.
-- NACH 20261103176000 (Lot G, Zug 5) : Lot G ändert nur Auslöser (WHEN von
-- trg_17_*, trg_96_kv_zeilen_form, trg_97_u1), keine der drei hier ersetzten
-- Funktionen — ihr md5(prosrc) ist nach 176000 (und nach allen Migrationen
-- von origin/zug5 bis 20261103180395) derselbe wie Prod 03.11. ; die Bank
-- spielt die Basis mit ALLEN Migrationen von Zug 5 und prüft genau das (⓪).
-- Beweis : src/__tests__/lot-g2/spiegel-inkrementell-pglite.test.js.
-- ROLLBACK (die Fassung von vorher = Prod 03.11.) :
--   kvs_bestaetigungen   : 20261026230900 (create or replace) ;
--   kv4_spiegeln         : 20261027010000 (create or replace, Abschnitt kv4_spiegeln ; md5 987b019a…) ;
--   kv_lese_form_trg     : 20261027110500 (create or replace) ;
--   danach (frei) : drop function public.uebernahme_bestaetigungen_aenderungen(),
--     public.bestaetigungen_abweichende_gruppen(jsonb, jsonb),
--     public.kv_spiegel_teile(text, jsonb), public.kv_lese_form_berechnen(text, jsonb, jsonb).
-- =============================================================================

-- ② kv_spiegel_teile : kv4_teile, die Kennung eingebettet ------------------------
create or replace function public.kv_spiegel_teile(p_text text, p_spec jsonb)
returns table (teil text, eintrag_id text, daten jsonb)
language plpgsql
immutable
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  j    jsonb;
  s    jsonb;
  w    jsonb;
  pf   text[];
  art  text;   -- LOT G2 : 'feld' (id oder Feldname), 'liste' (kv4_id), 'keine'
  feld text;
begin
  if p_text is null then return; end if;
  j := p_text::jsonb;
  if jsonb_typeof(j) = 'null' then return; end if;
  for s in select x from jsonb_array_elements(p_spec) x loop
    pf := array(select jsonb_array_elements_text(coalesce(s -> 'pfad', '[]'::jsonb)));
    if cardinality(pf) = 0 then
      w := j;
    elsif jsonb_typeof(j) = 'object' then
      w := j #> pf;
    elsif j = '[]'::jsonb then
      continue;   -- ③ K4-KV4-LEER : leere Wurzel `[]` = keine Entität
    else
      raise exception 'kv4_teile : objet attendu à la racine, % lu', jsonb_typeof(j) using errcode = '22023';
    end if;
    if w is null or jsonb_typeof(w) = 'null' then continue; end if;
    if s ->> 'form' = 'wert' then
      return query select s ->> 'teil', ''::text, w;
    elsif s ->> 'form' = 'liste' then
      if w = '{}'::jsonb then continue; end if;   -- ① K4-KV4-LEER : `{}` = leere Liste
      if jsonb_typeof(w) <> 'array' then
        raise exception 'kv4_teile : liste attendue sous %, % lu', s ->> 'teil', jsonb_typeof(w) using errcode = '22023';
      end if;
      -- kv4_id(e, s -> 'id') : null/json-null → e ->> 'id' ; Zeichenkette → e ->> sie ; Feld → kv4_id ; sonst NULL
      art := case when s -> 'id' is null or jsonb_typeof(s -> 'id') = 'null' or jsonb_typeof(s -> 'id') = 'string' then 'feld'
                  when jsonb_typeof(s -> 'id') = 'array' then 'liste' else 'keine' end;
      feld := case when jsonb_typeof(s -> 'id') = 'string' then s -> 'id' #>> '{}' else 'id' end;
      if art = 'feld' then
        return query
          select distinct on (x.i) s ->> 'teil', x.i, x.e
            from (select case when jsonb_typeof(e) = 'object' then nullif(e ->> feld, '') end as i, e, o
                    from jsonb_array_elements(w) with ordinality as t(e, o)) x
           where x.i is not null
           order by x.i, x.o;
      elsif art = 'liste' then
        return query
          select distinct on (x.i) s ->> 'teil', x.i, x.e
            from (select public.kv4_id(e, s -> 'id') as i, e, o
                    from jsonb_array_elements(w) with ordinality as t(e, o)) x
           where x.i is not null
           order by x.i, x.o;
      end if;
    elsif s ->> 'form' in ('objekt', 'objekt2', 'objektliste') and w = '[]'::jsonb then
      continue;   -- ② K4-KV4-LEER : `[]` = leeres Objekt
    elsif s ->> 'form' = 'objekt' then
      if jsonb_typeof(w) <> 'object' then
        raise exception 'kv4_teile : objet attendu sous %, % lu', s ->> 'teil', jsonb_typeof(w) using errcode = '22023';
      end if;
      return query select s ->> 'teil', k, v from jsonb_each(w) as t(k, v);
    elsif s ->> 'form' = 'objekt2' then
      if jsonb_typeof(w) <> 'object' then
        raise exception 'kv4_teile : objet attendu sous %, % lu', s ->> 'teil', jsonb_typeof(w) using errcode = '22023';
      end if;
      return query
        select s ->> 'teil', a.k || '|' || b.k, b.v
          from jsonb_each(w) as a(k, v),
               jsonb_each(case when jsonb_typeof(a.v) = 'object' then a.v else '{}'::jsonb end) as b(k, v);
    elsif s ->> 'form' = 'objektliste' then
      if jsonb_typeof(w) <> 'object' then
        raise exception 'kv4_teile : objet attendu sous %, % lu', s ->> 'teil', jsonb_typeof(w) using errcode = '22023';
      end if;
      return query
        select distinct on (a.k, b.v #>> '{}') s ->> 'teil', a.k || '|' || (b.v #>> '{}'), b.v
          from jsonb_each(w) as a(k, v),
               jsonb_array_elements(case when jsonb_typeof(a.v) = 'array' then a.v else '[]'::jsonb end)
                 with ordinality as b(v, o)
         where jsonb_typeof(b.v) in ('string', 'number', 'boolean')
         order by a.k, b.v #>> '{}', b.o;
    else
      raise exception 'kv4_teile : forme inconnue %', s ->> 'form' using errcode = '22023';
    end if;
  end loop;
end;
$$;
revoke all on function public.kv_spiegel_teile(text, jsonb) from public, anon, authenticated;

-- ② kv4_spiegeln : wörtlich, kv4_teile → kv_spiegel_teile -----------------------
do $do$
declare
  v_ist text := (select md5(prosrc) from pg_proc
                  where oid = to_regprocedure('public.kv4_spiegeln(text, text, jsonb, text, text, bigint, text)'));
  v_src text := (select prosrc from pg_proc
                  where oid = to_regprocedure('public.kv4_spiegeln(text, text, jsonb, text, text, bigint, text)'));
begin
  if v_ist is distinct from '987b019ab766d06a1d57d61866fe9c29' and position('LOT G2' in coalesce(v_src, '')) = 0 then
    raise notice 'LOT G2 : kv4_spiegeln unveraendert (diese Welt traegt nicht die Prod-Fassung 03.11.)';
    return;
  end if;
  execute $fn$
create or replace function public.kv4_spiegeln(p_domaene text, p_tabelle text, p_spec jsonb, p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  r        record;
  v_schr   int := 0;
  v_weg    int := 0;
  v_fehler int := 0;
  v_n      int;
begin
  -- LOT G2 (03.11.2026) : kv_spiegel_teile = kv4_teile, die Kennung eingebettet
  if p_neu is null then
    -- la clé a disparu du KV : ses lignes partent (jamais une plus récente)
    execute format('delete from public.%I where quelle = $1 and coalesce(kv_version, 0) <= coalesce($2, 0)', p_tabelle)
      using p_key, p_version;
    get diagnostics v_weg = row_count;
    return jsonb_build_object('geschrieben', 0, 'entfernt', v_weg, 'fehler', 0);
  end if;
  for r in
    with a as materialized (select * from public.kv_spiegel_teile(p_alt, p_spec)),
         n as materialized (select * from public.kv_spiegel_teile(p_neu, p_spec))
    select n.teil, n.eintrag_id, n.daten, false as weg
      from n left join a on a.teil = n.teil and a.eintrag_id = n.eintrag_id
     where a.daten is distinct from n.daten
    union all
    select a.teil, a.eintrag_id, null::jsonb, true
      from a
     where not exists (select 1 from n where n.teil = a.teil and n.eintrag_id = a.eintrag_id)
  loop
    begin
      if r.weg then
        execute format('delete from public.%I where quelle = $1 and teil = $2 and eintrag_id = $3 '
                       'and coalesce(kv_version, 0) <= coalesce($4, 0)', p_tabelle)
          using p_key, r.teil, r.eintrag_id, p_version;
        v_weg := v_weg + 1;
      else
        execute format('insert into public.%I as t (quelle, teil, eintrag_id, daten, kv_version, updated_at) '
                       'values ($1, $2, $3, $4, $5, now()) '
                       'on conflict (quelle, teil, eintrag_id) do update set '
                       '  daten = excluded.daten, kv_version = excluded.kv_version, updated_at = now() '
                       'where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0) '
                       '  and t.daten is distinct from excluded.daten', p_tabelle)
          using p_key, r.teil, r.eintrag_id, r.daten, p_version;
        v_schr := v_schr + 1;
      end if;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values (p_domaene, p_key, p_version, left(md5(r.teil || '|' || r.eintrag_id), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;
  if p_alt is null then
    -- aligner toute la clé : ce que la table garde et que le KV n'a plus
    execute format('delete from public.%I t where t.quelle = $1 and coalesce(t.kv_version, 0) <= coalesce($2, 0) '
                   'and not exists (select 1 from public.kv_spiegel_teile($3, $4) n '
                   '                 where n.teil = t.teil and n.eintrag_id = t.eintrag_id)', p_tabelle)
      using p_key, p_version, p_neu, p_spec;
    get diagnostics v_n = row_count;
    v_weg := v_weg + v_n;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler);
end;
$$
$fn$;
end
$do$;

-- ① die Gruppen, in denen die ganze Übernahme schreiben würde ------------------
create or replace function public.bestaetigungen_abweichende_gruppen(p_conf jsonb, p_conf2 jsonb)
returns text[]
language sql
stable
security definer
set search_path = public, pg_temp
set enable_nestloop = off   -- ein Durchgang je Tabelle (Hash), nicht eine Indexsuche je Antwort
as $$
  -- Gruppe = length(woche_tag) || ':' || woche_tag || namens_schluessel (eindeutig lesbar)
  with k1 as (
    select e.value v, t.tag, public.namens_schluessel(substring(e.key from length(t.tag) + 2)) nk
      from jsonb_each(p_conf) e, lateral (select split_part(e.key, '_', 1) tag) t
     where jsonb_typeof(e.value) = 'string'
  ), g1 as (select * from k1 where nullif(tag, '') is not null and nullif(nk, '') is not null),
  k2 as (
    select e.value v, t.tag, public.namens_schluessel(substring(e.key from length(t.tag) + 2)) nk
      from jsonb_each(p_conf2) e, lateral (select split_part(e.key, '_', 1) tag) t
     where jsonb_typeof(e.value) = 'object'
  ), g2 as materialized (
    select k2.*, coalesce((select array_agg(s.value::jsonb #>> '{}')
                             from jsonb_array_elements(public.als_array(k2.v #> '{gedeckt,schluessel}')) as s), '{}') gs
      from k2 where nullif(tag, '') is not null and nullif(nk, '') is not null),
  s2 as (
    select g2.tag, g2.nk, x.key sk, x.value e
      from g2, jsonb_each(public.als_objekt(g2.v -> 'schichten')) x
     where jsonb_typeof(x.value) = 'object'
  ), ma as materialized (
    select q.nk, (select m.id from public.mitarbeiter m
                   where public.namens_schluessel(m.name) = q.nk and m.deleted_at is null limit 1) id
      from (select distinct nk from s2) q
  ), d as (
    -- state:conf (v1) : bestaetigt_am, quelle — fehlt die Zeile, oder unterscheidet sich das Tupel
    select g1.tag, g1.nk from g1
      left join public.wochen_bestaetigungen w on w.woche_tag = g1.tag and w.namens_schluessel = g1.nk
     where w.id is null
        or (coalesce(nullif(split_part(g1.v #>> '{}', '|', 1), '')::timestamptz, w.bestaetigt_am),
            (case when split_part(g1.v #>> '{}', '|', 2) = 'whatsapp' then 'whatsapp' else 'app' end)::public.bestaetigung_quelle)
           is distinct from (w.bestaetigt_am, w.quelle)
    union
    -- state:conf2 : gedeckt_am, gedeckte_schluessel
    select g2.tag, g2.nk from g2
      left join public.wochen_bestaetigungen w on w.woche_tag = g2.tag and w.namens_schluessel = g2.nk
     where w.id is null
        or (coalesce(nullif(g2.v #>> '{gedeckt,am}', '')::timestamptz, w.gedeckt_am),
            case when array_length(g2.gs, 1) is null then w.gedeckte_schluessel else g2.gs end)
           is distinct from (w.gedeckt_am, w.gedeckte_schluessel)
    union
    -- state:conf2 : jede Antwort (dasselbe Tupel wie die « where distinct »-Klausel ; die
    -- Nachschlagungen über eindeutige Schlüssel : höchstens eine Zeile, wie die Unterabfragen)
    select s2.tag, s2.nk from s2
      join ma on ma.nk = s2.nk
      left join public.schicht_bestaetigungen b
        on b.woche_tag = s2.tag and b.namens_schluessel = s2.nk and b.schicht_key = s2.sk
      left join public.schichten s
        on s.source_key = 'plan:' || s2.tag || ':' || split_part(s2.sk, ':', 1) || ':' || split_part(s2.sk, ':', 2)
      left join public.schicht_zeilen z
        on z.source_key = 'plan:' || s2.tag || ':' || split_part(s2.sk, ':', 1) || ':'
                          || split_part(s2.sk, ':', 2) || ':' || split_part(s2.sk, ':', 3)
      left join public.plan_wochen p on p.tag = s2.tag
     where b.id is null
        or (coalesce(s.id, b.schicht_id), coalesce(z.id, b.schicht_zeile_id), coalesce(p.id, b.woche_id),
            coalesce(ma.id, b.mitarbeiter_id),
            (case when coalesce(s2.e ->> 'st', '') in ('bestaetigt', 'abgelehnt', 'pendeln', 'offen')
                  then s2.e ->> 'st' else 'offen' end)::public.zuweisung_status,
            coalesce(nullif(s2.e ->> 'ts', '')::timestamptz, b.entschieden_am),
            (case when coalesce(s2.e ->> 'quelle', '') = 'whatsapp' then 'whatsapp' else 'app' end)::public.bestaetigung_quelle,
            nullif(btrim(coalesce(s2.e ->> 'grund', '')), ''),
            nullif(s2.e ->> 'v', ''),
            s2.e -> 'snap',
            coalesce((s2.e ->> 'stellvertretend')::boolean, false),
            nullif(btrim(coalesce(s2.e ->> 'erfasst_von', '')), ''))
           is distinct from
           (b.schicht_id, b.schicht_zeile_id, b.woche_id, b.mitarbeiter_id,
            b.status, b.entschieden_am,
            b.quelle, b.grund, b.fingerprint, b.schnappschuss, b.stellvertretend, b.erfasst_von)
  )
  select coalesce(array_agg(length(tag) || ':' || tag || nk), '{}') from d
$$;
revoke all on function public.bestaetigungen_abweichende_gruppen(jsonb, jsonb) from public, anon, authenticated;

-- ① die Übernahme, nur über diese Gruppen (die Schleifen wörtlich aus
--    uebernahme_bestaetigungen, 20261031099520) ---------------------------------
create or replace function public.uebernahme_bestaetigungen_aenderungen()
returns int
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_conf  jsonb;
  v_conf2 jsonb;
  v_gr    text[];
  v_ganz  boolean := false;
  v_k     text;
  v_v     jsonb;
  v_tag   text;
  v_nk    text;
  v_sk    text;
  v_e     jsonb;
  v_n     int := 0;
begin
  v_conf  := coalesce(public.kv_json('state:conf'),  '{}'::jsonb);
  v_conf2 := coalesce(public.kv_json('state:conf2'), '{}'::jsonb);
  begin
    v_gr := public.bestaetigungen_abweichende_gruppen(v_conf, v_conf2);
  exception when others then
    v_ganz := true;   -- die ganze Übernahme : dieselbe Meldung an derselben Stelle
  end;
  if v_ganz then return public.uebernahme_bestaetigungen(); end if;

  perform set_config('josan.intern', 'on', true);
  if cardinality(v_gr) = 0 then
    perform set_config('josan.intern', '', true);
    return 0;
  end if;

  -- La confirmation de SEMAINE v1 : « iso » ou « iso|whatsapp ».
  for v_k, v_v in select key, value from jsonb_each(v_conf) loop
    if jsonb_typeof(v_v) <> 'string' then continue; end if;
    v_tag := split_part(v_k, '_', 1);
    v_nk  := public.namens_schluessel(substring(v_k from length(v_tag) + 2));
    if nullif(v_tag, '') is null or nullif(v_nk, '') is null then continue; end if;
    if not (length(v_tag) || ':' || v_tag || v_nk) = any (v_gr) then continue; end if;   -- LOT G2
    insert into public.wochen_bestaetigungen as w (
      woche_id, woche_tag, namens_schluessel, name, mitarbeiter_id,
      bestaetigt_am, quelle, source_key)
    values (
      (select p.id from public.plan_wochen p where p.tag = v_tag),
      v_tag, v_nk, substring(v_k from length(v_tag) + 2),
      (select m.id from public.mitarbeiter m
        where public.namens_schluessel(m.name) = v_nk and m.deleted_at is null limit 1),
      nullif(split_part(v_v #>> '{}', '|', 1), '')::timestamptz,
      (case when split_part(v_v #>> '{}', '|', 2) = 'whatsapp' then 'whatsapp' else 'app' end)::public.bestaetigung_quelle,
      'conf:' || v_k)
    on conflict (woche_tag, namens_schluessel) do update set
      bestaetigt_am = coalesce(excluded.bestaetigt_am, w.bestaetigt_am),
      quelle = excluded.quelle, updated_at = now()
    where (coalesce(excluded.bestaetigt_am, w.bestaetigt_am), excluded.quelle)
          is distinct from (w.bestaetigt_am, w.quelle);
    v_n := v_n + 1;
  end loop;

  -- L'extension tri-état : la couverture du clic, puis chaque réponse.
  for v_k, v_v in select key, value from jsonb_each(v_conf2) loop
    if jsonb_typeof(v_v) <> 'object' then continue; end if;
    v_tag := split_part(v_k, '_', 1);
    v_nk  := public.namens_schluessel(substring(v_k from length(v_tag) + 2));
    if nullif(v_tag, '') is null or nullif(v_nk, '') is null then continue; end if;
    if not (length(v_tag) || ':' || v_tag || v_nk) = any (v_gr) then continue; end if;   -- LOT G2

    insert into public.wochen_bestaetigungen as w (
      woche_id, woche_tag, namens_schluessel, name, mitarbeiter_id,
      gedeckt_am, gedeckte_schluessel, source_key)
    values (
      (select p.id from public.plan_wochen p where p.tag = v_tag),
      v_tag, v_nk, substring(v_k from length(v_tag) + 2),
      (select m.id from public.mitarbeiter m
        where public.namens_schluessel(m.name) = v_nk and m.deleted_at is null limit 1),
      nullif(v_v #>> '{gedeckt,am}', '')::timestamptz,
      coalesce((select array_agg(s.value::jsonb #>> '{}')
                from jsonb_array_elements(public.als_array(v_v #> '{gedeckt,schluessel}')) as s), '{}'),
      'conf:' || v_k)
    on conflict (woche_tag, namens_schluessel) do update set
      gedeckt_am = coalesce(excluded.gedeckt_am, w.gedeckt_am),
      gedeckte_schluessel = case
        when array_length(excluded.gedeckte_schluessel, 1) is null then w.gedeckte_schluessel
        else excluded.gedeckte_schluessel end,
      updated_at = now()
    where (coalesce(excluded.gedeckt_am, w.gedeckt_am),
           case when array_length(excluded.gedeckte_schluessel, 1) is null then w.gedeckte_schluessel
                else excluded.gedeckte_schluessel end)
          is distinct from (w.gedeckt_am, w.gedeckte_schluessel);

    for v_sk, v_e in select key, value from jsonb_each(public.als_objekt(v_v -> 'schichten')) loop
      if jsonb_typeof(v_e) <> 'object' then continue; end if;
      insert into public.schicht_bestaetigungen as b (
        schicht_id, schicht_zeile_id, woche_id, woche_tag, namens_schluessel, name,
        mitarbeiter_id, schicht_key, status, entschieden_am, quelle, grund,
        fingerprint, schnappschuss, stellvertretend, erfasst_von, source_key)
      values (
        (select s.id from public.schichten s
          where s.source_key = 'plan:' || v_tag || ':' || split_part(v_sk, ':', 1) || ':' || split_part(v_sk, ':', 2)),
        (select z.id from public.schicht_zeilen z
          where z.source_key = 'plan:' || v_tag || ':' || split_part(v_sk, ':', 1) || ':'
                               || split_part(v_sk, ':', 2) || ':' || split_part(v_sk, ':', 3)),
        (select p.id from public.plan_wochen p where p.tag = v_tag),
        v_tag, v_nk, substring(v_k from length(v_tag) + 2),
        (select m.id from public.mitarbeiter m
          where public.namens_schluessel(m.name) = v_nk and m.deleted_at is null limit 1),
        v_sk,
        (case when coalesce(v_e ->> 'st', '') in ('bestaetigt', 'abgelehnt', 'pendeln', 'offen')
              then v_e ->> 'st' else 'offen' end)::public.zuweisung_status,
        coalesce(nullif(v_e ->> 'ts', '')::timestamptz, now()),
        (case when coalesce(v_e ->> 'quelle', '') = 'whatsapp' then 'whatsapp' else 'app' end)::public.bestaetigung_quelle,
        nullif(btrim(coalesce(v_e ->> 'grund', '')), ''),
        nullif(v_e ->> 'v', ''),
        v_e -> 'snap',
        coalesce((v_e ->> 'stellvertretend')::boolean, false),
        nullif(btrim(coalesce(v_e ->> 'erfasst_von', '')), ''),
        'conf2:' || v_k || '|' || v_sk)
      on conflict (woche_tag, namens_schluessel, schicht_key) do update set
        schicht_id = coalesce(excluded.schicht_id, b.schicht_id),
        schicht_zeile_id = coalesce(excluded.schicht_zeile_id, b.schicht_zeile_id),
        woche_id = coalesce(excluded.woche_id, b.woche_id),
        mitarbeiter_id = coalesce(excluded.mitarbeiter_id, b.mitarbeiter_id),
        status = excluded.status, entschieden_am = excluded.entschieden_am,
        quelle = excluded.quelle, grund = excluded.grund,
        fingerprint = excluded.fingerprint, schnappschuss = excluded.schnappschuss,
        stellvertretend = excluded.stellvertretend, erfasst_von = excluded.erfasst_von,
        updated_at = now()
      where (coalesce(excluded.schicht_id, b.schicht_id), coalesce(excluded.schicht_zeile_id, b.schicht_zeile_id),
             coalesce(excluded.woche_id, b.woche_id), coalesce(excluded.mitarbeiter_id, b.mitarbeiter_id),
             -- une entrée sans `ts` prend now() à l'insertion : relue, elle ne change pas.
             excluded.status, coalesce(nullif(v_e ->> 'ts', '')::timestamptz, b.entschieden_am),
             excluded.quelle, excluded.grund, excluded.fingerprint, excluded.schnappschuss, excluded.stellvertretend, excluded.erfasst_von)
            is distinct from
            (b.schicht_id, b.schicht_zeile_id, b.woche_id, b.mitarbeiter_id,
             b.status, b.entschieden_am,
             b.quelle, b.grund, b.fingerprint, b.schnappschuss, b.stellvertretend, b.erfasst_von);
      v_n := v_n + 1;
    end loop;
  end loop;

  perform set_config('josan.intern', '', true);
  return v_n;
end $$;
revoke all on function public.uebernahme_bestaetigungen_aenderungen() from public, anon, authenticated;

-- ① kvs_bestaetigungen : mit altem Wert nur die Änderungen ------------------------
do $do$
declare
  v_ist text := (select md5(prosrc) from pg_proc
                  where oid = to_regprocedure('public.kvs_bestaetigungen(text, text, bigint, text)'));
  v_src text := (select prosrc from pg_proc
                  where oid = to_regprocedure('public.kvs_bestaetigungen(text, text, bigint, text)'));
begin
  if v_ist is distinct from '4a72ab9817f815007367a1836bed2956' and position('LOT G2' in coalesce(v_src, '')) = 0 then
    raise notice 'LOT G2 : kvs_bestaetigungen unveraendert (diese Welt traegt nicht die Prod-Fassung 03.11.)';
    return;
  end if;
  execute $fn$
create or replace function public.kvs_bestaetigungen(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_n int;
begin
  if p_neu is null then return jsonb_build_object('geschrieben', 0); end if;
  -- LOT G2 (03.11.2026) : ohne alten Wert (INSERT, Angleichen) die ganze Übernahme,
  -- sonst nur die Gruppen, in denen sie etwas schreiben würde.
  if p_alt is null then
    v_n := public.uebernahme_bestaetigungen();
  else
    v_n := public.uebernahme_bestaetigungen_aenderungen();
  end if;
  return jsonb_build_object('geschrieben', v_n);
end;
$$
$fn$;
end
$do$;

-- ③ die Lese-Form in einem Durchgang ----------------------------------------------
create or replace function public.kv_lese_form_berechnen(p_domaene text, p_spec jsonb, p_j jsonb)
returns jsonb
language plpgsql
stable
set search_path = public, pg_temp
as $$
-- = kvl_form(p_spec, p_j, kvl_entitaeten(p_domaene, p_j::text)) für die Formen liste / objekt / wert ;
-- NULL = « nicht hier » (andere Form, Spezifikation ausserhalb, oder kv4_teile würde werfen).
declare
  s       jsonb;
  w       jsonb;
  pf      text[];
  v_einz  boolean;
  v_o     jsonb := '{}'::jsonb;
  v_x     jsonb := '{}'::jsonb;
  v_xs    jsonb;
  v_ids   jsonb;
  v_teile text[] := '{}';
  v_pf0   text[] := '{}';
  v_form  text;
  v_feld  text;
  v_n     int;
begin
  if p_domaene = 'notifstatus' or p_j is null or jsonb_typeof(p_j) = 'null'
     or jsonb_typeof(p_spec) is distinct from 'array' then return null; end if;
  v_n := jsonb_array_length(p_spec);
  if v_n = 0 then return null; end if;
  v_einz := v_n = 1 and jsonb_array_length(coalesce(p_spec -> 0 -> 'pfad', '[]'::jsonb)) = 0;
  if not v_einz and jsonb_typeof(p_j) <> 'object' then return null; end if;
  for s in select x from jsonb_array_elements(p_spec) x loop
    if jsonb_typeof(s) <> 'object' then return null; end if;
    v_form := s ->> 'form';
    if v_form is null or v_form not in ('liste', 'objekt', 'wert') or s ->> 'teil' is null or (s ->> 'teil') = any (v_teile) then
      return null;
    end if;
    if s ? 'pfad' then
      if jsonb_typeof(s -> 'pfad') <> 'array' then return null; end if;
      if exists (select 1 from jsonb_array_elements(s -> 'pfad') p where jsonb_typeof(p) <> 'string') then return null; end if;
    end if;
    v_teile := v_teile || (s ->> 'teil');
    pf := array(select jsonb_array_elements_text(coalesce(s -> 'pfad', '[]'::jsonb)));
    if v_einz then
      w := p_j;
    else
      if cardinality(pf) <> 1 or pf[1] = any (v_pf0) then return null; end if;
      v_pf0 := v_pf0 || pf[1];
      w := p_j -> pf[1];
    end if;
    v_xs := null;
    if v_form = 'wert' then
      if w is not null and jsonb_typeof(w) <> 'null' then v_xs := w; end if;
    elsif v_form = 'objekt' then
      if w is not null and jsonb_typeof(w) <> 'null' and w <> '[]'::jsonb then
        if jsonb_typeof(w) <> 'object' then return null; end if;   -- kv4_teile wirft
        if w <> '{}'::jsonb then v_xs := w; end if;
      end if;
    else   -- liste
      if w is not null and jsonb_typeof(w) <> 'null' and w <> '{}'::jsonb and jsonb_typeof(w) <> 'array' then
        return null;   -- kv4_teile wirft
      end if;
      if jsonb_typeof(w) = 'array' then
        if s -> 'id' is null or jsonb_typeof(s -> 'id') in ('null', 'string') then
          v_feld := case when jsonb_typeof(s -> 'id') = 'string' then s -> 'id' #>> '{}' else 'id' end;
          select jsonb_agg(z.i order by z.o), jsonb_agg(z.e order by z.o) into v_ids, v_xs
            from (select distinct on (y.i) y.i, y.e, y.o
                    from (select case when jsonb_typeof(t.e) = 'object' then nullif(t.e ->> v_feld, '') end i, t.e, t.o
                            from jsonb_array_elements(w) with ordinality t(e, o)) y
                   where y.i is not null order by y.i, y.o) z;
        else
          select jsonb_agg(z.i order by z.o), jsonb_agg(z.e order by z.o) into v_ids, v_xs
            from (select distinct on (y.i) y.i, y.e, y.o
                    from (select public.kv4_id(t.e, s -> 'id') i, t.e, t.o
                            from jsonb_array_elements(w) with ordinality t(e, o)) y
                   where y.i is not null order by y.i, y.o) z;
        end if;
        if v_ids is not null then v_o := v_o || jsonb_build_object(s ->> 'teil', v_ids); end if;
      end if;
    end if;
    if v_einz then
      v_x := coalesce(v_xs, case v_form when 'liste' then '[]'::jsonb when 'wert' then 'null'::jsonb else '{}'::jsonb end);
    elsif v_xs is not null then
      v_x := v_x || jsonb_build_object(pf[1], v_xs);
    end if;
  end loop;
  if v_x is not distinct from p_j then
    return jsonb_build_object('o', v_o);
  elsif jsonb_typeof(p_j) = 'object' and jsonb_typeof(v_x) = 'object'
        and not exists (select 1 from jsonb_object_keys(v_x) k where not p_j ? k) then
    return jsonb_build_object('o', v_o, 'r', (select coalesce(jsonb_object_agg(e.k, e.v), '{}'::jsonb)
                                                from jsonb_each(p_j) e(k, v) where v_x -> e.k is distinct from e.v));
  end if;
  return jsonb_build_object('o', v_o, 'w', p_j);
end;
$$;
revoke all on function public.kv_lese_form_berechnen(text, jsonb, jsonb) from public, anon, authenticated;

-- ③ kv_lese_form_trg : wörtlich, die Form aus kv_lese_form_berechnen ----------------
do $do$
declare
  v_ist text := (select md5(prosrc) from pg_proc where oid = to_regprocedure('public.kv_lese_form_trg()'));
  v_src text := (select prosrc from pg_proc where oid = to_regprocedure('public.kv_lese_form_trg()'));
begin
  if v_ist is distinct from 'aa117bc8edd93fe2b7aea98cae7c0e10' and position('LOT G2' in coalesce(v_src, '')) = 0 then
    raise notice 'LOT G2 : kv_lese_form_trg unveraendert (diese Welt traegt nicht die Prod-Fassung 03.11.)';
    return;
  end if;
  execute $fn$
create or replace function public.kv_lese_form_trg()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_dom  text;
  q      public.kv_lese_quellen;
  modus  text;
  v_j    jsonb;
begin
  if tg_op = 'DELETE' then
    delete from public.kv_lese_form where schluessel = old.key;
    return null;
  end if;
  if tg_op = 'UPDATE' and new.value is not distinct from old.value and new.version is not distinct from old.version then
    return null;
  end if;
  v_dom := public.kvl_domaene(new.key);
  if v_dom is null then return null; end if;
  select * into q from public.kv_lese_quellen where domaene = v_dom;
  if not public.kv_spiegel_an(q.spiegel) then return null; end if;
  -- 27.10.2026 perf : la forme ne sert qu'à la lecture tables — un domaine encore lu au KV ne la paie pas,
  -- une valeur trop grosse non plus (la porte retombe sur le KV)
  if new.value is null then
    delete from public.kv_lese_form where schluessel = new.key;
    return null;
  end if;
  -- une forme laissée d'une autre version ne sert jamais : la porte compare sa version à celle du KV
  modus := (select c.value ->> ('kvs:' || v_dom) from public.app_config c where c.key = 'read_from');
  if (modus is distinct from 'dual' and modus is distinct from 'tables')
     or octet_length(new.value) > public.kvl_max_bytes() then
    return null;
  end if;
  begin
    -- LOT G2 (03.11.2026) : dieselbe Form in einem Durchgang ; sonst kvl_form wie bisher
    v_j := new.value::jsonb;
    insert into public.kv_lese_form as f (schluessel, domaene, kv_version, form, updated_at)
    values (new.key, v_dom, new.version,
            coalesce(public.kv_lese_form_berechnen(v_dom, q.spec, v_j),
                     public.kvl_form(q.spec, v_j, public.kvl_entitaeten(v_dom, new.value))), now())
    on conflict (schluessel) do update
      set domaene = excluded.domaene, kv_version = excluded.kv_version, form = excluded.form, updated_at = now();
  exception when others then
    insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, sqlstate, meldung)
    values ('lese_' || v_dom, new.key, new.version, sqlstate, left(sqlerrm, 500));
  end;
  return null;
end;
$$
$fn$;
end
$do$;
