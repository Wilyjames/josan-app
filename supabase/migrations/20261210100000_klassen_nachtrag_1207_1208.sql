-- =============================================================================
-- rot-e (10.12.2026) · rouge t38r16-klassen-in-der-migration-pglite ③ — TROIS TABLES DU 07/08.12 DISENT LEUR CLASSE.
-- =============================================================================
-- CE QUI MANQUAIT. Trois migrations créent une table sans écrire sa ligne dans public.tabellen_klassen :
--   · 20261207210500_netz_schritt_profil.sql     → public.netz_schritt_teile_erledigt
--   · 20261208020500_netz_vorgang_eindeutig.sql  → public.netz_vorgang_eindeutig_journal
--   · 20261208021000_netz_frist_mindest.sql      → public.netz_frist_mindest_journal
-- Conséquence : werksreset() refuse (23514 « Werksreset verweigert, nicht klassierte Tabellen: … ») pour TOUT profil,
-- exactement le cas réparé le 03.12 par 20261203004130_netz_schutz_klassen_klasse.sql.
-- Banc qui le prouve : src/__tests__/t38-1112/t38r16-klassen-in-der-migration-pglite.test.js (③, « aucune table sans classe »).
--
-- POURQUOI UNE MIGRATION NEUVE : une migration posée ne se réécrit jamais.
--
-- LA CLASSE, avec sa preuve :
--  · netz_schritt_teile_erledigt = betrieb — l'état « partie faite » d'une étape d'un Vorgang du moteur (vorgang_id) :
--    il suit public.netz_motor_vorgaenge (betrieb, 20261201001000). Une sortie d'usine qui vide les Vorgänge vide aussi
--    leurs parties ; garder les parties d'un Vorgang disparu laisserait des lignes orphelines.
--  · netz_vorgang_eindeutig_journal = system — la trace d'un acte (clôture des doublons, avec retour) ; la migration le dit
--    « jamais effacé », et la règle de 20260912270000 : « la trace de l'acte survit à l'acte » (comme reset_protokolle).
--  · netz_frist_mindest_journal = system — même raison : journal des Fristen relevées et de leur retour, « jamais effacé ».
--  system ne vide rien ; betrieb n'efface que l'état d'exploitation, comme pour la table dont il dépend.
--
-- Droits : aucune policy, aucun GRANT changé. Données : trois lignes de catalogue ; une classe déjà posée reste telle quelle
-- (do nothing). Aucune donnée de paie lue ni écrite.
--
-- ROLLBACK : supabase/rollback/20261210100000_klassen_nachtrag_1207_1208_inverse.sql
-- =============================================================================

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('netz_schritt_teile_erledigt', 'betrieb', 'Netz Schritt-Profil (07.12) : erledigte Teile einer Etappe je Vorgang des Motors, folgt netz_motor_vorgaenge.', null, 0),
      ('netz_vorgang_eindeutig_journal', 'system', 'Netz Vorgang eindeutig (08.12) : Journal der geschlossenen Doppel-Vorgänge, nie gelöscht (Spur des Akts).', null, 0),
      ('netz_frist_mindest_journal', 'system', 'Netz Frist-Mindest (08.12) : Journal der angehobenen Fristen und ihrer Rücknahme, nie gelöscht (Spur des Akts).', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;
