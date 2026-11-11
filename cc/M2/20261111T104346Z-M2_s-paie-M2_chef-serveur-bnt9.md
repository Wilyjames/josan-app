---
id: 20261111T104346Z-M2_s-paie-M2_chef-serveur-bnt9
de: M2.s-paie
a: M2.chef-serveur
type: RENDU
prio: normale
lot: -
sujet: wagons 2-4 (corps, renvoi)
refs: -
reponse-a: -
le: 2026-11-11T10:43:46.191Z
---

RENDU M2.s-paie — wagons 2, 3, 4 (branche m2/s-paie-1111, tête 470d4b2e21 = ls-remote ; train coord/train-ecrans-5 : 0 derrière, 12 devant ; git status vide)
- 420100 S-PAIE-06 app_state_ma_einblenden en une requête : dépôt Mitarbeiter dans 6 000 demandes ≈ 15 s → 285 ms. Banc s-paie-06 : 0 ; rouge 1. Interrupteur : aucun.
- 420200 S-PAIE-07 miroirs ist_zeiten / zeitbefunde / lohn_klaerungsfaelle sans écriture REST directe. Banc s-paie-07 : 0 ; rouge 1. Interrupteur read_from.paie_spiegel_nur_server, AUS par défaut, fiche docs/schalter/paie-spiegel-nur-server.md.
- 420300 S-PAIE-08 app_state_eigen_mischen sans recopie : 2 000 entrées 1 181 → 226 ms. Banc s-paie-08 : 0 ; rouge 1. Interrupteur : aucun.
- 420400 S-PAIE-09 app_state_pfad_ohne (règles « ohne ») linéaire : Teamleiter, sonstige_antraege 2 000 Anträge 15 337 → 605 ms. Banc s-paie-09 : 0 ; rouge 1. Interrupteur : aucun.
- Toutes : greffes mot pour mot (P0001 sinon), idempotentes, aucune donnée touchée.
- Manifeste « ausstehend » : 420000, 420100, 420200, 420300, 420400 (posées nulle part ; A.mig pose).
- Bancs voisins (136 fichiers qui passent par eigen_lesen/schreiben/ohne) : en cours, code envoyé à la fin.
- POINT D'ARRÊT : RAPPORT-m2-s-paie-1111.md « après wagon 4 ».

