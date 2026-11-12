# Auth : liste des adresses de retour (uri_allow_list), défaut 4

M1.ba-01, 12.11.2026, sur l'ordre du propriétaire (A …2d8a). **Préparé sans lire la prod.** C'est A qui lit et qui pose.

## Ce que l'app envoie vraiment comme adresse de retour

| Où | Appel | Adresse de retour |
|---|---|---|
| `src/AuthGate.jsx:961` | `resetPasswordForEmail` (mot de passe oublié) | `window.location.origin` |
| `src/legacy/App.jsx:17817` | `admin-accounts` invite (Dispo) | `location.origin` |
| `src/legacy/App.jsx:18754` | `admin-accounts` invite (Mitarbeiter) | `location.origin` |
| `src/legacy/App.jsx:18799` | `admin-accounts` reinvite | `location.origin` |
| `src/legacy/App.jsx:18865-18866` | invite / reinvite en série | `location.origin` |

- Toutes les adresses sont des **origines nues** : pas de chemin, pas de barre finale. Aucun appel n'utilise `emailRedirectTo` (pas de signUp ni d'OTP par courriel).
- Côté serveur, `admin-accounts` (AUS-05, `ruecksprungErlaubt`) n'accepte qu'une origine de la liste CORS `CORS_URSPRUENGE`, ou une adresse sous une telle origine.
- Le banc `src/__tests__/m1-ba01-edge-version/redirect-ursprung.test.js` garde ce constat vrai : un appel avec un autre retour (un chemin, une adresse fixe) le fait échouer.

## Liste EXACTE à poser

### Projet PRODUCTION (josan-cockpit.de, routes de `wrangler.jsonc`)
- **Site URL** : `https://josan-cockpit.de`
- **uri_allow_list**, 4 entrées :
  - `https://josan-cockpit.de`
  - `https://josan-cockpit.de/**`
  - `https://www.josan-cockpit.de`
  - `https://www.josan-cockpit.de/**`
- La forme nue et la forme `/**` vont ensemble : l'app envoie l'origine sans barre, et un lien de courriel peut revenir avec `/`, `#…` ou `?…`.

### Projet STAGING (le Worker `josan-app-staging`, `workers_dev: true`)
- Le staging parle à son PROPRE projet Supabase : `src/supabase.js` choisit le projet selon le nom d'hôte. Cette adresse ne va donc PAS dans la liste de la production, mais dans celle du projet staging :
  - `https://josan-app-staging.josan-cockpit.workers.dev`
  - `https://josan-app-staging.josan-cockpit.workers.dev/**`

### À ne PAS ajouter (décision d'A)
- `http://localhost:*` et `http://127.0.0.1:*` : le développement local ne doit pas pouvoir recevoir un lien de prod.
- `capacitor://localhost` et `https://localhost` (la coque iOS) : dans la coque, `location.origin` vaut `capacitor://localhost`. Un lien de courriel s'ouvre dans Safari et ne peut pas y revenir. Hors liste, Supabase renvoie vers la Site URL, ce qui est le comportement voulu.
  - **Question pour A :** voulez-vous plutôt que l'app envoie `https://josan-cockpit.de` quand elle tourne dans la coque ? Ce serait une correction de l'app, pas de la liste.

## Commande de LECTURE pour A (Management API, sans rien écrire)
```sh
# PROJECT_REF = la référence du projet de prod ; SUPABASE_ACCESS_TOKEN = jeton personnel d'A (jamais dans un commit ni un message)
curl -sS -H "Authorization: Bearer $SUPABASE_ACCESS_TOKEN" \
  "https://api.supabase.com/v1/projects/$PROJECT_REF/config/auth" \
  | jq '{site_url, uri_allow_list}'
```
- `uri_allow_list` est UNE chaîne, avec les entrées séparées par des virgules.
- Comparer cette chaîne à la liste ci-dessus : `www` doit y être, avec et sans `/**`.

## Écriture (seulement si A décide de corriger)
```sh
curl -sS -X PATCH -H "Authorization: Bearer $SUPABASE_ACCESS_TOKEN" -H "Content-Type: application/json" \
  "https://api.supabase.com/v1/projects/$PROJECT_REF/config/auth" \
  -d '{"uri_allow_list":"https://josan-cockpit.de,https://josan-cockpit.de/**,https://www.josan-cockpit.de,https://www.josan-cockpit.de/**"}'
```
- Le PATCH **remplace** toute la liste. Relire d'abord, et ne garder une entrée de plus que si elle est justifiée.
- Relire ensuite avec la commande de lecture.
- Essai : « Passwort vergessen » depuis `https://www.josan-cockpit.de` ; le lien du courriel doit revenir sur `www`.
