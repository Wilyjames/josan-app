-- =============================================================================
-- 20261130196000 · M3 vague 4 G1, 30.11.2026 — state:ln, CONDITION 3 DURCIE : un fichier que le Mitarbeiter lit
--   déjà par un AUTRE chemin ne devient pas une pièce LN par simple citation.
--   Défaut de confidentialité serveur (réserve de 20261130195000, CMP-PAIE train56), corrigé SANS interrupteur
--   (correctif pur ; accord de la propriétaire : « tous les circuits »).
-- =============================================================================
-- CONSTAT : dans public.app_state_ma_ln_zitierte_datei (corps de 195000, md5 prosrc prod 0988ee27f6117b510c94017a2b76891a),
--   la condition 3 admet tout fichier que app_state_ma_lese_datei ouvre déjà au compte. Or lese_datei ouvre aussi, hors
--   LN : sa fiche de paie (app_state_datei_urteil), son document médical (app_state_datei_gesundheit), ses pièces de
--   Personalakte (state:personalakte × state:verwaltung.maDokumente), dokp (c15_e16_dokp_beteiligt), ses Qualis et
--   ses Anträge. Un Mitarbeiter qui cite un tel fichier dans state:ln, à son nom (« wer »), en obtenait la RÉÉCRITURE
--   par la branche state:ln de app_state_ma_datei (règle « datei » de trg_15) — un fichier qu'il ne devait que lire.
-- CHOIX : la condition 3 n'est admise que si l'ANCIENNE valeur de state:ln cite déjà ce fileId (champ « fileId »
--   d'une entrée, toutes cellules). C'est exactement le chemin légitime qu'elle servait : la reprise par empreinte du
--   dépôt LN (ln/hooks.js einreichen → saveFile(uid(), pf, { einmal: true, nurIn: "state:ln" }) → lib/files.js
--   dateiAblegen → vorhandeneMitSha : seulement une id que state:ln, LU PAR LE MA (app_state_ma_ln_sicht, un
--   sous-ensemble des entrées, valeurs inchangées), cite déjà ET que le compte lit). Les champs « dateien[] » et
--   « fassungen[] » ne comptent PAS : trg_15 ne les juge pas, un Mitarbeiter pourrait y planter un fileId puis le citer.
--   Conditions 1 (son dépôt) et 2 (pas encore arrivé, nul autre nom) : inchangées, octet pour octet.
-- ÉCRIVAINS MA DE state:ln (src, vérifiés un par un) :
--   · ln/hooks.js einreichen (Sakra, SakraLnBereich) : fichier neuf (1) ou reprise par empreinte (3, citée) ;
--   · ma/MaPlan.jsx upLn : saveFile(uid()) neuf (1, ou 2 hors ligne), la même fiche sur plusieurs jours (même écriture) ;
--   · maDesign2/plan/planGesten.js lnDigital (aucun fileId) et lnEntfernen (retrait) ;
--   · ln/lnDrehen.js (rotation : réservée au LN-Management, id neuve « lnd-… ») ; ln/management.js, lnPapierMehrfach
--     (sessions bureau, non jugées par trg_15).
--   Aucun écrivain MA ne cite à neuf un fichier existant d'autrui hors de la reprise par empreinte.
-- MESURE PROD (30.11.2026 ~12:5xZ, lecture seule, agrégats, comptes MA simulés par request.jwt.claims) : 23 entrées
--   de state:ln citent un fichier (20 ids distincts) ; 2 ids ne sont cités que dans « fassungen[] ». Paires
--   (fichier, compte MA) : 13 où le compte lit le fichier — toutes citées en « fileId » par l'ancienne valeur (donc
--   admises comme avant) ; 0 paire « lit, n'en est pas l'auteur, non citée en fileId ». ⇒ 0 écriture légitime refusée.
-- CE QUI NE CHANGE PAS : app_state_ma_eigene_garde (trg_15, md5 0fc631be…), app_state_ma_zitierte_datei, les lecteurs,
--   les sessions hors Mitarbeiter, la file hors ligne, la reprise par empreinte. Signature, attributs, droits : identiques.
-- CONTRÔLE AVANT POSE (prod, lecture seule) :
--     select md5(prosrc) from pg_proc where proname = 'app_state_ma_ln_zitierte_datei';
--   attendu AVANT : 0988ee27f6117b510c94017a2b76891a ; attendu APRÈS : c6da53d0dd3249f3c13a4ccbc33b452d. Toute autre valeur avant : NE PAS poser.
-- INVERSE (JAMAIS JOUÉ D'OFFICE) : supabase/rollback/20261130196000_ma_ln_bedingung3_zitiert_inverse.sql.
-- BANC : src/__tests__/l5/ln-fileid-garde-pglite.test.js (cas r5 ; rouge sans ce fichier : LNFG_OHNE_196=1).
-- =============================================================================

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
    -- 3. déjà ouvert à ce compte, avant l'écriture (reprise par empreinte du dépôt LN) — 20261130196000 : ET déjà
    --    cité par l'ancienne valeur de state:ln (le « fileId » d'une entrée), comme le filtre nurIn:"state:ln" du client
    --    (lib/files.js vorhandeneMitSha) : un fichier que le compte lit par un AUTRE chemin (fiche de paie, Personalakte,
    --    dokp, document médical, Quali, Antrag) ne devient pas une pièce LN — sa citation lui en donnerait la réécriture.
    if exists (select 1 from jsonb_each(case when jsonb_typeof(p_alt) = 'object' then p_alt else '{}'::jsonb end) a(k, v)
                where jsonb_typeof(a.v) = 'object' and a.v ->> 'fileId' = v_fid)
       and coalesce(public.app_state_ma_lese_datei(v_k), false) then
      continue;
    end if;
    return 'fremde Datei';
  end loop;
  return null;
end
$fn$;
revoke all on function public.app_state_ma_ln_zitierte_datei(text, jsonb, jsonb) from public, anon, authenticated;
comment on function public.app_state_ma_ln_zitierte_datei(text, jsonb, jsonb) is
  '20261130195000 + 20261130196000 (M3) : state:ln — un couple (fileId, wer) neuf ou changé par le Mitarbeiter cite son propre dépôt, un fichier pas encore arrivé que nul autre nom ne cite déjà, ou un fichier que l''ancienne valeur de state:ln cite déjà ET que app_state_ma_lese_datei lui ouvre déjà ; sinon ''fremde Datei''. Appelée par app_state_ma_eigene_garde (trg_15).';
