-- =============================================================================
-- 20261113432930 · train 39 · D4 rueckzahlung-garde (M2.a2-droits, numéro A.mig
-- …ujq5) — reprise de l'ex-20261108201000, JAMAIS POSÉE (preuve ACCEPTÉ
-- 54d382bcd, 07.11). Décision e4rr de A, défaut trouvé par C.rel-m4 — une
-- Rückforderung SEULEMENT pour une Anfrage genehmigt.
-- NEUF (13.11) : SOUS INTERRUPTEUR AUS read_from["kraftstoff:rueckzahlung_nur_genehmigt"]
--   = "an" (lu par public.app_state_schalter_an, 20261112418580). AUS (défaut,
--   clé absente ou autre valeur) : le déclencheur rend NEW tout de suite, rien
--   ne change. Le client lit la même clé (repository.js rueckzahlungNurGenehmigtAn).
-- =============================================================================
-- CONSTAT
--   La porte kraftstoff/repository.js rueckzahlungAnfordern posait une créance
--   (state:fuelreq.rueckzahlungen, statut « offen ») sur n'importe quelle
--   Anfrage trouvée : seul l'écran filtrait (logic.js rueckzahlungsFaelle →
--   istGenehmigt). Un appel direct — ou une écriture de la ligne app_state qui
--   contourne le client — demandait de l'argent pour un carburant jamais
--   accordé (eingereicht, abgelehnt).
--
-- LE SEUL CHEMIN D'ÉCRITURE : rueckzahlungen vit dans app_state, clé
--   'state:fuelreq', écrite en blob entier par le CAS de la clé (umzug U5,
--   20261031190300 : la part « rueckzahlungen » n'a pas de ligne KV). Toutes les
--   portes (REST update/upsert, kv_zeilen_setzen, app_state_eigen_schreiben,
--   app_state_setzen_mit_entfernen) aboutissent à cette ligne.
--
-- LA RÈGLE (la même que le client, logic.js GENEHMIGT_STATUS) : pour chaque
--   Rückforderung AJOUTÉE par cette écriture (son id n'est pas dans la valeur en
--   place), l'Anfrage qu'elle vise — lue dans la valeur écrite, même blob — doit
--   exister et porter un statut de ('angenommen', 'ausgezahlt', 'beleg_erhalten',
--   'abgeschlossen'). Une Rückforderung déjà en place n'est pas rejugée : clore
--   (erledigt), stornieren, ou écrire une autre partie reste possible sur une
--   donnée d'avant. Une entrée sans id, ou sans anfrageId, est jugée comme
--   ajoutée (refusée faute d'Anfrage genehmigt).
--   T2 (verdict C.rel-didem 20261107T095840Z, MAJEUR) : idempotence, D-IDEM forme
--   (a) — l'Anfrage est l'identité de l'envoi. Une Rückforderung AJOUTÉE (non
--   storniert) est refusée si la valeur écrite porte une AUTRE Rückforderung de la
--   même Anfrage dont le statut n'est pas « storniert » (en place ou ajoutée dans la
--   même écriture). Même règle que l'écran (logic.js rueckzahlungsFaelle « schon »)
--   et que la porte client. « storniert puis redemandée » reste permis ; rouvrir
--   (rueckzahlungWiederOeffnen) n'ajoute rien et n'est pas jugé.
--   « En place » = même id ET même anfrageId (mineur S3 : un id réemployé vers une
--   autre Anfrage est jugé comme nouveau).
--   Une Anfrage genehmigt ne revient jamais en arrière dans l'app (ablehnen
--   exige « eingereicht ») : la règle ne peut pas bloquer un chemin légitime.
--
-- Refus : SQLSTATE 23514 (check_violation, comme trg_10_tankbeleg_freigabe),
--   « Rückzahlung nur für eine genehmigte Anfrage (Status …) » — le message
--   que le client dit aussi.
-- Tous les écrivains : la règle porte sur l'argent, pas sur un rôle ; aucun
--   droit, aucune donnée, aucune ligne de matrice touchés. Aucun objet
--   droits-fuites (ce17d6730) redéfini : fonction et déclencheur NOUVEAUX.
-- La valeur en place est lue dans la table et non dans OLD : l'upsert du client
--   (« insert … on conflict do update ») passe d'abord par BEFORE INSERT.
-- WHEN sur la clé (point 9 de lenteur, 20261107100000) : aucune autre clé ne
--   paie ce déclencheur.
--
-- Bancs : src/__tests__/rueckzahlung-garde/rueckzahlung-nur-genehmigt-pglite.test.js
--   (P1-P4 rouges sans ce fichier ; L1-L4 chemin légitime ; T2 : S2, S2b, S2c, S3,
--   S4 rouges sur T1 9829b6625, L5-L7 chemin légitime ; D4 : AUS = tout passe,
--   anon → 42501 sur la fonction) ;
--   rueckzahlung-nur-genehmigt.test.js (la porte client).
-- Rejouable.
-- ROLLBACK :
--   drop trigger if exists trg_12_fuelreq_rueckzahlung_genehmigt on public.app_state;
--   drop function if exists public.kraftstoff_rueckzahlung_genehmigt_pruefen();
--   puis select public.dokumente_probe_wachen_angleichen();  (retire le jumeau probe_*)
-- =============================================================================

create or replace function public.kraftstoff_rueckzahlung_genehmigt_pruefen()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  neu jsonb; alt jsonb := null;
  alt_paare text[] := '{}';      -- « id ␟ anfrageId » des Rückforderungen en place
  r jsonb; n bigint; a_status text; a_da boolean;
begin
  -- D4 (13.11) : interrupteur AUS par défaut — rien n'est jugé tant que la clé ne vaut pas « an ».
  if not public.app_state_schalter_an('kraftstoff:rueckzahlung_nur_genehmigt') then return new; end if;
  begin neu := new.value::jsonb; exception when others then return new; end;
  if neu is null or jsonb_typeof(neu) <> 'object' then return new; end if;
  if jsonb_typeof(neu -> 'rueckzahlungen') is distinct from 'array' then return new; end if;
  begin
    select value::jsonb into alt from public.app_state where key = new.key;
  exception when others then alt := null;
  end;
  if alt is not null and jsonb_typeof(alt) = 'object' and jsonb_typeof(alt -> 'rueckzahlungen') = 'array' then
    select coalesce(array_agg((x ->> 'id') || chr(31) || coalesce(x ->> 'anfrageId', '')), '{}') into alt_paare
      from jsonb_array_elements(alt -> 'rueckzahlungen') x
     where jsonb_typeof(x) = 'object' and coalesce(x ->> 'id', '') <> '';
  end if;

  for r, n in select e, i from jsonb_array_elements(neu -> 'rueckzahlungen') with ordinality t(e, i) loop
    -- en place : même id ET même Anfrage (T2, S3 : un id réemployé vers une autre Anfrage est jugé comme nouveau)
    if jsonb_typeof(r) = 'object' and coalesce(r ->> 'id', '') <> ''
       and ((r ->> 'id') || chr(31) || coalesce(r ->> 'anfrageId', '')) = any (alt_paare) then continue; end if;
    a_da := false; a_status := null;
    if jsonb_typeof(r) = 'object' and coalesce(r ->> 'anfrageId', '') <> '' then
      select true, a ->> 'status' into a_da, a_status
        from jsonb_array_elements(case when jsonb_typeof(neu -> 'anfragen') = 'array' then neu -> 'anfragen' else '[]'::jsonb end) a
       where jsonb_typeof(a) = 'object' and a ->> 'id' = r ->> 'anfrageId'
       limit 1;
    end if;
    if not coalesce(a_da, false) then
      raise exception using errcode = 'check_violation',
        message = 'Rückzahlung nur für eine genehmigte Anfrage (Anfrage nicht gefunden)',
        detail = coalesce(r ->> 'id', '?') || ' → ' || coalesce(r ->> 'anfrageId', '?');
    end if;
    if coalesce(a_status, '') not in ('angenommen', 'ausgezahlt', 'beleg_erhalten', 'abgeschlossen') then
      raise exception using errcode = 'check_violation',
        message = 'Rückzahlung nur für eine genehmigte Anfrage (Status ' || coalesce(a_status, '–') || ')',
        detail = coalesce(r ->> 'id', '?') || ' → ' || coalesce(r ->> 'anfrageId', '?');
    end if;
    -- T2 (verdict C.rel-didem, S2/S4) : une Anfrage, UNE Rückforderung non storniert (D-IDEM forme (a) :
    -- l'Anfrage est l'identité de l'envoi). Toute AUTRE entrée de la valeur écrite compte, en place ou nouvelle.
    if coalesce(r ->> 'status', '') <> 'storniert' and exists (
         select 1 from jsonb_array_elements(neu -> 'rueckzahlungen') with ordinality s(e, i)
          where s.i <> n and jsonb_typeof(s.e) = 'object'
            and s.e ->> 'anfrageId' = r ->> 'anfrageId'
            and coalesce(s.e ->> 'status', '') <> 'storniert') then
      raise exception using errcode = 'check_violation',
        message = 'Rückzahlung bereits angefordert (eine Anfrage, eine Rückforderung)',
        detail = coalesce(r ->> 'id', '?') || ' → ' || coalesce(r ->> 'anfrageId', '?');
    end if;
  end loop;
  return new;
end
$$;

-- fonction trigger fermée (invariant db-test A01, comme les autres triggers W4).
revoke all on function public.kraftstoff_rueckzahlung_genehmigt_pruefen() from public, anon, authenticated;

comment on function public.kraftstoff_rueckzahlung_genehmigt_pruefen() is
  'D4 rueckzahlung-garde (20261113432930, ex-20261108201000), sous read_from[kraftstoff:rueckzahlung_nur_genehmigt]=an : une Rückforderung ajoutée à state:fuelreq vise une Anfrage genehmigt (angenommen, ausgezahlt, beleg_erhalten, abgeschlossen), et l''Anfrage n''en porte pas d''autre non storniert (T2). Juge seulement les Rückforderungen nouvelles. Le client tient la même règle (repository.js rueckzahlungAnfordern, logic.js istGenehmigt).';

drop trigger if exists trg_12_fuelreq_rueckzahlung_genehmigt on public.app_state;
create trigger trg_12_fuelreq_rueckzahlung_genehmigt
  before insert or update on public.app_state
  for each row when (new.key in ('state:fuelreq', 'demo:state:fuelreq'))
  execute function public.kraftstoff_rueckzahlung_genehmigt_pruefen();

-- La sonde de dokumente_wache_probe suit les déclencheurs BEFORE d'app_state (jumeau probe_trg_12_fuelreq_*),
-- comme 20261113432270 (lot B, dokumente_probe_paritaet).
do $do$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$do$;
