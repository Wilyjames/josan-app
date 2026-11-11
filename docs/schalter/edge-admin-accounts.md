# Fiche de retour arrière — fonction edge `admin-accounts` (dite « v14 »)

Écrite par A.edge le 11.11.2026. Le geste (staging ou prod) est fait par A seul (PROTOCOLE §1, §7).
Aucune valeur de secret dans cette fiche ; `sql-mondes.mjs` n'est ni lu ni cité.

## Ce qui part
| | commit | blob `index.ts` | octets | marque unique |
|---|---|---|---|---|
| candidate (« v14 ») | `ee0333200f` (EDGE-1, 10.11) — identique à de4da92466 (train 28), ac82d59cc9 (train 29), 2a8b95bc09 (train 30) | `6b9f496e77` | 58 413 | `vorZiel\.role !==` |
| version d'avant (« v13 ») | `f18152d9a3` (admin-a5, 06.11) | `4f99d559ea` | 57 739 | marque absente |

Le seul changement : `setDroles` sur un compte dont `profiles.role` n'est pas `disposition` répond **409** `grund: "kein_dispo_konto"` au lieu d'en faire un accès Disposition.

Les numéros v14 / v13 sont des compteurs de déploiement du projet STAGING. Le projet de prod a son propre compteur : son numéro et le corps qu'il sert aujourd'hui ne sont pas dans git. La ligne `AVANT` du déploiement prod est la référence du retour.

## Avant le geste (à noter dans le journal du geste)
1. `git hash-object supabase/functions/admin-accounts/index.ts` dans l'arbre que l'outil lit → doit commencer par `6b9f496e77`.
2. Ligne `AVANT  admin-accounts @ production : v<n> du <date> verify_jwt=<…>` : la recopier. `<n>`, la date et `verify_jwt` servent au retour.
3. Donner la porte JWT explicitement (`--verify-jwt` ou `--no-verify-jwt`), égale à celle de la ligne `AVANT` lue par `rz-fonctions-etat`/un premier passage en staging. Sans drapeau, l'outil reprend l'existant ; si sa lecture `AVANT` échoue (réponse non 200), il prend `true`.

## Symptômes qui déclenchent le retour
- Écran Verwaltung › Konten / Mein Konto › Team & Rollen : la liste ne charge plus (POST `admin-accounts` ≠ 200 pour `list`), pour un Administrator ou une Geschäftsführung.
- « ✎ Rollen » sur un compte **Disposition** existant répond 409 `kein_dispo_konto` ou 5xx (le 409 n'est attendu QUE sur un compte Mitarbeiter).
- `invite`, `reinvite`, `resetPassword`, `setActive`, `kontoUmhaengen` répondent 5xx là où ils répondaient 200 avant.
- Journal de la fonction : erreurs de démarrage (« boot error », import esm.sh), ou `admin-accounts: Spur fehlgeschlagen` à chaque écriture.
- L'outil dit `→ la version n'a pas bouge` ou `→ DEPLOYEE, mais la porte JWT relue … n'est pas celle demandee`.

Pas un symptôme : 409 `kein_dispo_konto` sur un compte Mitarbeiter (c'est la correction) ; 403 `nur_administrator` (garde du 27.10 / 06.11, déjà dans la version d'avant).

## Commande de retour
L'outil lit `C:/Users/wilfr/josan-app/supabase/functions/<slug>/index.ts` (chemin en dur ; sous Linux : relatif au dossier courant). Il n'a pas de « revenir à la version n » : on redéploie le fichier d'avant, le compteur MONTE (v<n+2>).

```
R=<dossier de travail vide>          # jamais dans le dépôt
D=<racine du dépôt>
git -C "$D" worktree add --detach "${R:?}/retour-aa" f18152d9a3
git -C "${R:?}/retour-aa" hash-object supabase/functions/admin-accounts/index.ts   # → 4f99d559ea…
mkdir -p "${R:?}/lien-aa/C:/Users/wilfr" && ln -s "${R:?}/retour-aa" "${R:?}/lien-aa/C:/Users/wilfr/josan-app"
cd "${R:?}/lien-aa" && node "$D/scripts/v10/balayage/rz-fonction-deployer.mjs" production admin-accounts <--verify-jwt|--no-verify-jwt de la ligne AVANT>
```
Sous Windows (poste de Wilfrid) : `git show f18152d9a3:supabase/functions/admin-accounts/index.ts > supabase/functions/admin-accounts/index.ts`, la même commande `node … production admin-accounts <drapeau>`, puis `git checkout -- supabase/functions/admin-accounts/index.ts`.

Si la lecture de prod avant le geste montre un autre corps que `4f99d559ea` (voir RAPPORT-a-edge-1111.md §1.6, tableau des corps), le commit du retour est celui de CE corps, pas f18152d9a3.

Staging d'abord, toujours : la même commande avec `staging`.

## Contrôle après le retour
1. L'outil : `APRES  admin-accounts @ production : v<n+2> … verify_jwt=<celui d'AVANT>` et `→ DEPLOYEE`, code 0.
2. `node scripts/v10/balayage/rz-fonction-lire.mjs production admin-accounts "vorZiel\.role !=="` → `ABSENT` (après le déploiement de la candidate, la même commande dit `TROUVE`).
3. `node scripts/v10/balayage/rz-fonctions-etat.mjs production` → `admin-accounts` `ACTIVE`, date du retour.
4. Les symptômes ci-dessus ont disparu (constat par les comptes concernés ; personne n'ouvre l'app de prod depuis une session).

## Effet du retour
Le trou EDGE-1 se rouvre (un appel `setDroles` fait d'un compte Mitarbeiter un accès Disposition). Aucune donnée n'est touchée par le retour ; aucune migration à défaire (la fonction n'en a pas de neuve).
