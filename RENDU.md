# RENDU — AUDIT-SUPABASE · inventaire recalé, **mesure acquise**, instrument corrigé

**Branche** `audit-supabase` · départ `da24137a7` · recalé sur `origin/pose-train12`
`23e1e03b` · 25.10.2026 · **lecture seule tenue de bout en bout, aucune base touchée.**

## En une ligne

La mesure des deux mondes a été jouée par la **poseuse** (seule porteuse des jetons —
cette fenêtre n'en avait aucun et l'a déclaré au lieu de contourner). **Verdict : les
deux mondes portent le même schéma et le même code.** Les cinq corrections d'instrument
que sa mesure a prouvées sont posées ici, **y compris deux qui réfutent mes propres
conclusions du matin**. Deux points restent ouverts et sont nommés, pas enterrés.

## Les cinq corrections demandées — toutes posées

| | correction | état |
|---|---|---|
| **①** | **sonde 34** : attendu « 0 jumeau / 7 prod » → **0 partout**. w477 a été posée **en production le 24.10 à 20 h 45 UTC** | fait, avec la leçon inscrite dans la sonde |
| **②** | **sonde 37** : `replace(corps, chr(13), '')` avant le `md5` — les 61 corps « différents » ne différaient que par des retours chariot | fait, **et la sonde 21 aussi** (voir plus bas) |
| **③** | **sonde 39** : empreinte de l'`execute` de `authenticated`, écrite dans les sondes et son attendu dans l'inventaire (219 droits · 0 ouverte à `public`) | fait, **avec un banc qui prouve qu'elle détecte** |
| **④** | **sondes 03 et 10** : listes recalées sur la tête posée — ce ne sont pas des écarts | fait, **et 09, 16, 20 avaient le même trou** |
| **⑤** | **`material`/teamleiter** : écart réfuté → « conforme, ordre du 24.10 » | fait, après vérification dans `roles.js` |

Plus les deux notes demandées : `tankbeleg_zuordnungen` (constaté, sans conséquence) et
la réserve **inchangée** de la sonde 13.

## Mes deux erreurs, et leur racine commune

Je les nomme en propre, parce que c'est la même faute commise deux fois.

**① J'attendais SEPT lignes en production à la sonde 34.** Sur la foi du message du
commit `73690aba` : « POSEE AU STAGING SEULEMENT ». C'était vrai à l'heure où ce message
a été écrit, et faux quelques heures plus tard. → **Un message de commit date de son
écriture.** Il dit ce qui était vrai à cette minute, jamais ce qui est vrai aujourd'hui.

**② J'annonçais un écart `material`/teamleiter entre le code et le serveur.** Sur la foi
de la citation du commit `12b30f83e` que portait le §10.2 de l'inventaire. La tête posée
dit le contraire, en clair : `MATERIAL_SCHREIBT=["master","chefin","einsatzleiter",`
`"material"]`, avec le motif sur la même ligne — « *24.10.2026, ORDRE DE WILFRID
(hotfix) : le Teamleiter PERD l'écriture ici* ». Le lot T11 avait rendu `material` au
Teamleiter **en effaçant cette ligne** ; l'ordre du 24.10 l'a révisé. → **Une note
d'inventaire qui cite un commit hérite la date de ce commit.** La source vivante est le
fichier sur la tête posée, pas la note qui en parle.

**La racine est une seule :** j'ai traité des traces écrites comme des états. Je n'avais
pas de jeton pour mesurer — c'était vrai et je l'ai dit —, mais `roles.js` sur la tête
posée était à **un `git show`** de distance, et je ne l'ai pas lu. **Ce qui était
vérifiable sans jeton devait l'être avant d'être affirmé.** Les deux lignes d'écart sont
corrigées ; la leçon est écrite dans l'inventaire, à l'endroit même des deux erreurs.

## Ce que j'ai trouvé en appliquant les corrections

**La sonde 21 portait le défaut de la sonde 37, et personne ne l'avait signalé.** Elle
calcule aussi un `md5(pg_get_functiondef(…))` — donc le même rouge permanent par retour
chariot, sur la RPC du lot Weg-Toleranz. Corrigée du même geste.

**Trois listes de plus avaient le trou de la ④.** La coordination nommait les sondes 03
et 10 ; les sondes **09**, **16** et **20** portent des listes nominatives qui ignoraient
aussi les objets du train 12. Ajoutés : les deux RPC `divergenz_*_aufheben` (09 et 10),
`divergenz_marken.quelle` (16), `divergenz_marken_offen_quelle_idx` (20). Sans cela la
16 et la 20 n'auraient rien crié — elles auraient simplement **cessé de vérifier** les
objets neufs, ce qui est plus discret et pas moins grave.

## ⚠ DEUX POINTS OUVERTS — je ne les enterre pas

**① Sonde 22 : « 105 lignes » contre 175 dérivées des sources.** En réfutant mon écart
`material`, la coordination rapporte une matrice serveur à « 35 domaines, **105**
lignes ». J'ai **redérivé l'attendu depuis les sources, tuple par tuple** : les six
migrations qui écrivent `app_state_bereich_standard` dépouillées, leurs `insert`
dédupliqués comme le fait `on conflict do nothing`, le `delete` du 24.10 appliqué.

| | dérivé des sources |
|---|---:|
| lignes nettes | **175** |
| domaines distincts | **35** |
| `drole='teamleiter'` | **17** |

**Les 35 domaines concordent exactement. Les 105 lignes, non** — et 175 − 105 = **70**.
Deux lectures, et je n'ai pas de quoi choisir d'ici : soit les 105 comptent autre chose
(`app_state_schreibmatrix` ? un `count` filtré ? 35 domaines × 3 rôles = 105 ?), soit
**70 lignes de droits d'écriture manquent réellement en base** — ce qui serait un écart
majeur, et l'inverse de l'absence d'écart annoncée. **La sonde 22 rend ce nombre en
clair : son premier relevé tranche.** L'attendu reste **175**, parce qu'il est dérivé des
sources et vérifiable ligne à ligne. Consigné comme **non réconcilié**, pas comme vert.

**② Sonde 13 : non jouée, et c'est le dernier trou de couverture ouvert.** Refusée par le
lecteur parce qu'elle porte `insert`/`update`/`delete` **comme données** (les valeurs de
`cmd` dans `pg_policies`). **La garde ne se desserre pas** — c'est elle qui a raison
d'être stricte, et c'est à la sonde de se faire lire autrement. Mais tant qu'elle n'est
pas jouée, **une dérive de la COMMANDE d'une policy — un `select` devenu `all`, c'est-à-dire
une écriture offerte — n'est vue par aucune sonde.**

## Ce que la colonne « mesuré » du tableau contient vraiment

La coordination m'a transmis le **verdict d'ensemble** et les relevés nominatifs de **six
sondes** (22, 23/29, 34, 36, 37, 39). **Les sorties des 32 autres ne sont pas venues
ici.** Le tableau le dit case par case, avec trois marques distinctes :

* **`GRUEN` + un nombre** — relevé transmis et reporté. Preuve complète.
* **`GRUEN (verdict d'ensemble)`** — couvert par le verdict de la poseuse ; **la sortie
  de cette sonde n'a pas été vue ici.** Report de confiance, pas un relevé.
* **`NICHT_GELESEN`** — non jouée. Une seule : la 13.

C'est la règle de ce matin — **« vide mesuré » ≠ « vide non mesuré »** — appliquée au
mesuré : **un verdict d'ensemble n'est pas 39 relevés**, et je ne le maquille pas en 39
cases vertes.

## L'écart réel, le seul

`tankbeleg_zuordnungen` porte **cinq colonnes de plus au jumeau** — `akteur_name`,
`baustelle_text`, `freigegeben_von_name`, `zr_von`, `zr_bis`. **Aucune n'est nommée par
le code produit sur cette table**, et le sens est le bon : le jumeau en a plus, la
production a tout ce que le code demande. `ASYMMETRIE_OHNE_FOLGE` — constaté, rien à
poser, rien à retirer. Rendu par la sonde 36.

## Les bancs — ce qui est vert, et ce que chacun prouve

```
node docs/AUDIT-SUPABASE-24-10/banc-sondes.mjs docs/AUDIT-SUPABASE-24-10/AUDIT-SONDES.sql
→ sondes=39 instructions=39 syntaxe_fautive=0 ecritures=0            EXIT=0

node docs/AUDIT-SUPABASE-24-10/banc-sonde39.mjs
→ {"execute_abdruck":"6249f43b…","rechte":2,"noch_offen_fuer_public":1}
→ SONDE 39 : DETECTE (rechte=2, ouverte_a_public=1)                   EXIT=0
```

Le premier : un vrai moteur PostgreSQL **en mémoire** (PGlite), base nue. Il découpe les
39 sondes, soumet chacune au moteur et **distingue les causes de refus** — une `42601
syntax_error` est un défaut de la sonde, une table absente sur une base nue n'en est pas
un. Il vérifie aussi qu'aucune instruction ne commence par `insert`, `update`, `delete`,
`drop`, `alter`, `create`, `grant`, `revoke`, `truncate`, `set` ni `do`.

Le second, **neuf** : la sonde 39 est la seule que cette fenêtre a écrite, et parser ne
suffit pas pour une sonde de sécurité. Deux fonctions sont semées sur le moteur — l'une
refermée comme le fait w477, l'autre laissée ouverte à `PUBLIC` — et la sonde doit rendre
`rechte=2, noch_offen_fuer_public=1`. **Elle le rend.** Le mécanisme même de w477
(`proacl is null` = `EXECUTE` à `PUBLIC` par défaut à chaque `create function`) est donc
détecté, pas seulement écrit.

`eslint` zéro sur les deux.

**Ce qu'aucun des deux ne prouve, et je ne le déguise pas :** ils ne disent rien de
l'état des deux mondes. Toute valeur de monde dans ce RENDU vient de la poseuse.

## Garde-fous tenus

* **Lecture seule absolue.** Aucun `INSERT`/`UPDATE`/`DELETE`/DDL, aucune migration
  appliquée, aucune base distante touchée — ni ce matin, ni après la mesure. Les bancs
  n'écrivent que dans une base jetable en mémoire.
* **Jamais la production.** Aucun appel vers `uvtruhrykxkvjutbzkup` depuis cette fenêtre.
* **Rien hors de ma branche.** Six fichiers, tous à moi : `RENDU.md` et les cinq de
  `docs/AUDIT-SUPABASE-24-10/`. Aucun fichier d'un autre lot, aucun `src/`, aucune
  migration.
* **Aucun secret.** Pas de mot de passe de campagne, pas de clé, pas de jeton. Les deux
  `ref` de projet cités sont déjà dans le dépôt (`docs/STAGING.md:11`).
* **Aucun chiffre inventé, aucun chiffre réconcilié de force.** Le 105 contre 175 est
  consigné comme non réconcilié, pas moyenné ni choisi.

## Ce qu'il reste, et pour qui

| | geste | pour qui |
|---|---|---|
| 1 | **trancher la sonde 22** : d'où viennent les 105 lignes, ou les 70 manquent-elles ? Un relevé de la sonde 22 suffit | la poseuse / la coordination |
| 2 | **faire lire la sonde 13**, ou acter que la dérive de commande d'une policy reste non couverte | la coordination |
| 3 | réancrer l'empreinte de la sonde 39 au premier relevé de la sonde **telle qu'elle est écrite** (les nombres 219 · 0 valent déjà) | la poseuse |

Tout le reste est posé et vert. La branche peut monter au train 14.
