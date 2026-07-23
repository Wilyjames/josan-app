# Bascule vers les tables Supabase — état RÉEL et marche à suivre (23.07.2026)

## Backfill KV → tables (Edge Function `backfill`) — état 23.07 soir
- **Phase 1 VALIDÉE** (mitarbeiter + lien profiles + baustellen/schichten/
  zuweisungen) : 65 Mitarbeiter passés ; les compteurs planning à 0 sont
  NORMAUX tant que l'Einsatzplanung est vide (Wilfrid a tout supprimé le
  23.07) — dès qu'une semaine est replanifiée, re-cliquer le bouton.
- **Phase 2 livrée** : Fuhrpark (fahrzeuge, zuordnungen — la période ouverte
  passe par `aktueller_mitarbeiter_id` + trigger serveur —, ereignisse,
  kfz-kosten) et Kraftstoff (anfragen `client_request_id='kv:<id>'`,
  transaktionen, tankbelege, konto-bewegungen marquées `[kv:<id>]`).
  Une Anfrage dont le Schicht n'existe plus devient Besonderheit avec grund
  « Migration: Schicht nicht mehr im Plan » (contrainte de cohérence).
- Le bouton System-Health lance les DEUX phases (`{phase:"alle"}`) ;
  relançable à volonté (idempotent). Déploiement de la fonction :
  `npx supabase functions deploy backfill --project-ref uvtruhrykxkvjutbzkup`.
- **Pas encore couvert (Phase 3)** : notifications, chats, todos, notes MA,
  Führerscheine/Protokolle/Fahrzeugpostfach (pas de tables dédiées — restent
  dans le KV jusqu'à une migration P9), belege « direkt » du Postfach.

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

## ✅ BASCULE ÉCRITURE FAITE (24.07) — Doppelschreiben par défaut
Depuis le commit du 24.07, **en mode équipe l'app écrit dans LES DEUX** sans
aucun drapeau :
- **planung** passe en mode `dual` par défaut : chaque sauvegarde de semaine
  écrit le KV (vérité lue) PUIS pousse baustellen/schichten/zuweisungen/
  material_bewegungen dans les tables (best-effort sérialisé par semaine,
  échecs journalisés dans `v2:planung:sync_fehler`).
- **bestaetigung, kraftstoff, ln, verwaltung, lohn, statistik, fuhrpark** :
  leurs miroirs tables (upserts par `source_key`, RPC serveur) s'exécutent à
  chaque écriture. Les RPC qui exigent encore un uuid non câblé se sautent
  proprement (warn console, jamais d'échec utilisateur).
- **La LECTURE reste 100 % KV** partout (rien ne change à l'écran) ; seule la
  recette `v2:read_from=tables` fait lire les tables, navigateur par
  navigateur.
- **Kill-switch sans redéploiement** : `localStorage.setItem("v2:write_to",
  "kv")` + rechargement coupe tous les miroirs sur CE navigateur.
- Notifications & chat gardent leur bascule TOUT-OU-RIEN par drapeau (lecture
  ET écriture) : ils ne passeront aux tables qu'à leur recette dédiée.
- Le bouton System-Health « Tables aus KV befüllen » reste le RATTRAPAGE
  (backfill idempotent) pour tout ce qui a été écrit avant le 24.07 ou pendant
  une panne du miroir.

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
