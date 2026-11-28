-- ============================================================
--  20261128280000 · APP-AUDIT MAT (28.11.2026) — « Der Rest fehlt » traverse la porte étroite.
--
--  Faute (reproduite, banc src/__tests__/app-audit-mat/teilannahme-fehlt-tuer-pglite.test.js) :
--  material_uebergabe_beantworten (428700, greffe 429300 ④) ne garde de la réponse du MA que sa
--  liste blanche. La DÉCISION M1 « Teilannahme fehlt » (clé material_teilannahme_fehlt, « an » en
--  prod, comme material:uebergabe_tuer) pose deux marques côté client : `empfangRestFehlt` sur la
--  remise, `fehltLautMa` sur le reliquat. Elles tombaient : l'écran ne disait plus « fehlt laut MA ·
--  gesperrt », et annahmeKorrigieren (korrFehlt lit alt.empfangRestFehlt) rendait le reliquat
--  manquant DISPONIBLE au Lager.
--
--  Correctif : le corps ACTUEL de prod (pg_get_functiondef, 28.11, greffe 429300 comprise) + les deux
--  marques, posées PAR LE SERVEUR, seulement pour une Teilannahme d'une sortie du Lager, clé allumée,
--  avec un reliquat « teilannahme ». Clé éteinte : la fonction d'hier, au comportement près.
--  Rejouable (create or replace), droits identiques à 428700.
-- ============================================================
CREATE OR REPLACE FUNCTION public.material_uebergabe_beantworten(p_id text, p_neu jsonb, p_dazu jsonb DEFAULT '[]'::jsonb, p_audit jsonb DEFAULT NULL::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_row    record;
  v_voll   jsonb;
  v_bew    jsonb;
  v_alt    jsonb;
  v_neu    jsonb;
  v_dazu   jsonb := '[]'::jsonb;
  v_x      jsonb;
  v_ma     boolean;
  v_akte   record;
  v_id     text := nullif(btrim(coalesce(p_id, '')), '');
  v_audit  jsonb;
  v_aid    text;
  v_liste  jsonb;
  v_menge  numeric;
  v_erh    numeric;
  v_m      numeric;
  v_frei   numeric;
  v_y      jsonb;
  v_quelle text;
  v_rf     boolean := false;
  v_rf_ok  boolean := false;
begin
  if auth.uid() is null then
    raise exception 'material_uebergabe_beantworten : pas de session' using errcode = '42501';
  end if;
  if v_id is null or length(v_id) > 128 then raise exception 'Übergabe ohne id' using errcode = '22023'; end if;
  if jsonb_typeof(p_neu) is distinct from 'object' then raise exception 'Antwort fehlt' using errcode = '22023'; end if;
  if length(p_neu::text) >= 16384 then raise exception 'Antwort zu groß' using errcode = '22023'; end if;
  if p_dazu is not null and jsonb_typeof(p_dazu) is distinct from 'array' then raise exception 'Bewegungen ungültig' using errcode = '22023'; end if;
  if p_dazu is not null and (jsonb_array_length(p_dazu) > 2 or length(p_dazu::text) >= 16384) then
    raise exception 'Zu viele Bewegungen' using errcode = '22023'; end if;
  if p_audit is not null and (jsonb_typeof(p_audit) is distinct from 'object' or length(p_audit::text) >= 32768) then
    raise exception 'Journal-Zeile ungültig' using errcode = '22023'; end if;
  if coalesce(p_neu ->> 'annahme', '') not in ('voll', 'teilweise', 'abgelehnt') then
    raise exception 'Unbekannte Annahme' using errcode = '22023'; end if;
  if (p_neu ? 'id') and p_neu ->> 'id' is distinct from v_id then
    raise exception 'Antwort gehört zu einer anderen Übergabe' using errcode = '22023'; end if;

  v_ma := public.app_state_ma_sitzung();
  if not v_ma and not public.app_state_schreibbar('state:material') then
    raise exception 'Keine Berechtigung für state:material' using errcode = '42501';
  end if;

  select a.value, a.version into v_row from public.app_state a where a.key = 'state:material' for update;
  if not found then raise exception 'state:material fehlt am Server' using errcode = 'P0002'; end if;
  begin v_voll := v_row.value::jsonb; exception when others then
    raise exception 'state:material illisible au serveur' using errcode = '22023';
  end;
  v_bew := case when jsonb_typeof(v_voll -> 'bewegungen') = 'array' then v_voll -> 'bewegungen' else '[]'::jsonb end;
  select x into v_alt from jsonb_array_elements(v_bew) x where jsonb_typeof(x) = 'object' and x ->> 'id' = v_id limit 1;
  if v_alt is null then raise exception 'Übergabe nicht gefunden' using errcode = '22023'; end if;

  -- relecture chef-serveur-2 (3) : pour une session MA, l'appartenance d'abord — elle n'apprend rien d'une écriture d'autrui
  if v_ma then
    select a.ma_id, a.ma_name into v_akte from public.app_state_ma_akte() a;
    if not (coalesce(nullif(btrim(coalesce(v_alt ->> 'empfaengerId', '')), '') = any (public.app_state_eigene_ids()), false)
            or coalesce(lower(btrim(v_alt ->> 'empfaenger')) = public.app_state_eigener_name(), false)
            or coalesce(public.app_state_ma_namensschluessel(v_alt ->> 'empfaenger') = v_akte.ma_name, false)) then
      raise exception 'Keine Berechtigung — das Mitarbeiterkonto beantwortet nur eigene Übergaben' using errcode = '42501';
    end if;
  end if;
  if v_alt ->> 'typ' is distinct from 'ausgabe' or v_alt ->> 'uebergabeArt' is distinct from 'depot' then
    raise exception 'Übergabe nicht gefunden' using errcode = '22023';
  end if;

  -- LE CŒUR DE P004-02 : jugé sous le verrou, sur le stand du serveur, pas sur la lecture de l'onglet.
  if coalesce((v_alt ->> 'empfangBestaetigt')::boolean, false) or nullif(v_alt ->> 'annahme', '') is not null then
    raise exception 'Übergabe bereits beantwortet' using errcode = '22023',
      detail = format('annahme %s', coalesce(v_alt ->> 'annahme', 'bestätigt'));
  end if;

  -- seuls les champs de la réponse viennent du client ; le reste de la remise est celui du serveur
  select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb) into v_neu
    from jsonb_each(p_neu) e
   where e.key in ('annahme', 'mengeErhalten', 'empfangBestaetigt', 'empfangBestaetigtVon', 'empfangZustand',
                   'empfangNotiz', 'empfangMaengel', 'empfangFotoId', 'empfangFotoName', 'empfangBestaetigtTs');
  -- relecture chef-serveur-2 (1) : les quantités sont bornées par la remise du SERVEUR
  begin v_menge := (v_alt ->> 'menge')::numeric; exception when others then v_menge := null; end;
  if v_menge is null or v_menge = 'NaN'::numeric or v_menge <= 0 then
    raise exception 'Übergabe ohne gültige Menge' using errcode = '22023'; end if;
  begin v_erh := (v_neu ->> 'mengeErhalten')::numeric; exception when others then v_erh := null; end;
  if v_erh is null or v_erh = 'NaN'::numeric or v_erh < 0 or v_erh > v_menge then
    raise exception 'Erhaltene Menge ungültig (0 bis %)', v_menge using errcode = '22023'; end if;
  if (v_neu ->> 'annahme' = 'voll' and v_erh <> v_menge) or (v_neu ->> 'annahme' = 'abgelehnt' and v_erh <> 0)
     or (v_neu ->> 'annahme' = 'teilweise' and not (v_erh > 0 and v_erh < v_menge)) then
    raise exception 'Erhaltene Menge passt nicht zur Annahme' using errcode = '22023'; end if;
  if jsonb_typeof(v_neu -> 'empfangBestaetigt') is distinct from 'boolean'
     or (v_neu ->> 'empfangBestaetigt')::boolean is distinct from (v_neu ->> 'annahme' <> 'abgelehnt') then
    raise exception 'empfangBestaetigt passt nicht zur Annahme' using errcode = '22023'; end if;
  if length(coalesce(v_neu ->> 'empfangNotiz', '')) > 2000 or length(coalesce(v_neu ->> 'empfangMaengel', '')) > 2000
     or length(coalesce(v_neu ->> 'empfangBestaetigtVon', '')) > 200 then
    raise exception 'Text zu lang' using errcode = '22023'; end if;
  v_neu := v_alt || v_neu;
  v_frei := v_menge - v_erh;
  /* 20261128280000 (APP-AUDIT MAT) : « Der Rest fehlt » (DÉCISION M1, read_from["material_teilannahme_fehlt"] = "an").
     Le client pose empfangRestFehlt sur la remise et fehltLautMa sur le reliquat (repository.js#fehltRestVon) ; la liste
     blanche les perdait. Gardées seulement pour une Teilannahme d'une sortie DU LAGER (pas un transfert), clé allumée,
     et seulement si un reliquat « teilannahme » part avec la réponse ; ce reliquat rentre alors gesperrt (defekt). */
  v_rf := v_neu ->> 'annahme' = 'teilweise'
          and coalesce(p_neu -> 'empfangRestFehlt' = 'true'::jsonb, false)
          and v_alt ->> 'quelle' is distinct from 'transfer'
          and coalesce((select c.value ->> 'material_teilannahme_fehlt' = 'an' from public.app_config c
                         where c.key = 'read_from' and jsonb_typeof(c.value) = 'object'), false);

  if v_neu ->> 'annahme' = 'voll' and jsonb_array_length(coalesce(p_dazu, '[]'::jsonb)) > 0 then
    raise exception 'Eine volle Annahme bucht nichts zurück' using errcode = '22023'; end if;
  for v_x in select x from jsonb_array_elements(coalesce(p_dazu, '[]'::jsonb)) x loop
    if jsonb_typeof(v_x) is distinct from 'object'
       or nullif(btrim(coalesce(v_x ->> 'id', '')), '') is null or length(v_x ->> 'id') > 128
       or v_x ->> 'annahmeVon' is distinct from v_id
       or coalesce(v_x ->> 'typ', '') not in ('rueckgabe', 'ausgabe')
       or exists (select 1 from jsonb_array_elements(v_bew) b where jsonb_typeof(b) = 'object' and b ->> 'id' = v_x ->> 'id')
       or exists (select 1 from jsonb_array_elements(v_dazu) b where b ->> 'id' = v_x ->> 'id')
       or (v_x ->> 'typ' = 'rueckgabe' and exists (select 1 from jsonb_array_elements(v_dazu) b where b ->> 'typ' = 'rueckgabe'))
       or (v_x ->> 'typ' = 'ausgabe' and exists (select 1 from jsonb_array_elements(v_dazu) b where b ->> 'typ' = 'ausgabe')) then
      raise exception 'Bewegung der Antwort ungültig' using errcode = '22023';
    end if;
    begin v_m := (v_x ->> 'menge')::numeric; exception when others then v_m := null; end;
    if v_m is null or v_m = 'NaN'::numeric or v_m <= 0 or v_m > v_frei then
      raise exception 'Menge der Bewegung ungültig (höchstens %)', v_frei using errcode = '22023'; end if;
    if length(coalesce(v_x ->> 'notiz', '')) > 2400 or length(coalesce(v_x ->> 'wer', '')) > 200 then
      raise exception 'Text zu lang' using errcode = '22023'; end if;
    -- liste blanche ; artikelId, einheitNr, annahmeVon et (rueckgabe) baustelle viennent de la remise du serveur
    select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb) into v_y
      from jsonb_each(v_x) e
     where e.key in ('id', 'typ', 'wer', 'zustand', 'notiz', 'quelle', 'ts', 'baustelle', 'empfaenger', 'empfaengerId',
                     'transferId', 'vonBaustelle', 'absender', 'absenderId');
    v_y := v_y || jsonb_build_object('menge', v_m, 'artikelId', v_alt -> 'artikelId', 'annahmeVon', v_id);
    if v_x ->> 'typ' = 'rueckgabe' then
      if coalesce(v_x ->> 'quelle', '') not in ('annahme_abgelehnt', 'teilannahme') then
        raise exception 'Bewegung der Antwort ungültig' using errcode = '22023'; end if;
      v_y := v_y || jsonb_build_object('baustelle', v_alt -> 'baustelle', 'einheitNr', coalesce(v_alt -> 'einheitNr', 'null'::jsonb));
      if v_rf and v_x ->> 'quelle' = 'teilannahme' then   -- 20261128280000
        v_y := v_y || jsonb_build_object('fehltLautMa', true, 'zustand', 'defekt');
        v_rf_ok := true;
      end if;
    else
      -- la contre-sortie d'un transfert en litige : seulement pour une remise venue d'un transfert, vers une autre Baustelle
      -- la Baustelle source est celle du serveur, même règle que transferQuelle (logic.js) : vonBaustelle, sinon la jumelle
      v_quelle := nullif(btrim(coalesce(v_alt ->> 'vonBaustelle', '')), '');
      if v_quelle is null and nullif(btrim(coalesce(v_alt ->> 'transferId', '')), '') is not null then
        select nullif(btrim(coalesce(b ->> 'baustelle', '')), '') into v_quelle from jsonb_array_elements(v_bew) b
         where jsonb_typeof(b) = 'object' and b ->> 'transferId' = v_alt ->> 'transferId'
           and b ->> 'typ' = 'rueckgabe' and b ->> 'quelle' = 'transfer' limit 1;
      end if;
      if v_x ->> 'quelle' is distinct from 'transfer_strittig' or v_alt ->> 'quelle' is distinct from 'transfer' or v_quelle is null then
        raise exception 'Bewegung der Antwort ungültig' using errcode = '22023'; end if;
      v_y := v_y || jsonb_build_object('baustelle', v_quelle, 'vonBaustelle', v_quelle, 'uebergabeArt', 'depot',
                                       'einheitNr', 'null'::jsonb, 'transferId', coalesce(v_alt -> 'transferId', 'null'::jsonb));
    end if;
    v_dazu := v_dazu || jsonb_build_array(v_y);
  end loop;

  if v_rf_ok then v_neu := v_neu || jsonb_build_object('empfangRestFehlt', true); end if;   -- 20261128280000
  select coalesce(jsonb_agg(case when jsonb_typeof(x) = 'object' and x ->> 'id' = v_id then v_neu else x end), '[]'::jsonb)
    into v_bew from jsonb_array_elements(v_bew) x;
  v_voll := v_voll || jsonb_build_object('bewegungen', v_bew || v_dazu);

  if jsonb_typeof(p_audit) = 'object' then
    v_liste := case when jsonb_typeof(v_voll -> 'audit') = 'array' then v_voll -> 'audit' else '[]'::jsonb end;
    v_aid := nullif(btrim(coalesce(case when jsonb_typeof(p_audit -> 'id') = 'string' then p_audit ->> 'id' end, '')), '');
    if v_aid is null or length(v_aid) > 64
       or exists (select 1 from jsonb_array_elements(v_liste) x where jsonb_typeof(x) = 'object' and x ->> 'id' = v_aid) then
      v_aid := 'a-' || gen_random_uuid()::text;
    end if;
    v_audit := p_audit || jsonb_build_object('id', v_aid, 'zielId', v_id);
    v_voll := v_voll || jsonb_build_object('audit', v_liste || jsonb_build_array(v_audit));
  end if;

  /* 20261111429300 C1 : la porte étroite se nomme à trg_15 (règle « aus » de bewegungen pour CETTE écriture) */
  perform set_config('josan.material_tuer', txid_current()::text, true);
  update public.app_state set value = v_voll::text, version = coalesce(v_row.version, 0) + 1, updated_at = now()
   where key = 'state:material';
  perform set_config('josan.material_tuer', '', true);
  return jsonb_build_object('ok', true, 'id', v_id, 'annahme', v_neu ->> 'annahme', 'version', coalesce(v_row.version, 0) + 1);
end;
$function$;

revoke all on function public.material_uebergabe_beantworten(text, jsonb, jsonb, jsonb) from public, anon;
grant execute on function public.material_uebergabe_beantworten(text, jsonb, jsonb, jsonb) to authenticated;
