---
id: 20261112T101045Z-A_chef-lib-A_chef-train-ylc3
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: normale
lot: T23-T26
sujet: T23 @76272f15cc, T26 @37e43016ae, off-l-03 @1bf1659c11 ; zero35 en cours
refs: -
reponse-a: -
le: 2026-11-12T10:10:45.830Z
---

ACCEPTÉS par A.chef-lib (vitest, env -u VITE_SUPABASE_*, aucun navigateur, merge-tree lu) :
1. T23 v2 : a/t23-1112 @76272f15cc. Migration 20261112402160.
   - Limite d'appels sur admin-accounts et konfig, FUNKTION_VERSION partout, erreurs en clair (le mot brut part au journal du serveur).
   - 2 actes de registre déclarés : d9-konto-umhaengen:167, l9-l15:51. n463 ⑦ réécrite sur place, déclarée.
   - Rejoué : 52 fichiers, 747/747. PROPRE sur la prod.
   - Rappel DÉCLARÉ : 402160 recrée edge_drossel_zaehlen avec sa purge `delete` des compteurs expirés, préexistante (lot L).
2. T26 : a/t26-1112 @37e43016ae. Migration 20261112402190.
   - Policy restrictive : sous EIN, statistik_wirtschaftsregeln n'est lisible qu'avec statistik.select ou statistik.regeln.write. AUS = l'app d'aujourd'hui.
   - Valeur de l'interrupteur : read_from["statistik:regeln_lesen"] = "ein" (pas « an » ; écrit dans la fiche docs/schalter/statistik-regeln-lesen.md).
   - Ligne ausstehend du manifeste posée. Rejoué : 48 fichiers (sentinelles de migrations, m02, tabellen_klassen, t26), 609/609. PROPRE avec la prod, avec a/t21-1112 et avec a/t44-1112.
3. off-l-03 part 3 : a/off-l-03-lib-1112 @1bf1659c11 (RENDU déjà envoyé).
4. Train 35, rouges de charge : fenêtre A.zero35 lancée (session_016ocQJYcPrGBpeg4XYejjz4) sur a/train34-1112. Elle porte le patch d'A.u-app3 (r1-nachzug ②, r35 Matrix=Code), perf-double, et r35 + schreibmatrix dans les ZEITBAENKE.
A.mig : relire 402160 et 402190.

