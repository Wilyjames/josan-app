-- =============================================================================
-- N5 · 20261213500610 · LES 3 TABLES DU ZWILLING ARRIVÉES APRÈS t4 DISENT LEUR CLASSE (Z1, lot N5, 13.12.2026)
-- =============================================================================
-- Le classement des quatorze premières tables zwilling_* est celui de t4 : 20261213114400_zwilling_klassen_nachtrag
-- (décision de Z1). Cette migration ne touche à aucune de ces quatorze lignes. Elle ajoute seulement les trois tables
-- créées après lui (fix 4 et fix 2) :
--   · 20261213120000_zwilling_alle_sinne.sql   → zwilling_eine_hand_spur
--   · 20261213140000_zwilling_leitstand_voll.sql → zwilling_kette_woche, zwilling_autonomie_beleg
-- Sans elles : werksreset() refuse pour tout profil (23514 « nicht klassierte Tabellen ») et
-- t38r16-klassen-in-der-migration ③ reste rouge.
--
-- LA CLASSE suit la règle de t4 (ce qui naît de l'exploitation = betrieb, vidé par une sortie d'usine ; réglages
-- et journaux d'actes = system) :
--   · zwilling_autonomie_beleg (betrieb) : la pièce « ce fait a déjà été compté » de zwilling_autonomie_messung,
--     classée betrieb par t4. Garder les pièces en vidant les mesures empêcherait de recompter ces faits.
--   · zwilling_eine_hand_spur (betrieb) : même rôle pour une étape de Kette (dédoublonnage de la même mesure).
--   · zwilling_kette_woche (betrieb) : les heures mesurées de la chaîne, semaine par semaine, issues de la saisie
--     (comme zwilling_autonomie_messung : garder la mesure d'un monde de recette fausserait le Soll « Historie »).
-- Aucune autre table n'a de clé étrangère vers elles ; elles pointent seulement vers zwilling_katalog (system).
--
-- Droits : aucune policy, aucun GRANT changé. Données : trois lignes de catalogue ; une classe déjà posée reste telle
-- quelle (on conflict do nothing). Aucune donnée de paie lue ni écrite.
-- ROLLBACK : supabase/rollback/20261213500610_n5_zwilling_klassen_rest_inverse.sql (n'efface rien)
-- BANC : t38r16-klassen-in-der-migration ③, src/__tests__/n5-serveur-1213/sicherheit-1213-pglite.test.js ⑤.
-- =============================================================================

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('zwilling_autonomie_beleg', 'betrieb', 'Zwilling (13.12) : Beleg je gemessener Autonomie-Aktion (einmal gezählt), folgt zwilling_autonomie_messung.', null, 0),
      ('zwilling_eine_hand_spur', 'betrieb', 'Zwilling (13.12) : Spur je gemessenem Kettenschritt (einmal gezählt), folgt zwilling_autonomie_messung.', null, 0),
      ('zwilling_kette_woche', 'betrieb', 'Zwilling (13.12) : gemessene Stunden der Kette je abgeschlossener Woche, aus dem Betrieb.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;
