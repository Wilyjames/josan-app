-- ============================================================
--  LES QUATORZE TABLES DE PROCESSUS REÇOIVENT LEUR CLASSE.
--  13.09.2026.
--
--  CE QUI A ÉTÉ MESURÉ, ET QUI N'ÉTAIT PAS CE QUE L'ON CHERCHAIT. La garde des
--  migrations rangeait 20260912310000 et 20260912340000 en « effet illisible »,
--  et l'on a cru un instant que ces deux décisions n'étaient pas posées. Elles
--  le sont : les quatre lignes du catalogue répondent en base, EN PRODUCTION
--  COMME EN STAGING (kostenmodell_saetze et dokumentation_nummernkreise en
--  « referenz », sicherung_tabellen et divergenz_marken en « system »). Le
--  registre seul manquait côté production, et le registre ment dans cette
--  maison : il se juge par l'effet.
--
--  LE VRAI TROU ÉTAIT AILLEURS, ET IL N'EST QU'EN PRODUCTION. Quatorze tables
--  du schéma n'ont AUCUNE classe : les huit tables du Leistungsnachweis, les
--  deux du registre des factures importées, les quatre du canal Sakra. Elles
--  naissent de 20260912160000, posée AVANT le catalogue côté staging et APRÈS
--  lui côté production : le balayage de rattrapage du catalogue les a donc
--  attrapées là-bas et manquées ici. Staging en compte zéro sans classe,
--  production quatorze.
--
--  CE QUE CE TROU COÛTAIT. La sortie d'usine refuse de s'exécuter tant qu'une
--  seule table n'est pas classée, et elle a raison de refuser : classer, c'est
--  dire ce qu'elle détruit. En l'état, la sortie d'usine est IMPOSSIBLE en
--  production, et la vérification finale de 20260912340000 refuserait de
--  s'inscrire pour exactement ce motif, en nommant ces quatorze tables.
--
--  LA CLASSE N'EST PAS UNE DÉCISION NEUVE : ELLE SE LIT SUR LE SOL. Les
--  quatorze portent « betrieb » en staging, toutes les quatorze, sans
--  exception. On aligne la production sur cette décision déjà prise plutôt que
--  d'en inventer une seconde (REZEPTE §7.10, « le sol fait foi »). Et le fond
--  la confirme : une demande de Leistungsnachweis, une relance, une décision,
--  une clarification, une ligne de facture importée, un message de canal sont
--  des FAITS DATÉS, jamais des réglages. Rien ici ne se paramètre.
--
--  CE QU'ELLE NE RISQUE PAS. Les quatorze tables portent ZÉRO ligne en
--  production au moment où ceci est écrit : classer ne détruit rien
--  aujourd'hui, et dit seulement ce qu'une sortie d'usine future emportera.
--
--  ON N'ÉCRASE AUCUNE DÉCISION EXISTANTE : `on conflict do nothing`. Une table
--  déjà classée garde sa classe, quelle qu'elle soit.
-- ============================================================

insert into public.tabellen_klassen (tabelle, klasse, begruendung) values
  ('ln_anfragen',               'betrieb', 'Leistungsnachweis : une demande est un fait date, jamais un reglage. Classe lue sur le staging, ou les quatorze portent deja « betrieb ».'),
  ('ln_anfrage_empfaenger',     'betrieb', 'Les destinataires d une demande de Leistungsnachweis : attaches a la demande, ils partent avec elle.'),
  ('ln_anfrage_mahnungen',      'betrieb', 'Les relances d une demande : un fait date de plus, sans valeur de reglage.'),
  ('ln_dateien',                'betrieb', 'Les pieces jointes des demandes de Leistungsnachweis.'),
  ('ln_entscheidungen',         'betrieb', 'Les decisions prises sur une demande : elles n existent que par elle.'),
  ('ln_klaerungen',             'betrieb', 'Les clarifications ouvertes sur une demande.'),
  ('ln_klaerung_dateien',       'betrieb', 'Les pieces jointes des clarifications.'),
  ('ln_zeitraum_freigaben',     'betrieb', 'Les liberations de periode : elles datent un acte, elles ne reglent rien pour la suite.'),
  ('rechnung_register_importe', 'betrieb', 'Un import du registre des factures : l evenement d import lui-meme, date.'),
  ('rechnung_register_zeilen',  'betrieb', 'Les lignes importees du registre des factures : des faits comptables, comme les factures qui partent deja.'),
  ('sakra_kanal_nachrichten',   'betrieb', 'Les messages d un canal Sakra : de la saisie, jamais du parametrage.'),
  ('sakra_kanal_empfaenger',    'betrieb', 'Les destinataires d un canal Sakra, attaches aux messages.'),
  ('sakra_kanal_lesungen',      'betrieb', 'Les accuses de lecture d un canal Sakra.'),
  ('sakra_kanal_dateien',       'betrieb', 'Les pieces jointes d un canal Sakra.')
on conflict (tabelle) do nothing;

-- ---------------------------------------------------------------------------
--  LA VÉRIFICATION EST DANS LA MIGRATION, comme dans les deux qui précèdent :
--  plus AUCUNE table du schéma sans classe, sinon la sortie d'usine refusera
--  encore et l'on ne saurait pas pourquoi.
-- ---------------------------------------------------------------------------
do $$
declare fehlend text[];
begin
  select coalesce(array_agg(c.relname order by c.relname), '{}') into fehlend
    from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
   where ns.nspname = 'public' and c.relkind in ('r', 'p') and not c.relispartition
     and not exists (select 1 from public.tabellen_klassen k where k.tabelle = c.relname);
  if array_length(fehlend, 1) > 0 then
    raise exception 'il reste des tables sans classe: %', array_to_string(fehlend, ', ');
  end if;
end $$;
