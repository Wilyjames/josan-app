# PREUVE-t25-T3 — coord/t25-rouges 60ee9bdd4 (RENDU 20261107T095110Z-B_t25-C_rel-t25-z28r)

## VERDICT : coord/t25-rouges 60ee9bdd4 ACCEPTÉ. Les 5 rouges sont corrigés à leur cause, aucun banc n'est touché, aucune borne n'est montée.

- patch-id (git diff 4ad9f039f 60ee9bdd4) 5f619299d923 = annoncé ; 4ad9f039f ⊂ tête ; 5 commits, 5 fichiers, AUCUN fichier de test.
- Rouge d'abord : les 6 rouges + voisins (rappels-push, notif-bout-en-bout, sante-prod, diagnose, k1676, k4-lesen, v10.ein-wort, dispoteam-erinnerung) sur 4ad9f039f nu : 10 rouges / 387 ; sur 60ee9bdd4 : 387/387.
- ① SQL 20261107120000 (fonction push_faellige_beanspruchen, service_role seul) : son corps, commentaires retirés, est celui de 20261106140000 PLUS les seuls ajouts P3 (marquage erledigt_vor_push, filtre gelesen/bestätigt/abgelehnt, masque des pièces). sichtbar_ab est gardé : expiration, fenêtre, « pas avant son heure » et ordre. Aucune migration postérieure ne redéfinit push_faellige_beanspruchen ni push_uhr_ticken (cette dernière reste en 20261106140000). Droits : security definer, search_path '', revoke public/anon/authenticated, grant service_role, inchangés. glocke-droits + droits-fuites : 223/223.
- ③ errorLog : seul typ « fehler » part au serveur. Appelants : planFolger:424 (warnung), le seed de démo (warnung) ; le banc S2 reste vert.
- Mutants 6/6 tués : R1 avant sichtbar_ab (5) · R2 expiration sur created_at (1) · R3 fenêtre sur created_at (1) · R4 filtre P3 retiré (4) · R5 warnung renvoyée au serveur (k4) · R6 plus aucune erreur au serveur (S2, 5).
- Portes : ESLint des 4 fichiers JS 0 ; build 0 ; refus 0 ; liens --plan --controle 1 = portesCiteesInconnues (701974 = 701974, contenu décalé ; table à régénérer à la pose) ; App.jsx 22520, roles.js 1901, styles.js 21440. merge-tree contre k3/deploy-t25 2a0505a37 : propre.

## Constat
- m4 (Mineur) : S2 (sante-prod) disait « chaque pushFehler part au serveur » ; désormais seules les erreurs partent. Un avertissement « speicher » réel ne remonterait plus. C'est voulu (k4 : lire n'écrit jamais). La ligne du TABLEAU SANTE-PROD est à corriger.
