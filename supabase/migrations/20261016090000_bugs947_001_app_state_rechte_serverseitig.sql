-- ============================================================
--  BUGS-947 · JOSAN-V2-001 (P1) — LA MATRICE DES DROITS D'ECRITURE PASSE
--  DU NAVIGATEUR AU SERVEUR.
--
--  CE QUI ETAIT MESURE. `src/lib/torwache.js:78` juge le droit d'ecrire
--  (`darfSchreiben(bereich, drole, surcharge)`) DEVANT chaque magasin — et
--  seulement dans le navigateur. Cote serveur, `app_state_schreibbar`
--  (20261007050000, lignes 55-63) ne nomme que quatre cles : `app:ui`,
--  `state:verwaltung`, `state:lohnklaerung`, `state:woerterbuch`, plus les
--  cles de paie reconnues par `app_state_ist_lohn`. TOUT LE RESTE retombe sur
--  `app_state_lesbar`, dont la derniere branche est « else true » : n'importe
--  quel compte connecte pouvait ECRIRE des dizaines de cles de production par
--  la porte REST — le plan, les projets, les chaines, les regles de logement,
--  les constats, les decisions de statistique — sans jamais ouvrir un ecran.
--  Cette migration en garde 65, dont CINQUANTE-CINQ qu'aucune regle serveur ne
--  nommait. Une garde qui ne vit que dans le navigateur n'est pas une garde :
--  c'est la lecon du 13.09 (« app:ui »), appliquee ici a toute la maison.
--
--  CE QUE CETTE MIGRATION FAIT, ET CE QU'ELLE NE FAIT PAS. Elle ne reinvente
--  aucun droit : elle RECOPIE la matrice `SCHREIB_BEREICHE` de
--  `src/lib/roles.js`, domaine par domaine, et la fait juger par la base.
--  Elle est un PLANCHER, pas un remplacement de `torwache.js` :
--
--   a) LA BASE NE VOIT QUE LA CLE, la porte voit la METHODE. Un magasin dont
--      certaines portes changent de domaine (`je:` dans torWache — le
--      `tankbelegZuordnen` du LN-Management juge `tankbeleg_zuordnung`, pas
--      `ln`) donne donc, cote serveur, l'UNION de ses domaines. Le serveur
--      refuse moins finement que la porte ; il ne refuse jamais PLUS.
--
--   b) CELUI QUI PEUT DEJA ECRIRE AUJOURD'HUI ECRIT ENCORE DEMAIN. La regle
--      de construction de la matrice ci-dessous est : une cle n'entre que si
--      TOUS ses ecrivains de production passent par une porte declaree, et
--      son droit est l'UNION des domaines de ces portes. Les cles qu'un
--      chemin SANS porte ecrit encore (les sept cles de `src/legacy/App.jsx`
--      — `state:anwesen`, `state:brett`, `state:brettack`, `state:wa`,
--      `state:conf`, `state:conf2`, `state:durchfuehrung`, plus
--      `state:hinweise`) RESTENT DEHORS, avec dix autres cles sans porte : les garder ici aurait casse l'ecran
--      legacy au lieu de le proteger. Elles sont nommees dans
--      docs/AUTOPILOT/BUGS-947/RAPPORT-L15.md, a router vers le lot L01.
--
--   c) TROIS CHEMINS SONT EXEMPTES, et chacun pour une raison verifiee :
--      la DEMO (`src/lib/storage.js`, `sSet` rend la main avant le reseau
--      quand DEMO — une ecriture de demonstration n'atteint jamais la base) ;
--      la RESTAURATION de sauvegarde (`src/lib/backup.js`, « restauration
--      chez master et chefin », deux profils que TOUS les domaines portent) ;
--      le SEMIS (`src/modules/einsatzsteuerung/saat.js`, meme ecran).
--
--   d) LA CASCADE DE SUPPRESSION D'UNE BAUSTELLE (`src/lib/baustelleCascade.js`)
--      ecrit dix-huit cles de sept modules sans porte propre : c'est voulu, et
--      `torwache.js` le dit dans son en-tete (« la Verwaltung qui retire un
--      homme n'est pas du Fuhrpark, et pourtant c'est elle qui rend la
--      voiture »). Elle n'est atteinte que par la suppression de Baustelle du
--      plan legacy et par deux ecrans d'administration. Son domaine est donc
--      declare ici comme `plan`, et `plan` entre dans l'union de chaque cle
--      qu'elle touche. Sans cela, la cascade se serait arretee au milieu —
--      une perte de donnees pire que le trou qu'on bouche.
--
--  LA SURCHARGE DES STAMMDATEN EST LUE, ELLE AUSSI. `schreibRollen`
--  (roles.js:1784) laisse la Direction remplacer la liste standard d'un
--  domaine ; la surcharge vit dans `app:stammdaten` -> `schreibrechte`. Un
--  serveur qui ne connaitrait que le standard REFUSERAIT un role que l'ecran
--  autorise — exactement le defaut inverse. Un declencheur recopie donc la
--  surcharge dans `app_state_bereich_override` a chaque ecriture des
--  Stammdaten (lire `app_state` depuis la policy de `app_state` bouclerait),
--  et le predicat applique MOT POUR MOT la regle de `schreibRollen` : une
--  surcharge qui n'est pas un tableau, qui est vide, ou qui ne contient aucun
--  profil connu, retombe sur le standard ; sinon c'est elle qui vaut, et
--  `master` y est toujours ajoute.
--
--  HORS SESSION DISPO, LA BASE SE TAIT — comme la porte. `torwache.js:71-77`
--  rend `null` sans `drole` et devant un mot qui n'est pas un profil de la
--  Disposition (`mitarbeiter` en particulier : le juger reviendrait a refuser
--  a un homme de deposer son propre Nachweis, « huit bancs LN rouges d'un
--  coup »). Le predicat fait pareil : un compte sans `drole`, ou dont le
--  `drole` n'est pas un des quinze profils, passe comme avant.
--
--  QUINZE CLES RESTENT DEHORS, ET C'EST UNE CORRECTION DU 16.10 SUR CETTE
--  MIGRATION ELLE-MEME. La regle de construction veut que TOUS les ecrivains
--  d'une cle passent par une porte declaree. Or `seriellesRepository` et
--  `mitWache` acceptent deux listes d'EXCLUSION — `nurLesen` et `ohneWache` —
--  et une methode qui y figure n'est PAS gardee. Vingt-trois methodes exclues
--  ecrivent, sur onze cles. Le cas le plus grave n'est pas une cascade :
--  `materialRepository.uebersicht` est declaree LECTURE PURE et appelle
--  `sSet(MATERIAL_KEY, …)` (elle complete l'inventaire depuis les
--  Stammdaten) ; elle s'execute a la simple OUVERTURE de l'ecran. Le profil
--  `qm` ouvre « material » (DISPO_ALLOW) sans etre dans la liste d'ecriture du
--  domaine : armee sur cette cle, la matrice lui aurait refuse une ecriture que
--  l'ecran ne lui demandait meme pas — un ecran casse par la garde censee le
--  proteger.
--
--  ET MA PROPRE DETECTION ETAIT TROP COURTE : elle suivait un seul niveau de
--  delegation, sous la forme `objet.methode(` seulement, et manquait donc
--  `chatRepository.abteilungPosteingang` (declaree `nurLesen`, qui ecrit
--  `state:chatindex` par `chatIndexEintragen(…)`, un appel de fonction NUE).
--  La matrice DEMANDE desormais au balayage (`balayen`, gate-sweep.mjs), qui
--  assemble le corps reel de chaque porte et connait les deux listes
--  d'exclusion : il mesure VINGT-SIX portes qui ecrivent sans garde la ou ma
--  detection en voyait vingt-trois. On n'exclut pas pour autant toutes les
--  cles de leurs fichiers — on lit le CORPS de la porte sans garde et on
--  n'ecarte que les cles qu'il ecrit. Quinze cles sortent :
--    state:anschlaege (migriereVomLegacy), state:dateien_status (statusSetzen,
--    baustelleArchivieren), state:dokumente (unterschreiben,
--    anManagerZurueck, geoeffnet, heruntergeladen, korrekturAnfordern),
--    state:fahrgemeinschaft et state:fahrgemeinschaften (mitarbeiterEntfernt,
--    stornoKaskade), state:fuhrpark, state:material et state:unterkunft
--    (mitarbeiterEntfernt), state:koordination (berichtGelesen),
--    state:notation (quatre cascades), state:anschlag_lesungen et
--    state:dateien_archiv (ecrites par les memes portes sans garde),
--    state:chatindex (abteilungPosteingang), state:personalakte
--    (personalakteTrennen), state:verwaltung (trois gestes systeme — cette
--    derniere reste de toute facon jugee par sa branche nommee du 24.09,
--    plus haut dans le CASE).
--  Leur trou RESTE OUVERT, nomme dans RAPPORT-L15.md : il se fermera quand la
--  methode cessera d'ecrire (cas `uebersicht`) ou portera la porte de son
--  appelant. Mieux vaut un trou nomme qu'un ecran casse.
--
--  L'ORDRE DU CASE EST LA REGLE. Les branches nommees du 07.10 restent
--  PREMIERES et a l'identique : elles sont en production et aucune n'est plus
--  large que la matrice. La matrice ne juge donc que les cles qu'elles ne
--  nomment pas. Puis, pour une cle inconnue de la matrice, le repli d'avant
--  (`app_state_lesbar`) est conserve : cette migration ne RETIRE aucun droit
--  a personne.
--
--  LE LEVIER. `app_state_matrix_scharf` vaut `true` des l'application : la
--  matrice juge. Si la production crie, UNE ligne la desarme sans migration
--  et sans redeploiement, et le comportement redevient exactement celui
--  d'avant :
--    update public.app_state_matrix_schalter set scharf = false;
--
--  IDEMPOTENTE : `create table if not exists`, `on conflict do nothing`,
--  `create or replace`. Rejouable sans effet de bord.
--
--  BANC : src/__tests__/bugs947/l15/josan-v2-001-app-state-rechte-serverseitig.test.js
--  (PGlite, en proces : il joue toutes les migrations, mesure le ROUGE
--  D'AVANT — un compte kraftstoff ecrit `state:material` — puis pose cette
--  migration et mesure le refus de la BASE, pas de l'ecran).
-- ============================================================

-- ------------------------------------------------------------
-- 1) LES QUINZE PROFILS DE LA DISPOSITION (= Object.keys(DISPO_ALLOW),
--    roles.js:198 ; `istProfil` cote navigateur). Devant tout autre mot, la
--    matrice se tait.
-- ------------------------------------------------------------
create table if not exists public.app_state_dispo_profil (
  drole text primary key
);
comment on table public.app_state_dispo_profil is
  'Les profils de la Disposition (roles.js, DISPO_ALLOW). La matrice d''ecriture de app_state ne juge QUE ces mots : devant un autre (mitarbeiter, un banc, un rejeu serveur), elle se tait, comme torWache.';

-- ------------------------------------------------------------
-- 2) LE STANDARD DE CHAQUE DOMAINE (roles.js, SCHREIB_BEREICHE[b].standard).
-- ------------------------------------------------------------
create table if not exists public.app_state_bereich_standard (
  bereich text not null,
  drole   text not null,
  primary key (bereich, drole)
);
comment on table public.app_state_bereich_standard is
  'La liste STANDARD de chaque domaine d''ecriture, recopiee de roles.js (SCHREIB_BEREICHE). Le banc bugs947/l15 compare ces lignes au code : elles ne peuvent pas deriver en silence.';

-- ------------------------------------------------------------
-- 3) LA SURCHARGE DES STAMMDATEN, recopiee par le declencheur du point 7.
-- ------------------------------------------------------------
create table if not exists public.app_state_bereich_override (
  bereich text primary key,
  droles  text[] not null,
  stand   timestamptz not null default now()
);
comment on table public.app_state_bereich_override is
  'La surcharge des droits d''ecriture reglee dans les Stammdaten (app:stammdaten -> schreibrechte), recopiee ici par declencheur. Lire app_state depuis la policy de app_state bouclerait.';

-- ------------------------------------------------------------
-- 4) QUELLE CLE RELEVE DE QUEL DOMAINE. Une cle peut en relever de
--    plusieurs : la base ne voit pas la methode (voir l'en-tete, point a).
-- ------------------------------------------------------------
create table if not exists public.app_state_schreibmatrix (
  grundschluessel text not null,
  bereich         text not null,
  primary key (grundschluessel, bereich)
);
comment on table public.app_state_schreibmatrix is
  'Quelle cle de app_state releve de quel domaine d''ecriture. Derivee du code : seriellesRepository(<cle>, …, { wache: torWache(<domaine>, { je }) }). Plusieurs domaines pour une cle = l''union, parce que la base ne voit que la cle, jamais la methode.';

-- ------------------------------------------------------------
-- 5) LE LEVIER (une seule ligne).
-- ------------------------------------------------------------
create table if not exists public.app_state_matrix_schalter (
  einzig boolean primary key default true,
  scharf boolean not null default true,
  constraint app_state_matrix_schalter_einzig check (einzig)
);
insert into public.app_state_matrix_schalter (einzig, scharf) values (true, true)
on conflict do nothing;
comment on table public.app_state_matrix_schalter is
  'Le levier de la matrice. scharf = true : la base juge. scharf = false : comportement exactement d''avant la migration BUGS-947-001. Une seule ligne, desarmable sans migration.';

-- ------------------------------------------------------------
-- 6) LES SEMIS, derives du code (roles.js + les declarations de porte).
--    Le banc bugs947/l15 les recalcule et les compare : un domaine ajoute
--    dans roles.js sans sa ligne ici fait rougir le banc.
-- ------------------------------------------------------------
-- LES PROFILS DE LA DISPOSITION (15) — Object.keys(DISPO_ALLOW)
insert into public.app_state_dispo_profil (drole) values
  ('chefin'),
  ('einsatzleiter'),
  ('fahrgemeinschaft'),
  ('fuhrpark'),
  ('kraftstoff'),
  ('lnb'),
  ('lohn'),
  ('master'),
  ('material'),
  ('projektmanager'),
  ('qm'),
  ('statistiker'),
  ('teamleiter'),
  ('unterkunft'),
  ('verwaltung')
on conflict do nothing;

-- LE STANDARD DE CHAQUE DOMAINE (169 lignes, 33 domaines)
insert into public.app_state_bereich_standard (bereich, drole) values
  ('abschluss', 'master'),
  ('abschluss', 'chefin'),
  ('abschluss', 'lohn'),
  ('abwesenheit', 'master'),
  ('abwesenheit', 'chefin'),
  ('abwesenheit', 'teamleiter'),
  ('abwesenheit', 'einsatzleiter'),
  ('abwesenheit', 'unterkunft'),
  ('abwesenheit', 'fahrgemeinschaft'),
  ('abwesenheit', 'verwaltung'),
  ('abwesenheit', 'lohn'),
  ('antraege', 'master'),
  ('antraege', 'chefin'),
  ('antraege', 'teamleiter'),
  ('antraege', 'einsatzleiter'),
  ('antraege', 'verwaltung'),
  ('antraege', 'lohn'),
  ('bestaetigung', 'master'),
  ('bestaetigung', 'chefin'),
  ('bestaetigung', 'einsatzleiter'),
  ('buero', 'master'),
  ('buero', 'chefin'),
  ('buero', 'lohn'),
  ('dateien', 'master'),
  ('dateien', 'chefin'),
  ('dateien', 'teamleiter'),
  ('dateien', 'einsatzleiter'),
  ('dateien', 'lnb'),
  ('dateien', 'kraftstoff'),
  ('dateien', 'fuhrpark'),
  ('dateien', 'verwaltung'),
  ('dateien', 'lohn'),
  ('dokumentation', 'master'),
  ('dokumentation', 'chefin'),
  ('dokumentation', 'teamleiter'),
  ('dokumentation', 'einsatzleiter'),
  ('dokumentation', 'unterkunft'),
  ('dokumentation', 'fahrgemeinschaft'),
  ('dokumentation', 'statistiker'),
  ('dokumentation', 'projektmanager'),
  ('dokumentation', 'lohn'),
  ('dokumentation', 'kraftstoff'),
  ('dokumentation', 'fuhrpark'),
  ('dokumentation', 'verwaltung'),
  ('dokumentation', 'material'),
  ('dokumentation', 'lnb'),
  ('dokumentation', 'qm'),
  ('durchfuehrung', 'master'),
  ('durchfuehrung', 'chefin'),
  ('durchfuehrung', 'einsatzleiter'),
  ('durchfuehrung', 'teamleiter'),
  ('durchfuehrung', 'lohn'),
  ('einsatz_freigabe', 'master'),
  ('einsatz_freigabe', 'chefin'),
  ('einsatz_freigabe', 'einsatzleiter'),
  ('entscheidung', 'master'),
  ('entscheidung', 'chefin'),
  ('entscheidung', 'teamleiter'),
  ('entscheidung_vorschlag', 'master'),
  ('entscheidung_vorschlag', 'chefin'),
  ('entscheidung_vorschlag', 'teamleiter'),
  ('entscheidung_vorschlag', 'statistiker'),
  ('erfahrung', 'master'),
  ('erfahrung', 'chefin'),
  ('erfahrung', 'teamleiter'),
  ('fahrgemeinschaft', 'master'),
  ('fahrgemeinschaft', 'chefin'),
  ('fahrgemeinschaft', 'einsatzleiter'),
  ('fahrgemeinschaft', 'fuhrpark'),
  ('fahrgemeinschaft', 'fahrgemeinschaft'),
  ('kette', 'master'),
  ('kette', 'chefin'),
  ('kette', 'einsatzleiter'),
  ('kette', 'teamleiter'),
  ('kosten', 'master'),
  ('kosten', 'chefin'),
  ('kosten', 'statistiker'),
  ('kraftstoff', 'master'),
  ('kraftstoff', 'chefin'),
  ('kraftstoff', 'kraftstoff'),
  ('ln', 'master'),
  ('ln', 'chefin'),
  ('ln', 'lnb'),
  ('ln_anforderung', 'master'),
  ('ln_anforderung', 'chefin'),
  ('ln_anforderung', 'lnb'),
  ('ln_anforderung', 'teamleiter'),
  ('ln_anforderung', 'qm'),
  ('lohn', 'master'),
  ('lohn', 'chefin'),
  ('lohn', 'lohn'),
  ('lohn_abzuege', 'master'),
  ('lohn_abzuege', 'chefin'),
  ('lohn_abzuege', 'lohn'),
  ('lohn_export', 'master'),
  ('lohn_export', 'chefin'),
  ('lohn_export', 'lohn'),
  ('meldungen', 'master'),
  ('meldungen', 'chefin'),
  ('meldungen', 'teamleiter'),
  ('meldungen', 'einsatzleiter'),
  ('meldungen', 'unterkunft'),
  ('meldungen', 'fahrgemeinschaft'),
  ('meldungen', 'statistiker'),
  ('meldungen', 'kraftstoff'),
  ('meldungen', 'fuhrpark'),
  ('meldungen', 'verwaltung'),
  ('meldungen', 'lohn'),
  ('meldungen', 'material'),
  ('meldungen', 'lnb'),
  ('meldungen', 'projektmanager'),
  ('meldungen', 'qm'),
  ('nichtkonformitaet', 'master'),
  ('nichtkonformitaet', 'chefin'),
  ('nichtkonformitaet', 'teamleiter'),
  ('nichtkonformitaet', 'qm'),
  ('nichtkonformitaet_abschluss', 'master'),
  ('nichtkonformitaet_abschluss', 'chefin'),
  ('nichtkonformitaet_abschluss', 'teamleiter'),
  ('nichtkonformitaet_melden', 'master'),
  ('nichtkonformitaet_melden', 'chefin'),
  ('nichtkonformitaet_melden', 'teamleiter'),
  ('nichtkonformitaet_melden', 'einsatzleiter'),
  ('nichtkonformitaet_melden', 'unterkunft'),
  ('nichtkonformitaet_melden', 'fahrgemeinschaft'),
  ('nichtkonformitaet_melden', 'statistiker'),
  ('nichtkonformitaet_melden', 'kraftstoff'),
  ('nichtkonformitaet_melden', 'fuhrpark'),
  ('nichtkonformitaet_melden', 'verwaltung'),
  ('nichtkonformitaet_melden', 'lohn'),
  ('nichtkonformitaet_melden', 'material'),
  ('nichtkonformitaet_melden', 'lnb'),
  ('nichtkonformitaet_melden', 'projektmanager'),
  ('nichtkonformitaet_melden', 'qm'),
  ('plan', 'master'),
  ('plan', 'chefin'),
  ('plan', 'teamleiter'),
  ('plan', 'einsatzleiter'),
  ('projekte', 'master'),
  ('projekte', 'chefin'),
  ('projekte', 'teamleiter'),
  ('projekte', 'statistiker'),
  ('projekte', 'projektmanager'),
  ('qm_freigabe', 'master'),
  ('qm_freigabe', 'chefin'),
  ('qm_freigabe', 'teamleiter'),
  ('qm_freigabe', 'qm'),
  ('sakra', 'master'),
  ('sakra', 'chefin'),
  ('sakra', 'teamleiter'),
  ('sakra', 'einsatzleiter'),
  ('tankbeleg_zuordnung', 'master'),
  ('tankbeleg_zuordnung', 'chefin'),
  ('tankbeleg_zuordnung', 'lnb'),
  ('tankbeleg_zuordnung', 'kraftstoff'),
  ('unterkunft', 'master'),
  ('unterkunft', 'chefin'),
  ('unterkunft', 'einsatzleiter'),
  ('unterkunft', 'verwaltung'),
  ('unterkunft', 'unterkunft'),
  ('verwaltung', 'master'),
  ('verwaltung', 'chefin'),
  ('verwaltung', 'verwaltung'),
  ('zeitbefund', 'master'),
  ('zeitbefund', 'chefin'),
  ('zeitbefund', 'einsatzleiter'),
  ('zeitbefund', 'teamleiter'),
  ('zeitbefund', 'lohn'),
  ('zeitbefund', 'lnb')
on conflict do nothing;

-- MATRICE CLE -> DOMAINE (100 lignes, 65 cles)
insert into public.app_state_schreibmatrix (grundschluessel, bereich) values
  ('app:stammdaten', 'plan'),
  ('app:stammdaten', 'verwaltung'),
  ('state:akten', 'projekte'),
  ('state:antraege', 'abwesenheit'),
  ('state:antraege', 'einsatz_freigabe'),
  ('state:antraege', 'meldungen'),
  ('state:antraege', 'verwaltung'),
  ('state:antraege', 'zeitbefund'),
  ('state:bareme', 'plan'),
  ('state:baustelle_delete_audit', 'plan'),
  ('state:baustellenfotos', 'dateien'),
  ('state:baustellenfotos_papierkorb', 'dateien'),
  ('state:buero', 'buero'),
  ('state:bueroabschluss', 'buero'),
  ('state:buerokonfig', 'buero'),
  ('state:datencenter', 'dateien'),
  ('state:distanzmatrix', 'plan'),
  ('state:dokumentation_regeln', 'dokumentation'),
  ('state:dokumentationen', 'dokumentation'),
  ('state:dokumentationen', 'projekte'),
  ('state:dokumentkatalog', 'dateien'),
  ('state:dokumentregister', 'dateien'),
  ('state:dokumentregister_zeiger', 'dateien'),
  ('state:elkontrolle', 'durchfuehrung'),
  ('state:erinner', 'bestaetigung'),
  ('state:fahrgemeinschaft_papierkorb', 'fahrgemeinschaft'),
  ('state:fahrgemeinschaft_probleme', 'fahrgemeinschaft'),
  ('state:fahrgemeinschaft_regeln', 'fahrgemeinschaft'),
  ('state:fahrgemeinschaft_vorschlaege', 'fahrgemeinschaft'),
  ('state:finanzen', 'plan'),
  ('state:fuelreq', 'dateien'),
  ('state:fuelreq', 'kraftstoff'),
  ('state:fuelreq', 'ln'),
  ('state:fuelreq', 'lohn_abzuege'),
  ('state:fuelreq', 'tankbeleg_zuordnung'),
  ('state:ketten', 'kette'),
  ('state:kundenkataloge', 'projekte'),
  ('state:lehren', 'erfahrung'),
  ('state:ln', 'dateien'),
  ('state:ln', 'ln'),
  ('state:ln', 'tankbeleg_zuordnung'),
  ('state:ln_postfach', 'dateien'),
  ('state:lnanfragen', 'ln'),
  ('state:lnanfragen', 'ln_anforderung'),
  ('state:lnklaerung', 'durchfuehrung'),
  ('state:lnklaerung', 'ln'),
  ('state:lnklaerung', 'plan'),
  ('state:lohnexporte', 'lohn_export'),
  ('state:lohnfreigabe', 'lohn'),
  ('state:lohnklaerung', 'durchfuehrung'),
  ('state:lohnklaerung', 'lohn'),
  ('state:lohnkonditionen', 'lohn'),
  ('state:lohnkonfig', 'lohn'),
  ('state:lohnkosten', 'kosten'),
  ('state:lohnsaetze', 'lohn'),
  ('state:monatsabschluss', 'abschluss'),
  ('state:nachtraege', 'projekte'),
  ('state:nichtkonformitaeten', 'nichtkonformitaet'),
  ('state:nichtkonformitaeten', 'nichtkonformitaet_abschluss'),
  ('state:nichtkonformitaeten', 'nichtkonformitaet_melden'),
  ('state:notifstatus', 'meldungen'),
  ('state:notifstatus', 'plan'),
  ('state:notifv2', 'meldungen'),
  ('state:notifv2', 'plan'),
  ('state:planungsfaelle', 'bestaetigung'),
  ('state:projekte', 'projekte'),
  ('state:qm_freigaben', 'qm_freigabe'),
  ('state:qualis', 'abwesenheit'),
  ('state:qualis', 'einsatz_freigabe'),
  ('state:qualis', 'meldungen'),
  ('state:qualis', 'verwaltung'),
  ('state:rechnungzuordnung', 'dateien'),
  ('state:rechnungzuordnung', 'ln'),
  ('state:sakrakanal', 'sakra'),
  ('state:sonstige_antraege', 'antraege'),
  ('state:statistik', 'abwesenheit'),
  ('state:statistik', 'einsatz_freigabe'),
  ('state:statistik', 'kosten'),
  ('state:statistik', 'meldungen'),
  ('state:statistik', 'plan'),
  ('state:statistik', 'verwaltung'),
  ('state:statistik_befunde', 'kosten'),
  ('state:statistik_entscheidungen', 'entscheidung'),
  ('state:statistik_entscheidungen', 'entscheidung_vorschlag'),
  ('state:statistik_wirtschaftregeln', 'kosten'),
  ('state:steuerfaelle', 'plan'),
  ('state:tankbelegzuordnung', 'dateien'),
  ('state:tankbelegzuordnung', 'kraftstoff'),
  ('state:tankbelegzuordnung', 'ln'),
  ('state:tankbelegzuordnung', 'lohn_abzuege'),
  ('state:tankbelegzuordnung', 'tankbeleg_zuordnung'),
  ('state:unterkunft_entscheidung_regeln', 'unterkunft'),
  ('state:unterkunft_entscheidungen', 'unterkunft'),
  ('state:unterkunft_regeln', 'unterkunft'),
  ('state:unterkunft_vertraege', 'unterkunft'),
  ('state:unterkunft_zahlungen', 'unterkunft'),
  ('state:unterkunft_zuordnungen', 'unterkunft'),
  ('state:warueck', 'bestaetigung'),
  ('state:warueck', 'plan'),
  ('state:zeitbefunde', 'zeitbefund')
on conflict do nothing;

-- ------------------------------------------------------------
-- 7) LE DECLENCHEUR QUI RECOPIE LA SURCHARGE DES STAMMDATEN.
--    `app:stammdaten` -> `schreibrechte` est un objet { domaine: [drole, …] }.
--    La valeur de `app_state` est du TEXTE : un JSON casse ne doit pas faire
--    echouer l'ecriture des Stammdaten, donc la conversion est gardee.
-- ------------------------------------------------------------
create or replace function public.app_state_override_uebernehmen()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_roh   jsonb;
  v_recht jsonb;
begin
  if public.app_state_grundschluessel(new.key) <> 'app:stammdaten' then
    return new;
  end if;
  begin
    v_roh := new.value::jsonb;
  exception when others then
    return new;                       -- un JSON casse ne bloque pas l'ecriture
  end;
  v_recht := v_roh -> 'schreibrechte';
  if v_recht is null or jsonb_typeof(v_recht) <> 'object' then
    delete from public.app_state_bereich_override;
    return new;
  end if;
  delete from public.app_state_bereich_override;
  insert into public.app_state_bereich_override (bereich, droles)
  select e.key,
         array(select jsonb_array_elements_text(e.value))
    from jsonb_each(v_recht) e
   where jsonb_typeof(e.value) = 'array'
  on conflict (bereich) do update set droles = excluded.droles, stand = now();
  return new;
end $$;

comment on function public.app_state_override_uebernehmen() is
  'Recopie app:stammdaten -> schreibrechte dans app_state_bereich_override a chaque ecriture des Stammdaten. Le predicat d''ecriture ne peut pas lire app_state lui-meme : la policy de app_state l''appelle.';

drop trigger if exists app_state_override_trg on public.app_state;
create trigger app_state_override_trg
  after insert or update on public.app_state
  for each row execute function public.app_state_override_uebernehmen();

-- LE RATTRAPAGE : la surcharge deja posee en production n'est connue que de
-- `app_state`. Le declencheur ne remplit que ce qui s'ecrit APRES lui ; sans
-- cette reprise, une surcharge vivante serait ignoree des la premiere
-- ecriture gardee. Pendant la migration il n'y a pas de policy a boucler.
do $$
declare v_recht jsonb;
begin
  begin
    select (value::jsonb) -> 'schreibrechte' into v_recht
      from public.app_state
     where public.app_state_grundschluessel(key) = 'app:stammdaten'
     order by updated_at desc limit 1;
  exception when others then
    v_recht := null;
  end;
  if v_recht is not null and jsonb_typeof(v_recht) = 'object' then
    insert into public.app_state_bereich_override (bereich, droles)
    select e.key, array(select jsonb_array_elements_text(e.value))
      from jsonb_each(v_recht) e
     where jsonb_typeof(e.value) = 'array'
    on conflict (bereich) do update set droles = excluded.droles, stand = now();
  end if;
end $$;

-- ------------------------------------------------------------
-- 8) LA LISTE EFFECTIVE D'UN DOMAINE — `schreibRollen` (roles.js:1784) mot
--    pour mot : surcharge inexploitable (pas un tableau, vide, aucun profil
--    connu) => le standard ; sinon la surcharge, `master` toujours dedans.
-- ------------------------------------------------------------
create or replace function public.app_state_bereich_droles(p_bereich text)
returns text[]
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  -- `= any(<sous-requete>)` compare a chaque LIGNE, pas a chaque element : la
  -- liste doit donc arriver comme une COLONNE de type text[], sinon Postgres
  -- tente de convertir 'master' en tableau (« malformed array literal »).
  with o as (
    select array(select unnest(o.droles)
                  intersect
                 select p.drole from public.app_state_dispo_profil p) as gueltig
      from public.app_state_bereich_override o
     where o.bereich = p_bereich
  ),
  e as (
    select (select gueltig from o) as g,
           array(select s.drole from public.app_state_bereich_standard s
                  where s.bereich = p_bereich) as standard
  )
  select case
           when e.g is null or coalesce(array_length(e.g, 1), 0) = 0 then e.standard
           when 'master' = any(e.g)                                 then e.g
           else array['master'] || e.g
         end
    from e;
$$;

comment on function public.app_state_bereich_droles(text) is
  'Les profils qui ecrivent dans ce domaine : la surcharge des Stammdaten si elle est exploitable, sinon le standard de roles.js. Meme regle que schreibRollen cote navigateur, y compris le master toujours present.';

-- ------------------------------------------------------------
-- 9) LE `drole` DE CELUI QUI POUSSE. Le JWT porte le ROLE serveur
--    (`user_role`, l'enum public.rolle) ; la matrice parle en `drole`. La
--    correspondance vit dans `profiles`, et c'est elle que `rolle_aus_drole`
--    traduit dans l'autre sens.
-- ------------------------------------------------------------
create or replace function public.app_state_drole()
returns text
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select nullif(btrim(coalesce(p.drole, '')), '')
    from public.profiles p
   where p.id = auth.uid()
   limit 1;
$$;

comment on function public.app_state_drole() is
  'Le profil Dispo du compte qui ecrit, lu dans profiles.drole. Null hors session Dispo : la matrice se tait alors, comme torWache sans drole.';

-- ------------------------------------------------------------
-- 10) LE VERDICT DE LA MATRICE pour une cle donnee.
--     `null` = la matrice ne connait pas cette cle (le repli d'avant vaut).
-- ------------------------------------------------------------
create or replace function public.app_state_matrix_urteil(p_key text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  with gk as (select public.app_state_grundschluessel(p_key) as k),
       treffer as (select bereich from public.app_state_schreibmatrix
                    where grundschluessel = (select k from gk)),
       d as (select public.app_state_drole() as drole)
  select case
           when not (select scharf from public.app_state_matrix_schalter limit 1) then null
           when not exists (select 1 from treffer) then null
           -- hors session Dispo, ou devant un mot qui n'est pas un profil :
           -- la matrice se tait (torwache.js:71-77).
           when (select drole from d) is null then null
           when not exists (select 1 from public.app_state_dispo_profil
                             where drole = (select drole from d)) then null
           else exists (select 1 from treffer t
                         where (select drole from d) = any(public.app_state_bereich_droles(t.bereich)))
         end;
$$;

comment on function public.app_state_matrix_urteil(text) is
  'Le verdict de la matrice d''ecriture pour cette cle : true = ce profil ecrit, false = refuse, NULL = la matrice ne se prononce pas (cle hors matrice, hors session Dispo, profil inconnu, ou levier desarme) et le repli d''avant vaut.';

-- ------------------------------------------------------------
-- 11) LE PREDICAT D'ECRITURE. Les quatre branches nommees du 07.10 restent
--     PREMIERES et a l'identique ; la matrice juge ensuite ; le repli d'avant
--     ferme la liste. Aucun droit n'est retire a personne.
-- ------------------------------------------------------------
create or replace function public.app_state_schreibbar(p_key text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select case when public.app_state_grundschluessel(p_key) = 'app:ui'
                   then public.authorize('anzeige.write')
              when public.app_state_grundschluessel(p_key) = 'state:verwaltung'
                   then public.authorize('verwaltung.write')
              when public.app_state_grundschluessel(p_key) = 'state:lohnklaerung'
                   then public.authorize('lohn.write') or public.authorize('lohnklaerung.antworten')
              when public.app_state_grundschluessel(p_key) = 'state:woerterbuch'
                   then public.authorize('woerterbuch.write')
              when public.app_state_ist_lohn(p_key)   then public.authorize('lohn.write')
              when public.app_state_matrix_urteil(p_key) is not null
                   then public.app_state_matrix_urteil(p_key)
              else public.app_state_lesbar(p_key) end;
$$;

comment on function public.app_state_schreibbar(text) is
  'Qui peut ECRIRE cette cle de app_state. L''ordre EST la regle. « app:ui » : le standard d''affichage, seul le master (anzeige.write). « state:verwaltung » : verwaltung.write. « state:lohnklaerung » : la paie ou la reponse de l''Einsatzleitung. « state:woerterbuch » : seul l''Administrator (woerterbuch.write). Toute autre cle de paie : lohn.write. '
  'BUGS-947-001 (16.10.2026) : ensuite la MATRICE DES DOMAINES (app_state_schreibmatrix + app_state_bereich_standard + la surcharge des Stammdaten), qui porte cote serveur ce que torwache.js:78 ne jugeait que dans le navigateur — 55 cles de production etaient ecrivables par tout compte connecte. Les cles qu''un chemin sans porte ecrit encore (les sept de legacy/App.jsx) restent au repli, sinon l''ecran legacy cassait. Repli final inchange : app_state_lesbar.';

-- ------------------------------------------------------------
-- 12) LES DROITS SUR LES QUATRE TABLES NEUVES. Elles PORTENT la matrice :
--     laissees ouvertes, elles auraient remplace le trou qu'on bouche par un
--     trou plus grand (qui peut reecrire la matrice peut s'ouvrir la maison).
--     RLS sans aucune policy permissive = personne ne les lit ni ne les ecrit
--     par la porte REST ; seules les fonctions `security definer` ci-dessus y
--     touchent, et le declencheur qui recopie la surcharge.
-- ------------------------------------------------------------
alter table public.app_state_dispo_profil       enable row level security;
alter table public.app_state_bereich_standard   enable row level security;
alter table public.app_state_bereich_override   enable row level security;
alter table public.app_state_schreibmatrix      enable row level security;
alter table public.app_state_matrix_schalter    enable row level security;

do $$
declare t text;
begin
  foreach t in array array['app_state_dispo_profil', 'app_state_bereich_standard',
                           'app_state_bereich_override', 'app_state_schreibmatrix',
                           'app_state_matrix_schalter']
  loop
    execute format('revoke all on public.%I from authenticated, anon', t);
  end loop;
end $$;

grant execute on function public.app_state_bereich_droles(text) to authenticated, service_role;
grant execute on function public.app_state_drole()             to authenticated, service_role;
grant execute on function public.app_state_matrix_urteil(text) to authenticated, service_role;
grant execute on function public.app_state_schreibbar(text)    to authenticated, service_role;

-- ------------------------------------------------------------
-- 13) CE QUE WILFRID PEUT LIRE APRES AVOIR POSE LA MIGRATION.
--
--  a) les cles gardees, et par quels domaines :
--       select grundschluessel, string_agg(bereich, ', ' order by bereich) as domaines
--         from public.app_state_schreibmatrix group by 1 order by 1;
--
--  b) ce qu'un profil donne peut ecrire (ici « kraftstoff ») :
--       select m.grundschluessel
--         from public.app_state_schreibmatrix m
--        where 'kraftstoff' = any(public.app_state_bereich_droles(m.bereich))
--        group by 1 order by 1;
--
--  c) les cles de app_state VIVANTES qui restent au repli « else true »
--     (les sept de legacy/App.jsx et les cles sans porte) :
--       select s.key from public.app_state s
--        where not exists (select 1 from public.app_state_schreibmatrix m
--                           where m.grundschluessel = public.app_state_grundschluessel(s.key))
--          and public.app_state_grundschluessel(s.key) not in
--              ('app:ui', 'state:verwaltung', 'state:lohnklaerung', 'state:woerterbuch')
--          and not public.app_state_ist_lohn(s.key)
--        order by 1;
--
--  d) la surcharge des Stammdaten telle que le serveur la voit :
--       select * from public.app_state_bereich_override order by bereich;
--
--  e) un compte qui porte le role serveur legacy `einsatzplaner` echapperait
--     a la matrice (le mot n'est pas un profil Dispo, donc la matrice se tait,
--     comme torWache). `rolle_aus_drole` ne le produit plus ; verifier qu'il
--     n'en reste aucun :
--       select id, email, role, drole, rolle from public.profiles
--        where rolle = 'einsatzplaner';
--
--  f) desarmer, si la production crie :
--       update public.app_state_matrix_schalter set scharf = false;
-- ------------------------------------------------------------

-- ------------------------------------------------------------
--  16.10.2026 (pose par la fenetre, loi de wache1) — CHAQUE TABLE DIT SA
--  CLASSE DANS LA MIGRATION QUI LA CREE : on ne devine pas, a la sortie
--  d'usine, si une table se vide ou se garde.
-- ------------------------------------------------------------
insert into public.tabellen_klassen (tabelle, klasse, begruendung)
values
  ('app_state_dispo_profil', 'referenz',
   'BUGS-947 T1 : la carte drole -> profil Dispo, semee par la migration. Un reglage de la maison, pas une donnee d''exploitation : elle se garde a la sortie d''usine.'),
  ('app_state_bereich_standard', 'referenz',
   'BUGS-947 T1 : la matrice STANDARD des domaines d''ecriture par profil, semee par la migration. Reference de la maison : se garde.'),
  ('app_state_bereich_override', 'betrieb',
   'BUGS-947 T1 : les droits accordes ou retires EN EXPLOITATION (l''override vivant). Des decisions d''exploitation : elles partent a la sortie d''usine.'),
  ('app_state_schreibmatrix', 'referenz',
   'BUGS-947 T1 : la matrice d''ecriture clef -> domaine, semee par la migration et recalculee par elle seule. Se garde.'),
  ('app_state_matrix_schalter', 'system',
   'BUGS-947 T1 : l''interrupteur d''armement de la matrice (scharf). Un etat de systeme, jamais efface par une sortie d''usine : desarmer est un geste, pas un nettoyage.')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung, geaendert_am = now();
