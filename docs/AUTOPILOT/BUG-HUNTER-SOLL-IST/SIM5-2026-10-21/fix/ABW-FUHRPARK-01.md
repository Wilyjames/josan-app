# ABW-FUHRPARK-01 · la liste déjà ouverte, après une écriture réussie

Ligne **O6** (les moyens), branche `sim5/korrektur-o6`.
Écart posé par le train Fuhrpark (`ist/kapitel-11.json`), niveau `BROWSER_STAGING`,
`p-rolle-fuhrpark`, build `index-DDW1eYaE.js`, trois fois sur trois écrans.

## Ce que l'écran a montré

1. `/fzliste`, section Führerscheine : la colonne « Nr. » reste « — » juste après
   la création d'un permis.
2. `/fzkosten` : le montant d'une dépense garde 45,00 € juste après sa correction
   à 55 €.
3. `/fzzuord`, Historie ouverte : une période supprimée avec motif reste visible.

Les trois écritures ont abouti (relecture à froid à chaque fois). La mesure le dit
elle-même deux fois, et c'est la clef de lecture : S052.P02 parle d'une « lecture
prématurée avant le re-rendu de la table », S057.P02 d'un relevé « pris trop tôt
après l'enregistrement ». La donnée n'est jamais perdue : c'est la vue déjà
ouverte qui porte encore l'état d'avant.

## La cause, lue et non devinée

`src/modules/fuhrpark/hooks.js:24-33` (`useFuhrpark`), un seul endroit pour les
trois écrans.

Les onze écrans du Fuhrpark lisent la **même** file de données (`useFuhrpark`,
`queryKey ["fuhrpark","uebersicht"]`) et leurs vingt gestes d'écriture passent par
le **même** emballage `aktion`. Cet emballage rendait la main dès que l'ÉCRITURE
était passée, en ayant seulement **demandé** une relecture :

```js
const refresh = () => { queryClient.invalidateQueries({ queryKey: ["fuhrpark"] }); … };
const aktion = (fn) => async (args) => { const r = await fn(args); refresh(); return r; };
```

`invalidateQueries` part et ne s'attend pas. L'écran, lui, enchaîne **au retour de
l'action** : `setEdit(null)` (FuehrerscheinPanel l.940), `setForm(null)`
(KfzKostenTab l.2065), `setBusy(false)` (ZuordnungKarte l.850). Il se repeint donc
sur le magasin de requêtes **tel qu'il est à cet instant**, c'est à dire sur
l'état d'AVANT l'écriture, et il le garde jusqu'à ce que la relecture, un second
aller-retour complet du blob `state:fuhrpark`, finisse par rentrer.

C'est pour cela que la suppression est le cas le plus visible des trois : elle ne
change **aucun** état local, donc elle ne provoque même pas le repeint qui aurait
pu rattraper la relecture au passage.

### Ce que la cause n'est pas

Trois pistes vérifiées et écartées, chacune par une mesure, avant d'écrire celle
ci dessus :

- **une liste mémorisée** (`useMemo` / `useState` qui ne relit pas) : non. Les
  trois tableaux lisent `fp.fuehrerscheine`, `fp.kfzKosten`, `fp.zuordnungen` à
  chaque rendu (FuhrparkBereich l.990, l.2050, l.706).
- **une clef de cache non invalidée** : non. `["fuhrpark"]` couvre bien
  `["fuhrpark","uebersicht"]`, et un abonné vivant de cette clef est rafraîchi.
  Mesuré : avec un magasin double qui répond dans le tour de boucle, les trois
  clauses passent déjà.
- **le temps réel** (`app_state_rt`) attendu pour rafraîchir : non, et c'est
  important pour la fenêtre voisine. Le module Fuhrpark n'a **aucune** dépendance
  au temps réel : `useFuhrpark` n'importe ni `supabase.js` ni `broadcast.js`, et
  son `refresh` est une invalidation **locale**, dans l'onglet qui vient
  d'écrire. **Le correctif tient donc avec les deux clients**, celui d'aujourd'hui
  (canal sur `app_state`) comme celui de `b3f6f5af6` (canal sur
  `app_state_signal`) : ce commit ne change que le nom de la table écoutée, la
  charge utile porte toujours `new.key`, et le seul lecteur de ce canal est la
  relecture de l'app héritée (`App.jsx:1839`), qui ne nourrit pas cette file.

## Le correctif

`src/modules/fuhrpark/hooks.js`, **7 lignes remplacées, 7 lignes rendues**, 139
lignes avant comme après. La relecture est **attendue** :

```js
const refresh = () => Promise.all([["fuhrpark"], ["kraftstoff"], ["statistik"]]
  .map((queryKey) => queryClient.invalidateQueries({ queryKey })))
  .then(() => {}, (e) => console.warn("[fuhrpark] Auffrischung", e));
const aktion = (fn) => async (args) => { const r = await fn(args); await refresh(); return r; };
```

et `protokollWiderrufen`, qui porte son propre emballage depuis le 05.09, reçoit
le même `await` (l.92).

Trois propriétés, et aucune n'est accessoire :

- **l'attente** ferme les trois écrans d'un seul geste : quand l'action rend la
  main, la liste déjà ouverte porte le nouvel état ;
- **le refus de relecture ne remonte pas** : une écriture passée ne peut pas se
  dire en échec parce que la relecture qui la suit a échoué. Il se dit à la
  console, il ne devient pas un toast rouge ;
- **un vrai refus d'écriture traverse** comme avant (« Grund ist Pflicht »), et
  l'action rend toujours ce que le magasin a écrit, pas ce que la relecture
  ramène.

C'est le plus petit changement qui ferme les trois : les trois écrans partagent ce
hook, et les vingt portes d'écriture du module partagent cet emballage.

## Le banc

`src/modules/fuhrpark/__tests__/sim5-abw-fuhrpark-01-die-offene-liste-nach-der-schreibung.test.jsx`,
six clauses, neuf.

Il monte le monde par les **portes réelles** du module (mode ÉQUIPE, magasin
double avec le compare and swap de la maison), capture les actions **véritables**
du hook en le rendant (`renderToStaticMarkup`, l'outil de la maison, aucune
dépendance ajoutée), ouvre « la liste déjà ouverte » comme un abonné vivant de la
même clef (`QueryObserver`, ce dont `useQuery` est fait) et pose la question **à
l'instant précis où l'écran se repeint : au retour de l'action**.

Le magasin double répond en un aller retour de 15 ms et non dans le tour de boucle
de l'appel. Ce n'est pas un ralentissement de confort : un magasin qui répondrait
dans le tour de boucle de son appelant n'existe nulle part, ni au staging, ni en
production. Sans ce fait, le banc mesurerait une course de micro tâches, et il a
d'abord verdi pour cette raison : c'est le premier état du banc, corrigé avant de
toucher au code.

| | clause | rouge | vert |
|---|---|---|---|
| ① | `/fzliste`, la colonne « Nr. » | `expected undefined to be 'FS-SIM5-M05'` | ✔ |
| ② | `/fzkosten`, le montant corrigé | `expected 45 to be 55` | ✔ |
| ③ | `/fzzuord`, la période supprimée | `expected true to be false` | ✔ |
| ④ | une relecture qui échoue ne change pas une écriture réussie en échec | ✔ | ✔ |
| ⑤ | une écriture refusée se dit toujours refusée | ✔ | ✔ |
| ⑥ | l'action rend ce que le magasin a écrit | ✔ | ✔ |

Chaque clause rouge prouve d'abord, par une relecture à froid du magasin, que
**l'écriture a bien eu lieu** : le rouge porte sur la vue, jamais sur la donnée.

- rouge : `evidence/ABW-FUHRPARK-01/fix/rouge.txt` (3 échecs sur 6)
- vert : `evidence/ABW-FUHRPARK-01/fix/vert.txt` (6 sur 6)

## Aucun vert perdu

| ce qui a été rejoué | résultat | fichier de preuve |
|---|---|---|
| voisins `fuhrpark` | 52 fichiers, 601 verts | `fix/voisins-fuhrpark.txt` |
| voisins `kraftstoff` + `fahrgemeinschaft` | 93 fichiers, 1116 verts | `fix/voisins-kraftstoff-fahrgemeinschaft.txt` |
| Gate Sweep, moteur | 673 portes, 4206 gruen, **0 rot**, 3197 ohne, 69 ohneTor | `fix/gate-sweep-moteur.txt` |
| Gate Sweep, banc | 3 fichiers, 55 verts | `fix/gate-sweep-banc.txt` |
| LAUF 4, citations de ligne | 4 fichiers, 44 verts | `fix/lauf4-citations.txt` |
| LAUF 4, idempotence des portes Fuhrpark | 6 fichiers, 33 verts | `fix/lauf4-didem-fuhrpark.txt` |
| lint | 0 | |

**Portes touchées : aucune.** Le correctif ne sort d'aucun repository : le moteur
du Gate Sweep mesure les portes, et `hooks.js` est leur appelant, pas l'une
d'elles. Le compte du moteur est identique au niveau de départ, et
`src/diagnose/*.json` n'a pas été touché.

**LAUF 4, remplacer jamais insérer :** `src/modules/fuhrpark/hooks.js` est cité
par numéro de ligne à cinq endroits, `:19`, `:95`, `:96` (HERITAGE-LAUF-4.json,
PROFILE-LAUF-4.json), `:107` et `:122` (LIENS-LAUF-4.json). Le fichier fait **139
lignes avant comme après**, le commentaire posé tient dans les lignes libérées, et
les cinq lignes citées ont été relues une par une après la pose : `:19` et `:122`
portent toujours `queryFn: () => fuhrparkRepository.uebersicht()`, `:107`
`fuhrparkRepository.einstellungen()`, `:95` `panneMelden`, `:96`
`panneStatusSetzen`. Non supposé depuis la position : lu.

**BEFUNDE-M4.jsonl relu avant de corriger** : ses six constats tenus ouverts
parlent du mois clos, du rattachement d'une facture stornée, d'un Vorschuss sans
acte, d'un état de trajet pris pour une présence et des deux chemins de
`rechnung_zeitraum_zuordnen`. Aucun ne touche le Fuhrpark ni cette famille.

## Ce qui reste nommé

- **L'ÉCRAN N'A PAS ÉTÉ RELU, et ce geste ne le prétend pas.** Aucun compte
  staging, aucun navigateur connecté, aucun déploiement ici. La relecture d'écran
  qui FERME l'écart appartient au train Fuhrpark, après intégration, sur les trois
  mêmes chemins : `/fzliste` (créer un permis, lire « Nr. » sans recharger),
  `/fzkosten` (corriger un montant, le relire sans recharger), `/fzzuord`
  (supprimer une période avec motif, relire l'Historie sans recharger).
- **Le bouton attend désormais la relecture.** C'est voulu : le geste n'est annoncé
  fini que lorsque l'écran dit vrai. En pratique, un aller retour de plus sur la
  même clef. Si une mesure d'écran trouvait cette attente trop longue sur une
  connexion de chantier, la suite serait de ne plus relire du tout mais de
  **fusionner** ce que la porte a déjà rendu (chaque porte rend la ligne écrite,
  voir la clause ⑥) : c'est un geste plus gros, qui touche vingt portes, et il ne
  se fait pas sans qu'un écran l'ait demandé.
- **Les deux autres clefs invalidées** (`kraftstoff`, `statistik`) sont attendues
  avec la première. Aucun écran du Fuhrpark n'a montré d'écart sur elles ; elles
  suivent la même règle par cohérence, et la clause ④ garantit qu'un refus de leur
  côté ne peut pas faire échouer une écriture du Fuhrpark.
- **Les dix autres modules** qui emballent leurs actions de la même façon n'ont pas
  été regardés : aucun écran n'a montré d'écart chez eux, et chercher d'avance
  remplirait la campagne de suspicions que personne n'a vues (CONSIGNES §0).
