-- =============================================================================
-- K1-MATERIAL-FIX · 31.10.2026 (Teil A, Meldung des Inhabers aus Prod) —
-- « Prüfung » zeigt keine Rückgabe, obwohl Mitarbeiter gestern zurückgegeben
-- haben. Deploy (#43, nur gelesen) : 0 Rückgaben am Server für 30./31.10 ;
-- ein MA-Konto schrieb am 30.10 zwischen 11 und 12Z 28 Mal den GANZEN
-- Schlüssel state:material, jede Schreibung abgelehnt, 3 Mal auf dem Gerät
-- geparkt, 0 gesendet.
--
-- URSACHE. Die MA-Rückgabe (material/repository.js#rueckgabeEinreichen)
-- schreibt den ganzen Schlüssel state:material : den Stand, den das Gerät
-- zuletzt kannte, plus die eine Rückgabe. Ist dieser Stand alt (geparkte
-- Schreibung, die sGet dem Gerät weiter vorlegt) oder trägt er einen Teil, den
-- der MA nicht ändern darf, verwirft trg_15 die GANZE Schreibung — mit ihr die
-- Rückgabe. Nach drei Ablehnungen versucht die Warteschlange es nicht mehr.
--
-- DER GRIFF. Eine enge Einreich-Tür : sie hängt GENAU EINE Rückgabe an die
-- Liste state:material.rueckgaben des Servers (der aktuelle Wert, nicht der
-- des Geräts) und, wenn mitgegeben, GENAU EINE Journal-Zeile an audit.
--   · nur neu : eine id, die der Server schon trägt, ändert nichts (idempotent :
--     ein zweiter Versuch derselben Rückgabe legt keine Dublette an) ;
--   · nur « pruefung » : Entscheidungsfelder (pruefer, pruefTs …) werden nicht
--     übernommen, der Status ist immer « pruefung » ;
--   · Pflicht wie am Client : id, artikelId (im Inventar), baustelle, menge > 0,
--     maName, fotoId ;
--   · RECHTE UNVERÄNDERT. MA-Sitzung : nur die EIGENE Rückgabe (maId unter den
--     eigenen ids oder der eigene Name) ; die Schreibung läuft danach durch
--     trg_15 wie jede MA-Schreibung (rueckgaben « nur_neu », « eigen id:maId »,
--     audit « anhaengen »). Andere Sitzungen : app_state_schreibbar
--     ('state:material'), dasselbe Urteil wie ein Upsert des Schlüssels.
--   · Kein neues Recht, keine Tabelle, keine Rolle. Der Spiegel
--     (trg_95/trg_96) zieht die Tabellen wie bei jeder Schreibung nach.
--
-- ROLLBACK : drop function public.material_rueckgabe_einreichen(jsonb, jsonb);
--   (der Client fällt bei fehlender Tür auf den bisherigen Weg zurück).
-- Bank : src/__tests__/k1/material-rueckgabe-einreichen-pglite.test.js.
-- =============================================================================
create or replace function public.material_rueckgabe_einreichen(p_rueckgabe jsonb, p_audit jsonb default null)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_row   record;
  v_voll  jsonb;
  v_id    text;
  v_menge numeric;
  v_neu   jsonb;
  v_audit jsonb;
  v_liste jsonb;
begin
  if auth.uid() is null then
    raise exception 'material_rueckgabe_einreichen : pas de session' using errcode = '42501';
  end if;
  if jsonb_typeof(p_rueckgabe) is distinct from 'object' then
    raise exception 'Rückgabe fehlt' using errcode = '22023';
  end if;
  v_id := nullif(btrim(coalesce(p_rueckgabe ->> 'id', '')), '');
  if v_id is null then raise exception 'Rückgabe ohne id' using errcode = '22023'; end if;
  if nullif(btrim(coalesce(p_rueckgabe ->> 'artikelId', '')), '') is null then
    raise exception 'Artikel nicht gefunden' using errcode = '22023'; end if;
  if nullif(btrim(coalesce(p_rueckgabe ->> 'baustelle', '')), '') is null then
    raise exception 'Baustelle wählen' using errcode = '22023'; end if;
  if nullif(btrim(coalesce(p_rueckgabe ->> 'maName', '')), '') is null then
    raise exception 'Mitarbeiter fehlt' using errcode = '22023'; end if;
  if nullif(btrim(coalesce(p_rueckgabe ->> 'fotoId', '')), '') is null then
    raise exception 'Foto der Rückgabe ist Pflicht' using errcode = '22023'; end if;
  begin v_menge := (p_rueckgabe ->> 'menge')::numeric; exception when others then v_menge := null; end;
  if v_menge is null or v_menge <= 0 then
    raise exception 'Menge muss größer 0 sein' using errcode = '22023'; end if;

  -- Wer darf : der MA nur für sich ; jede andere Sitzung mit dem Schreibrecht des Schlüssels.
  if public.app_state_ma_sitzung() then
    if not (btrim(coalesce(p_rueckgabe ->> 'maId', '')) = any (public.app_state_eigene_ids())
            or lower(btrim(coalesce(p_rueckgabe ->> 'maName', ''))) = public.app_state_eigener_name()) then
      raise exception 'Keine Berechtigung — das Mitarbeiterkonto reicht nur eigene Rückgaben ein' using errcode = '42501';
    end if;
  elsif not public.app_state_schreibbar('state:material') then
    raise exception 'Keine Berechtigung für state:material' using errcode = '42501';
  end if;

  select a.value, a.version into v_row from public.app_state a where a.key = 'state:material' for update;
  if not found then raise exception 'state:material fehlt am Server' using errcode = 'P0002'; end if;
  begin v_voll := v_row.value::jsonb; exception when others then
    raise exception 'state:material illisible au serveur' using errcode = '22023';
  end;
  v_liste := case when jsonb_typeof(v_voll -> 'rueckgaben') = 'array' then v_voll -> 'rueckgaben' else '[]'::jsonb end;

  -- idempotent : dieselbe Rückgabe ein zweites Mal ändert nichts
  if exists (select 1 from jsonb_array_elements(v_liste) x where jsonb_typeof(x) = 'object' and x ->> 'id' = v_id) then
    return jsonb_build_object('ok', true, 'schon', true, 'id', v_id, 'version', v_row.version);
  end if;
  if not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v_voll -> 'inventar') = 'array'
                                                          then v_voll -> 'inventar' else '[]'::jsonb end) a
                  where jsonb_typeof(a) = 'object' and a ->> 'id' = p_rueckgabe ->> 'artikelId') then
    raise exception 'Artikel nicht gefunden' using errcode = '22023';
  end if;

  -- nur die Felder des Einreichens, Status immer « pruefung »
  select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb) into v_neu
    from jsonb_each(p_rueckgabe) e
   where e.key in ('id', 'artikelId', 'baustelle', 'menge', 'maId', 'maName', 'fotoId', 'fotoName',
                   'einheitNr', 'notiz', 'zustand', 'createdAt');
  v_neu := v_neu || jsonb_build_object('id', v_id, 'menge', v_menge, 'status', 'pruefung',
             'createdAt', coalesce(nullif(p_rueckgabe ->> 'createdAt', ''), to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')));

  v_voll := v_voll || jsonb_build_object('rueckgaben', v_liste || jsonb_build_array(v_neu));
  if jsonb_typeof(p_audit) = 'object' then
    v_audit := p_audit || jsonb_build_object('aktion', 'rueckgabe_eingereicht', 'zielId', v_id);
    v_voll := v_voll || jsonb_build_object('audit',
      (case when jsonb_typeof(v_voll -> 'audit') = 'array' then v_voll -> 'audit' else '[]'::jsonb end) || jsonb_build_array(v_audit));
  end if;

  update public.app_state set value = v_voll::text, version = coalesce(v_row.version, 0) + 1, updated_at = now()
   where key = 'state:material';
  return jsonb_build_object('ok', true, 'schon', false, 'id', v_id, 'version', coalesce(v_row.version, 0) + 1);
end;
$$;

comment on function public.material_rueckgabe_einreichen(jsonb, jsonb) is
  'K1-MATERIAL-FIX 31.10.2026 : hängt genau eine Rückgabe (status pruefung, idempotent je id) an state:material.rueckgaben, ohne den ganzen Schlüssel vom Gerät zu schreiben. Rechte unverändert : MA nur eigene (danach trg_15), sonst app_state_schreibbar(state:material).';

revoke all on function public.material_rueckgabe_einreichen(jsonb, jsonb) from public, anon;
grant execute on function public.material_rueckgabe_einreichen(jsonb, jsonb) to authenticated;
