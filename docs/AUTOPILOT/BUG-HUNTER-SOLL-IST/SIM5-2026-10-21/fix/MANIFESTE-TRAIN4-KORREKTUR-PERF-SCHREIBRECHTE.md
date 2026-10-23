# MANIFESTE — ligne korrektur-perf, pour le train 4

**korrektur-perf · branche `sim5/korrektur-perf` · 23.10.2026**
Banc : `src/__tests__/sim5-korrektur-perf/schreibrechte-garde-escalade-pglite.test.js` — **12 / 12**
(8 d'origine + T1/T2/T3, §9).
Non-régression vérifiée (voir §5) : **43 / 43** (ce banc + le banc d'origine
de la matrice), **31 / 31** sur tout le dossier `sim5-korrektur-perf/`,
**32 / 32** sur les trois autres bancs du dépôt qui écrivent `app:stammdaten`.

> **Rien n'est appliqué. Ni staging, ni production ne sont contactés.** Ce
> manifeste décrit ce que le fichier FERAIT, mesuré sur PGlite.

---

## 1. Une seule migration

| # | migration | ce qu'elle change | taille |
|---|---|---|---|
| 1 | `20261023040000_sim5_schreibrechte_garde_escalade.sql` | ajoute un déclencheur BEFORE `app_state_schreibrechte_garde_trg` sur `public.app_state`, qui refuse (42501) un changement de `app:stammdaten` → `schreibrechte` posé par une session Dispo authentifiée qui n'est ni `master` ni `chefin` | ~95 l. |

## 2. Le constat (relayé par le coordinateur, vérifié dans le dépôt)

La matrice des droits d'écriture vit dans le blob `app:stammdaten`. Le
déclencheur existant `app_state_override_trg` (`app_state_override_uebernehmen`,
`20261016090000` l.504-543, révisé `20261016170000`) recopie
`value.schreibrechte` dans `app_state_bereich_override` à **chaque**
écriture de ce blob, sans juger QUI écrit. Or le domaine `plan` peut écrire
`app:stammdaten` (`20261016090000` l.396), et `DISPO_PLAN_SCHREIBT`
(`src/lib/roles.js:922`) y range `einsatzleiter` et `teamleiter` — deux
profils sans droit sur les autres domaines. **Chemin d'escalade vérifié** :
un einsatzleiter, en écrivant ce blob (ce qu'il fait déjà légitimement,
p. ex. pour `AdressenErfassen`), peut y poser n'importe quel
`schreibrechte` et s'accorder, ou accorder à qui il veut, n'importe quel
domaine.

## 3. Ce que la migration fait, et rien de plus

Un déclencheur BEFORE, posé **à côté** de `app_state_override_trg` (ne le
remplace pas, ne le retire pas). Comparaison `jsonb` (pas texte, donc
insensible à l'ordre des clés) entre l'ancien et le nouveau
`schreibrechte` :

- **inchangé** → passe, quel que soit le `drole` (indispensable :
  `AdressenErfassen` écrit le même blob pour des champs sans rapport) ;
- **changé, par une session Dispo `master` ou `chefin`** → passe ;
- **changé, par une session Dispo nommée mais ni `master` ni `chefin`**
  (`einsatzleiter`, `teamleiter`, …) → **refusé, 42501** ;
- **changé, hors session Dispo** (`app_state_drole()` NULL : service_role,
  script serveur, SQL direct) → **passe aussi** (voir §4 — c'est la
  correction que ce banc m'a imposée).

Aucun GRANT sur une table ni aucune policy ne change : le prédicat RLS
existant (`app_state_schreibbar`) continue de juger SI le domaine `plan`
peut écrire la clé — ce qui reste vrai. Cette migration ajoute une garde
orthogonale sur le CONTENU d'une écriture déjà autorisée par la première :
elle resserre, elle n'ouvre rien. (Une première version contenait aussi un
`grant execute` sur sa propre fonction, superflu — retiré, voir §8/T2.)

## 4. Une régression trouvée par le banc, pas par moi — et corrigée avant livraison

Ma première version refusait `schreibrechte` changé par **n'importe qui
qui n'est ni master ni chefin, y compris une session NULLE** (pas de
session Dispo du tout). En faisant tourner le banc complet du dépôt pour
vérifier la non-régression (§5), **le cas ④ de
`src/__tests__/bugs947/l15/josan-v2-001-app-state-rechte-serverseitig.test.js`
a rougi** : ce test pose `schreibrechte` par un `db.query` direct, hors
toute session Dispo — exactement le cas que `app_state_matrix_urteil`
(`20261016090000` l.647-651) et `torwache.js` (l.71-77) traitent déjà en
**se taisant**, jamais en refusant : « hors session Dispo, la base se
tait ». Le chemin d'escalade du §2 exige au contraire une session Dispo
**réelle et authentifiée**, passée par la policy RLS existante pour
atteindre ce déclencheur — `app_state_drole()` y est alors jamais NULL.
Refuser le cas NULL n'aurait donc rien fermé de l'escalade, et aurait cassé
tout script serveur légitime.

**Corrigé** : `v_drole is not null and v_drole is distinct from 'master'
and v_drole is distinct from 'chefin'`. Le banc neuf porte désormais un
cas ⑧ dédié qui rejoue exactement le geste du test qui avait rougi, et les
deux fichiers sont verts ensemble (§5). C'est la même discipline que le
lot C sur `CONCURRENTLY` (train 3) : une erreur trouvée par la mesure,
corrigée avant d'être livrée, documentée au lieu d'être masquée.

## 5. Non-régression — mesurée, pas supposée

```
npx vitest run \
  src/__tests__/sim5-korrektur-perf/ \
  src/__tests__/bugs947/l15/josan-v2-001-app-state-rechte-serverseitig.test.js \
  --maxWorkers=1
  → 43 / 43  (31 sur les 5 fichiers du dossier korrektur-perf + 12 sur le
    banc d'origine de la matrice, non-régression croisée)

npx vitest run src/__tests__/sim5-korrektur-perf/ --maxWorkers=1
  → 31 / 31 (tout le dossier de la ligne korrektur-perf, seul)

npx vitest run src/__tests__/agenten-rollen-geerbte-rolle.test.js \
  src/__tests__/bugs947/l15/t2-app-state-lesen-sensible-schluessel.test.js \
  src/__tests__/wortlaut-532-stammdaten-fiche-pglite.test.js --maxWorkers=1
  → 32 / 32 (les trois autres bancs du dépôt qui écrivent app:stammdaten
    sous role authenticated — cherchés par grep, pas supposés absents)
```

## 6. Idempotence

La migration ne contient que `create or replace function` et `drop
trigger if exists` + `create trigger` — les deux formes idempotentes déjà
en usage dans le fichier de départ (`20261016090000`/`20261016170000`).
Le banc l'applique deux fois de suite dans `beforeAll`, puis une troisième
fois dans le test ⑦, sans erreur et sans changer le comportement déjà
mesuré par les cas ③-⑥.

## 7. Retour en arrière

Aucune donnée n'est déplacée ni supprimée par cette migration (elle
n'ajoute qu'une fonction et un déclencheur). Le retour en arrière est donc
la suppression symétrique, par une migration ultérieure si le train la
retient puis la défait :

```sql
drop trigger if exists app_state_schreibrechte_garde_trg on public.app_state;
drop function if exists public.app_state_schreibrechte_garde();
```

`app_state_override_trg` (le déclencheur existant qui recopie
`schreibrechte`) n'est pas touché et continue de fonctionner seul, comme
avant cette migration — le retour en arrière restaure exactement le trou
décrit au §2, rien de plus, rien de moins.

## 8. Trois décisions déléguées par Istzeiten, après relecture de la garde

**Istzeiten** a relu cette garde (depuis `sim5/feature-istzeiten-zentral`,
commit `8dbeede65`) et trouvé trois choses à corriger avant le train.
Toutes les trois sont faites, avant cette livraison, pas en suivi :

**T1 — schreibrechte RETIRÉ ou mis à `null` par un einsatzleiter.** Le code
le refusait déjà SANS LE PROUVER : `is distinct from` compare
`v_recht_neu` à `v_recht_alt`, et une clef absente du JSON (→ SQL NULL) ou
posée explicitement à `null` (→ un NULL JSONB, distinct du SQL NULL) sont
deux valeurs "différentes" d'un ancien objet non vide — donc déjà
refusées. Manquait la preuve. **Ajoutée** : cas ③bis (clef absente) et
③ter (`schreibrechte: null` explicite) du banc, tous deux verts, tous deux
vérifient en plus que RIEN n'a été écrit (le refus annule toute la ligne).

**T2 — l'en-tête disait « aucun GRANT ne change », et le fichier se
clôturait par un `grant execute`.** Vrai constat : c'était écrit, pas
caché, mais faux à la lettre — exactement la faute que le manifeste d'O4
(train 3, §4b) avait lui-même nommée sur son propre `revoke`. Vérifié à la
source : `app_state_override_uebernehmen`, le déclencheur-précédent de ce
même fichier de départ, n'a **jamais** eu de `grant execute` — une
fonction de déclencheur n'en a pas besoin, Postgres l'invoque pour son
propre compte, pas par un appel direct du rôle qui écrit la ligne. Le
`grant` était donc, en plus d'être faux dans la phrase, superflu.
**Retiré** (pas reformulé) : la migration ne contient plus aucun `grant`,
`revoke` ni `policy`. **Prouvé sur le FICHIER** par le cas ⑨ du banc —
pas sur `information_schema.routine_privileges`, qui montrerait toujours
une ligne `PUBLIC`/`EXECUTE` pour n'importe quelle fonction neuve (le
privilège par défaut de Postgres, déjà nommé par O4) : mesurer la base
aurait prouvé le défaut de Postgres, pas ce que cette migration a écrit.

**T3 — le motif devient traduisible.** Cas typique nommé par Istzeiten :
une adresse enregistrée par `AdressenErfassen` alors que `schreibrechte`
dans le blob est périmé peut, selon comment l'écran reconstruit le JSON
avant l'envoi, déclencher ce 42501 sur un geste sans rapport avec les
droits — et le motif allemand ne parlerait alors qu'à moitié à qui ne le
lit pas. La clef `"Schreibrechte ändert nur Geschäftsführung oder
Administrator"` (mot pour mot le texte du `raise exception`) est ajoutée à
`src/i18n.auto.js`, en fin de CHACUN des cinq blocs de langue (fr/en/tr/pl/
ro). **Prouvée présente dans les cinq** par le cas ⑩ du banc. Câbler
l'écran qui attrape ce 42501 n'est pas de cette ligne (perf/SQL) — la clef
existe, prête à être consommée par celui qui le fera. Ce que CETTE garde
promet déjà tient, et le cas ④ du banc le prouve : `AdressenErfassen` ne
déclenche ce refus QUE s'il modifie réellement `schreibrechte`, jamais
pour une adresse seule — le cas typique nommé par Istzeiten reste donc une
alerte sur une matrice périmée à régler ailleurs (côté écran, en
construisant le JSON sans reposer un `schreibrechte` qu'il ne modifie pas),
pas un défaut de cette garde.

## 9. Ce que ce manifeste ne couvre pas

- **Le staging et la production.** Le banc tourne sur PGlite : il prouve
  que la migration se rejoue et que le refus/l'abstention sont corrects
  sur un schéma reproduit — pas un effet mesuré sur une base réelle, où
  elle n'a jamais tourné.
- **Les autres chemins d'escalade éventuels**, s'il en existe, par une
  clé autre que `app:stammdaten` ou par un mécanisme autre que
  `schreibrechte`. Cette migration ferme précisément le chemin nommé au
  §2, pas une classe plus large non mesurée ici.
