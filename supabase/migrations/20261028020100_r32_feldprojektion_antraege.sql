-- =============================================================================
-- R3.2 « RLS-Felder » (28.10.2026) — state:antraege, projeté par champ
-- =============================================================================
-- Le moteur : 20261028020000 (trg_17_app_state_feldprojektion).
--
-- MESURÉ DANS LE CODE (chaque écrivain, son domaine — décision E4) :
--   abwesenheit   abwesenheitTor.erfassen (Büro, quelle buero) et .entscheiden
--                 (status, grund, entschieden) — torWache("abwesenheit") ;
--                 AuFehlt (abwesenheit/logic.js:472 : fileId, fname,
--                 auNachgereicht). Le Teamleiter (domaine antraege, pas
--                 abwesenheit) reste refusé, comme sa porte le refuse.
--   zeitbefund    zeitbefund/repository.js abwesenheitEintragen /
--                 Zuruecknehmen : ajouter / retirer un Antrag quelle buero
--   archiv        verwaltung/repository.js antraegeArchivieren : deletedAt,
--                 archiviertGrund (domaine verwaltung)
--   umbenennen    mitarbeiterUmbenennen (App.jsx:3050, umbenennen.js:84) : name
--                 — mitarbeiter.write ∪ les domaines qui renomment dans
--                 app:stammdaten (plan, verwaltung), sinon le renommage
--                 resterait à moitié fait
--   plan          cascade de Baustelle (baustelleCascade.js:1167) : retirer ce qui
--                 nomme le chantier, réindexer baustelleKey/kastenKey/key/schichtKey
--   speicher      config.write : Speicher (fileId→null, freigegeben ;
--                 vollzugriff = Geschäftsführung, Administrator)
--   ganz          config.write : restauration, démo
-- Le Mitarbeiter (MaAntraege) reste jugé par trg_15.
-- AVANT : domaines meldungen/antraege/abwesenheit/einsatz_freigabe/verwaltung/
-- zeitbefund — tout profil Dispo remplaçait la liste entière.
--
-- ROLLBACK :
--   update public.app_state_feldprojektion set scharf = false where grundschluessel = 'state:antraege';
--   (ou) delete from public.app_state_feldprojektion where grundschluessel = 'state:antraege';
--        delete from public.app_state_feldgruppe where grundschluessel = 'state:antraege';
-- =============================================================================

insert into public.app_state_feldgruppe (grundschluessel, gruppe, bereiche, rechte, notiz) values
('state:antraege', 'abwesenheit', '{abwesenheit}', '{}',
 'Absences : saisie au Buero, decision (status, grund, entschieden), AU deposee (fileId, fname, auNachgereicht).'),
('state:antraege', 'zeitbefund', '{zeitbefund}', '{}',
 'Zeitbefund : poser / retirer une absence quelle buero.'),
('state:antraege', 'archiv', '{verwaltung}', '{}',
 'Verwaltung : archiver les Antraege d un Mitarbeiter sorti (deletedAt, archiviertGrund).'),
('state:antraege', 'umbenennen', '{plan,verwaltung}', '{mitarbeiter.write}',
 'Renommer un Mitarbeiter : le champ name.'),
('state:antraege', 'plan', '{plan}', '{}',
 'Cascade de Baustelle : retirer, reindexer.'),
('state:antraege', 'speicher', '{}', '{config.write}',
 'Speicher : liberer le fichier d une AU (fileId -> null, freigegeben).'),
('state:antraege', 'ganz', '{}', '{config.write}',
 'Speicher (fichiers liberes), restauration / sortie d usine / demo.')
on conflict (grundschluessel, gruppe) do update
  set bereiche = excluded.bereiche, rechte = excluded.rechte, oeffnet = excluded.oeffnet, notiz = excluded.notiz;

insert into public.app_state_feldprojektion (grundschluessel, form, leer, notiz) values
('state:antraege',
 '{"p":"liste","id":"id",
   "neu":[{"g":["abwesenheit","zeitbefund"],"wenn":"in:quelle=buero"}],
   "weg":[{"g":"zeitbefund","wenn":"in:quelle=buero"},{"g":"plan","wenn":"baustellenbezug"}],
   "element":{"p":"objekt","rest":{"g":"abwesenheit"},"sonst":{"g":"-"},
     "teile":{"deletedAt":{"g":"archiv"},"archiviertGrund":{"g":"archiv"},
              "name":{"g":"umbenennen"},
              "fileId":{"p":"wahl","zweige":[{"g":"abwesenheit","nicht_leer":true},{"g":"speicher"}]},"freigegeben":{"g":"speicher"},
              "baustelleKey":{"g":"plan"},"kastenKey":{"g":"plan"},"key":{"g":"plan"},"schichtKey":{"g":"plan"}}}}',
 '[]',
 'Liste des Antraege par id.')
on conflict (grundschluessel) do update set form = excluded.form, leer = excluded.leer, notiz = excluded.notiz;
