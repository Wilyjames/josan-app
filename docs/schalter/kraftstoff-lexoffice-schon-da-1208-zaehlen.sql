-- Comptage À BLANC (lecture seule, comptes seulement) — kraftstoff:lexoffice_schon_da_1208, M3 08.12.2026.
-- Avant la migration 20261208032000 : seules les colonnes d'hier sont lues. Aucun nom, aucun montant individuel.
-- ① ce que l'écran marquera « In Lexoffice ✓ » (envoyées par l'app) et ce que le Abgleich pourra comparer
select
  count(*) filter (where status = 'gesendet' or lexoffice_voucher_id is not null)                                  as badge_in_lexoffice,
  count(*) filter (where status = 'gesendet')                                                                      as gesendet,
  count(*) filter (where lexoffice_voucher_id is not null and status <> 'gesendet')                                as voucher_mais_pas_gesendet,
  count(*) filter (where lexoffice_voucher_id is null and not post_versucht and zurueckgezogen_am is null
                     and (lease_bis is null or lease_bis <= now())
                     and status in ('wartet_freigabe', 'trocken', 'wartet', 'fehler'))                              as abgleichbar,
  count(*) filter (where status = 'wartet_freigabe')                                                               as wartet_freigabe,
  count(*) filter (where status in ('wartet', 'fehler') and lexoffice_voucher_id is null)                          as en_file_sans_voucher,
  count(*)                                                                                                          as total
from public.kraftstoff_lexoffice_belege;
-- ② doublons POSSIBLES entre Belege de l'app (même montant, dates à ±1 jour) — ce que la règle « autre TB-… exclu » protège
select count(*) as paires_meme_montant_pm1j
  from public.kraftstoff_lexoffice_belege a
  join public.kraftstoff_lexoffice_belege b
    on a.id < b.id and coalesce(a.betrag_manuell, a.betrag_aktuell) = coalesce(b.betrag_manuell, b.betrag_aktuell)
   and abs(a.beleg_datum - b.beleg_datum) <= 1;
-- ③ après la migration ET l'allumage (suivi) :
-- select status, count(*), count(*) filter (where erledigt_am is not null) erledigt, count(*) filter (where doch_senden) doch,
--        count(*) filter (where abgleich_treffer = false) abgeglichen_ohne
--   from public.kraftstoff_lexoffice_belege group by status order by status;
