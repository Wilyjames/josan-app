-- =============================================================================
-- 20261111101000 · LOT A (11.11.2026) — MIETMATERIAL : EINE ZEILE JE MIETVORGANG.
-- Inhaber : « Tout doit être ligne par ligne, domaine par domaine. Il ne doit plus
-- y avoir de collision dans le serveur. »
-- =============================================================================
-- BEFUND. Der Mietmaterial-Teil (10.11.) legt seine Mietvorgänge in den Teil
-- `miete` von state:material. Dieser Teil steht in KEINER Spezifikation :
--   · an der Zeilen-Tür (kv_zeilen_domaenen « material », 20261031560200) ist er
--     « außerhalb der Teile » → jede Miet-Geste schreibt den GANZEN Wert mit dem
--     CAS des Schlüssels : zwei Personen der Materialwirtschaft an zwei
--     verschiedenen Mietvorgängen kollidieren, und jede andere Schreibung von
--     state:material wirft sie zurück ;
--   · im Lese-Spiegel (material_kv_eintraege, kv_lese_quellen « material »,
--     20261027080000) liegt er als Ganzes im Rest der Form (kv_lese_form.r) —
--     keine Zeile je Mietvorgang.
--
-- WAS DIESE MIGRATION ANLEGT — UND WAS SIE NICHT TUT.
--   Sie legt drei Funktionen an und stellt kvs_material_voll auf « Spezifikation
--   je Schalter ». SIE SCHALTET NICHTS : ohne den Schalter
--   read_from["material:miete_zeilen"] = "an" (Standard AUS) verhält sich der
--   Server Zeichen für Zeichen wie vorher — dieselbe Tür-Spezifikation (4 Teile),
--   dieselbe Spiegel-Spezifikation (9 Teile), `miete` weiter im Rest der Form.
--
--   ① material_miete_zeilen_an()            STABLE DEFINER — der Schalter.
--   ② material_spiegel_spec()               STABLE DEFINER — die Spiegel-
--        Spezifikation von state:material : die 9 Teile aus 20261027080000,
--        Zeichen für Zeichen, und NUR bei Schalter AN zusätzlich
--        {"teil": "miete", "pfad": ["miete"], "form": "liste"}.
--   ③ kvs_material_voll(alt, neu, version, key) — aus ihrer LETZTEN Definition
--        (20261027080000, Z. 139-171 ; keine jüngere Migration definiert sie neu) :
--        gleiche Signatur, plpgsql, SECURITY DEFINER, search_path public, pg_temp,
--        gleiche REVOKEs, gleicher Körper. EINZIGER Unterschied : die Spezifikation
--        kommt aus ② statt aus dem Literal. Schalter AUS ⇒ dieselbe Spezifikation.
--   ④ material_miete_zeilen_schalten(p_ein boolean) — DIE EINE UMLEGE-FUNKTION,
--        nur für den Eigentümer (kein Grant an anon/authenticated/service_role).
--        In EINER Transaktion, unter der Sperre der KV-Zeile state:material
--        (die Schreiber warten, keiner sieht einen halben Zustand) :
--          a. Vorprüfung (nur EIN) : `miete` fehlt oder ist eine Liste von
--             Objekten mit eindeutiger, nicht leerer Text-id — sonst Abbruch,
--             nichts geändert ;
--          b. der Schalter in app_config.read_from ;
--          c. die Tür : kv_zeilen_domaenen « material » bekommt / verliert den
--             Teil `miete` (die 4 anderen Teile bleiben, wie sie sind) ;
--          d. der Spiegel : kv_lese_quellen « material » bekommt / verliert ihn ;
--          e. ÜBERNAHME (nur EIN, idempotent) : die Zeilen der Tür
--             (kv_zeilen_rueckfuellen : nur fehlende) und die Spiegel-Zeilen
--             (kv4_spiegeln mit der neuen Spezifikation : eine Zeile je
--             Mietvorgang in material_kv_eintraege) ;
--          f. die Form neu (kv_lese_paritaet('material', true)) und der BEWEIS :
--             Wert aus den Zeilen = KV-Wert. Abweichung, unlesbar oder ein
--             Spiegel-Fehler ⇒ EXCEPTION ⇒ alles rollt zurück, der Schalter
--             bleibt, wo er war.
--        Rückgabe : die Zählungen (Mietvorgänge, Zeilen, Parität).
--        Ein zweiter Aufruf mit demselben Wert ändert nichts (idempotent).
--
-- KEINE DATEN. app_state wird weder hier noch beim Umlegen geschrieben : kein
-- Mietvorgang wird geändert, verschoben oder gelöscht. Die Zeilen sind KOPIEN
-- (Spiegel und Tür-Zeilen) des KV-Werts ; der KV bleibt die Wahrheit und der
-- Rückweg. Beim Rückweg (AUS) bleiben die `miete`-Zeilen in material_kv_eintraege
-- und kv_zeilen als Spur stehen : keine Spezifikation liest sie mehr (kvl_teil
-- liest nur die Teile der Spezifikation) ; ein erneutes EIN gleicht sie an.
--
-- RECHTE. Unverändert : keine Policy, kein Grant an eine Rolle der Anwendung,
-- kein role_permissions. Die Tür kv_zeilen_setzen bleibt SECURITY INVOKER (wer
-- state:material nicht schreiben darf, darf es auch je Zeile nicht). Die
-- Spiegel-Tabelle material_kv_eintraege behält ihre Policy (app_state_lesbar) :
-- ein Mitarbeiter-Konto liest state:material nur « en part » und sieht keine
-- Zeile ; seine Teilsicht (app_state_ma_material_sicht, 20261110110100) nimmt
-- `miete` aus dem ZUSAMMENGESETZTEN Wert, mit oder ohne Schalter.
-- Bank : src/__tests__/lot-a/miete-zeilen-pglite.test.js.
--
-- ALTE CLIENTS (PWA im Cache, ohne den Teil `miete`) : sie schreiben `miete`
-- weiter als ganzen Wert mit dem CAS des Schlüssels. Jede Zeilen-Schreibung hebt
-- die Version des Schlüssels → ihr Blob kollidiert wie heute und wird auf dem
-- frischen Stand wiederholt ; der Nachzieh-Auslöser (trg_97_u1_kv_zeilen_blob)
-- zieht die Zeilen nach und setzt die Marke kv_zeilen_fremd ; die Tür vergleicht
-- `alt` mit dem KV-TEXT selbst, eine Zeilen-Geste überschreibt also nie, was ein
-- alter Client inzwischen geschrieben hat.
--
-- REJOUABLE : create or replace ; keine Datenänderung.
-- ROLLBACK (erst Schalter AUS : select public.material_miete_zeilen_schalten(false);) :
--   kvs_material_voll aus 20261027080000 erneut einspielen ;
--   drop function public.material_miete_zeilen_schalten(boolean) ;
--   drop function public.material_spiegel_spec() ;
--   drop function public.material_miete_zeilen_an() ;
-- =============================================================================

-- ① der Schalter -------------------------------------------------------------
create or replace function public.material_miete_zeilen_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'material:miete_zeilen' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
comment on function public.material_miete_zeilen_an() is
  'LOT A (11.11.2026) : Schalter app_config.read_from["material:miete_zeilen"] = "an" (eine Zeile je Mietvorgang). Absent = AUS.';
revoke all on function public.material_miete_zeilen_an() from public, anon;
grant execute on function public.material_miete_zeilen_an() to authenticated, service_role;

-- ② die Spiegel-Spezifikation von state:material ------------------------------
create or replace function public.material_spiegel_spec()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select '[{"teil": "inventar", "pfad": ["inventar"], "form": "liste"}, {"teil": "bewegungen", "pfad": ["bewegungen"], "form": "liste"},
        {"teil": "rueckgaben", "pfad": ["rueckgaben"], "form": "liste"}, {"teil": "verbrauch", "pfad": ["verbrauch"], "form": "liste"},
        {"teil": "nichtErhalten", "pfad": ["nichtErhalten"], "form": "liste"}, {"teil": "audit", "pfad": ["audit"], "form": "liste"},
        {"teil": "vorschlagEntscheidungen", "pfad": ["vorschlagEntscheidungen"], "form": "wert"},
        {"teil": "qrEinzelKategorien", "pfad": ["qrEinzelKategorien"], "form": "wert"},
        {"teil": "geloeschteStammdaten", "pfad": ["geloeschteStammdaten"], "form": "wert"}]'::jsonb
      || case when public.material_miete_zeilen_an()
              then '[{"teil": "miete", "pfad": ["miete"], "form": "liste"}]'::jsonb else '[]'::jsonb end;
$$;
comment on function public.material_spiegel_spec() is
  'LOT A (11.11.2026) : Spezifikation des Spiegels material_kv_eintraege — die 9 Teile aus 20261027080000, bei Schalter material:miete_zeilen zusaetzlich miete (liste).';
revoke all on function public.material_spiegel_spec() from public, anon, authenticated;

-- ③ die Hülle des Spiegels : dieselbe, die Spezifikation aus ② -------------------
create or replace function public.kvs_material_voll(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_alt jsonb;
  v_kv4 jsonb;
begin
  begin
    v_alt := public.kvs_material(p_alt, p_neu, p_version, p_key);
  exception when others then
    insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, sqlstate, meldung)
    values ('material', p_key, p_version, sqlstate, left('inventar : ' || sqlerrm, 500));
  end;
  begin
    v_kv4 := public.kv4_spiegeln('material', 'material_kv_eintraege',
      public.material_spiegel_spec(),   -- LOT A : die 9 Teile wie bisher ; bei Schalter material:miete_zeilen auch miete
      p_alt, p_neu, p_version, p_key);
  exception when others then
    insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, sqlstate, meldung)
    values ('material', p_key, p_version, sqlstate, left('kv4 : ' || sqlerrm, 500));
  end;
  return jsonb_build_object('inventar', v_alt, 'kv4', v_kv4);
end;
$$;
revoke all on function public.kvs_material_voll(text, text, bigint, text) from public, anon, authenticated;

-- ④ die eine Umlege-Funktion ---------------------------------------------------
create or replace function public.material_miete_zeilen_schalten(p_ein boolean)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  c_key   constant text  := 'state:material';
  c_teil  constant jsonb := '{"teil": "miete", "pfad": ["miete"], "form": "liste"}';
  v_text  text;
  v_ver   bigint;
  v_wert  jsonb;
  v_miete jsonb;
  v_n     int := 0;
  v_rf    jsonb;
  v_kv4   jsonb;
  v_par   jsonb;
  v_f0    bigint;
begin
  if p_ein is null then
    raise exception 'material_miete_zeilen_schalten : true (EIN) oder false (AUS) erwartet' using errcode = '22023';
  end if;
  -- Die Sperre : die KV-Zeile. Jede Schreibung von state:material wartet, bis das Umlegen festgeschrieben ist.
  select a.value, a.version into v_text, v_ver from public.app_state a where a.key = c_key for update;
  v_wert := case when v_text is null then null else v_text::jsonb end;
  v_miete := case when jsonb_typeof(v_wert) = 'object' then v_wert -> 'miete' end;
  if jsonb_typeof(v_miete) = 'array' then v_n := jsonb_array_length(v_miete); end if;

  -- a. Vorprüfung : jeder Mietvorgang ist als Zeile ausdrückbar (sonst bleibt alles, wie es ist)
  if p_ein and v_miete is not null and jsonb_typeof(v_miete) <> 'null' then
    if jsonb_typeof(v_miete) <> 'array' then
      raise exception 'material_miete_zeilen_schalten : miete ist keine Liste — nichts umgelegt' using errcode = '22023';
    end if;
    if exists (select 1 from jsonb_array_elements(v_miete) e
                where jsonb_typeof(e) <> 'object' or jsonb_typeof(e -> 'id') <> 'string' or coalesce(e ->> 'id', '') = '') then
      raise exception 'material_miete_zeilen_schalten : ein Mietvorgang ohne id — nichts umgelegt' using errcode = '22023';
    end if;
    if (select count(distinct e ->> 'id') from jsonb_array_elements(v_miete) e) <> v_n then
      raise exception 'material_miete_zeilen_schalten : doppelte id in miete — nichts umgelegt' using errcode = '22023';
    end if;
  end if;

  -- b. der Schalter
  if p_ein then
    insert into public.app_config (key, value) values ('read_from', '{"material:miete_zeilen": "an"}'::jsonb)
    on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value;
  else
    update public.app_config set value = value - 'material:miete_zeilen' where key = 'read_from' and value ? 'material:miete_zeilen';
  end if;

  -- c. die Tür (kv_zeilen_setzen) : die Anmeldung von state:material mit / ohne den Teil miete
  update public.kv_zeilen_domaenen d
     set spec = coalesce((select jsonb_agg(x order by n) from jsonb_array_elements(d.spec) with ordinality t(x, n)
                           where coalesce(x ->> 'teil', '') <> 'miete'), '[]'::jsonb)
                || case when p_ein then jsonb_build_array(c_teil) else '[]'::jsonb end
   where d.domaene = 'material';

  -- d. der Spiegel : dieselbe Spezifikation wie kvs_material_voll (material_spiegel_spec liest den Schalter aus b.)
  update public.kv_lese_quellen q set spec = public.material_spiegel_spec() where q.domaene = 'material';

  -- e. Übernahme (nur EIN ; idempotent) — Kopien des KV-Werts, app_state wird nicht geschrieben
  if p_ein and v_text is not null then
    if exists (select 1 from public.kv_zeilen_domaenen d where d.domaene = 'material') then
      v_rf := public.kv_zeilen_rueckfuellen('material', true);
    end if;
    if public.kv_spiegel_an('material') then
      select coalesce(max(f.id), 0) into v_f0 from public.kv_spiegel_fehler f;
      v_kv4 := public.kv4_spiegeln('material', 'material_kv_eintraege', public.material_spiegel_spec(), null, v_text, v_ver, c_key);
      if coalesce((v_kv4 ->> 'fehler')::int, 0) > 0
         or exists (select 1 from public.kv_spiegel_fehler f where f.id > v_f0 and f.schluessel = c_key) then
        raise exception 'material_miete_zeilen_schalten : Spiegel-Fehler bei der Übernahme (%) — nichts umgelegt', v_kv4 using errcode = 'P0001';
      end if;
    end if;
  end if;

  -- f. die Form neu und der Beweis : der Wert aus den Zeilen ist der KV-Wert
  if public.kv_spiegel_an('material') and exists (select 1 from public.kv_lese_quellen q where q.domaene = 'material') then
    v_par := public.kv_lese_paritaet('material', true);
    if coalesce((v_par ->> 'abweichend')::int, 0) > 0 or coalesce((v_par ->> 'unlesbar')::int, 0) > 0
       or coalesce((v_par ->> 'form_fehlt')::int, 0) > 0 then
      raise exception 'material_miete_zeilen_schalten : Parität nicht 0 (%) — nichts umgelegt', v_par using errcode = 'P0001';
    end if;
  end if;

  return jsonb_build_object('schalter', case when p_ein then 'an' else 'aus' end, 'mietvorgaenge', v_n, 'kv_version', v_ver,
    'tuer_zeilen', v_rf, 'spiegel', v_kv4, 'paritaet', v_par,
    'spiegel_zeilen_miete', (select count(*) from public.material_kv_eintraege m where m.quelle = c_key and m.teil = 'miete'));
end;
$$;
comment on function public.material_miete_zeilen_schalten(boolean) is
  'LOT A (11.11.2026) : legt « eine Zeile je Mietvorgang » um (Schalter material:miete_zeilen, Tuer-Anmeldung, Spiegel-Spezifikation, Uebernahme, Form, Paritaet) — eine Transaktion unter der Sperre der KV-Zeile ; Paritaet <> 0 = Abbruch. Nur Eigentuemer.';
revoke all on function public.material_miete_zeilen_schalten(boolean) from public, anon, authenticated, service_role;
