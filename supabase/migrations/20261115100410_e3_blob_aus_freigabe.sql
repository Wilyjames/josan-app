-- =============================================================================
-- 20261113433670 · E3 (A.mig, 14.11.2026, train 42) — ZEILE-D partie ① : « Blob aus » seulement APRÈS
-- vérification (liste de libération de kv_blob_aus_hindernis). INERTE. Suit 433660.
-- Reprise mot pour mot de la partie ① de 20261101570200_zeile_d_freigabe_azk (feat/r3638-zeile-d
-- @ae0d95d5e5, jamais posée). La partie ② (miroir azkeinstellungen) est P26 = 20261113433305 ; l'inscription
-- KERN de azkeinstellungen est 20261113433680.
-- =============================================================================
-- CONSTAT : la version N2 de kv_blob_aus_hindernis (433660) libère tout domaine non nommé. ZEILE-D inverse :
--   un domaine passe la garde seulement s'il est VÉRIFIÉ et LIBÉRÉ (aucun lecteur serveur étranger du blob) ;
--   bloqués avec raison : les domaines à lecteur/garde ; sinon « nicht geprueft ». En plus, les tables de
--   gardes sont lues EN DIRECT (app_state_teilrecht, app_state_listen_wache, app_state_feldprojektion,
--   app_state_ma_schreibregel, scharf) : une garde nouvelle bloque aussi un domaine libéré.
--   La fonction n'a qu'un appelant : kv_blob_aus_setzen (propriétaire seul, 433660).
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée ; aucun droit) :
--   create or replace de public.kv_blob_aus_hindernis(text) (corps posé par 433660, même train : pas de
--   greffe d'un corps posé) ; revoke public, anon, authenticated (propriétaire seul, comme avant).
-- INTERRUPTEUR : aucun propre — la fonction ne sert qu'à kv_blob_aus_setzen ; la marque (433660) reste
--   absente tant que le propriétaire ne l'appelle pas avec les trois clés. Sous AUS : rien ne change.
-- ALLUMAGE : celui de 433660 (par domaine).
-- ROLLBACK : rejouer le bloc kv_blob_aus_hindernis de 20261113433660 (version N2).
-- BANC : src/__tests__/t42-sql/e3-blob-aus-pglite.test.js.
-- =============================================================================

-- ① --------------------------------------------------------------------------
create or replace function public.kv_blob_aus_hindernis(p_domaene text)
returns text
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_dom public.kv_zeilen_domaenen;
  v_k   text;
begin
  select * into v_dom from public.kv_zeilen_domaenen d where d.domaene = p_domaene;
  if not found then return 'nicht angemeldet'; end if;
  if v_dom.tuer is not null then return 'eigene Tuer ' || v_dom.tuer || ' (schreibt den Blob selbst)'; end if;
  if coalesce((select c.value ->> ('kvs:' || p_domaene) from public.app_config c where c.key = 'read_from'), 'kv') in ('dual', 'tables') then
    return 'W4-Lesung read_from[kvs:' || p_domaene || '] = dual/tables liest den eingefrorenen Spiegel — erst auf kv stellen';   -- R72 N2 (aus 20261101570150)
  end if;
  case p_domaene
    -- GESPERRT : fremde Server-Leser oder Wachen, die OLD.value/NEW.value vergleichen (ein eingefrorenes OLD schwächt oder bricht sie)
    when 'fuelreq' then return 'Write-Skew-Teile nur im Blob (20261031190300) ; MA-Part wird serverseitig in den Blob gemischt ; Doppelbeleg-Sperre (20261027120000) liest den Blob';
    when 'tankbelegzuordnung' then return 'W4-Schreibwachen vergleichen OLD/NEW.value je Eintrag (20261027035900, 20261027050000)';
    when 'ln' then return 'MA-Projektion aus dem Blob (r32 Feldprojektion, r35) ; Listen-Wache (ext19) vergleicht alt/neu im Blob';
    when 'chat' then return 'chatindex_folgen (r33), app_state_ma_konv_beteiligt (r35), chat_faden_bilanz (ext32) lesen chat:konv:* ; Praefix-Lesung des Clients';
    when 'antraege' then return 'Listen-Wache, Feldprojektion, MA-Schreibregel, Eigen-Projektion, c15_e21_garde, mitarbeiter_umbenennen, app_state_ma_datei lesen/vergleichen den Blob';
    when 'sonstige_antraege' then return 'Listen-Wache, app_state_vorschuss_garde, app_state_ma_tausch_garde, mitarbeiter_umbenennen lesen/vergleichen den Blob';
    when 'dokumentregister' then return 'Listen-Wache, MA-Schreibregel, app_state_ma_register_zeiger lesen/vergleichen den Blob';
    when 'lnanfragen' then return 'Listen-Wache (ext19) vergleicht alt/neu im Blob';
    when 'buero' then return 'Eigen-Projektion des Mitarbeiters (app_state_eigen_spec) aus dem Blob';
    when 'lnklaerung' then return 'W4-Teilrecht-Wache vergleicht OLD/NEW.value je Eintrag (20261027050000)';
    when 'nichtkonformitaeten' then return 'W4-Teilrecht-Wache vergleicht OLD/NEW.value je Eintrag (20261027050000)';
    when 'statistik' then return 'W4-Teilrecht-Wache vergleicht OLD/NEW.value je Eintrag (20261027050000)';
    when 'lohnklaerung' then return 'Wache lohnklaerung_nur_die_antwort vergleicht OLD/NEW.value';
    when 'admin_reset_audit' then return 'c15_e18_garde (nur anhaengen) vergleicht OLD.value als Praefix — ein eingefrorenes OLD liesse Loeschungen seit dem Einfrieren durch';
    when 'notifstatus' then return 'MA-Eigen-Regel (20261027035900) vergleicht OLD/NEW.value im Namensraum ma:<id>';
    -- FREIGEGEBEN : nur Spiegel (kvs_*), einmalige Reprisen (uebernahme_* / reprise_*, nach Blob aus nicht mehr fahren) oder Rechte nach Schlüssel
    when 'fuelwk', 'auditmappen', 'statistik_befunde', 'statistik_entscheidungen', 'ln_postfach', 'projekte', 'nachtraege',
         'finanzen', 'baustelle_delete_audit', 'anschlaege', 'woerterbuch', 'dokumentkatalog', 'azkkorrektur', 'azkeinstellungen',
         'fahrgemeinschaft_regeln', 'lohnkonditionen', 'unterkunft_entscheidung_regeln', 'unterkunft_regeln', 'sakrakanal',
         'baustellenfotos_papierkorb', 'planungsfaelle', 'sentinelle', 'bareme', 'lohnkonfig', 'lohnexporte' then null;
    else return 'nicht geprueft : keine Freigabe nach Pruefung der Server-Leser des Blobs';
  end case;
  select a.key into v_k from public.app_state a
   where a.key ~ v_dom.muster and a.key not like 'demo:%' and public.app_state_hat_eigen(a.key) limit 1;
  if v_k is not null then return 'Teilsicht : ' || v_k || ' hat eine Projektion des Mitarbeiters aus dem Blob (app_state_eigen_lesen)'; end if;
  select a.key into v_k from public.app_state a
   where a.key ~ v_dom.muster and a.key not like 'demo:%' and public.kv_eintrag_spec(a.key) is not null limit 1;
  if v_k is not null then return 'CAS je Eintrag : kv_eintraege_setzen mischt ' || v_k || ' im Blob'; end if;
  -- K1-BAU-ZEILE-D : Wachen-Tabellen live (eine neue Wache sperrt auch eine freigegebene Domäne)
  select a.key into v_k from public.app_state a
   where a.key ~ v_dom.muster and a.key not like 'demo:%'
     and exists (select 1 from public.app_state_teilrecht t where t.scharf and t.grundschluessel = public.app_state_grundschluessel(a.key)) limit 1;
  if v_k is not null then return 'Wache app_state_teilrecht vergleicht OLD/NEW.value fuer ' || v_k; end if;
  select a.key into v_k from public.app_state a
   where a.key ~ v_dom.muster and a.key not like 'demo:%'
     and exists (select 1 from public.app_state_listen_wache w where w.scharf and w.grundschluessel = public.app_state_grundschluessel(a.key)) limit 1;
  if v_k is not null then return 'Listen-Wache vergleicht alt/neu im Blob fuer ' || v_k; end if;
  select a.key into v_k from public.app_state a
   where a.key ~ v_dom.muster and a.key not like 'demo:%'
     and exists (select 1 from public.app_state_feldprojektion p where p.scharf and p.grundschluessel = public.app_state_grundschluessel(a.key)) limit 1;
  if v_k is not null then return 'Feldprojektion liest den Blob fuer ' || v_k; end if;
  select a.key into v_k from public.app_state a
   where a.key ~ v_dom.muster and a.key not like 'demo:%'
     and exists (select 1 from public.app_state_ma_schreibregel r
                  where r.scharf
                    and (r.muster = public.app_state_grundschluessel(a.key)
                         or (right(r.muster, 1) = '*' and left(public.app_state_grundschluessel(a.key), length(r.muster) - 1) = left(r.muster, length(r.muster) - 1)))) limit 1;
  if v_k is not null then return 'MA-Schreibregel vergleicht OLD/NEW.value fuer ' || v_k; end if;
  return null;
end;
$$;
revoke all on function public.kv_blob_aus_hindernis(text) from public, anon, authenticated;
