-- =============================================================================
-- M2.ouv-p001-025 · 11.11.2026 — P004-02 (MAJEUR) : LA RÉPONSE À UNE ÜBERGABE
-- PASSE PAR UNE PORTE ÉTROITE QUI REFUSE UNE ÜBERGABE DÉJÀ RÉPONDUE.
--
-- Constat (parcours 004, banc p004-ma-material-browser) : deux onglets sur la
-- même Übergabe. Onglet 1 « ✓ Alles annehmen » ; onglet 2 (périmé) « ✗ Ablehnen »
-- + Grund → toast « Ablehnung dokumentiert », mais l'écriture du blob entier
-- `state:material` est refusée (409) puis réglée par la file APRÈS que le geste
-- a rendu « ok » : le refus n'est écrit nulle part, aucun avertissement.
-- Cause : la précondition « remise encore ouverte » (repository.js
-- uebergabeBestaetigen) est jugée sur la lecture d'avant.
--
-- Ici : public.material_uebergabe_beantworten(p_id, p_neu, p_dazu, p_audit).
--   Sous « for update » de state:material : la remise `p_id` (ausgabe, depot)
--   doit être encore ouverte (ni empfangBestaetigt ni annahme) — sinon 22023
--   « Übergabe bereits beantwortet », rien n'est écrit. Sinon la porte pose
--   la réponse calculée par le client (seulement les champs de la réponse),
--   ajoute ses mouvements (le reliquat rendu, la contre-sortie d'un transfert
--   en litige : au plus 2, `annahmeVon` = p_id, ids neufs) et sa ligne de
--   journal, en UNE écriture.
--   Qui : le MA pour une remise qui lui est faite (empfaengerId parmi les
--   siennes, ou son nom ; jugé AVANT le type de l'écriture) ; toute autre session
--   avec l'écriture de state:material.
--   Bornes (relecture M2.chef-serveur-2, 11.11) : mengeErhalten dans [0, menge de
--   la remise] et cohérente avec l'annahme ; au plus un reliquat (rueckgabe,
--   quelle annahme_abgelehnt|teilannahme) et une contre-sortie (ausgabe,
--   transfer_strittig, seulement pour une remise venue d'un transfert), chacun
--   0 < menge ≤ menge − mengeErhalten ; liste blanche des champs ; artikelId,
--   annahmeVon, einheitNr et Baustelle (source du transfert pour la
--   contre-sortie, même règle que transferQuelle) viennent du SERVEUR.
--
-- INTERRUPTEUR (fiche docs/schalter/material-uebergabe-tuer.md) :
--   app_config.read_from["material:uebergabe_tuer"] = "an" — STANDARD AUS.
--   AUS : le client n'appelle JAMAIS cette porte (repository.js, byte-gleich au
--   chemin d'aujourd'hui). La porte elle-même n'est appelée par personne d'autre.
--   Aucune donnée, aucun droit, aucune table, aucun déclencheur ne change.
-- ROLLBACK : drop function public.material_uebergabe_beantworten(text, jsonb, jsonb, jsonb);
-- Bancs : src/__tests__/preuves-1111/p004-02-uebergabe-tuer-pglite.test.js (EIN, sous RLS)
--         src/__tests__/preuves-1111/p004-02-uebergabe-tuer-client.test.js (AUS byte-gleich, EIN, repli).
-- =============================================================================
create or replace function public.material_uebergabe_beantworten(p_id text, p_neu jsonb, p_dazu jsonb default '[]'::jsonb, p_audit jsonb default null)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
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

  update public.app_state set value = v_voll::text, version = coalesce(v_row.version, 0) + 1, updated_at = now()
   where key = 'state:material';
  return jsonb_build_object('ok', true, 'id', v_id, 'annahme', v_neu ->> 'annahme', 'version', coalesce(v_row.version, 0) + 1);
end;
$$;

comment on function public.material_uebergabe_beantworten(text, jsonb, jsonb, jsonb) is
  'P004-02 (M2, 11.11.2026, migration 20261111428700) : répond à UNE Übergabe (ausgabe, depot) sous le verrou de state:material ; refuse (22023 « Übergabe bereits beantwortet ») une remise déjà répondue ; pose seulement les champs de la réponse, au plus 2 mouvements annahmeVon = p_id et une ligne de journal. MA : seulement ses remises. Appelée par le client seulement si read_from["material:uebergabe_tuer"] = "an" (standard AUS).';

revoke all on function public.material_uebergabe_beantworten(text, jsonb, jsonb, jsonb) from public, anon;
grant execute on function public.material_uebergabe_beantworten(text, jsonb, jsonb, jsonb) to authenticated;
