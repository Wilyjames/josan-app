-- =============================================================================
-- 20261130198500 · M3 vague 4 G4, 30.11.2026 · point 6 (LN) — LA CONDITION 3 JUGE AUSSI « dateien[] ».
-- =============================================================================
-- CONSTAT : public.app_state_ma_ln_zitierte_datei (trg_15 ; corps prod 196000, md5 prosrc c6da53d0dd3249f3c13a4ccbc33b452d)
--  ne juge que le champ « fileId » d'une entrée de state:ln. Le dépôt à plusieurs fichiers (ln/repository.js einreichen,
--  ln/hooks.js : « dateien » écrit dès 2 fichiers, fileId = le premier) cite les suivants dans « dateien[] », que rien ne
--  juge : un Mitarbeiter peut y citer n'importe quel fichier (sa fiche de paie, la pièce d'un collègue de la Schicht). Les
--  lecteurs serveur (app_state_ma_datei / app_state_ma_lese_datei) ne lui ouvrent RIEN par « dateien[] » (seul « fileId »
--  avec « wer » compte), mais le LN-Management traite « dateien[] » comme les pièces du Nachweis (dossier.js
--  dateienVonRec, management.js dateienVonEintrag : Prüfung, Drehen, Freigabe, envoi au client) — la pièce plantée part
--  avec le Nachweis. 196000 l'avait noté : « dateien[] et fassungen[] ne comptent PAS : trg_15 ne les juge pas ».
-- DÉCISION : OUI, « dateien[] » doit l'être, avec la MÊME logique (ses écrivains Mitarbeiter sont ceux de « fileId » :
--  fichier neuf = condition 1, hors ligne = 2, reprise par empreinte = 1 ou 3). « fassungen[] » : NON — seul le
--  LN-Management l'écrit (lnDrehen, session bureau, non jugée par trg_15).
-- CORRECTIF : create or replace, CORPS DE DÉPART = CORPS PROD (c6da53d0 = 196000). Seul changement : la liste des fichiers
--  à juger reçoit, par « union », chaque fileId de « dateien[] » cité À NEUF (ni la même cellule d'avant ne le citait, en
--  fileId ou en dateien[], sous le même « wer »). Les trois conditions, le refus (« fremde Datei »), tout le reste :
--  inchangés, octet pour octet.
-- SANS INTERRUPTEUR NEUF : durcissement à effet nul mesuré.
-- MESURE PROD (30.11 ~16:4xZ, lecture seule, agrégats ; bloc DO en lecture seule, 87 comptes Mitarbeiter simulés par
--  request.jwt.claims pour leur nom de fiche) : state:ln, 32 entrées, 0 portant « dateien[] » ⇒ 0 pièce citée à juger,
--  0 refus nouveau ; aucune écriture d'aujourd'hui ne serait refusée.
-- DROITS : re-émis à l'identique (SECURITY DEFINER, STABLE, search_path public, pg_temp ; revoke all from public, anon,
--  authenticated) ; commentaire complété. Aucun DELETE, aucun DROP. Rejouable.
-- CONTRÔLE AVANT POSE (prod, lecture seule) : select md5(prosrc) from pg_proc where proname = 'app_state_ma_ln_zitierte_datei';
--  attendu AVANT : c6da53d0dd3249f3c13a4ccbc33b452d ; APRÈS : 0252f4ba11c024337a1ffa16e80d26ec. Toute autre valeur avant : NE PAS poser.
-- INVERSE (JAMAIS JOUÉ D'OFFICE) : supabase/rollback/20261130198500_g4_ln_dateien_bedingung3_inverse.sql.
-- BANC : src/__tests__/v4-g4/ln-dateien-bedingung3-pglite.test.js ; voisin src/__tests__/l5/ln-fileid-garde-pglite.test.js.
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
    -- 198500 (M3 vague 4 G4, LN) : les pièces d'un dépôt à plusieurs fichiers (« dateien[] », ln/repository.js einreichen,
    -- écrit dès 2 fichiers) passent les MÊMES trois conditions, dès qu'un fichier y est cité à neuf : ni la même cellule
    -- d'avant ne le citait (fileId ou dateien[]), sous le même « wer ».
    union
    select d ->> 'fileId'
      from jsonb_each(p_neu) n(k, v), jsonb_array_elements(case when jsonb_typeof(n.v -> 'dateien') = 'array' then n.v -> 'dateien' else '[]'::jsonb end) d
     where jsonb_typeof(n.v) = 'object' and jsonb_typeof(d) = 'object'
       and coalesce(d ->> 'fileId', '') <> ''
       and not (jsonb_typeof(p_alt) = 'object'
                and jsonb_typeof(p_alt -> n.k) = 'object'
                and (p_alt -> n.k -> 'wer') is not distinct from (n.v -> 'wer')
                and ((p_alt -> n.k ->> 'fileId') = (d ->> 'fileId')
                     or exists (select 1 from jsonb_array_elements(case when jsonb_typeof(p_alt -> n.k -> 'dateien') = 'array' then p_alt -> n.k -> 'dateien' else '[]'::jsonb end) a where jsonb_typeof(a) = 'object' and a ->> 'fileId' = d ->> 'fileId')))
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
  '20261130195000 + 20261130196000 + 20261130198500 (M3) : state:ln — un couple (fileId, wer) neuf ou changé par le Mitarbeiter, et toute pièce citée à neuf dans dateien[], cite son propre dépôt, un fichier pas encore arrivé que nul autre nom ne cite déjà, ou un fichier que l''ancienne valeur de state:ln cite déjà (fileId) ET que app_state_ma_lese_datei lui ouvre déjà ; sinon ''fremde Datei''. Appelée par app_state_ma_eigene_garde (trg_15).';
