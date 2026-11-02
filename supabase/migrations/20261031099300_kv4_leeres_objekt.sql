-- =============================================================================
-- K4-KV4-LEER (29.10.2026, Koordinator #43 6504034648 / 6504072097) — EIN LEERER
-- BEHÄLTER IST LEER, NICHT UNLESBAR.
-- =============================================================================
-- BEFUND (Deploy, nur gelesen). Auf Prod trägt `state:nichtkonformitaeten` den
-- Wert `{}` (Objekt, Länge 2). Die kv4-Spezifikation dieser Domäne ist
-- `[{"teil": "", "pfad": [], "form": "liste"}]` (20261031093000). kv4_teile
-- (einzige Definition : 20261027010000_kv4_teile_werkzeug.sql, Z. 77–145)
-- wirft 22023 « liste attendue … object lu » (Z. 107), sobald eine Liste kein Tableau
-- ist — auch für das LEERE Objekt. kv4_lesbar fängt das als « falsch » ;
-- kv4_paritaet zählt daraus `unlesbar 1` (Z. 297), kv_lese_paritaet über
-- kvl_entitaeten → kv4_teile_lesen → kv4_teile ebenso (`unlesbar` der
-- Lese-Parität), und der Spiegel kv4_spiegeln schreibt einen Fehler. Das
-- sperrt später das Lese-Umschalten ; Daten fehlen keine.
--
-- WOHER `{}`. Die App schreibt die leere Form eines Magasins nicht immer in
-- der Form der Spezifikation : modules/demo/global.js LEER_WERT gibt `[]`
-- nur den Schlüsseln aus LEER_LISTE, allen anderen `{}` ; umgekehrt bekommen
-- Schlüssel aus LEER_LISTE `[]`, auch wo die Spezifikation Pfade trägt
-- (state:lohn, state:buero …). Beides heißt « nichts darin ».
--
-- WAS GEÄNDERT WIRD — nur kv4_teile, gleiche Signatur, gleiche Attribute
-- (plpgsql, immutable, search_path), genau drei neue Fälle, die bisher
-- warfen und jetzt « keine Entität » ergeben (wie JSON null und ein
-- fehlender Pfad schon heute) :
--   ① Teil mit Form 'liste' und Wert `{}` (leeres Objekt) ;
--   ② Teil mit Form 'objekt' / 'objekt2' / 'objektliste' und Wert `[]` ;
--   ③ Spezifikation mit Pfad und Wurzel `[]` (leeres Tableau).
-- Alles andere bleibt, wie es war : ein Objekt MIT Inhalt unter 'liste', ein
-- Tableau MIT Inhalt unter 'objekt', eine Zahl, ein String, kaputtes JSON
-- werfen weiter (→ unlesbar) ; Form 'wert' ist unverändert (`{}` bleibt dort
-- EINE Entität, die ganze Form) ; echte Einträge werden gleich gezählt.
-- kv4_lesbar, kv4_ohne_id, kv4_spiegeln, kv4_paritaet, kv4_teile_lesen und
-- die Lese-Parität erben die Änderung, ohne selbst neu definiert zu werden.
-- Für den Spiegel heißt das : `{}` wirkt wie `[]` (die Einträge der Tabelle
-- zu dieser Quelle gehen, wie bei jeder geleerten Liste) — nur wenn
-- app_config.kv_spiegel.<d> = "an".
--
-- Nichts wird geschrieben : kein KV, keine Tabelle, keine Konfiguration.
-- RECHTE : `create or replace` behält die Rechte der Funktion ; wiederholt
-- wird nur genau das revoke der Original-Migration (Z. 145), nichts darüber.
--
-- ROLLBACK : die vorherige Definition erneut einspielen, d. h. den Block
--   `create or replace function public.kv4_teile(p_text text, p_spec jsonb) …`
--   bis einschließlich `revoke all on function public.kv4_teile(text, jsonb)
--   from public, anon, authenticated;` aus
--   supabase/migrations/20261027010000_kv4_teile_werkzeug.sql (Z. 77–145)
--   unverändert ausführen. Keine Daten zurückzusetzen.
-- =============================================================================

create or replace function public.kv4_teile(p_text text, p_spec jsonb)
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
      return query
        select distinct on (x.i) s ->> 'teil', x.i, x.e
          from (select public.kv4_id(e, s -> 'id') as i, e, o
                  from jsonb_array_elements(w) with ordinality as t(e, o)) x
         where x.i is not null
         order by x.i, x.o;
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
revoke all on function public.kv4_teile(text, jsonb) from public, anon, authenticated;
