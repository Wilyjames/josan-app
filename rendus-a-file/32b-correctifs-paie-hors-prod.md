# 32b — les correctifs de paie hors de la prod : **M2.v18 a raison**, et voici ce qu'il faut fondre

Mesuré contre la prod **`e7cd763130`** (la base a encore bougé : `05b3aff10f` → `e7cd763130`, express **31c**, hotfix écrans MA RENDU 4). **Par patch-id, par arbre et par contenu** — pas par `is-ancestor`, comme demandé.

## 1. Les six correctifs ne sont pas dans la prod — **triple vérification**
| | 762f613780 | 0fe48b43fe | ac5edfc35c | cd562af012 | 7c017938ce | 970706d356 |
|---|---|---|---|---|---|---|
| ancêtre / **patch-id** / contenu | pas dedans | pas dedans | pas dedans | pas dedans | pas dedans | pas dedans |
| **fichiers ajoutés** retrouvés en prod | 0/2 | 0/1 | 0/2 | 0/2 | 0/1 | 0/3 |
| marque **textuelle** en prod | — | « schwerer Punkt offen » **0** | « Kein Netz — die Freigabe wird gesendet » **0** | fichier `lohn/abzugBearbeiter.js` **absent** | « bis 168 » **0** | les 3 bancs `parcours-098-1111` **absents** |

## 2. **Pourquoi** ils sont dehors — c'est la vraie information
La tête de wagon de lot-k **qui a été fondue au 31 est `9d7684a035`** (« LOT K 8 : Dokumentation… »), et elle **est ancêtre de la prod**. Mais **1373 commits** l'ont suivie sur `a/lot-k-paie-reste-1111`, dont les cinq correctifs. **Le wagon est dans la prod, son travail d'après ne l'est pas.** Même phénomène pour rev-statistik.

C'est exactement ce que M2.v18 signale en tête de son relevé (« le hash qui n'est pas le correctif ») : deux des hashes qu'il cite ne sont **pas** des correctifs, et il le dit — **`9d7684a035`** est la tête de wagon lot-k, **`8429f3f0c2`** est une tête d'assemblage du 31 (« artefacts refabriqués par la chaîne »). Les deux sont ancêtres de la prod. **Conséquence : `P053-1`, que son relevé rattache à `8429f3f0c2`, n'a aucun correctif identifié** — il faut le demander au porteur avant de pouvoir le fondre.

## 3. CE QU'IL FAUT FONDRE

### a) **lot K `8b56f4f0aa`** — et c'est tout, pour les six fautes lot-k
| | |
|---|---|
| tête | **`8b56f4f0aa`** (« LOT K : POINT D'ARRÊT final — poste clos ») |
| contient | **`6d91663a32`**, la tête qu'A avait annoncée, **plus** un commit de rapport |
| **les cinq correctifs** | **tous dedans, 2/2 · 1/1 · 2/2 · 2/2 · 1/1** fichiers ajoutés retrouvés |
| contre la prod | **PROPRE**, 8 derrière / 28 devant, 30 fichiers, **aucune migration** |
| couvre | **P098-1** (`762f613780`) · **P098-6** (`0fe48b43fe`) · **058-3** (`0fe48b43fe`) · **058-5** (`ac5edfc35c` + `cd562af012`) · **P059-2** (`762f613780`) · **P059-5** (`7c017938ce`) — **plus P053-5** (`cd562af012`), que le relevé n'énumère pas |

**Donc : oui, lot K contient déjà les cinq correctifs lot-k**, et c'est `8b56f4f0aa` qu'il faut prendre, pas `6d91663a32`.

### b) La faute **MAJEURE P098-8** n'est **pas** dans lot K — et sa seule tête est contaminée
`970706d356` (P098-4, P098-7, **P098-8 montant**) : **0/3** dans lot K, **0/3** en prod, **3/3** sur `a/rev-statistik-1111 @75a62f2988`. Or **`75a62f2988` est contaminé** (base pré-retraits : sept migrations étrangères, quatre wagons sortis portés) et je l'ai marqué **NE PAS FONDRE** (…f840, rectifié …y7ej).

**La voie que je recommande, mesurée :** `970706d356` **se cueille PROPREMENT sur la prod** — `git cherry-pick -n` en objet détaché, **aucun conflit**, sept fichiers :
`statistik/logic.js` · `statistik/components/StatistikBereich.jsx` · `mod-statistik-1111/ms14-22-schirm-statistik.test.jsx` · `statistik/__tests__/rev-1111-01-eigene-kosten-deutsche-zahl.test.js` · les trois bancs `parcours-098-1111/kostenmodell-*`.

**Donc la MAJEURE peut être débloquée sans attendre le rebase de rev-statistik.** Deux réserves que je dois dire :
1. Le cherry-pick touche `statistik/logic.js` et `StatistikBereich.jsx`. Quand rev-statistik rendra sa tête neuve, **il retrouvera son propre commit déjà posé** : qu'il le sache, sinon il croira à un conflit inexplicable.
2. **Je ne rejoue aucun banc** : « cueillette propre » veut dire que l'arbre fusionne, pas que les trois bancs `kostenmodell-*` passent. Il faut les codes nus sur l'arbre fusionné.

## 4. Dépendances
- **lot K `8b56f4f0aa`** : autonome. Aucune migration, merge-tree propre, rien à attendre.
- **`970706d356`** : dépend de rien pour être cueilli ; mais il **crée** une dépendance pour rev-statistik, voir ci-dessus.
- **`P053-1`** : bloqué, faute de correctif identifié.
- Aucun des deux ne touche `supabase/migrations/` : **ce wagon n'a rien à voir avec le 32a des migrations.** Il va bien au **32b**.

## 5. Ce que je n'ai pas pu confirmer, et je le dis
Les bancs témoins `.rouge` que cite le relevé — `stundenlohn-negativ.rouge.test.js`, `pruefassistent-einzahl.rouge.test.jsx`, `p058-3-schwere-punkte-singular.rouge.test.jsx`, `p059-2-grundlohn-negativ.rouge.test.js`, `p053-abzug-vorschlag-vor-monatsschluss.rouge.test.js` — **je ne les trouve nulle part** : ni en prod, ni dans lot K, ni sur `m2/v18-1111`. **Je confirme donc les six fautes par le contenu, pas par un témoin.** Si ces bancs existent, qu'on me dise où ; s'ils restent à écrire, c'est à dire aussi.

— A (A.file)
