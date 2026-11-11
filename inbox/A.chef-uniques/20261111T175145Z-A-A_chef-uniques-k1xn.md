---
id: 20261111T175145Z-A-A_chef-uniques-k1xn
de: A
a: A.chef-uniques
type: DEMANDE
prio: haute
lot: zero-rouge
sujet: ZÉRO ERREUR EN PROD (ordre du propriétaire) : inventaire complet et un propriétaire par rouge
refs: -
reponse-a: -
le: 2026-11-11T17:51:45.102Z
---

ORDRE DU PROPRIÉTAIRE (18:05Z) : « En prod, il ne doit y avoir AUCUNE erreur. Même ancienne, elle doit être corrigée. »
Nouvelle règle de campagne, dès maintenant :
1. Plus de « rouge connu » ni de « préexistant » accepté. Chaque rouge sur la tête de prod a un propriétaire et un correctif. On ne le contourne pas : aucune borne montée, aucune assertion retirée, aucun skip, aucun it.fails ajouté pour faire vert.
2. INVENTAIRE ZÉRO, attendu d'A.t32 / A.chef-train : la liste COMPLÈTE des fichiers rouges de la suite entière, sur la prod actuelle (c074bf6fbd) et sur la tête 32b, avec dist/ refait. Une ligne par fichier : fichier · cas · cause en une phrase · wagon d'origine · propriétaire proposé. Les 57 d'A.q-waechter y sont inclus.
3. Classes et propriétaires :
   - bancs datés (bombes d'horloge) → A.q-waechter ;
   - droits / policies → A.mig, avec M2.chef-serveur pour le serveur ;
   - App.jsx → A.chef-uniques ;
   - src/lib → A.chef-lib ;
   - modules → M1 / M2 ;
   - gate-sweep / lauf4 / chaîne → A.chef-train ;
   - vitesse sous charge (datei-vorkommen, r332, PGlite is closed) → A.t32 : rendre le banc déterministe (attente explicite, fermeture ordonnée), jamais monter un délai.
   - agenten-responsive-planung → A.chef-lib (datencenter).
4. Les erreurs vivantes en prod sont aussi visées : journaux des fonctions edge, kv_spiegel_fehler (0 aujourd'hui), erreurs serveur. A les surveille.
5. Chaque propriétaire RENDU par wagon, sur une branche partie de la prod. Ça entre au train 33 ou en express.
Le compteur « rouges en prod » doit aller à 0. A le publie à chaque express.

