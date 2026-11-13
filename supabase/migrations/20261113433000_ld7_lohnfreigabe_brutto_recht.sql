-- =============================================================================
--  13.11.2026 · train 39 · D1 sous-lot L-D7 v2 (reprise de l'ex-20261107155100, JAMAIS posée ; numéro A.mig …s9hh)
--  LE BRUTTO LIBÉRÉ DE state:lohnfreigabe SE LIT PAR UN DROIT NOMMÉ — POSÉ SANS RIEN RETIRER À PERSONNE.
--
--  CONSTAT (AUDIT-lohn volet-droits D7, puis L-M8) : chaque Freigabe garde son Brutto libéré (`brutto`, par personne).
--  La clé est lisible ENTIÈRE par tout porteur de lohn.select (aucune ligne de app_state_lesematrix ni de
--  app_state_eigen_spec ne la nomme). G40 (20261109110000) a retiré lohn.select à l'einsatzleiter seul ; les autres
--  porteurs le gardent.
--
--  DÉCISION ÉCRITE DE M4 (13.11 20:45Z, bus …ey7i) : à la pose, PERSONNE ne perd le Brutto libéré. Ensuite, le droit
--  est retiré d'abord au rôle qualitaetsmanagement, par l'écran des droits, par le propriétaire (tracé, réversible).
--
--  LA FORME AUS (A.mig …s9hh) : l'interrupteur est un DROIT.
--   ① droit neuf `lohn.freigabe_brutto_lesen` au catalogue (standard = celui de lohn.select, master inamovible) ;
--   ② dans la MÊME migration, ce droit est donné à TOUS les rôles qui portent lohn.select aujourd'hui → à la pose,
--      personne ne perd rien ;
--   ③ app_state_lesematrix : la clé ENTIÈRE se lit par ce droit (le miroir lohn_kv_eintraege et kv_zeilen_lesen
--      suivent app_state_lesbar) ;
--   ④ app_state_eigen_spec : qui porte lohn.select SANS ce droit lit sa part par app_state_eigen_lesen — la même
--      valeur moins `*.brutto` (statut, mois, nom, auteur et date de la Freigabe restent).
--  Passage AUS → AN : retirer le droit à un rôle depuis l'écran des droits (geste tracé, réversible). Aucune ligne
--  de role_permissions n'est RETIRÉE ici. Aucune donnée de paie n'est écrite. Aucune fonction neuve.
--
--  LIGNES EN PLACE (A.mig point 1) : si la prod porte déjà une ligne exacte pour state:lohnfreigabe dans
--  app_state_lesematrix ou app_state_eigen_spec, la migration S'ARRÊTE (exception) au lieu d'écraser : la sonde
--  d'avant (M4) décide alors de la fusion. Le semis du droit ne se rejoue pas (v_erster).
--
--  SONDE AVANT (lecture seule, M4) :
--   select * from public.app_state_lesematrix where grundschluessel = 'state:lohnfreigabe';   -- attendu : 0 ligne
--   select * from public.app_state_eigen_spec  where grundschluessel = 'state:lohnfreigabe';   -- attendu : 0 ligne
--   select rolle from public.role_permissions where permission = 'lohn.select' order by 1;     -- la liste ②
--  SONDE APRÈS :
--   select rolle from public.role_permissions where permission = 'lohn.freigabe_brutto_lesen' order by 1;  -- = la liste ②
--
--  RÜCKWEG (rend l'état d'avant, exactement) :
--   delete from public.app_state_lesematrix where grundschluessel = 'state:lohnfreigabe';
--   delete from public.app_state_eigen_spec where grundschluessel = 'state:lohnfreigabe';
--   delete from public.role_permissions where permission = 'lohn.freigabe_brutto_lesen';
--   delete from public.rechte_katalog where recht = 'lohn.freigabe_brutto_lesen';
--   le client : retirer "state:lohnfreigabe" de EIGEN_SCHLUESSEL (src/lib/kvEigen.js).
-- =============================================================================

do $do$
declare
  v_erster boolean;
begin
  if exists (select 1 from public.app_state_lesematrix where grundschluessel = 'state:lohnfreigabe') then
    raise exception 'L-D7 v2 : app_state_lesematrix porte déjà state:lohnfreigabe — fusion à la main d''après la sonde, rien n''est écrasé'
      using errcode = 'P0001';
  end if;
  if exists (select 1 from public.app_state_eigen_spec where grundschluessel = 'state:lohnfreigabe') then
    raise exception 'L-D7 v2 : app_state_eigen_spec porte déjà state:lohnfreigabe — fusion à la main d''après la sonde, rien n''est écrasé'
      using errcode = 'P0001';
  end if;

  -- ① le droit au catalogue
  v_erster := not exists (select 1 from public.rechte_katalog where recht = 'lohn.freigabe_brutto_lesen');
  insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar)
  select 'lohn.freigabe_brutto_lesen', 'lesen', 'Lohn', 'Lohn-Freigabe : freigegebenes Brutto je Person lesen',
         'Darf in der Lohn-Freigabe das freigegebene Brutto je Person sehen. Ohne dieses Recht bleibt die Freigabe lesbar (Status, Monat, Name, wer und wann), nur ohne Betrag.',
         coalesce((select k.standard from public.rechte_katalog k where k.recht = 'lohn.select'), array['master']::text[]),
         array['master']::text[]
  on conflict (recht) do nothing;

  -- ② à la pose : chaque porteur de lohn.select reçoit le droit → personne ne perd rien
  if v_erster then
    insert into public.role_permissions (rolle, permission)
    select rp.rolle, 'lohn.freigabe_brutto_lesen' from public.role_permissions rp where rp.permission = 'lohn.select'
    on conflict do nothing;
  end if;
end
$do$;

-- ③ la clé entière par le droit neuf
insert into public.app_state_lesematrix (grundschluessel, permission, scharf, notiz) values
  ('state:lohnfreigabe', 'lohn.freigabe_brutto_lesen', true,
   'L-D7 v2 (13.11.2026, 433000) : la ligne entière (Brutto libéré par personne) ; lohn.select sans ce droit lit par app_state_eigen_lesen.');

-- ④ la part sans le Brutto pour lohn.select sans le droit neuf
insert into public.app_state_eigen_spec (grundschluessel, spec, notiz) values
  ('state:lohnfreigabe', '{"lesen_mit": "lohn.select", "ohne": [{"pfade": [["*", "brutto"]], "recht": "lohn.freigabe_brutto_lesen"}], "schreiben": "nein"}',
   'L-D7 v2 (13.11.2026, 433000) : sans lohn.freigabe_brutto_lesen, la Freigabe sans le Brutto libéré ; statut, mois, auteur restent.');
