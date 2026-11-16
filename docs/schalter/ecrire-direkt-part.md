# Interrupteur `ecrire:direkt_part` — la première écriture d'une clé « à part » neuve sans 403 attendu (ba04-7)

L-REFUS-9 · 12.11.2026 · client seul (`src/supabase.js`, fin de fichier), aucune migration.
Origine : faute ba04-7 (banc terrain ba-04, profil projektmanager, « Akte anlegen »). Le geste aboutissait,
mais la console montrait un 403.

## Ce que fait l'interrupteur
`app_config.read_from["ecrire:direkt_part"] = "ein"`

| Position | `SUPABASE_SPEICHER.set(key, value, erwartung)` |
|---|---|
| absent, ou toute autre valeur (**par défaut, AUS**) | l'écriture d'avant, **mot pour mot** : `set` rend la promesse même du chemin d'avant (fonction non async, aucun appel en plus). Une clé à part neuve que la session ne lit pas part par REST, reçoit **403**, puis K08.3b la rejoue par `app_state_eigen_schreiben`. |
| `"ein"` | pour une clé **à part** (`EIGEN_SCHLUESSEL`), **lue absente** (`erwartung.da === false`) et **pas lue en part** : le client demande d'abord `app_state_lesbar(p_key)` (exec `authenticated`). Si la réponse est `false`, l'écriture passe d'emblée par `app_state_eigen_schreiben`, avec les mêmes marques que K08.3b, et **aucun 403**. Si la réponse est `true`, en cas d'erreur, ou si la part est refusée : le chemin d'avant (une collision remonte). Toute autre écriture : le chemin d'avant. |

Coût en EIN : un appel RPC (200) par première écriture d'une clé à part absente, et rien d'autre.

## Pourquoi pas « toujours la part »
Pour une ligne neuve, `app_state_eigen_schreiben` filtre la valeur (`app_state_eigen_ohne`, `mischen`). Un profil qui
écrit la clé ENTIÈRE y perdrait des champs. C'est le serveur qui dit qui ne lit pas la ligne, pas un nom de rôle.

## Bascule
1. Staging : `update public.app_config set value = value || '{"ecrire:direkt_part":"ein"}'::jsonb where key = 'read_from';`
2. Jouer à l'écran « Akte anlegen » (projektmanager), puis un premier enregistrement d'une clé à part neuve par un
   profil qui la lit entière. Attendu : aucun 403 en console, la ligne est créée, les écritures suivantes passent.
3. Production : la même ligne. L'effet se produit sans déploiement (la carte est relue toutes les 5 minutes).

## Retour arrière
Retirer la clé (`value - 'ecrire:direkt_part'`) ou mettre une autre valeur. Le chemin redevient exactement celui d'avant.

## Banc
- `src/__tests__/l-refus-9/ba04-7-direkt-part-schalter-pglite.test.js` (PGlite, toutes les migrations, porte PostgREST jouée) :
  - D1 : le serveur dit `lesbar = false` pour le projektmanager ;
  - D2, EIN : zéro réponse ≥ 400 ;
  - D2b, AUS : 403 puis rejeu, aucun `app_state_lesbar` ;
  - D3, EIN : un profil qui lit la clé garde le REST.
