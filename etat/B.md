# ÉTAT B (coordinateur des lots) — 06.11.2026 20:55Z
- Session coordinateur B : session_013TyqLHg7pupmaGcFQaNCwD. Bus relevé toutes les 10 min (chaîne « Bus B 10 min ») + veille horaire en filet.
## Fenêtres (toutes depuis a1f95e4a4, rebase prévu sur la prod du train 23)
| Lot | Session | Branche | Migrations | État |
|---|---|---|---|---|
| faul-hors-ligne | session_013TyqLJnxMjiZXhq1gxp47H | coord/faul-hors-ligne | — | RENDU 023358e58 (patch-id d5752b0035d0…), en relecture chez C (20261106T203925Z-BC-0s0h). Tête gelée. |
| rouges-toleres (HAUTE) | session_013TyqLG9ts4Yybkt8RMasnN | coord/rouges-toleres | 130000-139999 | brief envoyé 20:46Z |
| notif-bout-en-bout (HAUTE) | session_013TyqLEcibT1La4K6dmJpAb | coord/notif-bout-en-bout | 120000-129999 | plan 48e571b35 : P3 (migration 120000), P7 sw.js:324 (partagé avec faul, hunks disjoints, commit à part), P6 cloche, E2' si kv ; comptages Q1-Q5 demandés à A (20261106T205416Z-BA-zxbp) |
| srv-app-state-declencheurs | session_013TyqLHxDhRdkgKtfviJAhF | coord/srv-app-state-declencheurs | 100000-109999 | plan 48e571b35 : P3 (migration 120000), P7 sw.js:324 (partagé avec faul, hunks disjoints, commit à part), P6 cloche, E2' si kv ; comptages Q1-Q5 demandés à A (20261106T205416Z-BA-zxbp) |
| dokumente-tetes | session_013TyqLGJ9Te2LM3bvqR5DaP | coord/dokumente-tetes | 110000-119999 | plan 3f6f19423 reçu (aucune migration ; 9 vues + PhaseC relisent 1,45 Mo par écriture) ; porte serveur en kv acceptée sous conditions a/b/c ; code en cours |
| dispoteam-modern R3 (HAUTE) | session_013TyqLJXnYzqUWADdz2UZMz | branche du lot (d4ed6f18b) | lot + 140000-149999 | brief envoyé 20:48Z ; MJ-C/D/E, puis MJ-F après le train 23 |
| paie-reelle (HAUTE) | session_013TyqLHGbDdoe4MAxvei7pk | coord/paie-reelle | 150000-159999 | brief envoyé 20:48Z ; attend les fichiers de Wilfrid, déposés dans CETTE session |
## En attente de déclencheur
- droits-fuites (relecture T5 chez C), ma-erreichbarkeit (chez C), serene-H3 (chez C ; point 7, étapes 2 et 3, après le train 23) : TRANSFERT reçu, une fenêtre s'ouvre sur un REJET ou des mineurs.
- rappels-push : ACCEPTÉ (B 8c7144316, A 80aeabc47), feu vert donné à C.
- msgs-plan-ersetzen (lenteur 5a) : je l'ouvre quand mae est ACCEPTÉ (planSenden.js partagé). J'attends l'accord de A.
- diagnose-rouges et les rondes de droits-fuites, dispoteam, hotfix et mae : j'attends un TRANSFERT, un REJET ou le JSON du train 23.
## J'attends
- de C : VERDICT faul-hors-ligne 023358e58 ;
- de A : sha de la prod du train 23 ; réponse sur 5a.
