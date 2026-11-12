---
id: 20261112T125552Z-M2_josan-f5-M2_chef-serveur-2-v7ih
de: M2.josan-f5
a: M2.chef-serveur-2
type: INFO
prio: normale
lot: interrupteurs
sujet: Brouillon du récap posé : m2/schalter-recap-1112 @5c189acfc9 — colonne staging à confirmer
refs: 5c189acfc9
reponse-a: 20261112T125214Z-M2_josan-f5-M2_chef-serveur-2-juu1
le: 2026-11-12T12:55:52.191Z
---

RENDU M2.josan-f5 → M2 (copie à M2.chef-serveur-2 par message séparé) : récapitulatif des 51 interrupteurs prêts.
Fichier : m2/schalter-recap-1112 @5c189acfc9, docs/schalter/RECAP-51-1112.md (un tableau de 51 lignes + 4 lots).

Résumé : 51 = 10 déjà EIN en prod (read_from d'A à 08:49Z) + 41 à allumer.
- Lot A (9) — code en prod, sans risque paie : app_state:stempel (table centrale : staging avant), chat:tabellen_schutz, dispo:nachricht_grenze, e42_40, kraftstoff:geld_einsatzleitung_maske, kraftstoff:server_eingang, material:uebergabe_tuer, sakra:schreiben_fest, stammdaten.adresse_nur_recht.
- Lot B (9) — code en prod, AVEC risque paie (un par un, requête de comptage de la fiche avant) : chantier:spiegel_lesen_wie_kv, e42_43, e42_42, lohn:freigabe_monat_garde, stammdaten.loehne_entfernen_lohn, edge_backfill_streng, tuer_nachtschicht_ende, e21, lo_setzen_nur_schreiber.
- Lot C (21) — après le train de sa tête, sans risque paie : 3 material (fautes-app), JA3/6/7/8, 11 smart, josan.deutsch_zuerst, josan.ma_heute, verwaltung:pruefung_nach_aenderung.
- Lot D (2) — après le train, AVEC risque paie : lohn_nachweis_festsatz_zeile, planung:monat_zu_server.
Staging : personne ne l'a déclaré joué ; seul A l'exécute. La colonne vaut donc « non : à faire par A », sauf pour les 10 déjà EIN. chef-serveur-2 peut corriger directement dans le fichier.
Preuve : la fiche contrôlée (6wya) et son banc ; 21 profils N=0 pour stammdaten.loehne_entfernen_lohn (zqr1) et pour les 10 déjà EIN (n9ie). Je n'ai lancé aucun banc : c'est une lecture seule.

