-- =============================================================================
-- HOTFIX 02.11.2026 (Inhaber : « corrige tous les écarts », ZEILE baustelle_delete_audit) —
-- ZWEI LÖSCHUNGEN, ZWEI IDS.
-- =============================================================================
-- BEFUND (Staging, 02.11., lesend) : kv_zeilen_paritaet('baustelle_delete_audit')
-- = 455 Einträge, 454 Zeilen, 1 abweichend : « bst-audit-1791360041141 » trägt
-- ZWEI verschiedene Löschungen (be-el1 / be-el2, Robot 07.10., dieselbe
-- Millisekunde, `bst-audit-${Date.now()}`). Prod : keine Doppelte.
-- Der Client vergibt fortan eine freie id (baustelleCascade.js#auditIdFrei).
--
-- WAS : im Wert von state:baustelle_delete_audit behält die ERSTE Fiche einer
-- id (Position ; dieselbe, die kv_zeilen_eintraege als Zeile hält) ihre id, jede
-- weitere heißt `id-2`, `id-3` … und trägt `archivVon`. Kein Eintrag entfernt,
-- nichts sonst verändert. Ergäbe es selbst eine Doppelte : nichts geschrieben.
-- Rechte / Schema : unverändert. REJOUABLE : ohne Doppelte tut sie nichts.
-- ROLLBACK (die Daten) : wie 20261102180100 (archivVon trägt die alte id).
-- =============================================================================

do $$
declare
  v_alt text;
  v_neu jsonb;
  v_um  int;
  v_n   int;
  v_u   int;
begin
  select a.value into v_alt from public.app_state a where a.key = 'state:baustelle_delete_audit' and a.value is not null;
  if v_alt is null then return; end if;
  begin
    if jsonb_typeof(v_alt::jsonb) <> 'array' then return; end if;
  exception when others then return;
  end;
  with m as (
    select x, o, x ->> 'id' as id,
           row_number() over (partition by x ->> 'id' order by o) as nr
      from jsonb_array_elements(v_alt::jsonb) with ordinality t(x, o)
  )
  select jsonb_agg(case when jsonb_typeof(x) = 'object' and id is not null and nr > 1
                        then x || jsonb_build_object('id', id || '-' || nr, 'archivVon', id) else x end order by o),
         count(*) filter (where jsonb_typeof(x) = 'object' and id is not null and nr > 1)
    into v_neu, v_um
    from m;
  if coalesce(v_um, 0) = 0 then return; end if;
  select count(*), count(distinct e ->> 'id') into v_n, v_u
    from jsonb_array_elements(v_neu) e where jsonb_typeof(e) = 'object' and e ->> 'id' is not null;
  if v_n <> v_u then
    raise notice 'delete_audit_eindeutig : Umbenennung ergäbe doppelte ids — nichts geschrieben';
    return;
  end if;
  update public.app_state
     set value = v_neu::text, version = version + 1, updated_at = now()
   where key = 'state:baustelle_delete_audit' and value = v_alt;
  raise notice 'delete_audit_eindeutig : % Eintrag/Einträge eindeutig benannt', v_um;
end;
$$;
