-- =============================================================================
-- 20261111104200 · LOT D · FELD-MERGE — wirksam auch an den WÄCHTER-Domänen (Baustellen-Projekte, Planungsfälle).
-- =============================================================================
-- BEFUND (Bericht LOT D, Punkt 2). state:projekte und state:planungsfaelle senden für jeden geänderten Eintrag die
-- Wächter-Zeile seines Bereichs (KERN v2i, 20261101565000 : Titel × Projekt-Nr × Kunde ; tag × name × schichtKey).
-- Zwei Gesten am SELBEN Eintrag treffen denselben Bereich : die Tür lehnte die zweite ab, bevor ein Feld
-- zusammengeführt wurde — der Feld-Merge blieb dort ohne Wirkung.
--
-- KORREKTUR, ohne den Schutz gegen Dubletten zu schwächen. Die Wächter-Zeile schützt eine Regel über MEHRERE
-- Einträge, die die Geste auf ihrer (vielleicht veralteten) Basis geprüft hat. Die neue Tür liest unter der Sperre
-- den GESPEICHERTEN Stand. Ändert die Geste nach der Zusammenführung an jedem ihrer Einträge nur gewöhnliche
-- Felder und Stempel gegenüber diesem Stand (kein neuer Eintrag, kein Entfernen, kein Feld, das eine Regel liest),
-- so sind die Regel-Felder nach der Geste dieselben wie davor : sie kann keine Dublette erzeugen, was immer andere
-- inzwischen geschrieben haben. NUR dann gehen die Wächter-Zeilen nicht mit. In jedem anderen Fall (Geburt,
-- Entfernen, Titel/Nummer/Kunde/Status geändert, Teil ohne Zusage, kein Feld-Merge in der Geste) : Wächter wie heute.
--
-- MANIFEST
--   Spalte    kv_feld_merge_regeln.waechter_neutral boolean not null default false — die ZUSAGE je Teil : « kein
--             gewöhnliches Feld und kein Stempel dieses Teils wird von einer Regel über mehrere Einträge gelesen ».
--   Tür       kv_zeilen_setzen_felder = 20261111104000 + die markierten Stellen « 104200 » (Signatur, INVOKER,
--             search_path, Grants unverändert). kv_zeilen_setzen bleibt unberührt.
--   Regeln    projekte / planungsfaelle : waechter_neutral = true (nur die unveränderten Zeilen von 104100).
--             Geprüft am Code : Projekte-Dublette liest titel, pnr, kunde, angelegt (modules/projekte/repository.js
--             :339–341) ; Planungsfall-Dublette liest quelle, status, tag, name, schichtKey
--             (modules/bestaetigung/repository.js:928–930). Keines davon ist gewöhnlich oder Stempel.
--   Schalter  feld_merge.<domaene> (Standard AUS) : AUS = wörtlich kv_zeilen_setzen, Wächter wie heute.
--   Rechte    unverändert. Daten : nichts gelöscht. Sperre : ADD COLUMN mit Standardwert auf einer neuen, kleinen
--             Tabelle (5 Zeilen).
-- ROLLBACK : update public.kv_feld_merge_regeln set waechter_neutral = false; (sofort : Wächter wie heute) ;
--   oder kv_zeilen_setzen_felder aus 20261111104000 erneut einspielen.
-- =============================================================================
alter table public.kv_feld_merge_regeln add column if not exists waechter_neutral boolean not null default false;
comment on column public.kv_feld_merge_regeln.waechter_neutral is
  'LOT D 104200 : Zusage je Teil — kein gewoehnliches Feld und kein Stempel wird von einer Regel ueber mehrere Eintraege gelesen. true : eine Geste, die nach der Zusammenfuehrung nur solche Felder vorhandener Eintraege aendert, geht ohne ihre Waechter-Zeilen.';

create or replace function public.kv_zeilen_setzen_felder(p_key text, p_aenderungen jsonb, p_entfernen jsonb default null)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = public, pg_temp
as $$
declare
  v_dom    public.kv_zeilen_domaenen;
  v_regel  public.kv_feld_merge_regeln;
  v_alt    text;
  a        jsonb;
  s        jsonb;
  v_teil   text;
  v_id     text;
  v_sub    text;
  v_ist    text;
  v_m      jsonb;
  v_neu    jsonb := '[]'::jsonb;
  v_fusion jsonb := '[]'::jsonb;
  v_hin    jsonb := '[]'::jsonb;
  v_res    jsonb;
  h        jsonb;
  v_fin    jsonb;                 -- 104200 : der Eintrag, wie er nach dieser Geste gespeichert wäre
  v_neutr  boolean := true;       -- 104200 : JEDE Schreibung der Geste lässt die Regel-Felder, wie sie gespeichert sind
  v_zn     boolean;
  v_hat_w  boolean := false;      -- 104200 : die Geste trägt Wächter-Zeilen
begin
  v_dom := public.kv_zeilen_domaene(p_key);
  -- Schalter AUS, Domäne ohne Regel, eigene Tür, demo:, Teilsicht, Form der Tür überlassen : die Tür, WÖRTLICH.
  if v_dom.domaene is null or v_dom.tuer is not null or p_key like 'demo:%'
     or not public.feld_merge_an(v_dom.domaene) or not public.schreib_zeile_an(v_dom.domaene)
     or p_aenderungen is null or jsonb_typeof(p_aenderungen) <> 'array'
     or jsonb_array_length(p_aenderungen) = 0 or jsonb_array_length(p_aenderungen) > 200
     or (public.app_state_hat_eigen(p_key) and not public.app_state_lesbar(p_key)) then
    return public.kv_zeilen_setzen(p_key, p_aenderungen, p_entfernen);
  end if;
  -- dieselbe Sperre wie die Tür : ab hier ändert niemand mehr den gespeicherten Stand dieses Schlüssels
  select a2.value into v_alt from public.app_state a2 where a2.key = p_key for update;
  if not found or v_alt is null then
    return public.kv_zeilen_setzen(p_key, p_aenderungen, p_entfernen);
  end if;
  perform set_config('josan.kv_feld_merge', txid_current()::text, true);

  for a in select x from jsonb_array_elements(p_aenderungen) x loop
    v_teil := coalesce(a ->> 'teil', '');
    v_id := coalesce(a ->> 'id', '');
    v_m := null;
    v_zn := false;
    if v_teil = '*waechter' then v_hat_w := true; end if;
    -- nur eine echte Schreibung eines Objekt-Eintrags mit gelesenem Stand `alt` (kein pruefen, kein *blob/*waechter, kein CAS über version)
    if v_teil not in ('*blob', '*waechter') and v_id <> ''
       and not coalesce(jsonb_typeof(a -> 'pruefen') = 'boolean' and (a ->> 'pruefen')::boolean, false)
       and jsonb_typeof(a -> 'neu') = 'string' and jsonb_typeof(a -> 'alt') = 'object'
       and not (a ? 'version' and jsonb_typeof(a -> 'version') = 'number') then
      s := null;
      select x into s from jsonb_array_elements(v_dom.spec) x where coalesce(x ->> 'teil', '') = v_teil;
      v_regel := public.kv_feld_merge_regel(v_dom.domaene, v_teil);
      if s is not null and v_regel.domaene is not null and (s ->> 'form') in ('liste', 'objekt')
         and jsonb_typeof((a ->> 'neu')::jsonb) = 'object' then
        -- der gespeicherte Eintrag, gelesen wie in der Tür (v2i)
        if jsonb_array_length(coalesce(s -> 'pfad', '[]'::jsonb)) = 0 then
          v_sub := v_alt;
        else
          v_sub := null;
          select w::text into v_sub from json_each(v_alt::json) t(k, w) where k = s -> 'pfad' ->> 0 limit 1;
        end if;
        v_ist := null;
        if (s ->> 'form') = 'liste' then
          select e::text into v_ist from json_array_elements(coalesce(v_sub, '[]')::json) with ordinality t(e, o)
           where json_typeof(e) = 'object' and public.kv_zeilen_eid(e::jsonb, s) = v_id order by o limit 1;
        else
          select w::text into v_ist from json_each(coalesce(v_sub, '{}')::json) t(k, w) where k = v_id limit 1;
        end if;
        if v_ist is not null and jsonb_typeof(v_ist::jsonb) = 'object' and v_ist::jsonb is distinct from (a -> 'alt') then
          v_m := public.kv_feld_merge_drei(a -> 'alt', a ->> 'neu', v_ist, to_jsonb(v_regel));
          if coalesce((v_m ->> 'ok')::boolean, false) is not true then
            perform set_config('josan.kv_feld_merge', '', true);
            -- dasselbe SENSIBLE Feld : abgelehnt, benannt, nichts geschrieben ; `aktuell` = der gespeicherte Eintrag
            return jsonb_build_object('ok', false, 'grund', 'konflikt', 'teil', v_teil, 'id', v_id,
                                      'feld', v_m ->> 'feld', 'sensibel', true, 'aktuell', v_ist);
          end if;
        end if;
        -- 104200 (Wächter-neutral) : unterscheidet sich der Eintrag NACH dieser Geste vom gespeicherten nur in
        -- gewöhnlichen Feldern und Stempeln, liest keine Regel über mehrere Einträge etwas davon (Regel-Zeile
        -- waechter_neutral = true sagt das für den Teil zu) : die Geste kann keine Dublette erzeugen.
        if v_regel.waechter_neutral and v_ist is not null and jsonb_typeof(v_ist::jsonb) = 'object' then
          v_fin := case when v_m is null then (a ->> 'neu')::jsonb else (v_m ->> 'text')::jsonb end;
          v_zn := not exists (
            select 1 from (select jsonb_object_keys(v_fin) union select jsonb_object_keys(v_ist::jsonb)) t(k)
             where (v_fin -> t.k) is distinct from (v_ist::jsonb -> t.k)
               and not (t.k = any (v_regel.gewoehnlich) or t.k = any (v_regel.stempel)));
        end if;
      end if;
    end if;
    -- 104200 : eine Prüfzeile und *blob schreiben nichts ; *waechter ist die Frage selbst ; jede andere Zeile muss neutral sein
    if not v_zn and v_teil not in ('*blob', '*waechter')
       and not coalesce(jsonb_typeof(a -> 'pruefen') = 'boolean' and (a ->> 'pruefen')::boolean, false) then
      v_neutr := false;
    end if;
    if v_m is null then
      v_neu := v_neu || jsonb_build_array(a);
    else
      v_neu := v_neu || jsonb_build_array(a || jsonb_build_object('alt', v_ist::jsonb, 'neu', v_m ->> 'text'));
      v_fusion := v_fusion || jsonb_build_array(jsonb_build_object('teil', v_teil, 'id', v_id,
                    'hinweise', v_m -> 'hinweise', 'daten', v_m ->> 'text'));
      if jsonb_array_length(v_m -> 'hinweise') > 0 then
        v_hin := v_hin || jsonb_build_array(jsonb_build_object('teil', v_teil, 'id', v_id, 'felder', v_m -> 'hinweise',
                    'verlierer', public.kv_feld_merge_letzter(p_key, v_teil, v_id)));
      end if;
    end if;
  end loop;

  if jsonb_array_length(v_fusion) = 0 then          -- nichts zusammenzuführen : die Tür, mit den unveränderten Argumenten
    perform set_config('josan.kv_feld_merge', '', true);
    return public.kv_zeilen_setzen(p_key, p_aenderungen, p_entfernen);
  end if;
  -- 104200 : die Wächter-Zeile fragt « hat jemand seit meiner Basis in meinem Bereich geschrieben ? », weil die
  -- Regel-Prüfung der Geste (keine Dublette) auf ihrer Basis beruht. Eine Geste, die NUR gewöhnliche Felder und
  -- Stempel vorhandener Einträge gegenüber dem GESPEICHERTEN Stand ändert (unter der Sperre gelesen), ändert die
  -- Regel-Felder nicht : sie braucht die Frage nicht. Sie bucht den Bereich auch nicht (nichts Regel-Relevantes
  -- geschrieben). Jede andere Geste (Geburt, Entfernen, Regel-Feld, Teil ohne Zusage) behält ihre Wächter-Zeilen.
  if v_hat_w and v_neutr and coalesce(p_entfernen, 'null'::jsonb) = 'null'::jsonb then
    select coalesce(jsonb_agg(x order by o), '[]'::jsonb) into v_neu
      from jsonb_array_elements(v_neu) with ordinality t(x, o) where coalesce(x ->> 'teil', '') <> '*waechter';
  else
    v_hat_w := false;
  end if;
  v_res := public.kv_zeilen_setzen(p_key, v_neu, p_entfernen);
  if coalesce((v_res ->> 'ok')::boolean, false) and not coalesce((v_res ->> 'schon')::boolean, false) then
    for h in select x from jsonb_array_elements(v_hin) x loop
      perform public.kv_feld_merge_hinweis_buchen(p_key, h ->> 'teil', h ->> 'id',
                array(select jsonb_array_elements_text(h -> 'felder')), nullif(h ->> 'verlierer', '')::uuid);
    end loop;
  end if;
  perform set_config('josan.kv_feld_merge', '', true);
  if coalesce((v_res ->> 'ok')::boolean, false) then
    return v_res || jsonb_build_object('fusion', v_fusion) || case when v_hat_w then jsonb_build_object('waechter_neutral', true) else '{}'::jsonb end;
  end if;
  return v_res;
end;
$$;
revoke all on function public.kv_zeilen_setzen_felder(text, jsonb, jsonb) from public, anon;
grant execute on function public.kv_zeilen_setzen_felder(text, jsonb, jsonb) to authenticated, service_role;
comment on function public.kv_zeilen_setzen_felder(text, jsonb, jsonb) is
  'LOT D (11.11.2026, 104200) : wie kv_zeilen_setzen, davor je Eintrag die Drei-Wege-Zusammenfuehrung der Felder (kv_feld_merge_regeln) ; verschiedene Felder : beide bleiben ; dasselbe gewoehnliche Feld : die letzte Schreibung gilt (Hinweis) ; dasselbe sensible Feld : konflikt {feld, sensibel, aktuell} ; waechter_neutral : eine Geste, die nur gewoehnliche Felder und Stempel vorhandener Eintraege aendert, geht ohne Waechter-Zeilen. Schalter feld_merge.<domaene> (Standard AUS : woertlich kv_zeilen_setzen).';

update public.kv_feld_merge_regeln
   set waechter_neutral = true
 where (domaene, teil) in (('projekte', ''), ('planungsfaelle', ''))
   and not waechter_neutral
   and notiz like 'LOT D 11.11.2026 :%wirksam erst%';
update public.kv_feld_merge_regeln
   set notiz = replace(notiz, ' ; wirksam erst, wenn der Wächter je Eintrag unterscheidet.', ' ; Wächter-neutral (104200).')
 where (domaene, teil) in (('projekte', ''), ('planungsfaelle', '')) and waechter_neutral;
