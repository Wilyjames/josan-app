-- ============================================================================
--  RETOUR DE 20261008110000_w477_anon_fuehrt_keine_funktion_mehr_aus.sql.
--
--  1) LES DEUX MONDES : rend EXECUTE a PUBLIC sur les 44 fonctions, ce qui
--  rouvre aussi anon, exactement comme avant la pose. authenticated et
--  service_role gardent le droit explicite que la pose leur a donne : il etait
--  deja le leur par PUBLIC, le retirer ne retournerait rien.
--  ATTENTION : ce retour remet le trou du n°367 ; il n existe que pour le cas
--  ou une fonction cesserait de repondre a un role qui n est ni authenticated
--  ni service_role.
--
--  2) LE STAGING SEULEMENT : redonne a authenticated les six droits que seul le
--  staging portait. NE PAS jouer la partie 2 en production : la production
--  ne les a jamais eus.
-- ============================================================================

-- 1) les deux mondes
do $$
declare f text; p regprocedure;
begin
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
    if p is not null then execute format('grant execute on function %s to public', p); end if;
  end loop;
end $$;

-- 2) le staging seulement
-- grant execute on function public.planung_lesequelle(text) to authenticated;
-- grant execute on function public.reprise_material_aus_kv() to authenticated;
-- grant execute on function public.reprise_durchfuehrung_aus_kv() to authenticated;
-- grant execute on function public.kv_tag(text) to authenticated;
-- grant execute on function public.kv_datum(text) to authenticated;
-- grant execute on function public.kv_ts(text) to authenticated;
