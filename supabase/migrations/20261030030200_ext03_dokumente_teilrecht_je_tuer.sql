-- =============================================================================
-- EXT-03 · 28.10.2026 — state:dokumente : UNE PART PAR PORTE (Teilrecht-Wache).
-- =============================================================================
-- Koordinator → EXT-03 (PR #18, 28.10 03:18Z) : « den GLEICHEN Mechanismus wie
-- die Akten » (app_state_teilrecht, 20261029170100 : refus 42501 + domaine),
-- « Regel je Tür », le miroir (trg_95 / kvs_dokumente) NON touché.
--
-- MESURÉ (banc src/__tests__/ext03/dokumente-je-tuer-pglite.test.js, rouge
-- sans cette migration) : state:dokumente n'avait AUCUNE règle d'écriture au
-- serveur — ni matrice, ni Teilrecht. Tout profil Dispo (le QM, la Lohn, la
-- Statistik…) retirait par l'API le document d'un autre ou réécrivait le
-- contenu d'un Kontrollbogen signé.
--
-- LES PARTS (une session Dispo écrit si UNE part qu'elle tient laisse passer
-- le changement ; le Mitarbeiter reste jugé par trg_15, app_state_ma_dokumente,
-- inchangé) :
--   · dateien — la porte dokumentAblage (torWache « dateien ») : poser un
--     document ; changer ou retirer un document NON gelé ; un document gelé
--     (unterschrieben, archiviert — EINGEFRORENE_ZUSTAENDE, objekt.js) ne
--     change pas par elle ;
--   · dateien_umlauf (droit schreiben.dateien) — sur TOUT document, gelé
--     compris : la distribution et la trace (versenden, exportieren,
--     rueckgabe…) — umlauf / entscheidungen / unterschriften / verlauf en
--     ajout seulement, ausgabe, verteilt, sammelverantwortlicher, rueckgabe,
--     rueckmeldung, geaendertAm ; le contenu (felder, tabellen, …) jamais ;
--   · dokument-senden / dokument_archivieren — leurs portes (je: versenden,
--     geteilt, archivieren) : la même part de distribution, et pour
--     l'archivage l'état « archiviert » ;
--   · empfang (droit dateien.select : les quinze profils qui lisent un
--     document) — les six portes du destinataire (unterschreiben, geoeffnet,
--     heruntergeladen, korrekturAnfordern, anManagerZurueck, kontrolleErfassen
--     pour sa signature) : seulement les journaux en ajout, la signature,
--     le retour ; jamais le contenu, jamais un document posé ou retiré ;
--   · qm_freigabe — kontrolleErfassen (dateien || qm_freigabe, R34) : les
--     champs de saisie d'un Kontrollbogen NON gelé ;
--   · sicherung (config.write) — restauration / sortie d'usine : tout.
-- LIMITE DITE : le serveur ne sait pas, pour une session Dispo, si elle est
-- LE destinataire nommé du document (le nom n'est pas dans le JWT) ; la part
-- `empfang` borne donc ce qui change (journaux, signature, retour), pas à qui.
-- Pour le Mitarbeiter, trg_15 le sait et le juge déjà.
-- Rejouable ; sans le moteur (20261027050000) la migration se tait.
-- ROLLBACK :
--   delete from public.app_state_teilrecht where grundschluessel = 'state:dokumente';
-- =============================================================================

do $ext03$
declare
  -- un document est GELÉ quand il est signé ou archivé (objekt.js EINGEFRORENE_ZUSTAENDE)
  v_offen  text := 'in:zustand=Entwurf,zu ergänzen,gesendet,zurück erhalten,abgelehnt||ohne:zustand';
  v_umlauf jsonb := '{"form":"objekt","rest":{"form":"gleich"},"teile":{
     "umlauf":{"form":"anhaengen"},"entscheidungen":{"form":"anhaengen"},
     "unterschriften":{"form":"anhaengen"},"verlauf":{"form":"anhaengen"},
     "ausgabe":{"form":"frei"},"verteilt":{"form":"frei"},"sammelverantwortlicher":{"form":"frei"},
     "rueckgabe":{"form":"frei"},"rueckmeldung":{"form":"frei"},"geaendertAm":{"form":"frei"}}}';
begin
  if to_regclass('public.app_state_teilrecht') is null then
    raise notice 'ext03 state:dokumente : moteur des Teilrechte absent (20261027050000), rien n est pose';
    return;
  end if;

  insert into public.app_state_teilrecht (grundschluessel, bereich, recht, regel, notiz) values
  ('state:dokumente', 'dateien', null,
   jsonb_build_object('form', 'liste', 'id', 'id', 'neu', 'immer', 'kein_weg', true,
     'weg', v_offen, 'fremd_wenn', v_offen, 'fremd', '{"form":"frei"}'::jsonb),
   'EXT-03 : dokumentAblage (dateien) — poser ; changer ou retirer un document non gelé.'),
  ('state:dokumente', 'dateien_umlauf', 'schreiben.dateien',
   jsonb_build_object('form', 'liste', 'id', 'id', 'kein_neu', true, 'kein_weg', true,
     'fremd', v_umlauf || '{}'::jsonb),
   'EXT-03 : dokumentAblage (dateien) sur un document gelé — distribution et trace, jamais le contenu.'),
  ('state:dokumente', 'dokument-senden', null,
   jsonb_build_object('form', 'liste', 'id', 'id', 'kein_neu', true, 'kein_weg', true,
     'fremd', jsonb_set(v_umlauf, '{teile,zustand}', '{"form":"wert_in","werte":["gesendet"]}')),
   'EXT-03 : versenden / geteilt — distribution, état gesendet.'),
  ('state:dokumente', 'dokument_archivieren', null,
   jsonb_build_object('form', 'liste', 'id', 'id', 'kein_neu', true, 'kein_weg', true,
     'fremd', jsonb_set(v_umlauf, '{teile,zustand}', '{"form":"wert_in","werte":["archiviert"]}')),
   'EXT-03 : archivieren — l état archiviert et sa trace.'),
  ('state:dokumente', 'empfang', 'dateien.select',
   jsonb_build_object('form', 'liste', 'id', 'id', 'kein_neu', true, 'kein_weg', true,
     'fremd', jsonb_set(v_umlauf, '{teile,zustand}', '{"form":"wert_in","werte":["unterschrieben","zurück erhalten"]}')),
   'EXT-03 : les six portes du destinataire — journaux en ajout, signature, retour ; jamais le contenu.'),
  ('state:dokumente', 'qm_freigabe', null,
   jsonb_build_object('form', 'liste', 'id', 'id', 'kein_neu', true, 'kein_weg', true,
     'fremd_wenn', v_offen,
     'fremd', jsonb_set(jsonb_set(v_umlauf, '{teile,felder}', '{"form":"frei"}'), '{teile,erfassung}', '{"form":"frei"}')),
   'EXT-03 : kontrolleErfassen (R34, dateien || qm_freigabe) — les champs de saisie d un Kontrollbogen non gelé.'),
  ('state:dokumente', 'sicherung', 'config.write', '{"form":"frei"}',
   'Restauration / sortie d usine.')
  on conflict (grundschluessel, bereich) do update
    set recht = excluded.recht, regel = excluded.regel, notiz = excluded.notiz;
end
$ext03$;
