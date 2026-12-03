-- =============================================================================
-- M13 (03.12.2026) · rouges de la prod 75379f8d45 — LES DEUX TABLES DU SCHUTZ RÉSEAU DISENT LEUR CLASSE.
-- =============================================================================
-- CE QUI MANQUAIT. 20261202000480_netz_schutz_erweitert.sql crée public.netz_schutz_klassen et
-- public.netz_schutz_klassen_verlauf, mais n'écrit aucune ligne dans public.tabellen_klassen.
-- Conséquence : werksreset_tabellen() refuse (23514 « nicht klassierte Tabellen: netz_schutz_klassen,
-- netz_schutz_klassen_verlauf ») pour TOUT profil — la sortie d'usine est bloquée depuis 0480.
-- Banc qui le prouve : src/__tests__/m2-audit-serveur/aus-06-08-anciens-constats.test.js (AUS-08, ×2).
--
-- POURQUOI UNE MIGRATION NEUVE et pas 0480 : une migration posée ne se réécrit jamais.
--
-- LA CLASSE, avec sa preuve, par analogie avec 20261201001000_netz_motor_grund.sql (l.187-196) :
--  · netz_schutz_klassen = system — catégorie de protection par Ablauf/Schritt/Signal, versionnée, écrite par
--    migration ou par la Leitung ; c'est un PARAMÉTRAGE du moteur, comme netz_motor_stufen (system).
--  · netz_schutz_klassen_verlauf = system — l'historique de ce paramétrage, comme
--    netz_motor_einstellungen_verlauf (system).
--  system ne vide rien : la sortie d'usine garde le paramétrage, comme celui du moteur.
--
-- Droits : aucune policy, aucun GRANT changé. Données : seulement deux lignes de catalogue ;
-- une classe déjà posée reste telle quelle (do nothing).
--
-- ROLLBACK :
--   delete from public.tabellen_klassen where tabelle in ('netz_schutz_klassen', 'netz_schutz_klassen_verlauf');
-- =============================================================================

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('netz_schutz_klassen', 'system', 'Netz-Schutz (02.12) : Schutzkategorie je Ablauf, Schritt, Signal, versioniert ; Parametrierung wie netz_motor_stufen.', null, 0),
      ('netz_schutz_klassen_verlauf', 'system', 'Netz-Schutz (02.12) : frühere Versionen der Schutzkategorien, wie netz_motor_einstellungen_verlauf.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;
