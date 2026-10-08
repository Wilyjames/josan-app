-- ============================================================================
--  WORTLAUT 477 (08.10.2026) : LA PORTE DES FONCTIONS SE REFERME POUR ANON,
--  ET LE STAGING REND LES SIX DROITS QUE LE DEPOT NE LUI DONNE PAS.
--
--  « tu doisaussi untersuchen le systeme de notification...et les migration si
--  tout es ok sinon tu les verbessern et les optimise » (Wilfrid, CEO, 08.10.2026)
--
--  1) LE N°367 S ETAIT ROUVERT, SANS BRUIT, DANS LES DEUX MONDES.
--  Le 27.08, 20260827140000_anon_execute_widerrufen.sql a retire a PUBLIC et a
--  anon le droit d executer les fonctions du schema public. Mesure du
--  08.10.2026, lecture seule du catalogue, identique dans les deux mondes :
--  44 fonctions de public portent de nouveau EXECUTE pour PUBLIC (l entree
--  « =X » de proacl), dont 24 security definer et 17 fonctions trigger ;
--  has_function_privilege('anon', ...) rend vrai pour les 44. Elles sont nees
--  ou ont ete redeclarees apres le 27.08 par des migrations qui ne revoquaient
--  pas PUBLIC.
--  Ce qu un anonyme muni de la seule cle publiable obtient aujourd hui, lu dans
--  les corps : rien qui ecrive (kosten_zuordnung_manuell et _zuruecksetzen
--  refusent d abord par authorize), mais trois reponses qui parlent de la
--  maison sans session : divergenz_offen() dit si une marque de divergence est
--  ouverte, bestaetigung_stufe(tag, nom) compte les rappels d une personne un
--  jour donne, sieht_anschlag(uuid) dit si un affichage existe. La decision du
--  27.08 dit qu un anonyme n entre par aucune fonction : on la remet en place.
--
--  CE QUI EST RETIRE, ET A QUI. EXECUTE est retire a PUBLIC et a anon, et
--  EXPLICITEMENT accorde a authenticated et service_role. Un droit venu de
--  PUBLIC ne se retire pas a un role nomme : retirer seulement anon ne fermait
--  rien. authenticated garde donc exactement ce qu il avait par PUBLIC ; les
--  politiques RLS qui appellent ces fonctions (13 sur eigene_meldungs_kanaele,
--  9 sur ist_eigener_name, et les autres) s evaluent sous authenticated et ne
--  bougent pas, les triggers non plus. anon ne lit aucune table de public
--  (0 grant mesure) et n evalue donc aucune politique qui en aurait besoin. Le
--  crochet custom_access_token_hook ne lit que profiles et n appelle aucune des
--  44.
--
--  2) SIX DROITS QUE SEUL LE STAGING PORTAIT. planung_lesequelle (security
--  definer, elle reecrit app_config.read_from), reprise_material_aus_kv,
--  reprise_durchfuehrung_aus_kv, kv_tag, kv_datum, kv_ts : le depot les reserve
--  a service_role (revoke public, grant service_role) et la production aussi.
--  Le staging les ouvrait a authenticated, donc a tout compte connecte. On les
--  ramene au depot. En production, ces lignes ne changent rien.
--
--  REJOUABLE : chaque signature passe par to_regprocedure ; une fonction
--  absente est sautee et nommee, jamais une erreur. revoke et grant sont
--  idempotents. Aucun grant a PUBLIC.
--  RETOUR : docs/AUTOPILOT/MIGRATION-477/retour/20261008110000-retour.sql
-- ============================================================================

do $$
declare
  f text;
  p regprocedure;
  rest int;
  fehlt text[] := '{}';
begin
  -- 1) les 44, mesurees le 08.10.2026 dans les deux mondes (meme liste).
  foreach f in array array[
    'public.als_array(jsonb)',
    'public.als_objekt(jsonb)',
    'public.anschlag_lesung_unveraenderlich()',
    'public.app_state_dokumentregel_wache()',
    'public.app_state_grundschluessel(text)',
    'public.app_state_ist_personal(text)',
    'public.app_state_schreibbar(text)',
    'public.baustelle_schluessel(text, text)',
    'public.bericht_abteilung_rolle()',
    'public.bestaetigung_stufe(text, text)',
    'public.buero_freigabe_frei()',
    'public.buero_monat_offen()',
    'public.buero_tag_nicht_doppelt()',
    'public.divergenz_offen()',
    'public.dokument_typ_gedeckt(uuid, uuid)',
    'public.eigene_leser_id()',
    'public.eigene_meldungs_kanaele()',
    'public.eigener_namens_schluessel()',
    'public.fg_teilnehmer_schutz()',
    'public.funktions_code(text)',
    'public.interne_post_basis()',
    'public.ist_eigene_fahrgemeinschaft(uuid)',
    'public.ist_eigene_fahrt(uuid)',
    'public.ist_eigener_name(text, uuid)',
    'public.ist_eigener_tankbeleg(uuid)',
    'public.ist_sakra_auf_schicht_key(text)',
    'public.kosten_zuordnung_manuell(text, text, text)',
    'public.kosten_zuordnung_zuruecksetzen(uuid, text)',
    'public.ma_gesperrte_funktionen(uuid)',
    'public.ma_voraussetzung_offen(uuid)',
    'public.material_journal_unveraenderlich()',
    'public.mitteilung_schutz()',
    'public.monat_nicht_in_der_zukunft()',
    'public.namens_schluessel(text)',
    'public.plan_slug(text)',
    'public.profiles_rolle_setzen()',
    'public.pruefe_spalten_rechte_plan_zusatz()',
    'public.rolle_aus_drole(text, text)',
    'public.rueckmeldung_entscheid_schutz()',
    'public.sieht_anschlag(uuid)',
    'public.stammdaten_regel(text)',
    'public.stellungnahme_schuld_bewertung()',
    'public.todo_rolle_aus_kv()',
    'public.ziel_rolle_aus_kv()'
  ] loop
    p := to_regprocedure(f);
    if p is null then fehlt := fehlt || f; continue; end if;
    execute format('revoke execute on function %s from public, anon', p);
    execute format('grant execute on function %s to authenticated, service_role', p);
  end loop;

  -- 2) les six que le depot reserve a service_role.
  foreach f in array array[
    'public.planung_lesequelle(text)',
    'public.reprise_material_aus_kv()',
    'public.reprise_durchfuehrung_aus_kv()',
    'public.kv_tag(text)',
    'public.kv_datum(text)',
    'public.kv_ts(text)'
  ] loop
    p := to_regprocedure(f);
    if p is null then fehlt := fehlt || f; continue; end if;
    execute format('revoke execute on function %s from public, anon, authenticated', p);
    execute format('grant execute on function %s to service_role', p);
  end loop;

  if array_length(fehlt, 1) is not null then
    raise notice 'fonctions absentes de ce monde, sautees : %', fehlt;
  end if;

  -- LA RELECTURE : plus aucune fonction de public executable par anon
  -- (hors fonctions d extension, qui ne sont pas a nous).
  select count(*) into rest
    from pg_proc pr join pg_namespace n on n.oid = pr.pronamespace
   where n.nspname = 'public'
     and has_function_privilege('anon', pr.oid, 'EXECUTE')
     and not exists (select 1 from pg_depend d where d.objid = pr.oid and d.deptype = 'e');
  if rest > 0 then
    raise exception 'W477 : % fonction(s) de public restent executables par anon', rest;
  end if;
end $$;
