-- BROUILLON (sans numéro, à numéroter par le coordinateur) — LENTEUR 06.11 · point 5a.
-- La clé d'archive `state:msgs_archiv` (envois de « Plan senden » remplacés, jamais effacés)
-- reçoit les MÊMES droits d'écriture Dispo que `state:msgs`. Sans cette ligne, le verrou
-- S1 (`app_state_matrix_schalter.schreiben_scharf`, posé par 20261103180290_s1_schalter_ein)
-- refuse l'écriture à tout profil Dispo, master compris (banc PGlite l5a-archiv-rechte).
-- Le MA n'a NI lecture NI écriture : la clé n'est pas dans app_state_ma_leseliste (inchangée).
-- Retour arrière : delete from public.app_state_schreibmatrix_ergaenzung where muster = 'state:msgs_archiv';
insert into public.app_state_schreibmatrix_ergaenzung (muster, recht, notiz) values
  ('state:msgs_archiv', 'schreiben.nachrichten|schreiben.plan|plan.write',
   'LENTEUR 5a : archive des envois de plan remplacés (écriture Dispo comme state:msgs ; aucune lecture MA).')
on conflict (muster) do update set recht = excluded.recht, notiz = excluded.notiz;
