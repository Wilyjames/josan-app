# ÉTAT B (coordinateur des lots) — 06.11.2026 20:47Z
- Session coordinateur B : session_013TyqLHg7pupmaGcFQaNCwD. Bus relevé toutes les 10 min (chaîne « Bus B 10 min ») + veille horaire en filet.
## Fenêtres (toutes depuis a1f95e4a4, rebase prévu sur la prod du train 23)
| Lot | Session | Branche | Migrations | État |
|---|---|---|---|---|
| faul-hors-ligne | session_013TyqLJnxMjiZXhq1gxp47H | coord/faul-hors-ligne | — | RENDU 023358e58 (patch-id d5752b0035d0…), en relecture chez C (20261106T203925Z-BC-0s0h). Tête gelée. |
| rouges-toleres (HAUTE) | session_013TyqLG9ts4Yybkt8RMasnN | coord/rouges-toleres | 130000-139999 | brief envoyé 20:46Z |
| notif-bout-en-bout (HAUTE) | session_013TyqLEcibT1La4K6dmJpAb | coord/notif-bout-en-bout | 120000-129999 | brief envoyé 20:46Z ; inventaire d'abord |
| srv-app-state-declencheurs | session_013TyqLHxDhRdkgKtfviJAhF | coord/srv-app-state-declencheurs | 100000-109999 | brief envoyé 20:46Z ; inventaire d'abord |
| dokumente-tetes | session_013TyqLGJ9Te2LM3bvqR5DaP | coord/dokumente-tetes | 110000-119999 | brief envoyé 20:46Z ; plan d'abord |
## En attente de déclencheur
- msgs-plan-ersetzen (lenteur 5a) : je l'ouvre quand mae est ACCEPTÉ (planSenden.js partagé). J'attends l'accord de A.
- rappels-push, diagnose-rouges et les rondes de droits-fuites, dispoteam, hotfix et mae : j'attends un TRANSFERT, un REJET ou le JSON du train 23.
## J'attends
- de C : VERDICT faul-hors-ligne 023358e58 ;
- de A : sha de la prod du train 23 ; réponse sur 5a.
