-- =============================================================================
-- EXT-26 · 28.10.2026 — 3.5.4 · NUR LESEN. Zählt Einträge, die ein Client-
-- Normalisierer beim nächsten Ganzschreiben verwirft oder umschreibt.
-- Die Listen-Wache (trg_19_app_state_listen_wache, 20261030290000) sieht sie
-- dann als „fehlend“ → P0001 bei JEDER Schreibung des Schlüssels.
-- Auftrag: Koordinator #28 6474655628 (Antwort auf die FRAGE Normalisierer).
-- Ausführen: Deploy-Agent, vor dem Prod-Gang von 3.5.4. Gibt NUR Zahlen aus,
-- keine Inhalte. Keine Schreibung, keine Funktion, keine temporäre Tabelle.
--
-- Die Id zählt so wie in der Wache (app_state_listen_ids): Element ist ein
-- Objekt, id_feld ->> nicht leer. Gezählt werden die Fälle, die der Client
-- anders sieht:
--   dokumentregister        normRegisterDokument : wurzel = trim(wurzel), leer → verworfen
--   dokumentregister_zeiger normZeiger           : verworfen ohne trim(wurzel) / trim(ziel.art) / trim(ziel.id);
--                                                   id = trim(id) (umgeschrieben, wenn Leerraum)
--   akten                   normAktenRegister    : verwirft nur falsy Elemente (die keine nummer
--                                                   tragen, die Wache zählt sie nicht) → erwartet 0
-- Erwartung: register_* und zeiger_* = 0. Bei > 0 Entscheid vor Prod (Koordinator).
-- `akten_ohne_nummer_info` ist nur Auskunft (die Wache zählt solche Einträge nicht).
-- Lokal geprüft (PGlite, synthetische Zeilen): jeder Fall genau einmal gezählt.
-- =============================================================================
with zeilen as (
  select a.key,
         regexp_replace(a.key, '^demo:', '') as grund,
         a.value::jsonb as v
    from public.app_state a
   where a.key in ('state:dokumentregister', 'demo:state:dokumentregister',
                   'state:dokumentregister_zeiger', 'demo:state:dokumentregister_zeiger',
                   'state:akten', 'demo:state:akten')
),
elemente as (
  select z.key, z.grund, e
    from zeilen z,
         lateral jsonb_array_elements(case
           when z.grund = 'state:akten' and jsonb_typeof(z.v -> 'eintraege') = 'array' then z.v -> 'eintraege'
           when z.grund <> 'state:akten' and jsonb_typeof(z.v) = 'array' then z.v
           else '[]'::jsonb end) e
   where jsonb_typeof(e) = 'object'
)
select key,
       count(*) as eintraege_mit_objekt,
       count(*) filter (where grund = 'state:dokumentregister'
                          and coalesce(e ->> 'wurzel', '') <> ''
                          and btrim(e ->> 'wurzel') = '') as register_verworfen,
       count(*) filter (where grund = 'state:dokumentregister'
                          and coalesce(e ->> 'wurzel', '') <> ''
                          and btrim(e ->> 'wurzel') <> ''
                          and btrim(e ->> 'wurzel') <> e ->> 'wurzel') as register_wurzel_umgeschrieben,
       count(*) filter (where grund = 'state:dokumentregister_zeiger'
                          and coalesce(e ->> 'id', '') <> ''
                          and (btrim(coalesce(e ->> 'wurzel', '')) = ''
                               or btrim(coalesce(e #>> '{ziel,art}', '')) = ''
                               or btrim(coalesce(e #>> '{ziel,id}', '')) = '')) as zeiger_verworfen,
       count(*) filter (where grund = 'state:dokumentregister_zeiger'
                          and coalesce(e ->> 'id', '') <> ''
                          and btrim(e ->> 'id') <> e ->> 'id') as zeiger_id_umgeschrieben,
       count(*) filter (where grund = 'state:akten'
                          and coalesce(e ->> 'nummer', '') = '') as akten_ohne_nummer_info
  from elemente
 group by key
 order by key;
