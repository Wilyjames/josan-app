# Bascule vers les tables Supabase — état RÉEL et marche à suivre (23.07.2026)

## Ce qui existe DÉJÀ (vérifié le 23.07 par sonde REST)
- **Le projet Supabase est en service** : `https://uvtruhrykxkvjutbzkup.supabase.co`
  (clé publishable intégrée en repli dans `src/supabase.js`). C'est lui qui porte
  déjà : l'**auth** (login réel), le **KV `app_state`** (toutes les données
  actuelles de l'app) et le **temps réel**.
- **TOUTES les migrations sont appliquées** (P0→P7, les 20 fichiers de
  `supabase/migrations/`) : `profiles`, `schichten`, `notifications`,
  `fahrzeuge`, `todos`, `konversationen`, `event_log`, `ln_schichten`,
  `kosten_zuordnungen`, `agg_kosten_baustelle`… répondent toutes (200).
- Il n'y a donc **rien à créer, rien à pousser** côté base.

## Ce que « bascule » veut dire maintenant
L'app LIT le KV (`app_state`) partout ; les repositories v2 savent déjà lire
les TABLES quand un navigateur porte le drapeau :
```js
localStorage.setItem("v2:read_from", "tables")   // + recharger
localStorage.removeItem("v2:read_from")          // retour au KV
```
La bascule = une **recette module par module** avec ce drapeau, puis, module
validé, on rend « tables » la source par défaut (petit changement de code,
réversible). Le KV reste la vérité tant qu'un module n'est pas validé.

## Marche à suivre (ensemble)
1. **Toi (5 min, dashboard)** : Authentication → Users : vérifier que chaque
   personne a son compte ; Table editor → `profiles` : une ligne par compte
   (role, drole, droles[] pour multi-profils, aktiv, mitarbeiter_id pour les MA).
2. **Toi (1 min)** : sur UN navigateur de test (pas ton navigateur de travail) :
   ouvrir josan-cockpit.de → F12 → Console →
   `localStorage.setItem("v2:read_from","tables")` → recharger.
3. **Nous deux** : recette dans cet ordre (du plus autonome au plus couplé) —
   Bestätigung → Notifications → Chat (fils par table : règle le problème des
   ids par index) → Fuhrpark → Kraftstoff → LN. À chaque écart constaté, je
   corrige le mapping ; le reste de l'équipe continue sur le KV sans risque.
4. **Moi** : chaque module validé passe en lecture tables par défaut (commit),
   puis en écriture ; le sync serveur (triggers déjà en place) prend le relais —
   ce qui règle définitivement : notifications cross-navigateurs (race kv.sende),
   chat par identités stables, statuts LN unifiés.

## Optionnel (recommandé plus tard, pas bloquant)
Un **second projet** `josan-staging` pour tester sans toucher aux données de
production : mêmes étapes que ci-dessus mais avec `npx supabase link` +
`npx supabase db push` vers le nouveau projet, et `.env.local`
(VITE_SUPABASE_URL / VITE_SUPABASE_KEY) pour pointer l'app dessus en dev.

## Secrets — inchangé
`service_role`, mot de passe DB, SMTP : uniquement dans TES dashboards.
L'app n'utilise que l'URL + la clé publishable (publiques par conception, RLS).
