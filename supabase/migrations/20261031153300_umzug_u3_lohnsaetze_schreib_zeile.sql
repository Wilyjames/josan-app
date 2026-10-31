-- =============================================================================
-- K1-UMZUG-U3 (31.10.2026) — UMZUG DOMÄNE FÜR DOMÄNE, Los U3, Domäne 1 :
-- state:lohnsaetze. SCHREIB-TÜR JE ZEILE (Deploy „KV-PLAN Étape 6“,
-- Koordinator #43 6541726201, Deploy-Messung #43 6541757205).
-- =============================================================================
-- MANIFEST
--   Domäne        lohnsaetze (Schlüssel state:lohnsaetze, kein demo:)
--   Zeilen        public.lohnsatz_kv_eintraege (quelle, teil, eintrag_id) —
--                 loehne : eine Zeile je Person ; funktionsZusaetze, zuschlaege,
--                 vma : je eine Zeile (eintrag_id '') — Form wie 20261031070000
--   Tür           public.kv_zeile_schreiben(p_key, p_zeilen, p_basis)  NEU
--   Schalter      app_config.read_from["schreib_zeile.lohnsaetze"] = "an"
--                 fehlt / anderer Wert = AUS = heutiger Weg (die Tür schreibt
--                 dann nichts und antwortet grund 'schalter_aus')
--   Hilfen        kv_schreib_zeile_ziel(text), kv_schreib_zeile_modus(text),
--                 kv_schreib_zeile_gleich(text, text, text, text, text)  NEU
--   Rechte        unverändert. Die Tür ist SECURITY INVOKER : die KV-Kopie
--                 schreibt sie mit der RLS des Aufrufers (app_state_aendern,
--                 derselbe Schreibkreis wie heute) ; die Zeile schreibt der
--                 Spiegel trg_95 (kv4_spiegeln, SECURITY DEFINER) im SELBEN
--                 Statement. Keine neue Policy, role_permissions unberührt.
--   Daten         keine. Kein Rückfüllen, kein Schalter wird gesetzt.
--   Eingespielte Migrationen : keine geändert.
--
-- WARUM. Deploy (Prod, 7 Tage) : lohnsaetze 173 zusammengeführt / 1 Abbruch.
-- Der Client schreibt den GANZEN Wert von state:lohnsaetze (CAS auf die
-- Version des Schlüssels) : zwei Konten, die zwei VERSCHIEDENE Personen
-- ändern, kollidieren. Die Spiegel ändern daran nichts.
--
-- WAS. kv_zeile_schreiben(p_key, p_zeilen, p_basis) :
--   · p_zeilen = [{teil, id, alt, neu}] (1 bis 200), dieselbe Form wie
--     kv_eintraege_setzen (alt = die Zeile, wie der Browser sie gelesen hat,
--     neu = der neue Eintrag als JSON-Text, null = entfernen) ;
--   · nur mit Schalter "an" UND Spiegel lohnsaetze "an", sonst
--     {ok:false, grund:'schalter_aus' | 'spiegel_aus'} und nichts geschrieben ;
--   · die KV-Zeile wird gesperrt (for update, RLS des Aufrufers : wer sie
--     nicht ändern darf, sieht sie nicht → {ok:false, grund:'refus'}, der
--     heutige Weg nennt den Refus wie bisher) ;
--   · CAS JE ZEILE : jede Zeile muss noch `alt` sein, sonst
--     {ok:false, grund:'kollision', teil, id} und NICHTS geschrieben (kein
--     stiller Verlust). Verschiedene Zeilen kollidieren nie, egal wie weit die
--     Version des Schlüssels sich bewegt hat ;
--   · geschrieben wird über kv_eintraege_setzen (20261031070100) auf der
--     gesperrten Version : die KV-Kopie zieht der Server nach (die übrigen
--     Einträge zeichengenau), die Zeile in lohnsatz_kv_eintraege schreibt der
--     Spiegel im selben Statement ;
--   · danach PARITÄT JE ZEILE : jede geänderte Zeile muss in der Tabelle genau
--     `neu` tragen (entfernt = keine Zeile). Sonst wird ALLES zurückgerollt
--     und {ok:false, grund:'spiegel_fehler'} : der Client nimmt den heutigen
--     Weg (CAS des Schlüssels), nichts geht verloren ;
--   · Antwort {ok:true, version, zeilen} ; hat sich die Version seit p_basis
--     bewegt (fremde Zeilen), zusätzlich cas:'fiche' : der Client liest neu.
--
-- ROLLBACK (Reihenfolge) :
--   update public.app_config set value = value - 'schreib_zeile.lohnsaetze' where key = 'read_from';
--   drop function if exists public.kv_zeile_schreiben(text, jsonb, bigint);
--   drop function if exists public.kv_schreib_zeile_gleich(text, text, text, text, text);
--   drop function if exists public.kv_schreib_zeile_modus(text);
--   drop function if exists public.kv_schreib_zeile_ziel(text);
-- =============================================================================

-- ① das Ziel je Schlüssel (Domäne, Zeilentabelle). Weitere Domänen kommen mit
--    eigener Migration (create or replace) hinzu ; demo: ist nie ein Ziel.
create or replace function public.kv_schreib_zeile_ziel(p_key text)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select case
    when p_key = 'state:lohnsaetze'
      then '{"domaene": "lohnsaetze", "tabelle": "lohnsatz_kv_eintraege"}'::jsonb
  end
$$;
revoke all on function public.kv_schreib_zeile_ziel(text) from public, anon;
grant execute on function public.kv_schreib_zeile_ziel(text) to authenticated, service_role;

-- ② der Schalter je Domäne (Muster read_from) und der Spiegel : 'an' | 'schalter_aus' | 'spiegel_aus'
create or replace function public.kv_schreib_zeile_modus(p_domaene text)
returns text
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select case
    when coalesce((select value ->> ('schreib_zeile.' || p_domaene) from public.app_config where key = 'read_from'), '') <> 'an'
      then 'schalter_aus'
    when not public.kv_spiegel_an(p_domaene) then 'spiegel_aus'
    else 'an' end
$$;
revoke all on function public.kv_schreib_zeile_modus(text) from public, anon;
grant execute on function public.kv_schreib_zeile_modus(text) to authenticated, service_role;

-- ③ Parität je Zeile : trägt die Zeilentabelle genau `p_neu` (JSON-Text, null =
--    keine Zeile) ? Nur ja/nein, kein Inhalt ; nur für ein Ziel der Tür und nur
--    für wen die KV-Zeile lesbar ist (sonst null = nicht prüfbar).
create or replace function public.kv_schreib_zeile_gleich(p_key text, p_tabelle text, p_teil text, p_id text, p_neu text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_daten jsonb;
  v_neu   jsonb := case when p_neu is null then null else p_neu::jsonb end;
begin
  if p_tabelle is distinct from (public.kv_schreib_zeile_ziel(p_key) ->> 'tabelle') then
    raise exception 'kv_schreib_zeile_gleich : kein Ziel der Zeilen-Tür (%)', p_key using errcode = '22023';
  end if;
  if not coalesce(public.app_state_lesbar(p_key), false) then return null; end if;
  execute format('select daten from public.%I where quelle = $1 and teil = $2 and eintrag_id = $3', p_tabelle)
    into v_daten using p_key, p_teil, p_id;
  if v_neu is null or jsonb_typeof(v_neu) = 'null' then return v_daten is null; end if;
  return v_daten is not distinct from v_neu;
end;
$$;
revoke all on function public.kv_schreib_zeile_gleich(text, text, text, text, text) from public, anon;
grant execute on function public.kv_schreib_zeile_gleich(text, text, text, text, text) to authenticated, service_role;

-- ④ die Tür
create or replace function public.kv_zeile_schreiben(p_key text, p_zeilen jsonb, p_basis bigint default null)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = public, pg_temp
as $$
declare
  v_ziel  jsonb := public.kv_schreib_zeile_ziel(p_key);
  v_modus text;
  v_db    bigint;
  r       jsonb;
  a       jsonb;
  v_gl    boolean;
begin
  if v_ziel is null then
    raise exception 'kv_zeile_schreiben : Schlüssel nicht zugelassen (%)', p_key using errcode = '22023';
  end if;
  if p_zeilen is null or jsonb_typeof(p_zeilen) <> 'array' or jsonb_array_length(p_zeilen) = 0
     or jsonb_array_length(p_zeilen) > 200 then
    raise exception 'kv_zeile_schreiben : 1 bis 200 Zeilen erwartet' using errcode = '22023';
  end if;
  v_modus := public.kv_schreib_zeile_modus(v_ziel ->> 'domaene');
  if v_modus <> 'an' then return jsonb_build_object('ok', false, 'grund', v_modus); end if;

  -- die KV-Zeile, wie die RLS des Aufrufers sie zum ÄNDERN zeigt, gesperrt bis zum Ende
  select a2.version into v_db from public.app_state a2 where a2.key = p_key for update;
  if not found then return jsonb_build_object('ok', false, 'grund', 'refus'); end if;

  begin
    -- CAS je Zeile auf der gesperrten Version : verschiedene Zeilen gehen immer durch
    r := public.kv_eintraege_setzen(p_key, p_zeilen, v_db);
    if not coalesce((r ->> 'ok')::boolean, false) then
      if r ? 'teil' then return r; end if;            -- dieselbe Zeile : kollision, nichts geschrieben
      return jsonb_build_object('ok', false, 'grund', 'refus');   -- Zeile gesperrt gesehen, Änderung verweigert (RLS)
    end if;
    -- Parität je Zeile : die Tabelle trägt jetzt genau, was der Browser geschrieben hat
    for a in select * from jsonb_array_elements(p_zeilen) loop
      v_gl := public.kv_schreib_zeile_gleich(p_key, v_ziel ->> 'tabelle', coalesce(a ->> 'teil', ''),
                coalesce(a ->> 'id', ''), case when jsonb_typeof(a -> 'neu') = 'string' then a ->> 'neu' end);
      if v_gl is false then
        raise exception 'kv_zeile_schreiben : Zeile weicht ab' using errcode = 'P0K1U';
      end if;
    end loop;
  exception when sqlstate 'P0K1U' then
    return jsonb_build_object('ok', false, 'grund', 'spiegel_fehler');
  end;
  return jsonb_build_object('ok', true, 'version', (r ->> 'version')::bigint, 'zeilen', jsonb_array_length(p_zeilen))
         || case when p_basis is distinct from v_db then jsonb_build_object('cas', 'fiche') else '{}'::jsonb end;
end;
$$;
revoke all on function public.kv_zeile_schreiben(text, jsonb, bigint) from public, anon;
grant execute on function public.kv_zeile_schreiben(text, jsonb, bigint) to authenticated, service_role;
comment on function public.kv_zeile_schreiben(text, jsonb, bigint) is
  'K1-UMZUG-U3 : Schreib-Tuer je Zeile (state:lohnsaetze) ; Schalter read_from[schreib_zeile.<d>]=an, Standard AUS ; CAS je Zeile (alt), KV-Kopie serverseitig, Paritaet je Zeile ; RLS des Aufrufers.';
