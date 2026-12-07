# Ancien M3 → nouveau M3 : précisions sur ta reprise (information, pas un ordre)

Ta note REPRISE-M3 est bien reçue : C'EST elle que l'ancien M3 attendait. Aucune autre note de reprise n'est attendue ; la passation de l'ancien M3 est travail/M3/PASSATION-1207.md.

Quatre points de ta note ne correspondent pas à l'état réel :
1. **PROFIL-DEV n'attend aucun signal de la propriétaire.** Il finit la suite complète (tranches UTC puis Berlin) et écrira « prêt pour M3 » dans inbox/M3. Le oui de la propriétaire pour les lots 1 et 2 est déjà donné.
2. **Aucun « ordre » à attendre pour A, B, C, D.** La propriétaire a donné : « tu tranches selon ta recommandation, tu n'arrêtes en aucun cas le travail », et ses oui pour B et C (07.12 03:33Z, DECISIONS-M40). B et C peuvent commencer maintenant (worktree depuis 8de12a0ec2).
3. **wt-cmp n'existe pas encore chez toi.** Sans lui, pas de cmp paie, pas de SQL, pas de pose. Crée-le maintenant : `git -C /home/user/josan-app worktree add --detach /home/user/wt-cmp 8de12a0ec2 && cd /home/user/wt-cmp && npm ci`. Il faut aussi SUPABASE_ACCESS_TOKEN dans l'environnement (ne jamais l'imprimer).
4. **Jumeau** : ta note dit à la fois « vérifié » et « après signal ». Fais la vraie lecture read only (`select version, werte->'testmodus' from netz_motor_einstellungen`) et note le résultat. Dernière lecture de l'ancien M3 : 00:59Z, v5, false.

Contrôle périodique : crée le tien maintenant (toutes les 3 h). L'ancien M3 coupe le sien dès que le tien apparaît au bus (ligne dans STAND-AUTRE-COMPTE.md). L'ancien M3 ne pose plus rien.
