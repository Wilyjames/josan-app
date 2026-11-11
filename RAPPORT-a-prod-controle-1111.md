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

## 3. Résultats de la fumée (premier passage, 11.11 03:57–04:09Z, les deux têtes EN PARALLÈLE)

| Tête | Relevés | Écrans blancs | pageerror | Erreurs console | Barrière d'erreur réelle | Hôtes externes demandés |
|---|---|---|---|---|---|---|
| référence ac82d59cc9 (arbre de la branche, mêmes fichiers d'app) | 1309 (15 profils sur 16) | 0 | 0 | 0 de l'app | 0 | aucun |
| candidate train 30 @2a8b95bc09 | 1513 (16 profils) | 0 | 0 | 0 | 0 | aucun |

- **Aucun écran cassé vu sur la candidate.** Pas d'URGENT.
- Référence, profil master : NON relevé (3 « démarrage » rouges). Cause : MON banc — deux vite en parallèle sur le même `node_modules/.vite` → 504 « Outdated Optimize Dep ». Pas une faute de l'app. Les 15 autres profils sont verts.
- Les 65 « barrière » de la candidate et les 3 de la référence (qm · diagnose) étaient un FAUX rouge de mon détecteur : la phrase « Dieser Bereich konnte nicht geladen werden. (HTTP 400) » est (a) sur la candidate, le toast d'avertissement des comptes sans serveur sur Stammdaten (master, chefin, verwaltung), qui reste quelques secondes et se retrouvait sur les écrans suivants ; (b) le texte ordinaire de l'écran Diagnose (admin-accounts, HTTP 400). C'est le refus local du harnais de démo (aucune session, `lib/demoWeltNetz.js`).
- **Seule différence établie entre les deux têtes** : ce toast dit maintenant la phrase de la maison au lieu de la phrase anglaise de supabase-js (P070-04, `src/lib/kontenFehler.js:116`). Voulu.
- Menus : hors master (non relevé en référence), aucune entrée de menu disparue ni ajoutée, dans aucun profil.
- **Non confirmé, à rejouer** : 10 relevés isolés où le texte de l'écran est bien plus court sur la candidate (chacun à UNE seule taille, les deux autres tailles normales) : einsatzleiter·820·assistent, unterkunft·820·showroom, fahrgemeinschaft·390·showroom, lohn·1440·postfach, lnb·1440·postfach, lnb·1440·datencenter, lnb·820·ln, fuhrpark·1440·showroom, material·390·postfach, material·390·showroom. Lecture la plus probable : relevé pris avant la fin du chargement (deux fumées en parallèle sur 4 cœurs) ; pas prouvé.
- Détecteur corrigé depuis (commit suivant) : la barrière se reconnaît à son bloc `.hint` + bouton « Neu laden » ; les toasts d'avertissement sont notés à part (`avis`) et comparés.
- Constat annexe (identique sur la référence, pas une régression) : app Mitarbeiter en 1440, après l'onglet Team, les onglets de la barre latérale sont « hors de l'écran » pour un clic Playwright ; le banc repasse par l'accueil.

## Écart avoué
Le commit 4067b5e347 (poussé avant la consigne du chef) porte une ligne Co-Authored-By. Non réécrit (aucun force-push). Les suivants n'en portent pas.

## POINT D'ARRÊT (11.11 ~08:40Z, relève demandée par A.chef-train)

Fait : relevé de référence des 3 URL (§1) ; script de fumée ; premier passage sur les deux têtes (§3).
Interrompu : le second passage (têtes l'une APRÈS l'autre, détecteur corrigé), coupé par l'arrêt du compte puis arrêté à la relève — aucun résultat.
Reste, pour la session qui reprend :
1. Rejouer, l'une après l'autre (jamais deux vite en parallèle sur le même node_modules) :
   `node outils/fumee-prod.mjs --arbre <arbre ac82d59cc9> --json ref.json` puis `--arbre <worktree 2a8b95bc09, node_modules en lien> --json cand.json`, puis `--comparer ref.json cand.json` (≈ 12 min par tête). Vérifier le profil master en référence et les 10 relevés « non confirmés ».
2. Rendre le comparatif à A.chef-train ; écran cassé sur la candidate = URGENT.
3. À chaque « TRAIN n en prod @<tête> » : curl des 3 URL (200, même index-*.js), ligne dans le tableau du §1, fumée sur la nouvelle tête, rendu.
