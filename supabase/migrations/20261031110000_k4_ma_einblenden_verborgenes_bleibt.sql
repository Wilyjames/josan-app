-- =============================================================================
-- K4-MATERIAL-RUECKGABE · 30.10.2026 (HOTFIX Nr. 14, r363.1, Koordinator #43
-- 6522185611 / 6522328030 / 6522382406) — « Materialverfolgung : die Rückgabe
-- funktioniert nicht » ; MA-App : « 1 Eingabe konnte nicht gesendet werden —
-- Material ». Auch Mitnehmen (Ausgabe vom MA) und Quittieren scheitern.
--
-- URSACHE. Die MA-Sicht auf state:material (app_state_ma_material_sicht,
-- 20261029180600 r35, E4) VERBIRGT den Schlüssel « vorschlagEntscheidungen »
-- (`return v - 'vorschlagEntscheidungen'`). Der Client füllt beim Lesen jeden
-- fehlenden Schlüssel mit seinem Leerwert (material/repository.js `norm`,
-- `LEER.vorschlagEntscheidungen = {}`) und schickt ihn bei JEDER Schreibung
-- mit. app_state_ma_einblenden setzte einen Schlüssel, den die Sicht nicht
-- trägt, mit dem geschickten Wert (« aus || {k: e} ») — der volle Wert verlor
-- die Entscheidungen des Lagers, und trg_15 (« rest : gleich ») verwarf die
-- GANZE Schreibung : « Keine Berechtigung — das Mitarbeiterkonto ändert nur
-- eigene Einträge (state:material: vorschlagEntscheidungen: dieser Teil wird
-- hier nicht verändert) ». Jede MA-Geste auf state:material (Rückgabe
-- einreichen, Mitnehmen, Übergabe quittieren, Verbrauch, Nicht erhalten) fiel,
-- sobald das Lager einen einzigen Vorschlag entschieden hatte ; die Saisie
-- blieb als « teil_verweigert » in der Warteschlange.
--
-- DER GRIFF (nur app_state_ma_einblenden, Rechte unverändert). Ein Schlüssel,
-- den der volle Wert trägt und die Sicht VERBIRGT, hat der MA nie gesehen.
-- Schickt die Sitzung dafür nur den PLATZHALTER des Clients (leer : {} / [] /
-- null), bleibt der volle Wert (Variante a, Entscheid K4 #43, nach der
-- Merge-Probe K3 6524239037 mit W1B 099800). Ein ECHTER, abweichender Wert für
-- einen verborgenen Schlüssel geht wie bisher durch, und trg_15 weist ihn ab
-- (42501) — ein Fremdschreibversuch auf verborgene Zellen (state:ist) bleibt
-- verweigert. Neue Schlüssel (weder voll noch Sicht) und alles, was die Sicht
-- zeigt, laufen wie bisher ; trg_15 urteilt danach unverändert.
-- Listen bleiben unverändert (verborgene Einträge mit derselben id : trg_15).
--
-- ROLLBACK : die Fassung aus 20261029180600 (Abschnitt 2) erneut einspielen.
-- Bank : src/__tests__/k4/material-rueckgabe-pglite.test.js.
-- =============================================================================
create or replace function public.app_state_ma_einblenden(p_voll jsonb, p_sicht jsonb, p_neu jsonb)
returns jsonb
language plpgsql
immutable
as $$
declare
  k     text;
  e     jsonb;
  aus   jsonb;
  ids   boolean;
  i     int;
begin
  if p_sicht is not distinct from p_neu then return p_voll; end if;
  if p_voll is null or p_sicht is null or p_neu is null then return p_neu; end if;
  if jsonb_typeof(p_voll) = 'object' and jsonb_typeof(p_sicht) = 'object' and jsonb_typeof(p_neu) = 'object' then
    aus := p_voll;
    for k in select jsonb_object_keys(p_sicht) loop
      if not (p_neu ? k) then aus := aus - k; end if;
    end loop;
    for k, e in select x.key, x.value from jsonb_each(p_neu) x loop
      if p_sicht ? k then
        aus := aus || jsonb_build_object(k, public.app_state_ma_einblenden(p_voll -> k, p_sicht -> k, e));
      elsif p_voll ? k and (e is null or jsonb_typeof(e) = 'null' or e = '{}'::jsonb or e = '[]'::jsonb) then
        -- K4 30.10.2026 : verborgen (voll ja, Sicht nein) und nur der PLATZHALTER des Clients
        -- (leer : {} / [] / null) — nie gesehen, der volle Wert bleibt. Ein echter Wert
        -- für einen verborgenen Schlüssel geht wie bisher durch, trg_15 urteilt (42501).
        null;
      else
        aus := aus || jsonb_build_object(k, e);
      end if;
    end loop;
    return aus;
  end if;
  if jsonb_typeof(p_voll) = 'array' and jsonb_typeof(p_sicht) = 'array' and jsonb_typeof(p_neu) = 'array' then
    ids := not exists (select 1 from jsonb_array_elements(p_sicht || p_neu) x
                        where jsonb_typeof(x) <> 'object' or coalesce(x ->> 'id', '') = '')
           and (select count(*) = count(distinct x ->> 'id') from jsonb_array_elements(p_sicht) x)
           and (select count(*) = count(distinct x ->> 'id') from jsonb_array_elements(p_neu) x)
           and jsonb_array_length(p_sicht || p_neu) > 0;
    if ids then
      aus := '[]'::jsonb;
      for e in select x from jsonb_array_elements(p_voll) with ordinality t(x, n) order by n loop
        if jsonb_typeof(e) = 'object' and coalesce(e ->> 'id', '') <> ''
           and exists (select 1 from jsonb_array_elements(p_sicht) s where s ->> 'id' = e ->> 'id') then
          if exists (select 1 from jsonb_array_elements(p_neu) s where s ->> 'id' = e ->> 'id') then
            aus := aus || jsonb_build_array(public.app_state_ma_einblenden(e,
                     (select s from jsonb_array_elements(p_sicht) s where s ->> 'id' = e ->> 'id' limit 1),
                     (select s from jsonb_array_elements(p_neu) s where s ->> 'id' = e ->> 'id' limit 1)));
          end if;   -- gesehen und nicht mehr geschickt : entfernt (trg_15 urteilt)
        elsif jsonb_typeof(e) = 'object' and coalesce(e ->> 'id', '') <> ''
              and exists (select 1 from jsonb_array_elements(p_neu) s where s ->> 'id' = e ->> 'id') then
          -- ein verborgener Eintrag, den der MA mit derselben id schickt : sein Wert (trg_15 urteilt)
          aus := aus || jsonb_build_array((select s from jsonb_array_elements(p_neu) s where s ->> 'id' = e ->> 'id' limit 1));
        else
          aus := aus || jsonb_build_array(e);
        end if;
      end loop;
      for e in select x from jsonb_array_elements(p_neu) with ordinality t(x, n) order by n loop
        if not exists (select 1 from jsonb_array_elements(p_voll) s where jsonb_typeof(s) = 'object' and s ->> 'id' = e ->> 'id') then
          aus := aus || jsonb_build_array(e);
        end if;
      end loop;
      return aus;
    end if;
    if jsonb_array_length(p_voll) = jsonb_array_length(p_sicht) and jsonb_array_length(p_sicht) = jsonb_array_length(p_neu) then
      aus := '[]'::jsonb;
      for i in 0 .. jsonb_array_length(p_voll) - 1 loop
        aus := aus || jsonb_build_array(public.app_state_ma_einblenden(p_voll -> i, p_sicht -> i, p_neu -> i));
      end loop;
      return aus;
    end if;
  end if;
  return p_neu;
end;
$$;

revoke all on function public.app_state_ma_einblenden(jsonb, jsonb, jsonb) from public, anon;
