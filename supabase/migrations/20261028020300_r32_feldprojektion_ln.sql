-- =============================================================================
-- R3.2 « RLS-Felder » (28.10.2026) — state:ln, projeté par entrée et par champ
-- =============================================================================
-- Le moteur : 20261028020000 (trg_17_app_state_feldprojektion).
--
-- MESURÉ DANS LE CODE (ln/managementRepository.js, torWache("ln", je
-- lnHochladen/boxManuellZuordnen/dateiLoeschen : "dateien") ; dossierRepository ;
-- ln/repository.js ; décision E3) — clés « tag|bi|d » (jour) et « tag|bi|box » :
--   ln       l'entrée entière : akzeptieren, alsErhalten, ablehnen,
--            akzeptanzZuruecknehmen, entkoppeln, boxAkzeptieren,
--            boxZuordnungAufheben, zeitraumAlleZuordnen, neuZuordnen /
--            boxNeuZuordnen (une clé retirée, une posée), phaseSetzen /
--            Zuruecknehmen, dateiWiederherstellen, Speicher (lnb)
--   dateien  lnHochladen : l'entrée ENTIÈRE remplacée par
--            { st: "hochgeladen", quelle: "ln_manager", … } — même sur un LN
--            déjà contrôlé (E3 : comme aujourd'hui) ; boxManuellZuordnen :
--            { typ: "manuell", bestaetigt: true, … } ; dateiLoeschen : le
--            fichier détaché (fileId → vide, freigegeben, freiTs,
--            dateiPapierkorb), le reste de l'entrée intact
--   plan     duplication de Kasten et cascade de Baustelle : réindexer
--            (même semaine, même suite, autre bi, valeur égale hors
--            baustelleKey/kastenKey/key/schichtKey), retirer
--   ganz     config.write : restauration, sortie d'usine
-- Le domaine tankbeleg_zuordnung de la matrice n'écrit pas state:ln : aucune part.
-- Le Sakra et le Mitarbeiter restent jugés par trg_15.
--
-- ROLLBACK :
--   update public.app_state_feldprojektion set scharf = false where grundschluessel = 'state:ln';
-- =============================================================================

insert into public.app_state_feldgruppe (grundschluessel, gruppe, bereiche, rechte, notiz) values
('state:ln', 'ln', '{ln}', '{}',
 'LN-Management : controle, Box, phase, reattribution, Speicher — l entree entiere.'),
('state:ln', 'dateien', '{dateien}', '{}',
 'Postfach : deposer un LN (entree remplacee, forme ln_manager), Box manuelle, detacher un fichier.'),
('state:ln', 'plan', '{plan}', '{}',
 'Duplication de Kasten, cascade de Baustelle : reindexer, retirer.'),
('state:ln', 'ganz', '{}', '{config.write}',
 'Restauration / sortie d usine.')
on conflict (grundschluessel, gruppe) do update
  set bereiche = excluded.bereiche, rechte = excluded.rechte, oeffnet = excluded.oeffnet, notiz = excluded.notiz;

insert into public.app_state_feldprojektion (grundschluessel, form, leer, notiz) values
('state:ln',
 '{"p":"karte",
   "neu":[{"g":"ln"},
          {"g":"dateien","wenn":["wert:st=hochgeladen","wert:quelle=ln_manager"]},
          {"g":"dateien","wenn":["wert:typ=manuell","wert:bestaetigt=true"]}],
   "weg":[{"g":["ln","plan"]}],
   "wert":{"p":"wahl","zweige":[
     {"g":"ln"},
     {"g":"dateien","wenn":["wert:st=hochgeladen","wert:quelle=ln_manager"]},
     {"g":"dateien","wenn":["wert:typ=manuell","wert:bestaetigt=true"]},
     {"p":"objekt","standard":true,"rest":{"g":"ln"},"sonst":{"g":"ln"},
      "teile":{"fileId":{"p":"wahl","zweige":[{"g":"ln"},{"g":"dateien","nur_leer":true}]},
               "freigegeben":{"g":["ln","dateien"]},"freiTs":{"g":["ln","dateien"]},
               "dateiPapierkorb":{"g":["ln","dateien"]}}}]},
   "verschieben":{"g":"plan","felder":["baustelleKey","kastenKey","key","schichtKey"]},
   "sonst":{"g":"-"}}',
 '{}',
 'Carte tag|bi|d et tag|bi|box -> LN.')
on conflict (grundschluessel) do update set form = excluded.form, leer = excluded.leer, notiz = excluded.notiz;
