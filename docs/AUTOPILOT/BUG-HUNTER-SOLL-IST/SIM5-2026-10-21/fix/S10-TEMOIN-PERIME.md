# S10-KONF2 ① — LE TÉMOIN NE REPRODUIT PLUS LE DÉFAUT, ET C'EST UN CORRECTIF QUI L'A RENDU IMPOSSIBLE

**Banc** `src/data/__tests__/agenten-konf2-S10-kasten-ueberlebt-den-reload.test.js`, cas ①
« LE DÉFAUT — file d'avant (sans notaire) : après le rechargement, la cellule est VIDE (`present=false`) ».

**Verdict : TÉMOIN PÉRIMÉ.** Le banc appelle la **vraie** `storage.js`, et le dépôt de la
doctrine B y a rendu le défaut **impossible**. Ce n'est pas un artefact de banc, ce n'est pas
une régression : c'est une pièce de mesure qui a survécu à ce qu'elle mesurait.

Le geste sur le banc **n'est pas fait ici** : §0 bis le tranche, et il se fera ensuite,
séparément. Ce document ne porte que la preuve.

---

## 1. La question posée, et sa réponse

> Rejoue-t-il une file d'AVANT **écrite dans le banc** (alors il ne dépend pas du code et
> quelque chose d'autre a bougé), ou appelle-t-il la **vraie** `storage.js` (alors c'est un
> correctif qui a rendu le défaut impossible) ?

**La seconde.** Rien de la chaîne n'est réécrit dans le banc. Ce qu'il monte, c'est la chaîne
réelle, et il le dit lui-même en tête : « il mesure la seule chose qu'aucune pièce prise à part
ne prouve — LA CHAÎNE ENTIÈRE, DE BOUT EN BOUT, PAR LE VRAI `planungRepository`, ET À TRAVERS
UN VRAI RECHARGEMENT ».

| pièce | d'où elle vient |
|---|---|
| `schreibFile` | `src/lib/schreibfile.js` — la vraie file, importée |
| `writeWeek` / `readWeek` | le vrai `planungRepository` (`src/data/repositories/planung.js`) |
| `sSet` / `sGet` / `ausstehendeSchreibungen` | la vraie `src/lib/storage.js`, réimportée à chaque « page » |
| `packWeek` / `emptyBlock` | la vraie `src/lib/woche.js` |

Trois choses seulement sont **feintes**, et aucune n'est la file :
`localStorage` (une `Map` qui **survit** au rechargement — c'est tout le sujet), l'hôte
(`tot:true` → `set()` rend `new Promise(() => {})`, la forme exacte d'une requête lancée pendant
que le navigateur détruit la page), et le rechargement lui-même (`vi.resetModules()` jette
`MEM`, `versionen` et la file, exactement comme un F5).

« La file d'avant » **n'est pas une réécriture de la file** : c'est la vraie `schreibFile`,
montée **sans son option `vormerken`** (`mitNotar:false`). Le banc ne simule pas un code ancien,
il débranche une option du code actuel.

---

## 2. Quel commit l'a fait basculer

**`d643574d4e940b0557a003d38451cb5486a94f89`**
— *« SIM5 O2 — VERT : aucune porte metier n'attend sa ligne de Verlauf dans la chaine de sa clef »*

Bisect sur le **seul** cas ① (`-t "LE DÉFAUT"`), entre `f7c4044bd` (vert, vérifié à la main) et
`b51cdca9c` (rouge, vérifié à la main) : 15 commits, 4 pas, premier mauvais commit ci-dessus.
Le script rendait **125** quand le banc n'existait pas, pour ne jamais accuser un commit muet.
Journal complet : `evidence/S10-TEMOIN-PERIME/bisect.txt`.

### Ce commit porte DEUX choses, et le titre n'en nomme qu'une

Son titre parle du Verlauf. Son diff touche `src/lib/verlauf.js` (+202 lignes, `ohneWarten`),
dix-neuf fichiers `spure`… **et une seule ligne de `storage.js`** :

```diff
-    return seriellSchreiben(key,async()=>{
+    ausstandMerken(key,json,"netz");ausstandErwartungMerken(key,versionen.get(key)||spiegelStandLesen(key));return seriellSchreiben(key,async()=>{   // SIM5 : DEPOSER AVANT D'ATTENDRE (doctrine B)…
```

**L'expérience qui sépare les deux.** Au commit coupable, on ne défait **que** cette ligne —
`verlauf.js` et les dix-neuf `spure` restent intacts (`ohneWarten` toujours présent, vérifié
dans la pièce) :

```
Tests  1 passed | 6 skipped (7)
```

Le témoin **redevient** rouge-de-sonde dès que le dépôt disparaît. La cause est donc **le dépôt
de la doctrine B**, et non le découplage du Verlauf qui voyage dans le même commit.
Pièce : `evidence/S10-TEMOIN-PERIME/experience-seul-le-depot-defait.txt`.

---

## 3. Pourquoi le défaut est devenu impossible

Le témoin ① affirmait deux choses : la cellule est vide, **et** « rien n'attend : la frappe est
PERDUE, pas retardée ». Les deux sont désormais fausses, et pour la même raison.

`sSet` dépose la saisie dans `ausstand:*` **avant** de lancer la requête. `localStorage` est
synchrone : il est écrit avant que la page ne meure. Donc, quand l'hôte ne répond jamais et que
la page s'en va, la frappe est **déjà sur le disque** — sans notaire, sans file du matin, sans
rien. Au rechargement, `sGet` sert ce qui attend, et la cellule porte le nom.

Mesuré, au lieu d'être supposé (worktree jetable, les deux assertions remplacées par une
assertion bavarde ; **le banc du dépôt n'a pas été touché**) :

```
[MESURE] {"cellule":"P-R01-VOLLZEIT",
          "ausstand":[{"key":"plan:week:07.09-13.09.26","grund":"netz","nurImSpeicher":false}]}
```

`nurImSpeicher:false` est le mot décisif : l'entrée **est sur le disque**, pas seulement en
mémoire. La frappe est **retardée, pas perdue** — l'exact inverse des deux assertions du témoin.
Pièce : `evidence/S10-TEMOIN-PERIME/mesure-apres-rechargement.txt`.

---

## 4. Ce que cela ne dit PAS

- **Le notaire n'est pas mort.** Le cas ② du même banc (« LE REMÈDE — avec le notaire ») passe
  toujours, ainsi que le ③ (les bornes de la maison). Seul ① est périmé. Le notaire reste la
  pièce qui garantit le dépôt **au nom du repository** (clé et forme pliées par `kv.writeWeek`,
  ce que ③ épingle) ; le dépôt de `sSet` sauve la frappe, il ne la plie pas.
- **Rien n'a régressé.** Aucune saisie n'est perdue : il y en a désormais *deux* filets au lieu
  d'un.

## 5. Ce qu'il y a à perdre en effaçant ① — à l'attention de §0 bis

① est aujourd'hui le **seul** endroit de la maison qui mesure que la frappe survit à un
rechargement immédiat **sans notaire**. Effacé sèchement, plus rien ne verrait quelqu'un retirer
le dépôt de la l.711 : la ligne de la doctrine B perdrait sa sentinelle de bout en bout.

La forme qui garde la mesure en disant la vérité serait d'**inverser** le cas plutôt que de le
supprimer — « même sans notaire, la frappe survit, **parce que** `sSet` dépose avant d'attendre »
— avec les deux assertions retournées (`toBe(ZEUGE)`, et l'`ausstand` qui porte la clé avec
`nurImSpeicher:false`). Le banc garderait alors son titre de défaut d'origine comme histoire, et
sa mesure comme garde.

**Ce n'est pas mon geste et je ne l'ai pas fait.** C'est l'arbitrage de §0 bis.

---

## 5 bis. TRANCHÉ, PUIS FAIT — CONSIGNES §0 bis, 22.10, 20 h 30 (`sim5/kampagne 42e5667c0`)

§0 bis a retenu la forme ci-dessus : **① est inversé, pas effacé.** Le geste est fait sur
`sim5/korrektur-s010`.

- **Le titre garde le défaut d'origine comme histoire** : « LE DÉFAUT D'ORIGINE, DEVENU
  IMPOSSIBLE — file d'avant (sans notaire) : après le rechargement la cellule porte QUAND MÊME
  le nom, parce que `sSet` dépose avant d'attendre ». Le cas dit ce qu'il a mesuré et ce qu'il
  mesure.
- **Les deux assertions sont devenues la garde** : la cellule porte `ZEUGE` dès le rechargement,
  et l'`ausstand` porte la clé de la semaine avec `grund:"netz"` et **`nurImSpeicher:false`** —
  la frappe attend *sur le disque*, pas dans un reste de mémoire.
- **② et ③ sont intacts**, à la ligne près. Le notaire garde son banc.
- L'en-tête du fichier est repris pour que sa prose ne promette plus ce qu'il ne mesure plus,
  avec le renvoi à ce document et à §0 bis.

### La condition posée par §0 bis : une garde doit TOMBER

Une garde qui ne tombe jamais ne garde rien. Dans une worktree jetable sur `HEAD`, banc inversé
en place, **seule** la ligne du dépôt (l.711) défaite :

```
× LE DÉFAUT D'ORIGINE, DEVENU IMPOSSIBLE — … parce que `sSet` dépose avant d'attendre
AssertionError: LA GARDE : sans notaire, le dépôt de `sSet` suffit — le nom est là
               dès le rechargement: expected '' to be 'P-R01-VOLLZEIT'
Tests  1 failed | 6 passed (7)
```

La sentinelle tombe sur la bonne ligne, et ② et ③ ne bougent pas.
Pièce : `evidence/S10-TEMOIN-PERIME/preuve-sentinelle.txt`.

### Voisins rejoués après l'inversion

`src/data/__tests__` + `src/lib/__tests__` + les deux bancs S010, `--maxWorkers=1` :
**276 fichiers, 3937 tests, tout vert.**
Pièce : `evidence/S10-TEMOIN-PERIME/voisins-apres-inversion.txt`.

---

## 6. Pièces

| fichier | ce qu'il montre |
|---|---|
| `evidence/S10-TEMOIN-PERIME/bisect.txt` | le journal du bisect et les deux bouts vérifiés à la main |
| `evidence/S10-TEMOIN-PERIME/experience-seul-le-depot-defait.txt` | le dépôt seul défait → le témoin redevient vert |
| `evidence/S10-TEMOIN-PERIME/mesure-apres-rechargement.txt` | ce que le rechargement rend vraiment : cellule + `ausstand` sur disque |
| `evidence/SSERIELL-CLE-TENUE/fix/voisins-base-temoin.txt` | le rouge mesuré sur la base nue `b51cdca9c`, avant tout correctif de ma part |

*Aucune ligne de `src/data/__tests__/agenten-konf2-S10-kasten-ueberlebt-den-reload.test.js` n'est
modifiée sur aucune branche. Les deux expériences ci-dessus ont vécu dans une worktree détachée,
retirée depuis.*
