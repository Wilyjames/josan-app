-- =============================================================================
-- LOT L (sécurité, 11.11.2026) · 10 — une pièce NON médicale de la Personalakte
-- (contrat, pièce d'identité, attestation) se lit comme la ligne qui la
-- désigne. DERRIÈRE INTERRUPTEUR (AUS par défaut).
--
-- state:personalakte (dokumente[<id>].dateiId → file:<dateiId>) est fermée à qui
-- n'a pas le droit du dossier du personnel. Ses FICHIERS, eux, ne se fermaient
-- que pour une pièce médicale (app_state_datei_gesundheit) ou de paie
-- (app_state_datei_urteil) : pour toute autre pièce le juge rendait « sans
-- avis », et app_state_lesbar ouvre par défaut à un compte de bureau. Mesuré
-- (banc l10) : un Einsatzleiter, un Teamleiter, un compte Lohn — qui ne lisent
-- pas la ligne — lisent le contrat par select sur app_state (ou le bucket
-- kv-dateien, même juge) dès qu'ils en connaissent ou en listent la clé.
--
-- Correction : dans app_state_datei_gesundheit, après la branche médicale
-- inchangée, une pièce de la Personalakte d'une autre catégorie rend
-- app_state_lesbar('state:personalakte') — « qui voit la ligne voit le
-- fichier » — ou « c'est la mienne ». Le reste du corps est repris MOT POUR MOT
-- (pg_get_functiondef de la base reconstruite), mêmes attributs, grants
-- inchangés ; la branche vit sous le même verrou que la branche médicale
-- (ligne #gesundheitsdateien armée).
-- INTERRUPTEUR read_from.personalakte_datei_folgt = 'ein' (absent = AUS =
-- avant, mot pour mot). Pourquoi : un profil de bureau ouvre peut-être
-- aujourd'hui une telle pièce par un autre écran que le dossier (un lien, une
-- cloche). Décision du propriétaire. Runbook : docs/schalter/lot-l-sicherheit.md.
-- Idempotente. Aucune donnée touchée.
-- =============================================================================
create or replace function public.app_state_datei_gesundheit(p_key text)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $fn$
declare
  v_vor  text := case when p_key like 'demo:%' then 'demo:' else '' end;
  v_id   text;
  v_perm text;
  v_an   boolean;
  v_text text;
  v_wert jsonb;
  v_e    jsonb;
  v_doc  text;
  v_vw   jsonb;
  v_d    jsonb;
  v_kat  text;
begin
  if public.app_state_grundschluessel(p_key) not like 'file:%' then return null; end if;
  select m.permission, m.scharf into v_perm, v_an from public.app_state_lesematrix m
   where m.grundschluessel = '#gesundheitsdateien';
  if not coalesce(v_an, false) then return null; end if;
  v_id := substring(public.app_state_grundschluessel(p_key) from 6);

  -- AU / Attest
  select a.value into v_text from public.app_state a where a.key = v_vor || 'state:antraege';
  if strpos(coalesce(v_text, ''), '"' || v_id || '"') > 0 then
    begin v_wert := v_text::jsonb; exception when others then v_wert := null; end;
    if jsonb_typeof(v_wert) = 'array' then
      select e into v_e from jsonb_array_elements(v_wert) e
       where jsonb_typeof(e) = 'object' and e ->> 'fileId' = v_id and e ->> 'typ' = 'krank' limit 1;
      if v_e is not null then
        -- coalesce : un NULL (compte sans nom) retomberait sur « else true ».
        return coalesce(public.app_state_lese_recht(v_perm)
            or (nullif(v_e ->> 'maId', '') is not null and v_e ->> 'maId' = any(public.app_state_eigene_ids()))
            or (nullif(v_e ->> 'maId', '') is null
                and public.app_state_ma_namensschluessel(v_e ->> 'name')
                    = public.app_state_ma_namensschluessel(public.app_state_eigener_name())), false);
      end if;
    end if;
  end if;

  -- Verwaltung : document médical
  select a.value into v_text from public.app_state a where a.key = v_vor || 'state:personalakte';
  if strpos(coalesce(v_text, ''), '"' || v_id || '"') > 0 then
    begin v_wert := v_text::jsonb; exception when others then v_wert := null; end;
    if jsonb_typeof(v_wert -> 'dokumente') = 'object' then
      select d.key into v_doc from jsonb_each(v_wert -> 'dokumente') d
       where jsonb_typeof(d.value) = 'object' and d.value ->> 'dateiId' = v_id limit 1;
      if v_doc is not null then
        begin
          select a.value::jsonb into v_vw from public.app_state a where a.key = v_vor || 'state:verwaltung';
        exception when others then v_vw := null; end;
        select x into v_d from jsonb_array_elements(case when jsonb_typeof(v_vw -> 'maDokumente') = 'array'
                                                          then v_vw -> 'maDokumente' else '[]' end) x
         where jsonb_typeof(x) = 'object' and x ->> 'id' = v_doc limit 1;
        select t ->> 'kategorie' into v_kat from jsonb_array_elements(case when jsonb_typeof(v_vw -> 'dokumentTypen') = 'array'
                                                                         then v_vw -> 'dokumentTypen' else '[]' end) t
         where jsonb_typeof(t) = 'object' and t ->> 'id' = v_d ->> 'typId' limit 1;
        if v_kat is null or v_kat = 'medizinisch' then
          return coalesce((public.app_state_lese_recht(v_perm) and public.authorize('personal.select'))
              or (nullif(v_d ->> 'mitarbeiterId', '') is not null
                  and v_d ->> 'mitarbeiterId' = any(public.app_state_eigene_ids())), false);
        end if;
        -- LOT L (11.11.2026) — une pièce NON médicale de la Personalakte suit la ligne qui la
        -- désigne : qui lit state:personalakte lit le fichier ; le salarié lit le sien.
        -- Interrupteur read_from.personalakte_datei_folgt = 'ein' (absent = AUS = avant).
        if coalesce((select c.value ->> 'personalakte_datei_folgt' from public.app_config c
                      where c.key = 'read_from'), '') = 'ein' then
          return coalesce(public.app_state_lesbar(v_vor || 'state:personalakte')
              or (nullif(v_d ->> 'mitarbeiterId', '') is not null
                  and v_d ->> 'mitarbeiterId' = any(public.app_state_eigene_ids())), false);
        end if;
      end if;
    end if;
  end if;
  return null;
end;
$fn$
;
