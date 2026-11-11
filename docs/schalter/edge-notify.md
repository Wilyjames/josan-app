# Fiche de retour arrière — fonction edge `notify` (dite « v10 »)

Écrite par A.edge le 11.11.2026. Le geste (staging ou prod) est fait par A seul (PROTOCOLE §1, §7).
Aucune valeur de secret dans cette fiche ; `sql-mondes.mjs` n'est ni lu ni cité.

## Ce qui part
| | commit | blob `index.ts` | octets | marque unique |
|---|---|---|---|---|
| candidate (« v10 ») | `a759d57248` (EDGE-2, 10.11) — identique à de4da92466 (train 28), ac82d59cc9 (train 29), 2a8b95bc09 (train 30) | `493243ae21` | 29 242 | `notify_ma_teilnehmer` |
| version d'avant (« v9 ») | `42fd2922ed` (fusion train 25, 07.11 ; même corps que `a759d57248^`) | `50a3e4167f` | 28 553 | marque absente |

Le seul changement : quand un Mitarbeiter adresse un avis à un collègue, ses interlocuteurs sont comptés par la RPC `notify_ma_teilnehmer` (migration 20261110110400, dans le manifeste prod) au lieu de deux lectures tronquées à 1 000 / 10 000 lignes. Si la RPC rend une erreur, la fonction reprend les deux anciennes lectures.

Les numéros v10 / v9 sont des compteurs du projet STAGING ; le compteur de prod et le corps servi en prod ne sont pas dans git. La ligne `AVANT` du déploiement prod est la référence du retour.

## Avant le geste (à noter dans le journal du geste)
1. `git hash-object supabase/functions/notify/index.ts` dans l'arbre que l'outil lit → doit commencer par `493243ae21`.
2. Ligne `AVANT  notify @ production : v<n> du <date> verify_jwt=<…>` : la recopier.
3. Donner la porte JWT explicitement, égale à celle d'`AVANT` (sans drapeau l'outil reprend l'existant ; si sa lecture `AVANT` échoue, il prend `true`).

## Symptômes qui déclenchent le retour
- Un avis d'un Mitarbeiter à un collègue avec qui il a un fil (chat) reçoit 403 là où il passait ; ou un avis à un collègue SANS fil commun passe (il doit recevoir 403).
- Les avis de la Disposition (`ma:*`, `ma:<id>`, `rolle:<…>`, `konto:<uuid>`) répondent 5xx ou n'écrivent plus de cloche (`n` = 0 alors qu'il y a des destinataires).
- Les rappels planifiés du Dispo-Team (`sichtbarAb`) ne s'écrivent plus.
- `zurueckziehen` ne retire plus rien, ou retire la cloche d'autrui pour un compte sans droit.
- Journal de la fonction : « boot error », ou erreur à chaque appel de `notify_ma_teilnehmer` (dans ce cas le repli tient : c'est un signal, pas une panne) ; temps de réponse qui dépasse nettement celui d'avant.
- L'outil dit `→ la version n'a pas bouge` ou `→ DEPLOYEE, mais la porte JWT relue … n'est pas celle demandee`.

## Commande de retour
L'outil lit `C:/Users/wilfr/josan-app/supabase/functions/<slug>/index.ts` (chemin en dur ; sous Linux : relatif au dossier courant). On redéploie le fichier d'avant ; le compteur MONTE.

```
R=<dossier de travail vide>          # jamais dans le dépôt
D=<racine du dépôt>
git -C "$D" worktree add --detach "${R:?}/retour-notify" 42fd2922ed
git -C "${R:?}/retour-notify" hash-object supabase/functions/notify/index.ts   # → 50a3e4167f…
mkdir -p "${R:?}/lien-notify/C:/Users/wilfr" && ln -s "${R:?}/retour-notify" "${R:?}/lien-notify/C:/Users/wilfr/josan-app"
cd "${R:?}/lien-notify" && node "$D/scripts/v10/balayage/rz-fonction-deployer.mjs" production notify <--verify-jwt|--no-verify-jwt de la ligne AVANT>
```
Sous Windows (poste de Wilfrid) : `git show 42fd2922ed:supabase/functions/notify/index.ts > supabase/functions/notify/index.ts`, la même commande `node … production notify <drapeau>`, puis `git checkout -- supabase/functions/notify/index.ts`.

Si la lecture de prod avant le geste montre un autre corps que `50a3e4167f` (RAPPORT-a-edge-1111.md §2.6), le commit du retour est celui de CE corps.

Staging d'abord, toujours : la même commande avec `staging`.

## Contrôle après le retour
1. L'outil : `APRES  notify @ production : v<n+2> … verify_jwt=<celui d'AVANT>` et `→ DEPLOYEE`, code 0.
2. `node scripts/v10/balayage/rz-fonction-lire.mjs production notify "notify_ma_teilnehmer"` → `ABSENT` (après le déploiement de la candidate : `TROUVE`).
3. `node scripts/v10/balayage/rz-fonctions-etat.mjs production` → `notify` `ACTIVE`, date du retour.
4. Les symptômes ci-dessus ont disparu.

## Effet du retour
Le défaut EDGE-2 revient (un Mitarbeiter qui a beaucoup écrit peut recevoir 403 sur un avis légitime). La migration 20261110110400 RESTE posée (on ne la défait pas : la RPC est réservée à `service_role`, elle ne gêne pas l'ancienne version, qui ne l'appelle pas). Aucune donnée n'est touchée.
