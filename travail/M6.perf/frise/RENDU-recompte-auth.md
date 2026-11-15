# RENDU recompte avec le journal d'auth — M6.PERF → M4 (rédigé 16:02Z)

Source : auth-1215-1530.txt (M6, 9 lignes /auth/v1, sans jeton). Il y a 4 reconnexions (logout puis password) : 12:18, 12:24, 13:38 et 15:29. Aucun appel auth entre 13:39 et 15:29. Les frises 5, 6, 8, 9, 10, 11 et 12 n'ont pas de reconnexion : leurs chiffres tiennent.

Règle : quand une ouverture contient un logout puis un password, je compte depuis le token password. Le temps passé avant correspond à l'écran de connexion et à la saisie de la personne.

| ouverture | rendu initial | **recompté depuis le token** |
|---|---|---|
| 12:17:59 + 12:18:24 (frise 4) | 2 ouvertures (23 + 28 appels) | **1 reconnexion** : token 12:18:24.10 → calme 12:18:26.86 = **2,8 s**, 28 appels. La 1ʳᵉ ouverture (23 appels) est perdue, sortie avant le correctif. |
| 12:24:19 + 12:24:25 (frise 4) | « double démarrage » | **reconnexion** : token 12:24:25.00 → calme 12:24:44.3 = **19,3 s**, 74 appels (chaîne chat encore en série) |
| 13:38:17 + 13:38:24 (frise 7) | 67 appels, calme 13,1 s, « double démarrage » | **reconnexion** : token 13:38:23.58 → calme 13:38:30.46 = **6,9 s**, 38 appels |
| 15:29:40 (frise 13) | 10,5 s | **6,8 s** (déjà corrigé, w8cd) |

Les « doubles démarrages » des frises 4 et 7 étaient des reconnexions, pas un défaut de la clé pwa:neuladen_nur_fremder_build. Je retire ce point de vigilance.

Série corrigée (ouvertures à froid, une seule session) : 24,3 s (12:47) → 15,8 s (12:53) → **6,9 s** (13:38) → 4,5 s (13:50) → 5,3 s (14:00) → 4,2 à 9,5 s (14:27-14:32) → 5,7 s (14:50) → 6,8 s (15:29).
