-- =============================================================================
-- rouge-t3 (13.12.2026) · rouge t38r16-klassen-in-der-migration-pglite ③ — TROIS TABLES DU ZWILLING DE PLUS DISENT LEUR CLASSE.
-- =============================================================================
-- CE QUI MANQUAIT. Après 20261213114400 (rouge-t4, les quatorze premières), deux migrations du 13.12 venues avec la fusion
-- créent encore des tables sans écrire leur ligne dans public.tabellen_klassen :
--   · 20261213120000_zwilling_alle_sinne.sql      → zwilling_eine_hand_spur
--   · 20261213140000_zwilling_leitstand_voll.sql  → zwilling_kette_woche, zwilling_autonomie_beleg
-- Conséquence : werksreset() refuse (23514 « nicht klassierte Tabellen ») pour TOUT profil.
-- Banc : src/__tests__/t38-1112/t38r16-klassen-in-der-migration-pglite.test.js ③ (« aucune table sans classe »).
--
-- POURQUOI UNE MIGRATION NEUVE : une migration posée ne se réécrit jamais.
--
-- LA CLASSE : system pour les trois — chaque migration la dit « Nie löschen » (la trace d'une mesure d'autonomie, une étape
-- de Kette mesurée une seule fois, la chaîne de l'heure d'une semaine close « écrite une fois ») ; la règle de 20260912270000 :
-- la trace survit. system ne vide rien.
--
-- Droits : aucune policy, aucun GRANT, aucune fonction touchés. Données : trois lignes de catalogue ; une classe déjà posée
-- reste telle quelle (do nothing). Aucune donnée de paie lue ni écrite. Aucune clé lue ni posée.
--
-- ROLLBACK : supabase/rollback/20261213710300_zwilling_klassen_nachtrag_2_inverse.sql
-- =============================================================================

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('zwilling_eine_hand_spur', 'system', 'Zwilling (13.12) : eine Kettenetappe wird einmal für die Autonomie gemessen, nie gelöscht.', null, 1),
      ('zwilling_kette_woche', 'system', 'Zwilling (13.12) : die Stundenkette einer abgeschlossenen Woche, einmal geschrieben, nie gelöscht.', null, 0),
      ('zwilling_autonomie_beleg', 'system', 'Zwilling (13.12) : der Beleg jeder Autonomie-Messung (ein Fakt zählt einmal), nie gelöscht.', null, 1)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;
