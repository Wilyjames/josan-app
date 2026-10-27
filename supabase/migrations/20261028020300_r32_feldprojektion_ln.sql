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
--   plan     PRÉCISION DU INHABER (27.10.2026, par la coordination) : « le plan
--            ne déplace des entrées QUE quand on duplique ; sinon rien ; chaque
--            domaine ne change que ses propres données ». Donc : réindexer vers
--            un bi plus grand (même semaine, même suite, valeur égale hors
--            baustelleKey/kastenKey/key/schichtKey) ; ni retirer, ni poser.
--            Une cascade de Baustelle qui retire des LN est refusée au plan.
--   Zeitraum / Baustelle : les entrées que ln et dateien posent (box
--            manuelle von/bis/tage/baustelle, Hochladen von/bis/tage) sont
--            reprises ENTIÈRES — tout but (période, chantier) passe.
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
 'Duplication de Kasten : reindexer vers le haut, rien d autre (Inhaber, 27.10.2026).'),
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
   "weg":[{"g":"ln"}],
   "wert":{"p":"wahl","zweige":[
     {"g":"ln"},
     {"g":"dateien","wenn":["wert:st=hochgeladen","wert:quelle=ln_manager"]},
     {"g":"dateien","wenn":["wert:typ=manuell","wert:bestaetigt=true"]},
     {"p":"objekt","standard":true,"rest":{"g":"ln"},"sonst":{"g":"ln"},
      "teile":{"fileId":{"p":"wahl","zweige":[{"g":"ln"},{"g":"dateien","nur_leer":true}]},
               "freigegeben":{"g":["ln","dateien"]},"freiTs":{"g":["ln","dateien"]},
               "dateiPapierkorb":{"g":["ln","dateien"]}}}]},
   "verschieben":{"g":"plan","richtung":"auf","felder":["baustelleKey","kastenKey","key","schichtKey"]},
   "sonst":{"g":"-"}}',
 '{}',
 'Carte tag|bi|d et tag|bi|box -> LN.')
on conflict (grundschluessel) do update set form = excluded.form, leer = excluded.leer, notiz = excluded.notiz;
