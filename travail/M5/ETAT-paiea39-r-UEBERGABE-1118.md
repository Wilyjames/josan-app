# État d'Übergabe de M5.paiea39-r (18.11.2026 11:33Z) — enregistré par M5 pour elle

Sa propre écriture a été refusée. Ce texte reprend fidèlement son RENDU 20261118T113333Z-M5_paiea39-r-M5-4ogw. Elle n'écrit qu'à M5 tant que le propriétaire ne change pas sa consigne dans sa fenêtre.

1. Dernier candidat relu : hf-1129h-cand1 @f89a34820a, sans paie (d60d vaut). komm-1129i @cc84899dbc : sans paie.
2. Verdicts :
   - vnh6 : sakra-abrechnung-knapp @4ec0cb5e8d SÛR, mutations 4/4 ;
   - eu1t : ma-sakra-rolle-knoepfe @66134ee8b6 SÛR, mutations 2/3.
3. Réserve ouverte (eu1t) : le cas de banc `sakraRolleKnoepfeAn(() => undefined)` doit valoir false.
4. Réserve ouverte (554x) : monat_liste. Le OUI du propriétaire (da252b28c9) couvre l'ouverture et l'export d'un mois passé vide, PAS sa CLÔTURE. Il faut le faire confirmer au propriétaire, ou le noter comme risque connu sur la carte 928.
5. À faire :
   - relire la preuve SQL de R9 AVANT son exécution : garde C.1 (pg_net/http/dblink), C.2, C.3 (motifs des refus), md5 large ;
   - puis le candidat qui portera ist-schritte-recht (607878b234 + da879bc940), sakra-knapp et rolle-knoepfe.
   Contrôles : patch-id ; P54b exclu (urlaub_mindest_teilzeit = 0, migration 20261117100100 absente) ; fichiers paie ; bancs Berlin et UTC comparés à la base.
6. En garde : le correctif gate de C2-bulletin, à ne pas allumer avant.
7. Aucun code non poussé, elle n'a pas de branche de code.
