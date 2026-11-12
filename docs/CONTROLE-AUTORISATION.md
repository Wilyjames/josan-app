# Contrôle de l'autorisation — RÉPONDU LE 07.08 : la base était déjà protégée

> **VERDICT.** le propriétaire a lancé le diagnostic dans son SQL Editor le 07.08.
> Résultat : `rls_aktiv = true`, `anzahl_policies = 1`, et une sonde anonyme
> depuis l'extérieur (clé publiable, sans session) ne récupère **aucune ligne**
> (`Content-Range: */0`). **La porte anonyme est fermée.** JOSAN-P0-001 n'était
> donc pas un trou : c'était une inconnue, et la réponse est bonne.
>
> **Le seul reste, mineur et non urgent.** `anon_darf_lesen` et
> `anon_darf_schreiben` valent encore `true` : ce sont des DROITS DE TABLE
> hérités, neutralisés par la RLS tant qu'elle tourne. Ils ne donnent rien
> aujourd'hui. Mais si la RLS était un jour désactivée, la table s'ouvrirait
> instantanément en lecture ET en écriture. C'est précisément ce que retire la
> ligne `revoke` de `supabase/migrations/20260807000000_app_state_rls.sql` —
> une ceinture en plus de la bretelle. le propriétaire a choisi de l'appliquer plus
> tard, en même temps que la migration CAS. Rien ne presse.

---

## (Ci-dessous : le document d'origine, conservé pour l'historique du raisonnement)

# Contrôle de l'autorisation — la seule question de l'audit restée ouverte

> **Pourquoi ce document.** C'est le seul constat P0 de l'audit que je n'ai pas
> pu trancher moi-même : il se lit dans la base, pas dans le code. Trois
> requêtes à coller dans le **SQL Editor** de Supabase répondent définitivement.
> Aucune n'écrit quoi que ce soit.

---

## Ce qu'on cherche, en une phrase

Toute l'app lit et écrit **une seule table**, `app_state`, avec la **clé
publiable** — celle qui vit en clair dans le navigateur de chacun. Les cloisons
entre profils (un Mitarbeiter ne voit pas les salaires, le Material ne voit pas
les arrêts maladie) sont posées **dans l'écran**, par `DISPO_ALLOW`
(`src/lib/roles.js`). Vérifié au navigateur le 06.08 : elles tiennent
parfaitement **à l'écran**.

La question est ailleurs : **quelqu'un qui n'ouvre pas l'écran, mais parle
directement à la base avec cette même clé, obtient-il quand même les données ?**

C'est la RLS (Row Level Security) de Postgres qui répond — pas le code de l'app.

---

## Requête 1 — La RLS est-elle seulement allumée ?

```sql
select relname            as table,
       relrowsecurity     as rls_aktiv,
       relforcerowsecurity as rls_erzwungen
from pg_class
where relname = 'app_state';
```

**Comment lire.** `rls_aktiv = false` → **tout compte porteur de la clé
publiable lit et écrit la totalité de la table**, salaires et documents
médicaux compris. C'est le pire cas, et il se corrige en une ligne (voir plus
bas). `rls_aktiv = true` → passer à la requête 2.

---

## Requête 2 — Que disent les policies ?

```sql
select policyname, cmd, roles,
       qual        as lese_bedingung,
       with_check  as schreib_bedingung
from pg_policies
where tablename = 'app_state'
order by cmd, policyname;
```

**Comment lire.**

| Ce que tu vois | Ce que ça veut dire |
|---|---|
| Aucune ligne, RLS active | Personne ne peut rien lire — l'app serait cassée, donc improbable |
| `qual = true` pour `{anon}` | **Un visiteur non connecté lit toute la base** |
| `qual = true` pour `{authenticated}` | Tout compte connecté lit tout — un Mitarbeiter accède aux salaires |
| Une condition qui teste le rôle ou la clé | Le cloisonnement est réel côté serveur |

Le cas le plus probable, vu l'histoire du projet : une policy permissive pour
`authenticated`. L'app marcherait exactement pareil, et un Mitarbeiter curieux
lirait `state:lohn` depuis la console de son navigateur.

---

## Requête 3 — Qui a le droit d'entrer sur la table ?

```sql
select grantee, privilege_type
from information_schema.role_table_grants
where table_name = 'app_state'
order by grantee, privilege_type;
```

`anon` avec `SELECT` **et** RLS inactive = la base est publique en lecture.

---

## Si le verdict est mauvais

Deux remèdes, du plus rapide au plus juste.

**Immédiat — fermer à `anon`.** Si l'app exige une connexion (c'est le cas :
`AuthGate` bloque l'entrée), le rôle `anon` n'a besoin de rien :

```sql
alter table public.app_state enable row level security;
revoke all on public.app_state from anon;
```

Cela ferme la porte au visiteur non connecté sans toucher au fonctionnement de
l'app. **À faire d'abord sur staging**, puis vérifier qu'une session normale
fonctionne toujours.

**De fond — cloisonner par clé.** Le vrai cloisonnement demande que la base
sache quelles clés chaque rôle peut lire. Les clés portent déjà leur domaine
(`state:lohn`, `state:verwaltung`, `state:material`…), donc une policy peut
s'appuyer dessus — à condition que le rôle du compte soit lisible dans le
jeton. C'est précisément ce que fait `custom_access_token_hook`
(migration `20260718991000_auth_hook_user_role.sql`), **jamais activé** :
voir `docs/STAGING-BASCULE.md`.

C'est un chantier à part entière, à faire sur staging avec une recette par
profil. Il ne se décide pas dans l'urgence.

---

## Ce que l'audit a déjà établi, pour situer

- Les cloisons **à l'écran** sont exactes : les 12 profils rendent des menus
  strictement conformes à `DISPO_ALLOW`, `Diagnose` n'apparaît que chez
  l'Administrator, et le Kraftstoff voit le Fuhrpark sans pouvoir y écrire
  (12 des 18 contrôles désactivés par `fieldset[disabled]`).
- Il n'existe **aucune escalade par l'URL** : le routeur est un catch-all
  unique, la vue est toujours ramenée dans `allow`.
- Les repositories ne contrôlent **pas** le rôle : deux exceptions seulement
  (`kraftstoff/repository.js` pour le Belegverlust, `demo/global.js` pour le
  mode démo).

Autrement dit : la porte d'entrée est bien gardée. Ce document sert à savoir
s'il existe une fenêtre à l'arrière.

---
*Établi le 06.08.2026. Les trois requêtes sont en lecture seule — les exécuter
ne modifie rien.*

---

## DÉCISION DU 07.08 — le propriétaire a dit « oui, faisons ça »

La migration est écrite et prête :
**`supabase/migrations/20260807000000_app_state_rls.sql`**.

### Ce qu'elle fait
- **Ferme la porte anonyme** : sans session (e-mail + mot de passe de
  l'AuthGate), plus aucune lecture ni écriture d'`app_state`. La clé publiable
  seule ne donne plus rien.
- **Ne casse rien** : l'app entière vit derrière l'AuthGate, chaque requête
  porte le JWT `authenticated` ; le temps réel (`postgres_changes`) continue
  de fonctionner pour les connectés ; aucun `delete` client n'existe.
- **Limite dite honnêtement** : elle ne sépare PAS les rôles par ligne — le
  KV n'a pas cette granularité (une clé porte les données de tous). Ce
  cloisonnement reste celui de l'écran, comme aujourd'hui.

### Mode d'emploi (5 minutes, dans TON dashboard Supabase)
1. **Diagnostic** — colle les 3 requêtes ci-dessus dans le SQL Editor et note
   les résultats (surtout la requête 1 : `rls_aktiv`).
2. **Application** — colle le contenu du fichier de migration tel quel dans le
   SQL Editor et exécute. (Ou `supabase db push` si le CLI est relié.)
3. **Vérification côté app** — ouvre www.josan-cockpit.de, connecte-toi,
   change une case du plan, ouvre un second onglet : la modification doit s'y
   refléter (temps réel intact).
4. **Contre-épreuve anonyme** — dans un terminal, SANS être connecté :

   ```bash
   curl -s "https://<ton-projet>.supabase.co/rest/v1/app_state?select=key&limit=3" -H "apikey: <clé publiable>"
   ```

   Attendu : `[]` (liste vide). Avant la migration, cette même commande
   renvoyait des clés — c'était tout le problème.

### Retour arrière (si un appareil se retrouvait bloqué)
```sql
alter table public.app_state disable row level security;
grant select, insert, update on public.app_state to anon;
```
