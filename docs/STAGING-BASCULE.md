# Bascule KV → tables Supabase — état au 24.07.2026

## Où on en est

| Domaine | Lecture | Remarque |
|---|---|---|
| **notifications** | ✅ **tables** (équipe) | Ne dépend d'aucun rôle (`empfaenger_id = auth.uid()`) |
| **chat** | ✅ **tables** (équipe) | Ne dépend d'aucun rôle (participants) ; repli KV par fil |
| **planung** | ⏸ kv | Prêt et validé à l'écran — **bloqué par le hook JWT** |
| **kraftstoff** | ⏸ kv | Idem + lecture tables encore partielle (voir « Limites ») |

**Migration des données : terminée.** 65 Mitarbeiter, 42 véhicules, le planning,
30 notifications (avec leur état lu/non-lu) et les documents Fuhrpark sont dans
les tables. Aucun fil de chat à migrer (aucun n'existait). Le backfill est
**idempotent** : le relancer ne crée jamais de doublon.

## Le dernier verrou : le hook JWT

Les RLS de `planung` et `kraftstoff` passent par `authorize()`, qui lit le claim
`user_role` du jeton. Ce claim est posé par `custom_access_token_hook` — **à
activer une seule fois dans le dashboard** :

> Authentication → Hooks → « Customize Access Token (JWT) Claims »
> → `public.custom_access_token_hook` → Enable

Puis déconnexion/reconnexion (le jeton se régénère à ce moment-là).

⚠️ **Ne PAS tenter `supabase config push`** pour l'activer : il n'existe ni
`config pull` ni dry-run, et sans `config.toml` local le CLI pousserait des
valeurs par défaut qui écraseraient le SMTP Brevo, les URLs de redirection et
les réglages de session — plus personne ne pourrait se connecter.

Sans ce hook, `profiles.rolle` (posé pour les 11 comptes, migration P9c) reste
inerte et ces deux domaines renverraient des **listes vides**.

## Outils (System-Health, profil Administrator)

- **🔁 Tables aus KV befüllen** — backfill, 5 phases, idempotent.
- **🩺 Bereitschaft prüfen** — comptes sans rôle v2, Mitarbeiter non reliés,
  présence du claim dans le jeton, et **verdict par domaine**. Le verdict croise
  données ET jeton : il ne peut pas afficher un vert trompeur.
- **🎚 Lese-Umschalter (Team)** — bascule `app_config.read_from` par domaine
  pour toute l'équipe, sans redéploiement. Retour sur `kv` = rollback immédiat.
- **🔎/✅ v2-Rollen** — attribue `profiles.rolle` depuis les rôles v1.

Recette locale sur un seul navigateur (n'affecte personne d'autre) :
```js
localStorage.setItem("v2:read_from", "tables")   // puis recharger
localStorage.removeItem("v2:read_from")          // retour au KV
```

## Pourquoi c'est réversible

Même après bascule, **le KV continue d'être écrit** (miroir inverse) : la cloche
écrit KV + table, le chat écrit le fil KV en plus, `planung` ré-écrit la semaine
dans le KV. Un retour sur `kv` ne perd donc rien. Kill-switch global des
miroirs : `localStorage.setItem("v2:write_to","kv")`.

## Limites connues (à traiter plus tard)

- **`kraftstoff` n'est que partiellement câblé** : seul `fahrzeuge()` lit les
  tables ; `uebersicht()` et `leitstand()` renvoient encore le KV. Le basculer
  n'aura donc presque aucun effet visible tant que ces lectures ne sont pas
  écrites.
- Même situation pour `bestaetigung.list`, `ln`, `material`, `verwaltung`,
  `lohn`, `statistik`, `koordination`, `notation`, `antraege` : ils
  **double-écrivent** déjà dans les tables, mais lisent toujours le KV.
- `todos` et les **notes Mitarbeiter** ne sont pas backfillés (correspondances
  non fiables : `droles` ≠ enum `rolle`, note manuelle ≠ deltas de
  `zuverlaessigkeit`).
- Les fichiers (Tankbelege, photos, signatures) restent référencés par id KV —
  pas encore de bascule vers Storage.

## Secrets — inchangé

`service_role`, mot de passe DB, SMTP : uniquement dans les dashboards de
le propriétaire. L'app n'utilise que l'URL + la clé publishable (publiques par
conception, protégées par la RLS).
