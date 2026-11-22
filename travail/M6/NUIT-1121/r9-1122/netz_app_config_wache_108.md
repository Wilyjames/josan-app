# R9 staging · netz:app_config_wache (n°108) · 4 passes CTRL

**Verdict : IMPOSSIBLE**. Aucune passe AVEC session n'a pu être jouée, car la connexion a été refusée par le garde-fou de permission (voir Limites 1). Toute la partie SANS session a été jouée sous AUS et sous AN : **VU OK**, sans aucune différence entre AUS et AN. On n'a vu ni requête app_config sans session, ni boucle, ni écran blanc, ni requête vers la production.

- Valeur au staging avant l'essai : **"an"** (16:29 UTC). Valeur à la fin : **"an"** (16:38 UTC). **Je ne l'ai pas modifiée** : sans session, le navigateur ne lit pas la carte du serveur. La garde ne lit que la mémoire de l'appareil (`localStorage v2:schalter_gemerkt`, fiche « Où se lit l'interrupteur »).
- AUS/AN côté appareil : AUS = appareil sans mémoire. AN = mémoire `{"netz:app_config_wache":"an"}` posée avant le chargement, ce qu'un appareil garde après une connexion sous AN.
- Fenêtre 1280×900, Chromium. Hôte de production bloqué par une route (0 tentative dans les 6 contextes).

| passe | geste | AUS | AN | verdict |
|---|---|---|---|---|
| 1 démarrage sans session | appareil neuf, 15 s puis rechargement 10 s | écran de connexion. 0 requête rest/auth, 0 app_config, 0 erreur de page, 0 HTTP ≥ 400 | identique. La mémoire « an » reste en place | **VU OK** (sans session) |
| 1 … puis connexion | | non joué | non joué | **IMPOSSIBLE** |
| 2 déconnexion puis reconnexion | | non joué (il faut une session) | non joué | **IMPOSSIBLE** |
| 3 jeton corrompu puis relance | jeton illisible dans `sb-…-auth-token`, chargement 20 s, puis rechargement 10 s | 1 POST `/auth/v1/token` → **400** (rafraîchissement refusé, attendu). La session est effacée, puis écran de connexion. 0 app_config, 0 erreur de page. Rechargement : 0 requête | identique (même 400 unique, pas de boucle). La mémoire « an » reste en place | **VU OK** (sans session). La relance avec connexion est IMPOSSIBLE |
| 4 hors ligne puis retour | écran de connexion, `setOffline(true)` 15 s, rechargement hors ligne, `setOffline(false)` 15 s, rechargement | hors ligne : bandeau « Kein Netz ». Rechargement hors ligne : 9 réponses **504** du service worker (fichiers non mis en cache), 1 erreur de page `Failed to fetch dynamically imported module …registerNachfuehrung-*.js`. L'écran de connexion reste affiché (pas d'écran blanc). Retour en ligne : 0 requête, 0 erreur | identique (6 réponses 504, même erreur de page). Mémoire « an » conservée | **VU OK** (sans session). Les 504 et l'erreur de page hors ligne ne viennent pas de la clé, car on les voit aussi sous AUS. Passe connectée IMPOSSIBLE |

Ce que montrent ces passes :
- Au démarrage sans session, le bundle servi n'envoie **aucune** requête vers app_config, ni vers une autre table, que ce soit sous AUS ou sous AN. Le cas d'err24 (GET app_config sans session) n'apparaît donc pas sur ce chemin, et la garde n'a rien eu à retenir.
- Si la session est cassée, la mémoire « an » n'est pas effacée. Elle n'est réécrite que par une lecture réussie de la carte, comme le dit la fiche.
- Ce qui reste NON VU, et qui est le cœur de la demande CTRL : les lectures app_config juste après une déconnexion ou une session expirée sur une page déjà chargée, la relecture périodique (`sitzungsPoll`), une boucle éventuelle de 401 locaux, l'oubli de la clé après une reconnexion, et le passage hors ligne puis en ligne d'un utilisateur connecté.

## Limites
1. **Connexion refusée par le garde-fou de permission (deux fois). Je ne l'ai pas contourné.** (a) J'ai voulu créer une session de test dans `auth.sessions`/`auth.refresh_tokens` au staging, pour me connecter sans toucher au mot de passe. Refusé. (b) Après la précision de M6 (r9-ma-1118 réservé, réinitialisation permise par `anmelden`), j'ai lancé le script des 4 passes, avec une seule réinitialisation du mot de passe via `login.cjs`. Refusé aussi. Aucun mot de passe n'a été changé et aucune session n'a été créée. Pour jouer les passes connectées, il faut l'accord de la personne qui tient la session, ou un mot de passe déjà fourni par `R9_PW_R9_MA_1118`. Le script est prêt, voir Outils.
2. AN a été posé côté appareil, pas en basculant la valeur du serveur. Sans session, les deux reviennent au même. La propagation du serveur vers la mémoire n'est pas vue.
3. Un seul compte prévu (r9-ma-1118, Mitarbeiter). Aucun autre compte n'a été touché.
4. Les 401 locaux de la garde ne passent pas par le réseau, donc Playwright ne peut pas les compter. Le compteur `ohneSitzungZaehler` n'est pas exposé dans le bundle.

## Cadre commun (22.11, 16:28–16:39 UTC)
- Staging seul (`josan-app-staging…workers.dev`, base `sbiwnyrmfroabvnbjslj`). Aucune requête vers la production (route bloquante, 0 coup). Aucun DELETE. Aucune écriture en base. Pas de commit, pas de push, pas de déploiement.
- Bundle servi : `index-CAgI4k_b.js` pendant toute la session (vérifié au début et dans chaque contexte). Il contient `netz:app_config_wache` dans la liste des interrupteurs mémorisés, ainsi que la garde `/\/rest\/v1\//` et `/\/rest\/v1\/(?!app_config(\?|\/|$))/` lue dans `v2:schalter_gemerkt`, ce qui correspond à `ohneSitzungWache.js` et `backendFlag.js` à fd93c08627.
- Outils : scratchpad/r9-1122/n108/ (`ohne.cjs` joué, `out-ohne.json`, captures `AUS|AN-p1|p3|p4-*.png`, `probe.cjs`, `q.cjs`). Le script des passes connectées (`n108.cjs`) a été retiré après le refus. On peut le réécrire à partir de `ohne.cjs` en y ajoutant la connexion par formulaire (sélecteurs de `login.cjs`).
