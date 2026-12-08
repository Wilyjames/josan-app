-- Comptage À BLANC (lecture seule, comptes seulement) — kraftstoff:lexoffice_streng_1208, M3 08.12.2026.
-- Après 20261208032000 (colonnes schon-da). Aucun nom, aucun montant individuel.
-- Ce que l'allumage change : chaque Freigabe à venir passe par une vérification Lexoffice (wartet_freigabe, reprises
-- sans voucher) ; « Doch senden » disparaît des lignes bereits_in_lexoffice ouvertes ; les lignes déjà « doch senden »
-- encore en file seront de nouveau cherchées avant le POST.
select
  count(*) filter (where status = 'wartet_freigabe' and lexoffice_voucher_id is null)                              as freigaben_a_verifier,
  count(*) filter (where status in ('trocken', 'aufgegeben') and lexoffice_voucher_id is null)                     as reprises_sans_voucher,
  count(*) filter (where status = 'bereits_in_lexoffice' and erledigt_am is null and zurueckgezogen_am is null)  as doch_senden_retire,
  count(*) filter (where doch_senden and lexoffice_voucher_id is null and status in ('wartet', 'fehler'))         as doch_en_file_recherche,
  count(*) filter (where status = 'gesendet')                                                                      as gesendet_bloque,
  count(*) filter (where lexoffice_voucher_id is null and not post_versucht and not doch_senden and zurueckgezogen_am is null
                     and (lease_bis is null or lease_bis <= now()) and status in ('wartet_freigabe', 'trocken', 'wartet', 'fehler')
                     and (abgleich_am is null or abgleich_am < aktualisiert_am))                                    as vorab_a_verifier,
  count(*)                                                                                                          as total
from public.kraftstoff_lexoffice_belege;
