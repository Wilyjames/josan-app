# ETAT-UEBERGABE-1118 — M5.paiea39-r (quatre yeux paie), 11:51Z

1. Mon rôle : relire la paie (je ne code pas). Veille des candidats hf et des lots paie ; bancs vitest avec env -u des 4 variables VITE_SUPABASE_* ; mutations.
2. Dernier candidat relu : asm/hf-1129h-cand1 @f89a34820a, sans paie (le verdict d60d vaut). komm-1129i @cc84899dbc : sans paie.
3. Verdicts : vnh6 (m6/lohn-sakra-abrechnung-knapp-1118 @4ec0cb5e8d SÛR, mut 4/4) ; eu1t (m6/ma-sakra-rolle-knoepfe-1129h @66134ee8b6 SÛR, mut 2/3 ; 0838c6f98b = CSS seul).
4. Réserve ouverte (eu1t) : le banc ne teste pas sakraRolleKnoepfeAn(() => undefined) → false. Une clé absente est non testée.
5. Réserve ouverte (554x) : monat_liste. Le OUI du propriétaire (DECISIONS da252b28c9) couvre l'ouverture et l'export ; la clôture d'un mois passé vide n'a pas été demandée.
6. R9 PAIE 44 : 6 trous (tb8y), pris par M5 (s4cg). À faire : relire la preuve SQL de R9 AVANT son exécution (C.1 garde pg_net/http/dblink, C.2, C.3 motifs des refus, md5 large).
7. Ensuite : relire le candidat qui portera ist-schritte-recht (607878b234 + da879bc940), sakra-knapp et rolle-knoepfe. Contrôles : (a) patch-id ; (b) P54b exclu (git grep urlaub_mindest_teilzeit = 0, migration 20261117100100 absente) ; (c) fichiers paie ; bancs Berlin et UTC comparés à la base.
8. En garde : le correctif gate de C2-bulletin, à ne pas allumer avant.
9. Passe paie standard : lohn-1117, bugs947, modules lohn/zeitbefund/bestaetigung/verwaltung/abwesenheit, src/lib/__tests__, lauf4, der-monat-in-dem-man-lebt. Rouges de base : Berlin, liens et waechter ; UTC, voir la liste de main 96c9acc95a.
10. Aucun code non poussé : je n'ai pas de branche de code.
