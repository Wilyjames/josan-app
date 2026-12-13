-- =============================================================================
-- Z1 · 20261213121310 · LES DEUX TABLES DES TRÄGER DISENT LEUR CLASSE (rattrapage, 13.12.2026)
-- =============================================================================
-- 20261213121300_zwilling_nur_hauptprofil crée zwilling_profil_traeger et zwilling_profil_traeger_verlauf sans leur
-- donner de ligne tabellen_klassen (contrôle B4 de la pose en staging : werksreset() refuserait, 23514). 121300 est
-- posée en staging et ne se réécrit pas : la classe vient donc de ce fichier neuf, dans tous les mondes.
-- Une classe déjà posée reste telle quelle (on conflict do nothing).
-- Droits : aucun changé. Données : deux lignes de catalogue. Aucune donnée de paie lue ni écrite.
-- ROLLBACK : supabase/rollback/20261213121310_zwilling_traeger_klassen_nachtrag_inverse.sql (n'efface rien)
-- =============================================================================
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('zwilling_profil_traeger', 'system', 'Zwilling (13.12) : von der Inhaberin gewählte Träger eines Profils (Einstellung).', null, 0),
      ('zwilling_profil_traeger_verlauf', 'system', 'Zwilling (13.12) : Journal jeder Träger-Wahl (wer, wann, vorher, nachher).', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;
