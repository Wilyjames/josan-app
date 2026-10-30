-- =============================================================================
-- K3-KOLL-REST (30.10.2026, Koordinator #20 6521834160 Punkt 4) — SCHREIBEN JE
-- EINTRAG auch für state:material, state:fuelreq, state:unterkunft{,_vertraege,
-- _zahlungen,_zuordnungen}, state:conf2 und state:ln.
-- =============================================================================
-- WARUM. Prod 30.10 (kv_kollision_zaehler) : state:material 7, unterkunft_* 5,
-- dazu state:conf2, state:ln, state:fuelreq. Jede Geste dieser Module ersetzt
-- den GANZEN Wert mit CAS auf die Version des Schlüssels (material/repository.js
-- :433 und folgende, kraftstoff/repository.js:636 …, unterkunft/repository.js
-- :141 …, bestaetigung/repository.js:198 …, ln/repository.js:165 …) : zwei
-- Konten an zwei VERSCHIEDENEN Einträgen kollidieren, und jede Geste von
-- material hängt zudem einen Eintrag an `audit` an.
--
-- WAS. Dieselbe Tür kv_eintraege_setzen (20261031070100, K3-DOMAENEN), keine
-- neue : ① kv_eintrag_spec kennt die Schlüssel oben, mit den Teilen von
-- kv_lese_quellen (kvLeseQuellen.js) ; ② der Schalter je Domäne
-- read_from["<d>:cas"] = "eintrag" mit d = material, kraftstoff, unterkunft,
-- bestaetigung, ln (fehlt = CAS des Schlüssels wie heute) ; ③ Bedingung ③
-- (bei bewegter Version kein NEUER Listeneintrag) gilt weiter, AUSSER für
-- Teile mit "anlegen": true — reine Protokolle ohne Regel über die ganze
-- Liste : material.audit, fuelreq.chats (id = uid des Browsers). verbrauch,
-- bewegungen, anfragen, belege … behalten ③ : Doppel-Scan (Ereignisschlüssel),
-- Plafond und clientRequestId hängen an der ganzen Liste.
--
-- STANDARD. Ohne Schalter ruft der Client die Tür nicht ; die Tür selbst
-- schreibt dann nur bei unbewegter Version. Keine Daten umgeschrieben, kein
-- Schalter gesetzt, kein Recht neu, role_permissions unberührt. INVOKER : RLS
-- und Wachen (Listen-Wache, Schrumpf) des Aufrufers urteilen wie bei `set`.
--
-- ROLLBACK : kv_eintrag_spec, kv_eintrag_cas_modus und kv_eintraege_setzen aus
-- 20261031070100 erneut einspielen.
-- =============================================================================

create or replace function public.kv_eintrag_spec(p_key text)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select case regexp_replace(p_key, '^demo:', '')
    when 'state:dossiers'
      then '[{"teil": "", "pfad": [], "form": "liste", "struktur": ["nr", "faktId", "woche", "vorgaenger"], "gruppe": "faktId"}]'::jsonb
    when 'state:lohnsaetze'
      then '[{"teil": "loehne", "pfad": ["loehne"], "form": "objekt"}, {"teil": "funktionsZusaetze", "pfad": ["funktionsZusaetze"], "form": "wert"}, {"teil": "zuschlaege", "pfad": ["zuschlaege"], "form": "wert"}, {"teil": "vma", "pfad": ["vma"], "form": "wert"}]'::jsonb
    when 'state:material'
      then '[{"teil": "inventar", "pfad": ["inventar"], "form": "liste"}, {"teil": "bewegungen", "pfad": ["bewegungen"], "form": "liste"}, {"teil": "rueckgaben", "pfad": ["rueckgaben"], "form": "liste"}, {"teil": "verbrauch", "pfad": ["verbrauch"], "form": "liste"}, {"teil": "nichtErhalten", "pfad": ["nichtErhalten"], "form": "liste"}, {"teil": "audit", "pfad": ["audit"], "form": "liste", "anlegen": true}, {"teil": "vorschlagEntscheidungen", "pfad": ["vorschlagEntscheidungen"], "form": "wert"}, {"teil": "qrEinzelKategorien", "pfad": ["qrEinzelKategorien"], "form": "wert"}, {"teil": "geloeschteStammdaten", "pfad": ["geloeschteStammdaten"], "form": "wert"}]'::jsonb
    when 'state:fuelreq'
      then '[{"teil": "anfragen", "pfad": ["anfragen"], "form": "liste"}, {"teil": "transaktionen", "pfad": ["transaktionen"], "form": "liste"}, {"teil": "belege", "pfad": ["belege"], "form": "liste"}, {"teil": "bewegungen", "pfad": ["bewegungen"], "form": "liste"}, {"teil": "konten", "pfad": ["konten"], "form": "objekt"}, {"teil": "chats", "pfad": ["chats"], "form": "liste", "anlegen": true}, {"teil": "rueckzahlungen", "pfad": ["rueckzahlungen"], "form": "liste"}, {"teil": "lohnabzuege", "pfad": ["lohnabzuege"], "form": "liste"}, {"teil": "belegverluste", "pfad": ["belegverluste"], "form": "liste"}, {"teil": "verbrauchRegeln", "pfad": ["verbrauchRegeln"], "form": "wert"}, {"teil": "doppelFreigaben", "pfad": ["doppelFreigaben"], "form": "wert"}, {"teil": "doppelVersuche", "pfad": ["doppelVersuche"], "form": "wert"}]'::jsonb
    when 'state:unterkunft'
      then '[{"teil": "unterkuenfte", "pfad": ["unterkuenfte"], "form": "liste"}]'::jsonb
    when 'state:unterkunft_vertraege'
      then '[{"teil": "vertraege", "pfad": ["vertraege"], "form": "liste"}]'::jsonb
    when 'state:unterkunft_zahlungen'
      then '[{"teil": "zahlungen", "pfad": ["zahlungen"], "form": "liste"}]'::jsonb
    when 'state:unterkunft_zuordnungen'
      then '[{"teil": "zuordnungen", "pfad": ["zuordnungen"], "form": "liste"}]'::jsonb
    when 'state:conf2'
      then '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb
    when 'state:ln'
      then '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb
    else case when regexp_replace(p_key, '^demo:', '') like 'plan:praesenz:_%'
      then '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb end
  end
$$;
revoke all on function public.kv_eintrag_spec(text) from public, anon;
grant execute on function public.kv_eintrag_spec(text) to authenticated, service_role;

create or replace function public.kv_eintrag_cas_modus(p_key text)
returns text
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select case when (select value ->> ((case
                          when regexp_replace(p_key, '^demo:', '') = 'state:dossiers' then 'dossiers'
                          when regexp_replace(p_key, '^demo:', '') like 'plan:praesenz:_%' then 'praesenz'
                          when regexp_replace(p_key, '^demo:', '') = 'state:lohnsaetze' then 'lohnsaetze'
                          when regexp_replace(p_key, '^demo:', '') = 'state:material' then 'material'
                          when regexp_replace(p_key, '^demo:', '') = 'state:fuelreq' then 'kraftstoff'
                          when regexp_replace(p_key, '^demo:', '') in ('state:unterkunft', 'state:unterkunft_vertraege',
                                 'state:unterkunft_zahlungen', 'state:unterkunft_zuordnungen') then 'unterkunft'
                          when regexp_replace(p_key, '^demo:', '') = 'state:conf2' then 'bestaetigung'
                          when regexp_replace(p_key, '^demo:', '') = 'state:ln' then 'ln' end) || ':cas')
                      from public.app_config where key = 'read_from') = 'eintrag'
              then 'eintrag' else 'schluessel' end
$$;
revoke all on function public.kv_eintrag_cas_modus(text) from public, anon;
grant execute on function public.kv_eintrag_cas_modus(text) to authenticated, service_role;

-- die Tür, Wort für Wort wie 20261031070100, nur Bedingung ③ kennt "anlegen"
create or replace function public.kv_eintraege_setzen(p_key text, p_aenderungen jsonb, p_version bigint)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = public, pg_temp
as $$
declare
  v_spec  jsonb := public.kv_eintrag_spec(p_key);
  v_alt   text;
  v_db    bigint;
  v_neu   text;
  v_ver   bigint;
  a       jsonb;
  s       jsonb;
  v_teil  text;
  v_id    text;
  v_sub   text;
  v_ist   text;
  v_fremd boolean;
  v_nt    text;
  v_nj    jsonb;
  v_gr    text[];
begin
  if v_spec is null then
    raise exception 'kv_eintraege_setzen : Schlüssel nicht zugelassen (%)', p_key using errcode = '22023';
  end if;
  if p_version is null then
    raise exception 'kv_eintraege_setzen : gelesene Version fehlt' using errcode = '22023';
  end if;
  if p_aenderungen is null or jsonb_typeof(p_aenderungen) <> 'array' or jsonb_array_length(p_aenderungen) = 0
     or jsonb_array_length(p_aenderungen) > 200 then
    raise exception 'kv_eintraege_setzen : 1 bis 200 Änderungen erwartet' using errcode = '22023';
  end if;
  -- die Zeile, wie die RLS sie zeigt, gesperrt bis zum Ende der Transaktion
  select a2.value, a2.version into v_alt, v_db from public.app_state a2 where a2.key = p_key for update;
  if not found then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
  v_fremd := v_db is distinct from p_version;
  -- Bedingungen ① ② : bewegte Version nur mit Schalter und nie für demo:
  if v_fremd and (p_key like 'demo:%' or public.kv_eintrag_cas_modus(p_key) <> 'eintrag') then
    return jsonb_build_object('ok', false, 'grund', 'kollision');
  end if;
  v_neu := coalesce(v_alt, case when (v_spec -> 0 ->> 'form') = 'liste' and jsonb_array_length(v_spec -> 0 -> 'pfad') = 0 then '[]' else '{}' end);

  for a in select * from jsonb_array_elements(p_aenderungen) loop
    v_teil := coalesce(a ->> 'teil', '');
    v_id := coalesce(a ->> 'id', '');
    select x into s from jsonb_array_elements(v_spec) x where x ->> 'teil' = v_teil;
    if s is null then
      raise exception 'kv_eintraege_setzen : Teil % unbekannt', v_teil using errcode = '22023';
    end if;
    if (s ->> 'form') <> 'wert' and v_id = '' then
      raise exception 'kv_eintraege_setzen : Eintrag ohne id' using errcode = '22023';
    end if;
    if a ? 'neu' and jsonb_typeof(a -> 'neu') not in ('string', 'null') then
      raise exception 'kv_eintraege_setzen : neu ist JSON-Text oder null' using errcode = '22023';
    end if;
    v_nt := case when jsonb_typeof(a -> 'neu') = 'string' then a ->> 'neu' end;
    v_nj := v_nt::jsonb;   -- prüft zugleich, dass der Text GENAU EIN JSON-Wert ist (22P02 sonst) : kein Einschleusen in den Text
    if (s ->> 'form') = 'liste' and v_nj is not null
       and (jsonb_typeof(v_nj) <> 'object' or coalesce(v_nj ->> 'id', '') <> v_id) then
      raise exception 'kv_eintraege_setzen : id des neuen Eintrags passt nicht' using errcode = '22023';
    end if;
    -- der Teil (Wurzel oder ein Mitglied der Wurzel)
    if jsonb_array_length(s -> 'pfad') = 0 then
      v_sub := v_neu;
    else
      select w::text into v_sub from json_each(v_neu::json) t(k, w) where k = s -> 'pfad' ->> 0 limit 1;
    end if;
    -- der Eintrag, wie er JETZT ist
    if (s ->> 'form') = 'wert' then
      v_ist := v_sub;
    elsif (s ->> 'form') = 'liste' then
      select e::text into v_ist from json_array_elements(coalesce(v_sub, '[]')::json) with ordinality t(e, o)
       where json_typeof(e) = 'object' and e ->> 'id' = v_id order by o limit 1;
    else
      select w::text into v_ist from json_each(coalesce(v_sub, '{}')::json) t(k, w) where k = v_id limit 1;
    end if;
    -- CAS je Eintrag
    if (v_ist is null or v_ist::jsonb = 'null'::jsonb) is distinct from (a -> 'alt' is null or jsonb_typeof(a -> 'alt') = 'null')
       or (v_ist is not null and a -> 'alt' is not null and v_ist::jsonb is distinct from (a -> 'alt')) then
      return jsonb_build_object('ok', false, 'grund', 'kollision', 'teil', v_teil, 'id', v_id);
    end if;
    -- Bedingungen ③ ⑤ bei bewegter Version : kein neuer Listeneintrag (ausser Teil "anlegen", K3-KOLL-REST), Strukturfelder gleich
    if v_fremd and (s ->> 'form') = 'liste' and v_ist is null and not coalesce((s ->> 'anlegen')::boolean, false) then
      return jsonb_build_object('ok', false, 'grund', 'kollision', 'teil', v_teil, 'id', v_id);
    end if;
    if v_fremd and v_ist is not null and jsonb_typeof(v_nj) = 'object' and exists (
         select 1 from jsonb_array_elements_text(coalesce(s -> 'struktur', '[]'::jsonb)) f
          where (v_ist::jsonb -> f) is distinct from (v_nj -> f)) then
      return jsonb_build_object('ok', false, 'grund', 'kollision', 'teil', v_teil, 'id', v_id);
    end if;
    -- Bedingung ④b bei bewegter Version : die Gruppe des Eintrags (alt und neu) hat kein anderes Mitglied
    if v_fremd and s ? 'gruppe' then
      v_gr := array_remove(array[a -> 'alt' ->> (s ->> 'gruppe'), v_nj ->> (s ->> 'gruppe')], null);
      if exists (select 1 from json_array_elements(coalesce(v_sub, '[]')::json) e
                  where json_typeof(e) = 'object' and (e ->> 'id') is distinct from v_id
                    and (e ->> (s ->> 'gruppe')) = any (v_gr))
         or exists (select 1 from jsonb_array_elements(p_aenderungen) x
                     where coalesce(x ->> 'id', '') <> v_id
                       and ((x -> 'alt' ->> (s ->> 'gruppe')) = any (v_gr)
                         or (case when jsonb_typeof(x -> 'neu') = 'string' then (x ->> 'neu')::jsonb end ->> (s ->> 'gruppe')) = any (v_gr))) then
        return jsonb_build_object('ok', false, 'grund', 'kollision', 'teil', v_teil, 'id', v_id);
      end if;
    end if;
    -- setzen
    if (s ->> 'form') = 'wert' then
      v_neu := public.kv_eintrag_text(v_neu, 'objekt', s -> 'pfad' ->> 0, v_nt);
    else
      v_sub := public.kv_eintrag_text(v_sub, s ->> 'form', v_id, v_nt);
      if jsonb_array_length(s -> 'pfad') = 0 then v_neu := v_sub;
      else v_neu := public.kv_eintrag_text(v_neu, 'objekt', s -> 'pfad' ->> 0, v_sub);
      end if;
    end if;
  end loop;

  update public.app_state a3
     set value = v_neu, version = v_db + 1, updated_at = now()
   where a3.key = p_key and a3.version = v_db
  returning a3.version into v_ver;
  if v_ver is null then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
  -- cas:'fiche' = auf die aktuelle Version geschrieben, sie trägt fremde Einträge : der Client liest neu
  return case when v_fremd then jsonb_build_object('ok', true, 'version', v_ver, 'cas', 'fiche')
              else jsonb_build_object('ok', true, 'version', v_ver) end;
end;
$$;
revoke all on function public.kv_eintraege_setzen(text, jsonb, bigint) from public, anon;
grant execute on function public.kv_eintraege_setzen(text, jsonb, bigint) to authenticated, service_role;
comment on function public.kv_eintraege_setzen(text, jsonb, bigint) is
  'EXT Domaenen E + K3-KOLL-REST : Eintraege von state:dossiers, plan:praesenz:*, state:lohnsaetze, state:material, state:fuelreq, state:unterkunft*, state:conf2, state:ln setzen ; bei bewegter Version nur mit read_from[<d>:cas]=eintrag, CAS je Eintrag (alt), Antwort cas fiche ; RLS des Aufrufers.';
