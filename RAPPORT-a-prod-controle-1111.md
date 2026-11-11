# RAPPORT — A.prod — contrôle après chaque deploy (campagne 1111)

Poste (AGENTS-1111 §1) : « contrôle après chaque deploy : 3 URL même index, fumée des écrans principaux en local sur la tête prod, alerte URGENT ».
Branche : `a/prod-controle-1111` (depuis `origin/coord/train-ecrans-5` @ac82d59cc9). Fichiers : ce RAPPORT et `outils/fumee-prod.mjs`. Aucun fichier de l'app. Rien déployé, rien changé en prod ni en staging.

## 1. Relevés des 3 URL (curl de la page d'accueil seulement, HTML statique)

| Quand (UTC) | Train attendu | josan-cockpit.de | www.josan-cockpit.de | josan-app-staging…workers.dev | Même index ? |
|---|---|---|---|---|---|
| 11.11 03:48 | 29 @ac82d59cc9 | 200 · index-CWKZGTeb.js | 200 · index-CWKZGTeb.js | 200 · index-CWKZGTeb.js | OUI (= attendu) |

Méthode : `curl -sS -o <fichier> -w '%{http_code}' <url>/` puis le nom `index-*.js` lu dans le HTML. Pas de connexion, pas de navigateur, aucune API, aucune base.

## 2. La fumée locale (`outils/fumee-prod.mjs`)

- Vite de l'arbre donné sur 127.0.0.1 + Playwright ; toute requête hors 127.0.0.1 est coupée et comptée.
- Connexion de démo locale : `?dev=dispo` (les 15 profils de « Profil wählen ») et `?dev=ma` (app Mitarbeiter).
- Par profil et par taille (390×844, 820×1180, 1440×900) : « Profil wählen », l'accueil du profil, puis CHAQUE entrée du menu du profil ; côté Mitarbeiter : l'accueil et chaque onglet.
- Un écran est ROUGE s'il lève une erreur (pageerror), écrit une erreur en console, montre la barrière « Dieser Bereich konnte nicht geladen werden », ou reste blanc (texte < 40 signes).
- `node outils/fumee-prod.mjs --arbre <dossier> --json <fichier>` ; `--comparer <ref.json> <cand.json>` donne les différences (CASSÉ, APPAUVRI, DISPARU, NOUVEAU, RÉPARÉ). Sortie 0 vert, 1 rouge, 2 banc cassé.

Choix tranché seul (PROTOCOLE §5) : « écrans principaux par profil » = toutes les entrées du menu de chaque profil, par analogie avec le Wortlaut « Tout doit être vu dans l'application en profondeur » (UEBERGABE §1) ; le coût reste de quelques minutes par tête.

## 3. Résultats de la fumée

(à compléter : référence ac82d59cc9, candidate train 30 @2a8b95bc09)

## POINT D'ARRÊT

Relevé de référence fait ; fumée en cours sur les deux têtes.
