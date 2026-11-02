-- =============================================================================
-- DOKUMENTE & BEFÄHIGUNGEN (27.10.2026) — le Fuhrpark pose le permis AU LIEU
-- =============================================================================
-- DÉCISION DU INHABER (27.10, corrigée) : le permis vit dans state:verwaltung
-- (type « Führerschein », pièce `dok-fs-<maId>`), et le FUHRPARK LE PFLEGE
-- TOUJOURS LUI-MÊME. Or state:verwaltung ne s'écrit qu'avec verwaltung.write
-- (RLS, app_state_schreibbar) — le Fuhrpark ne l'a pas, et ne doit pas l'avoir :
-- ce serait lui ouvrir tout le dossier du personnel.
--
-- CE QUE CETTE FONCTION OUVRE, ET RIEN D'AUTRE.
--  · Droit nommé `sonder.fuehrerschein_pflegen` (convention W4 « Rechte-
--    Einheit » : <bereich>.select / .write / sonder.<name>), vérifié par
--    authorize() — AUCUNE liste de rôles ici. Semé pour les rôles qui pflegent
--    le permis aujourd'hui : ceux qui portent fuhrpark.write.
--  · UNE pièce : celle du type « Führerschein » de CE Mitarbeiter (la pièce
--    vivante de ce type, `dok-fs-<maId>` d'abord ; sinon elle est créée). Le
--    type « Führerschein » est ajouté s'il manque. Toutes les autres pièces,
--    tous les autres types, tous les autres champs du bloc : inchangés.
--  · Pas de remplacement du bloc : la fonction ne reçoit QUE les champs du
--    permis (nummer, klasse, gueltigBis, privatAuto, geprueftVon).
--  · CAS : la ligne est verrouillée (for update) et l'écriture exige la version
--    lue ; `p_erwartet_version` permet au client d'exiger la sienne.
--  · Journal : event_log (domaene verwaltung, aktion fuehrerschein_gesetzt,
--    quelle_key 'befaehigung_fuehrerschein'), avant/après de l'échéance et du
--    numéro.
--  · Le même permis reposé à l'identique : rien n'est écrit (comme l'écran).
--
-- ORDRE : après 20261027040000 (W4, RLS-Schreiben) et 20261027030400 (miroir
-- DB-1) ; ne dépend d'aucune des deux.
--
-- ROLLBACK :
--   drop function if exists public.befaehigung_fuehrerschein_setzen(text, text, text, text, boolean, text, bigint);
--   delete from public.role_permissions where permission = 'sonder.fuehrerschein_pflegen';
-- =============================================================================

insert into public.role_permissions (rolle, permission)
select distinct rp.rolle, 'sonder.fuehrerschein_pflegen'
  from public.role_permissions rp
 where rp.permission = 'fuhrpark.write'
on conflict do nothing;

create or replace function public.befaehigung_fuehrerschein_setzen(
  p_mitarbeiter_id   text,
  p_nummer           text,
  p_klasse           text,
  p_gueltig_bis      text,
  p_privat_auto      boolean default false,
  p_geprueft_von     text    default null,
  p_erwartet_version bigint  default null)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  c_typ     constant text := 'typ-fuehrerschein';
  v_ma      text := nullif(btrim(coalesce(p_mitarbeiter_id, '')), '');
  v_bis     text := nullif(btrim(coalesce(p_gueltig_bis, '')), '');
  v_wer     text := coalesce(nullif(btrim(coalesce(p_geprueft_von, '')), ''), 'Fuhrpark');
  v_heute   text := to_char((now() at time zone 'Europe/Berlin')::date, 'YYYY-MM-DD');
  v_value   text;
  v_version bigint;
  v_da      boolean;
  v         jsonb;
  v_typen   jsonb;
  v_doks    jsonb;
  v_e       jsonb;
  v_idx     int;
  v_alt     jsonb;
  v_neu     jsonb;
  v_fs      jsonb;
begin
  if not public.authorize('sonder.fuehrerschein_pflegen') then
    raise exception 'Keine Berechtigung — Führerscheine pflegt der Fuhrpark'
      using errcode = '42501';
  end if;
  if v_ma is null then
    raise exception 'Mitarbeiter wählen' using errcode = '22023';
  end if;
  if v_bis is not null and v_bis !~ '^\d{4}-\d{2}-\d{2}$' then
    raise exception 'Gültig bis: Datum JJJJ-MM-TT' using errcode = '22023';
  end if;

  select s.value, s.version into v_value, v_version
    from public.app_state s where s.key = 'state:verwaltung' for update;
  v_da := found;
  if p_erwartet_version is not null and v_version is distinct from p_erwartet_version then
    raise exception 'Dokumente & Befähigungen wurden inzwischen geändert — bitte neu laden'
      using errcode = 'PT409';
  end if;
  begin
    v := coalesce(nullif(btrim(coalesce(v_value, '')), '')::jsonb, '{}'::jsonb);
  exception when others then
    raise exception 'Dokumente & Befähigungen unlesbar — nichts geschrieben' using errcode = '22P02';
  end;
  if jsonb_typeof(v) <> 'object' then
    raise exception 'Dokumente & Befähigungen unlesbar — nichts geschrieben' using errcode = '22P02';
  end if;
  v_typen := case when jsonb_typeof(v -> 'dokumentTypen') = 'array' then v -> 'dokumentTypen' else '[]'::jsonb end;
  v_doks  := case when jsonb_typeof(v -> 'maDokumente')   = 'array' then v -> 'maDokumente'   else '[]'::jsonb end;

  -- la pièce vivante du permis de cet homme ; `dok-fs-<maId>` d'abord
  for i in 0 .. jsonb_array_length(v_doks) - 1 loop
    v_e := v_doks -> i;
    if jsonb_typeof(v_e) = 'object'
       and v_e ->> 'mitarbeiterId' = v_ma and v_e ->> 'typId' = c_typ
       and coalesce(v_e ->> 'deletedAt', '') = '' then
      if v_idx is null or v_e ->> 'id' = 'dok-fs-' || v_ma then v_idx := i; end if;
    end if;
  end loop;
  v_alt := case when v_idx is null then null else v_doks -> v_idx end;

  v_fs := jsonb_build_object(
    'nummer', nullif(btrim(regexp_replace(coalesce(p_nummer, ''), '\s+', ' ', 'g')), ''),
    'klasse', coalesce(nullif(btrim(regexp_replace(coalesce(p_klasse, ''), '\s+', ' ', 'g')), ''), 'B'),
    'privatAuto', coalesce(p_privat_auto, false));

  -- le même permis, reposé à l'identique : rien n'est écrit
  if v_alt is not null and v_alt -> 'fuehrerschein' = v_fs
     and (v_alt ->> 'ablaufAm') is not distinct from v_bis then
    return jsonb_build_object('geschrieben', false, 'dokument', v_alt, 'version', v_version);
  end if;

  v_neu := coalesce(v_alt, jsonb_build_object(
             'id', 'dok-fs-' || v_ma, 'mitarbeiterId', v_ma, 'typId', c_typ, 'ausgestelltAm', null,
             'createdAt', to_char(now() at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
             'quelle', jsonb_build_object('art', 'fuhrpark', 'id', v_ma)))
         || jsonb_build_object('ablaufAm', v_bis, 'fuehrerschein', v_fs,
              'pruefung', jsonb_build_object('status', 'geprueft', 'wer', v_wer, 'am', v_heute));

  if not exists (select 1 from jsonb_array_elements(v_typen) t where t ->> 'id' = c_typ) then
    v_typen := v_typen || jsonb_build_array(jsonb_build_object(
      'id', c_typ, 'name', 'Führerschein', 'kategorie', 'schein', 'pflicht', false,
      'voraussetzungFuerFunktionen', '[]'::jsonb, 'warnungTage', '[60, 30, 7]'::jsonb));
  end if;
  v_doks := case when v_idx is null then v_doks || jsonb_build_array(v_neu)
                 else jsonb_set(v_doks, array[v_idx::text], v_neu) end;
  v := v || jsonb_build_object('dokumentTypen', v_typen, 'maDokumente', v_doks);

  if v_da then
    update public.app_state
       set value = v::text, version = version + 1, updated_at = now()
     where key = 'state:verwaltung' and version is not distinct from v_version;
    if not found then
      raise exception 'Dokumente & Befähigungen wurden inzwischen geändert — bitte neu laden'
        using errcode = 'PT409';
    end if;
  else
    insert into public.app_state (key, value, version) values ('state:verwaltung', v::text, 1);
  end if;

  insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, ref_text, tabelle,
                                vorher, nachher, payload, demo, quelle_key)
  values (now(), 'verwaltung.fuehrerschein_gesetzt', 'verwaltung', 'fuehrerschein_gesetzt', auth.uid(), v_wer,
          v_ma, 'app_state', v_alt ->> 'ablaufAm', v_bis,
          jsonb_build_object('dokId', v_neu ->> 'id', 'mitarbeiterId', v_ma,
            'klasse', v_fs ->> 'klasse', 'nummer', v_fs ->> 'nummer',
            'nummerVorher', v_alt #>> '{fuehrerschein,nummer}', 'privatAuto', v_fs -> 'privatAuto',
            'neu', v_alt is null),
          false, 'befaehigung_fuehrerschein');

  return jsonb_build_object('geschrieben', true, 'dokument', v_neu,
                            'version', case when v_da then v_version + 1 else 1 end);
end;
$$;

revoke all on function public.befaehigung_fuehrerschein_setzen(text, text, text, text, boolean, text, bigint) from public, anon;
grant execute on function public.befaehigung_fuehrerschein_setzen(text, text, text, text, boolean, text, bigint) to authenticated, service_role;
comment on function public.befaehigung_fuehrerschein_setzen(text, text, text, text, boolean, text, bigint) is
  'Dokumente & Befähigungen (27.10.2026) : pose le permis d''un Mitarbeiter (pièce du type Führerschein) dans state:verwaltung, sous sonder.fuehrerschein_pflegen ; aucune autre pièce ni aucun autre type ne bouge.';
