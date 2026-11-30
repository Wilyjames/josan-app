-- =============================================================================
-- 20261130195000 · M3, 30.11.2026 — state:ln : UNE ENTRÉE LN ÉCRITE PAR LE MITARBEITER NE CITE À NEUF QU'UN
--   FICHIER QUI LUI EST DÉJÀ OUVERT ; et, sur state:antraege, l'exemption « citation inchangée » exige le même nom.
--   Défaut de confidentialité serveur, corrigé SANS interrupteur (accord de la propriétaire : « tous les circuits »).
--   Suite de 20261130190000 (relecture GO, deux points restés ouverts) ; 190000 n'est pas réécrite.
-- =============================================================================
-- CONSTAT ① state:ln (relecture de 190000 ; banc src/__tests__/l5/ln-fileid-garde-pglite.test.js, rouge sans ce
--   fichier) : trg_15 (forme « karte », schluessel « blocktag ») ne juge que la CLÉ de cellule « tag|bi|d » ;
--   trg_15w (app_state_ln_ma_inhalt_garde) ne juge que « st » et « pruefer ». Personne ne juge « fileId » ni
--   « wer ». Or :
--     · app_state_ma_ln_sicht montre au Mitarbeiter TOUTES les entrées des cellules de ses Schichten, fileId des
--       collègues compris ;
--     · app_state_ma_datei (branche state:ln) ouvre un fichier si une entrée le cite avec « wer » = son nom
--       (lecture par app_state_ma_lese_datei, réécriture par la règle « datei » de trg_15 et le bucket).
--   Un collègue de la même Schicht pouvait donc (a) mettre « wer » à son nom sur une entrée non acceptée, ou
--   (b) recopier le fileId dans une autre de ses cellules (même si l'entrée d'origine est acceptée) — puis lire
--   le fichier.
-- CONSTAT ② state:antraege : l'exemption de app_state_ma_zitierte_datei (« même id, même maId, même fileId »)
--   ne regardait pas « name », alors que app_state_ma_datei ouvre la pièce d'une demande par « name ».
-- CHOIX (à l'écriture, dans trg_15, comme 190000) :
--   ① public.app_state_ma_ln_zitierte_datei(p_key, p_alt, p_neu) → text (NEUVE) : pour chaque entrée de p_neu
--     (objet, fileId non vide) dont le couple (fileId, wer) n'est pas celui de la MÊME clé dans p_alt (entrée
--     neuve, fileId changé, ou wer changé), le fichier doit être :
--       1. un dépôt de CE compte (app_state_ma_dateiautor) ;
--       2. ou un fichier pas encore arrivé (ni auteur, ni ligne KV, ni objet du bucket : la file hors ligne) — à condition
--          (relecture, 30.11) qu'aucune entrée de p_alt ne le cite déjà sous un AUTRE nom (ou sans nom) : le fichier en
--          attente d'autrui, visible dans app_state_ma_ln_sicht, ne se réserve pas avant l'arrivée de son binaire ;
--       3. ou un fichier DÉJÀ ouvert à ce compte par app_state_ma_lese_datei, jugé AVANT l'écriture (déclencheur
--          BEFORE : la ligne lue est l'ancienne). C'est le chemin de la reprise par empreinte du dépôt LN
--          (ln/hooks.js einreichen : saveFile(uid(), pf, { einmal: true, nurIn: "state:ln" }) → lib/files.js
--          dateiAblegen → vorhandeneMitSha : seulement une id que state:ln cite déjà ET que le compte LIT —
--          app_state_datei_meta(_kopf) est SECURITY INVOKER, la RLS de file:* en décide).
--     sinon 'fremde Datei'. Une entrée inchangée passe toujours, quel que soit l'auteur de son fichier.
--     Exécutable par PERSONNE (la garde, SECURITY DEFINER, l'appelle).
--   ② public.app_state_ma_zitierte_datei : le corps de 190000 + UNE condition dans l'exemption : sur
--     state:antraege, le même « name » aussi.
--   ③ public.app_state_ma_eigene_garde() (trg_15) : le corps posé par 190000 (md5 prosrc
--     6ea1a1247090e40ff23c0dd7819b7792), plus SEPT lignes après le bloc de 190000 : pour state:ln (et demo:),
--     si rien d'autre n'a refusé, v_grund := ①. Signature, attributs, droits inchangés.
-- MESURE PROD (30.11.2026, lecture seule, agrégats seulement) : 23 entrées de state:ln citent un fichier —
--   6 sans auteur noté, 10 déposées par une session disposition, 7 par un compte Mitarbeiter ; 13 nomment en
--   « wer » un Mitarbeiter (une seule fiche chacune). Rejouées comme une citation NEUVE par ce Mitarbeiter-là :
--   7 passent par 1. (son dépôt), 6 par 3. (déjà ouvertes), AUCUNE refusée. Témoin : rejouées par tout AUTRE
--   compte Mitarbeiter (1988 paires), toutes refusées. Rien à réparer dans les données ; les entrées inchangées
--   passent.
-- CE QUI NE CHANGE PAS : les sessions hors Mitarbeiter (Dispo, LN-Management : la Prüfung, le dépôt du bureau) —
--   trg_15 ne les juge pas ; les lecteurs (app_state_ma_datei, app_state_ma_lese_datei, app_state_ma_ln_sicht) ;
--   le dépôt LN du Mitarbeiter (fichier neuf : auteur = ce compte ; MaPlan : la même fiche sur plusieurs jours) ;
--   la reprise par empreinte ; la file hors ligne ; trg_15w.
-- RÉSERVES : « dateien[] » (plusieurs pièces d'un LN) n'est pas jugé : aucun lecteur n'ouvre un fichier par ce
--   champ (app_state_ma_datei ne lit que « fileId »). La condition 3. laisse citer un fichier que le compte LIT
--   déjà par un autre chemin : la citation lui en donne alors aussi la réécriture (app_state_ma_datei) — c'était
--   déjà possible avant, sans aucune condition.
-- CONTRÔLE AVANT POSE (prod, lecture seule) :
--     select md5(prosrc) from pg_proc where proname = 'app_state_ma_eigene_garde';
--   attendu AVANT : 6ea1a1247090e40ff23c0dd7819b7792 (190000 posée) ; attendu APRÈS : 0fc631be15845697546794212b86ef6b.
--   Toute autre valeur avant : NE PAS poser.
-- INVERSE (JAMAIS JOUÉ D'OFFICE) : supabase/rollback/20261130195000_ma_ln_fileid_eigene_datei_inverse.sql.
-- BANC : src/__tests__/l5/ln-fileid-garde-pglite.test.js ; src/__tests__/l5/nachreichen-unklar-server-pglite.test.js (g').
-- =============================================================================

create or replace function public.app_state_ma_zitierte_datei(p_key text, p_alt jsonb, p_neu jsonb)
returns text
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $fn$
declare
  v_pf  text := case when p_key like 'demo:%' then 'demo:' else '' end;
  v_fid text;
  v_k   text;
  v_da  boolean;
begin
  if jsonb_typeof(p_neu) is distinct from 'array' then return null; end if;
  for v_fid in
    select distinct n.e ->> 'fileId'
      from jsonb_array_elements(p_neu) n(e)
     where jsonb_typeof(n.e) = 'object'
       and coalesce(n.e ->> 'fileId', '') <> ''
       and not exists (
         select 1
           from jsonb_array_elements(case when jsonb_typeof(p_alt) = 'array' then p_alt else '[]'::jsonb end) a(e)
          where jsonb_typeof(a.e) = 'object'
            and a.e ->> 'fileId' = n.e ->> 'fileId'
            and (a.e = n.e
                 or (n.e ? 'id' and a.e -> 'id' = n.e -> 'id'
                     and (a.e -> 'maId') is not distinct from (n.e -> 'maId')
                     -- 20261130195000 : sur state:antraege, le nom aussi (app_state_ma_datei ouvre la pièce par « name »)
                     and (p_key not like '%state:antraege' or (a.e -> 'name') is not distinct from (n.e -> 'name')))))
  loop
    v_k := v_pf || 'file:' || v_fid;
    -- son propre dépôt
    if exists (select 1 from public.app_state_ma_dateiautor d where d.key = v_k and d.profil = auth.uid()) then
      continue;
    end if;
    -- pas encore arrivé (file hors ligne : la liste peut précéder le binaire)
    v_da := exists (select 1 from public.app_state_ma_dateiautor d where d.key = v_k)
         or exists (select 1 from public.app_state s where s.key = v_k);
    if not v_da and to_regclass('storage.objects') is not null then
      execute 'select exists (select 1 from storage.objects o where o.name = $1)' into v_da using v_k;
    end if;
    if not coalesce(v_da, false) then
      continue;
    end if;
    return 'fremde Datei';
  end loop;
  return null;
end
$fn$;
revoke all on function public.app_state_ma_zitierte_datei(text, jsonb, jsonb) from public, anon, authenticated;
comment on function public.app_state_ma_zitierte_datei(text, jsonb, jsonb) is
  '20261130190000 + 20261130195000 (M3) : state:qualis, state:antraege — un fileId cité à neuf par le Mitarbeiter est son propre dépôt (app_state_ma_dateiautor) ou un fichier pas encore arrivé ; sinon ''fremde Datei''. Appelée par app_state_ma_eigene_garde (trg_15).';

create or replace function public.app_state_ma_ln_zitierte_datei(p_key text, p_alt jsonb, p_neu jsonb)
returns text
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $fn$
declare
  v_pf  text := case when p_key like 'demo:%' then 'demo:' else '' end;
  v_fid text;
  v_k   text;
  v_da  boolean;
  v_nm  text;
  v_nm_gelesen boolean := false;
begin
  if jsonb_typeof(p_neu) is distinct from 'object' then return null; end if;
  for v_fid in
    select distinct n.v ->> 'fileId'
      from jsonb_each(p_neu) n(k, v)
     where jsonb_typeof(n.v) = 'object'
       and coalesce(n.v ->> 'fileId', '') <> ''
       -- le couple (fileId, wer) de la MÊME cellule, inchangé : rien de neuf n'est cité
       and not (jsonb_typeof(p_alt) = 'object'
                and jsonb_typeof(p_alt -> n.k) = 'object'
                and (p_alt -> n.k -> 'fileId') is not distinct from (n.v -> 'fileId')
                and (p_alt -> n.k -> 'wer') is not distinct from (n.v -> 'wer'))
  loop
    v_k := v_pf || 'file:' || v_fid;
    -- 1. son propre dépôt
    if exists (select 1 from public.app_state_ma_dateiautor d where d.key = v_k and d.profil = auth.uid()) then
      continue;
    end if;
    -- 2. pas encore arrivé (file hors ligne : la liste peut précéder le binaire)…
    v_da := exists (select 1 from public.app_state_ma_dateiautor d where d.key = v_k)
         or exists (select 1 from public.app_state s where s.key = v_k);
    if not v_da and to_regclass('storage.objects') is not null then
      execute 'select exists (select 1 from storage.objects o where o.name = $1)' into v_da using v_k;
    end if;
    if not coalesce(v_da, false) then
      -- relecture (M3, 30.11) : … sauf s'il est DÉJÀ cité (avant l'écriture) par une entrée d'un AUTRE nom (ou sans nom) —
      -- le fichier en attente d'autrui, que app_state_ma_ln_sicht montre au collègue de la Schicht : le citer à son nom
      -- avant l'arrivée du binaire lui ouvrirait ce binaire dès qu'il arrive (dépôt hors session, non jugé par trg_15).
      -- Pas de repli sur 3. : app_state_ma_lese_datei dit « oui » à toute pièce encore absente.
      if not v_nm_gelesen then
        select a.ma_name into v_nm from public.app_state_ma_akte() a;
        v_nm_gelesen := true;
      end if;
      if not exists (select 1 from jsonb_each(case when jsonb_typeof(p_alt) = 'object' then p_alt else '{}'::jsonb end) a(k, v)
                      where jsonb_typeof(a.v) = 'object' and a.v ->> 'fileId' = v_fid
                        and (v_nm is null or public.app_state_ma_namensschluessel(a.v ->> 'wer') is distinct from v_nm)) then
        continue;
      end if;
      return 'fremde Datei';
    end if;
    -- 3. déjà ouvert à ce compte, avant l'écriture (reprise par empreinte du dépôt LN)
    if coalesce(public.app_state_ma_lese_datei(v_k), false) then
      continue;
    end if;
    return 'fremde Datei';
  end loop;
  return null;
end
$fn$;
revoke all on function public.app_state_ma_ln_zitierte_datei(text, jsonb, jsonb) from public, anon, authenticated;
comment on function public.app_state_ma_ln_zitierte_datei(text, jsonb, jsonb) is
  '20261130195000 (M3) : state:ln — un couple (fileId, wer) neuf ou changé par le Mitarbeiter cite son propre dépôt, un fichier pas encore arrivé que nul autre nom ne cite déjà, ou un fichier que app_state_ma_lese_datei lui ouvre déjà ; sinon ''fremde Datei''. Appelée par app_state_ma_eigene_garde (trg_15).';

CREATE OR REPLACE FUNCTION public.app_state_ma_eigene_garde()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $fn$
declare
  v_schalter record;
  v_gk       text;
  v_regel    record;
  v_alt_text text;
  v_alt      jsonb;
  v_neu      jsonb;
  v_akte     record;
  v_grund    text;
  v_form     text;
  v_proj     jsonb;
  v_teil     text;    -- EXT-17
  v_dok      text;    -- EXT-17
begin
  if not public.app_state_ma_sitzung() and not public.app_state_stunden_fiche_eigen(new.key) then return new; end if;   -- 428600 : le Disponent sur sa fiche (heures, EIN) est jugé comme un Mitarbeiter
  select s.scharf, s.unbekannt_sperren into v_schalter from public.app_state_ma_schalter s limit 1;
  if not coalesce(v_schalter.scharf, false) then return new; end if;

  if tg_op = 'UPDATE' and new.key is distinct from old.key then
    raise exception 'Keine Berechtigung — das Mitarbeiterkonto benennt keinen Speicher um'
      using errcode = '42501';
  end if;
  -- La version est le verrou du compare-and-swap de tous les postes : seuls
  -- « inchangée » et « +1 » sont une réponse (même règle que trg_20).
  if (tg_op = 'UPDATE' and new.version is distinct from old.version
      and new.version is distinct from old.version + 1)
     or (tg_op = 'INSERT' and coalesce(new.version, 0) > 1) then
    raise exception 'Keine Berechtigung — das Mitarbeiterkonto verstellt die Version nicht'
      using errcode = '42501';
  end if;

  v_gk := public.app_state_grundschluessel(new.key);
  select r.muster, r.regel, r.scharf into v_regel
    from public.app_state_ma_schreibregel r
   where r.muster = v_gk
      or (right(r.muster, 1) = '*' and left(v_gk, length(r.muster) - 1) = left(r.muster, length(r.muster) - 1))
   order by (r.muster = v_gk) desc, length(r.muster) desc
   limit 1;
  if v_regel.muster is null then
    if coalesce(v_schalter.unbekannt_sperren, true) then
      raise exception 'Keine Berechtigung — diesen Speicher schreibt das Mitarbeiterkonto nicht (%)', v_gk
        using errcode = '42501';
    end if;
    return new;
  end if;
  if not v_regel.scharf then return new; end if;

  -- UPSERT : en INSERT, `old` est vide alors que la ligne existe peut-être
  -- (piège mesuré au banc de S35) : on relit la ligne.
  v_alt_text := case when tg_op = 'UPDATE' then old.value
                     else (select s.value from public.app_state s where s.key = new.key) end;
  begin
    v_alt := v_alt_text::jsonb;
    v_neu := new.value::jsonb;
  exception when others then
    raise exception 'Keine Berechtigung — der Speicher ist nicht lesbar, es wird nichts geschrieben'
      using errcode = '42501';
  end;
  if v_alt = 'null'::jsonb then v_alt := null; end if;
  if v_neu = 'null'::jsonb then v_neu := null; end if;

  select a.ma_id, a.ma_name into v_akte from public.app_state_ma_akte() a;
  v_form := v_regel.regel ->> 'form';

  if v_form = 'ganz' then
    if not public.app_state_ma_schluessel_eigen(v_regel.regel ->> 'schluessel', v_gk, v_akte.ma_id, v_akte.ma_name, null) then
      v_grund := 'fremder Speicher';
    end if;
  elsif v_form = 'datei' then
    v_grund := public.app_state_ma_datei(new.key, v_alt_text is null, v_akte.ma_id, v_akte.ma_name);
  elsif v_form in ('stammdaten', 'plan_woche', 'dokumente', 'register', 'register_zeiger') then
    v_proj := case v_form
      when 'stammdaten' then public.app_state_ma_stammdaten(v_alt, v_neu, v_akte.ma_id, v_akte.ma_name)
      when 'plan_woche' then public.app_state_ma_plan_woche(v_gk, v_alt, v_neu, v_akte.ma_id, v_akte.ma_name)
      -- 27.10.2026 (R3.1) : le registre du Datencenter, ses propres pièces seulement.
      when 'register' then public.app_state_ma_register(v_alt, v_neu)
      when 'register_zeiger' then public.app_state_ma_register_zeiger(v_alt, v_neu, new.key)
      else public.app_state_ma_dokumente(v_alt, v_neu, v_akte.ma_id, v_akte.ma_name) end;
    v_grund := v_proj ->> 'grund';
    -- EXT-17 (28.10.2026) : la seule fiche que dokument_setzen nomme, telle que la
    -- garde la rend, pour le stand des têtes (trg_97) — seulement si la ligne
    -- reçue est exactement celle que la porte a cousue (empreinte). Le jugement
    -- et la valeur écrite ne changent pas.
    perform set_config('josan.dokument_ma_teil', '', true);
    if v_grund is null and v_form = 'dokumente' and tg_op = 'UPDATE' then
      v_teil := nullif(current_setting('josan.dokument_teil', true), '');
      if v_teil is not null and current_setting('josan.dokument_teil_hat_alt', true) = 't'
         and md5(new.value) = current_setting('josan.dokument_teil_md5', true) then
        begin   -- un indice seulement : rien ici ne peut changer le jugement
          v_dok := jsonb_path_query_first(v_proj, '$.wert[*] ? (@.id == $i)', jsonb_build_object('i', v_teil))::text;
        exception when others then
          v_dok := null;
        end;
      end if;
    end if;
    if v_grund is null then new.value := (v_proj -> 'wert')::text; end if;
    if v_dok is not null then
      perform set_config('josan.dokument_ma_dok', v_dok, true);
      perform set_config('josan.dokument_ma_hash', hashtextextended(new.value, 0)::text, true);
      perform set_config('josan.dokument_ma_teil', v_teil, true);
    end if;
  else
    v_grund := public.app_state_ma_pruefen(v_regel.regel, v_alt, v_neu, v_akte.ma_id, v_akte.ma_name,
                 jsonb_build_object('key', v_gk, 'neu', v_neu));
  end if;
  -- 20261130190000 (M3, 30.11.2026) · state:qualis, state:antraege : un fileId qu'une entrée cite À NEUF (entrée
  -- neuve, ou fileId changé) est un fichier que CE compte a déposé (app_state_ma_dateiautor), ou un fichier pas
  -- encore arrivé (file hors ligne). Sinon app_state_ma_datei / app_state_ma_lese_datei / app_state_datei_gesundheit
  -- ouvraient à ce compte le fichier d'autrui (lecture et réécriture).
  if v_grund is null and v_gk in ('state:qualis', 'state:antraege') then
    v_grund := public.app_state_ma_zitierte_datei(new.key, v_alt, v_neu);
  end if;
  -- 20261130195000 (M3, 30.11.2026) · state:ln : dès que le couple (fileId, wer) d'une entrée change ou apparaît,
  -- le fichier est un dépôt de CE compte, ou pas encore arrivé, ou DÉJÀ ouvert à ce compte (app_state_ma_lese_datei,
  -- avant l'écriture : la reprise par empreinte du dépôt LN). Sinon app_state_ma_datei (« wer » = son nom) ouvrait
  -- au collègue de la même Schicht le fichier qu'il voit cité (app_state_ma_ln_sicht).
  if v_grund is null and v_gk = 'state:ln' then
    v_grund := public.app_state_ma_ln_zitierte_datei(new.key, v_alt, v_neu);
  end if;
  if v_grund is not null then
    raise exception 'Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (%: %)', v_gk, v_grund
      using errcode = '42501';
  end if;
  return new;
end $fn$;
