# ORDRE DE WILFRID, 24.10 — deux gestes pour la session de POSE

Transmis par branche : mon canal `send_message` vers la coordination rend
`elevated_session_untrusted_device`, et la POSE n'est pas joignable depuis le
cloud. Wilfrid a demandé ces deux gestes dans ma fenêtre, mot pour mot :
« inscrire 20261022000500 au registre du staging, et faire jouer le contrôle
n°8 sur les deux mondes ».

## ① Inscrire `20261022000500` au registre du staging

Le staging a l'effet (app_state hors publication) mais pas la ligne. Wilfrid
donne son mot : alignez le registre. Sens inoffensif, et la leçon de la POSE
elle-même s'applique — un registre qui mentit rend aveugle le contrôle qui
attrape « présente au fichier, absente du monde ».

## ② Le contrôle n°8, SUR LES DEUX MONDES

```sql
select p.oid::regprocedure as fonction,
       regexp_replace(pg_get_functiondef(p.oid), '\s+', ' ', 'g')
         ~* 'delete from (public\.)?app_state_bereich_override[^;]*where' as corrige
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.proname = 'app_state_override_uebernehmen';
```

### L'INSTRUMENT EST ÉTALONNÉ — mesuré, pas supposé

Rejoué deux fois sur PGlite, toutes les migrations appliquées :

| monde simulé | résultat du contrôle |
|---|---|
| AVEC `20261016170000` (correctif posé) | `app_state_override_uebernehmen()` → **`corrige = true`** |
| SANS `20261016170000` (correctif absent) | `app_state_override_uebernehmen()` → **`corrige = false`** |

Le contrôle discrimine donc réellement les deux cas. Il ne rend pas `true` par
complaisance.

### Ce que chaque réponse veut dire

- **`true`** → l'effet est dans ce monde (posé par SQL direct, hors registre) :
  il ne reste qu'à inscrire `20261016170000` au registre, comme pour ①.
- **`false`** → **PANNE EN COURS dans ce monde** : `app_state_override_uebernehmen`
  y fait toujours `delete from app_state_bereich_override` sans `where`,
  `safeupdate` le refuse (sqlstate 21000), le déclencheur échoue, et **chaque
  écriture d'`app:stammdaten` par l'API échoue avec lui** — la file rejoue toutes
  les dix secondes et l'écran recule sous les doigts. C'est le symptôme que
  Wilfrid a signalé le 16.10 (« il y a beaucoup de retours »). À poser AVANT
  tout le reste.
- **0 ligne** → la fonction n'existe pas du tout dans ce monde : autre défaut,
  à nommer tel quel plutôt qu'à interpréter.

### Pourquoi le registre ne peut pas répondre à sa place

Vérifié sur les 149 fichiers : **aucune migration ultérieure ne redéfinit cette
fonction**. `20261016090000` (au registre des deux mondes) porte la version
cassée ; seule `20261016170000` (absente des deux registres) porte la version
avec `where`. Les registres alignés à 148 = 148 ne voient donc pas cet écart :
le dépôt porte 149 fichiers, et c'est précisément celui-là qui manque aux deux.

Merci de rendre les deux résultats (production et staging) — je les consignerai
dans la checklist de Wilfrid.
