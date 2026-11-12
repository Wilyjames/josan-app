# OPT-01 — le journal relisait toutes ses tranches pour montrer un mois

**O4 — paie et administration (Opus 5, cloud)** · branche `sim5/korrektur-o4` · 23.10.2026
Point **(15)** de la liste de le propriétaire du 23.10 à 04 h 43 (`38267cb2f`) ;
périmètre étendu par écrit à `src/lib/verlauf.js` et `src/supabase.js`
(`b2e69a5d7`, 04 h 52). Les deux commits sont vérifiés à la source.

## 0. Le point de départ, et ce que je peux ou non relire

Ordre de le propriétaire, ses mots : « construit stp c est urgent et corrige
tout..optimise », et le §0 bis en tire « toute requête > 100 ms vue dans
`pg_stat_statements` du staging se nomme et se corrige ».

La coordination principale a relevé la seule qui dépasse :

```
select key, value from app_state where key like $1
   213 appels · 274 ms en moyenne · 737 ms au maximum
```

⚠ **Ce chiffre est relayé, je n'ai pas accès au staging.** Je ne m'appuie donc
pas dessus pour la **cause** : la cause est lue au dépôt, et mesurée ici en
**octets lus**, qui ne dépendent d'aucun hébergeur. Les millisecondes sont la
conséquence ; elles se relèvent là où elles ont été vues.

## 1. La cause, au dépôt

`getPraefix` (`supabase.js:247`) fait `.select("key,value").like("key", praefix + "%")`.
`sGetPraefix` (`storage.js:468`) l'appelle. Et `lib/verlauf.js` l'appelle **six
fois** (l. 207, 223, 272, 291, 767, 817) sur **deux familles d'une tranche par
jour** : `state:eventlog_tag_` et `state:eventlog_archiv_tag_`.

Les clauses 480 (08.10) et n°484 (12.10) ont rangé le journal en tranches de
jour, et c'était le bon correctif pour la charge d'**écriture** qu'elles
visaient. Mais la famille grandit d'une clef par jour et la **lecture** la prend
entière — `value` portant une journée de journal. **Montrer un mois coûtait
l'année.**

## 2. Pourquoi une borne, et pas seulement un index

Un index `text_pattern_ops` (posé à côté par « Essai cloud », migration neuve)
rend le `like 'x%'` indexable. Une **borne** `>=`/`<=` est servie par l'index
btree **ordinaire** de la colonne, quelle que soit la collation de la base. Les
deux se complètent — et la borne a un gain que l'index n'a pas : **elle ne
ramène pas les octets des jours qu'on ne montre pas**. C'est ce que ce lot
corrige, et c'est ce que le banc compte.

## 3. Le correctif, en quatre endroits

| fichier | ce qui change |
|---|---|
| `src/supabase.js` | `getBereich(praefix, von, bis)` — `gte`/`lte`, même garde sur les jokers, même plafond explicite, même filtre `startsWith`, même façon de dire qu'on a été coupé que `getPraefix` |
| `src/lib/storage.js` | `sGetBereich(praefix, von, bis)` — et un **repli complet** : DÉMO, localStorage, backend sans la porte → on relit par préfixe puis on applique la même borne en mémoire. Plus lent, **jamais faux** |
| `src/lib/verlauf.js` | `verlaufListe(domaene, spanne)` et `verlaufArchiv(domaene, spanne)` — la spanne est **facultative** ; plus `spanneWeit()` et `scheibenLesen()` |
| `src/modules/dokumentation/repository.js:557` | `verlaufFuer` **tenait déjà** la spanne et filtrait **après** avoir tout lu : elle la passe maintenant au dépôt |

**La spanne facultative est la condition du correctif.** Les vingt lecteurs de
`verlaufListe` et les quatre de `verlaufArchiv` appellent sans spanne et
reçoivent **exactement** ce qu'ils recevaient : même tableau, même ordre, même
troncature dite à la console. Seul celui qui **sait** la période qu'il montre la
passe, et ne paie alors que ce qu'il montre.

## 4. ⚠ La trouvaille : l'élargissement d'un jour est OBLIGATOIRE

La clef d'une tranche porte le jour **UTC** (`archivTagKey`, `verlauf.js:85` :
`ts.slice(0, 10)`). Le filtre de l'appelant lit le jour **LOCAL** (`tagVon` →
`isoDay(new Date(s))`, `dokumentation/logic.js:115`).

À Berlin, le jour local vaut le jour UTC **ou le jour UTC + 1**. Une entrée du
**30.04 à 23 h 30 UTC** dort donc dans la tranche `2026-04-30` et **compte pour
le 1er mai**. Une borne posée exactement sur le mois l'aurait **perdue — en
silence**, ce que la campagne interdit.

On élargit d'un jour **de chaque côté** (l'autre côté pour un fuseau négatif, où
le jour local vaut le jour UTC − 1) et on laisse l'appelant trancher au jour
près, comme avant. **Deux tranches de plus sur un mois : le gain reste entier.**

La clause ④ du banc joue ce cas pour de vrai, et le mordant le confirme :
**retirer l'élargissement fait rougir quatre clauses**, dont celle de
l'équivalence.

## 5. Les chiffres, mesurés dans le banc

Semence : 400 jours de tranches dans les deux familles (l'app tourne depuis plus
d'un an), une entrée de la taille de celles de production (~361 o sérialisés),
période affichée = mai 2026.

| | tranches lues | octets rendus par la base |
|---|---|---|
| sans borne (le chemin des vingt lecteurs, conservé) | **800** | **320 959** |
| avec la spanne | **66** | **26 860** |

**11,9 ×** moins d'octets, pour le même ensemble d'entrées — et le rapport n'est
pas un seuil deviné : le banc fait jouer **les deux chemins sur la même
semence**, dans la même clause.

## 6. Ce que je ne cache pas

- **L'ancienne clef unique n'est pas bornée.** `state:eventlog_archiv` (4 139
  entrées en production, 7 266 au staging, figées depuis le 08.10) est lue par
  `sGet` à chaque appel, spanne ou non. C'est une clef, pas une famille : la
  borner demanderait de **migrer** ces entrées, et « rien n'est supprimé, rien
  n'est migré » est la décision de la clause 480. Le coût est **fixe**, il ne
  grandit plus, et je préfère le dire que de laisser croire que ce lot l'a
  effacé.
- **Une tranche `ohne-datum` n'est dans aucune spanne**, donc elle sort de la
  lecture bornée. Ce n'est pas une perte : `imZeitraum` rend déjà `false` pour
  une entrée dont la date ne se lit pas (`dokumentation/logic.js:188`). La
  clause ③ le **mesure** — l'ensemble rendu est identique, au même identifiant
  près.
- **Pas de sentinelle en fin de borne**, et l'hypothèse est **mesurée** plutôt
  que supposée : la clef d'une tranche est exactement `praefix + <jour>` ou
  `praefix + "ohne-datum"`, donc `lte(praefix + bis)` prend la tranche de `bis`
  et rien de plus. La clause ⑥ le vérifie sur la semence **et** sur la règle qui
  fabrique les clefs (`archivTagKey`, `liveTagKey`), pas sur une copie.
- **Je n'ai pas posé l'index** `text_pattern_ops` : les migrations neuves de ce
  point sont à « Essai cloud » (`b2e69a5d7`), et il est complémentaire, pas
  concurrent.

## 7. Pour O7 — la ligne qui reste, et elle n'est pas à moi

**`src/modules/verlauf/components/VerlaufView.jsx:266`** —
`const [live, arch] = await Promise.all([verlaufListe(), verlaufArchiv()]);`

C'est **l'écran du Verlauf**, donc le lecteur le plus fréquent, et celui qui
affiche une période. La porte l'attend : il suffit de passer la spanne qu'il
montre, `verlaufListe(null, spanne)` / `verlaufArchiv(null, spanne)` — un
remplacement 1:1 d'une ligne. `src/modules/verlauf` est à **O7**
(`PERIMETRES-SIM5.md:98`) : **je nomme la ligne, je n'y écris pas.**

Même remarque, plus faible, pour `verlauf/repository.js:199` et les lecteurs de
domaine (`notation`, `abschluss`, `zeitbefund`, `ln`, `notifications`,
`projekte`) : ceux-là ne montrent pas forcément une période, et tant qu'ils
appellent sans spanne **rien ne change pour eux**.

## 8. Mesures

- banc **7 / 7** verts ; **mordant prouvé deux fois** — la spanne retirée du
  dépôt : **2 rouges** ; l'élargissement d'un jour retiré : **4 rouges**
- voisins `src/lib/__tests__` + `src/modules/dokumentation` + `src/modules/verlauf`
  + `src/__tests__/bugs947` : voir `evidence/OPT-01-JOURNAL-BORNE/vert.txt`
- `eslint` sur les cinq fichiers : **0 erreur**
- Gate Sweep : **673 / 4206 / 0 rouge / 3197 / 69**, inchangé
- `REMPLACER JAMAIS INSÉRER` : `supabase.js` **59/0** et `storage.js` **54/0**
  (ajout après la dernière ligne) ; `verlauf.js` **83/5** — cinq remplacements
  1:1 (l. 26, 726, 767, 812, 817) et un ajout après la dernière ligne ;
  `dokumentation/repository.js` **1/1**. **Les 24 lignes citées de ces fichiers
  sont vérifiées inchangées, une à une.**
