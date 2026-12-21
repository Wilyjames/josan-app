# `zeitbefund:zf06_restrisiken` — une case Ist sans sa ligne miroir se voit

**État livré : AUS.** T44, lot P1 P56 (ZF-06, risques résiduels). Décision M6
du 16.11.2026 (message bus `20261116T154330Z-M6-M3_ma-b-yftv`).

## L'invariant

Après une écriture Ist, **chaque case de `state:ist` a sa ligne dans
`ist_zeiten`** (miroir `kv_spiegel.ist`, migration
`20261027020000_kvs_ist.sql`, `source_key = 'state:ist|' || <clé de case>`).
Une case sans ligne est un **ROUGE nommé** : semaine, jour, case.

C'est un invariant vérifiable, pas une règle de paie inventée : il ne dit pas
combien d'heures valent, seulement que les deux côtés du miroir portent les
mêmes cases. Le découpage de la clé (`^(.*)_(\d+)_(\d+)_(\d+)$`) est **celui de
la migration**, copié, parce que deux découpages finissent toujours par
diverger.

## Ce que la clé commande

| | Après une écriture d'une case de `state:ist` |
|---|---|
| **AUS** | rien : `ist_zeiten` n'est pas même lu, aucune entrée au Verlauf |
| **AN** | on lit, on **détecte**, on **journalise** — et **on ne refuse rien** |

Le refus par la porte viendra dans un **2e geste**, après mesure. Un miroir en
retard ne doit pas coûter ses heures à un homme : le guetteur est branché
**après** l'écriture, hors de la file du magasin, et tout y est avalé — il ne
peut pas faire échouer une saisie.

Un miroir **illisible** n'est pas un trou prouvé : on ne crie pas au rouge sur
une question qu'on n'a pas pu poser.

## Lecture de l'ordre, déclarée

M6 écrit « **Sous AUS** : on DÉTECTE et on journalise ». Toute la maison tient
l'autre règle — AUS = l'app d'aujourd'hui, octet pour octet — et une lecture
serveur de plus à chaque écriture Ist n'est pas « rien ». La détection est donc
posée **sous** la clé, éteinte. Si M6 voulait la détection inconditionnelle,
une ligne suffit : retirer la garde en tête de `zf06Nachpruefen`.

## La part 2 est fermée

« Plan non écrit en 10 s » : **FERMÉE au 44**, faute d'énoncé — le délai et la
conduite à tenir seraient inventés. La ligne revient à son porteur LZ. **Rien
n'est codé pour elle.**

## Fichiers

- `src/modules/zeitbefund/zf06Spiegel.js` — la clé et le guetteur. **Pur.**
- `src/modules/zeitbefund/zf06Leser.js` — la lecture d'`ist_zeiten` et
  l'entrée du Verlauf. Rien n'y entre clé éteinte.
- `src/modules/zeitbefund/repository.js` — `spiegelEintrag` appelle
  `zf06Wache` après l'écriture.

## Bancs

Deux, et le second est celui que CTRL a demandé (réserve o04w) :

- `src/__tests__/audit-remontee/p56-zf06-case-sans-ligne-miroir-pglite.test.js`,
  sur le harnais `r1-zf06-garde-server-pglite` (PGlite, migrations, REST
  simulé, `kv_spiegel.ist` allumé) : le témoin (le miroir pose la ligne), le
  trou nommé sans nom ni heure, l'absence de refus, AUS sans lecture ni
  journal, et le miroir illisible. Il appelle `zf06Nachpruefen`
  **directement** : il ne prouve donc **pas** le branchement.
- `src/modules/zeitbefund/__tests__/p56-zf06-ecriture-ist.test.js` — celui-là
  passe par la **vraie porte**, `zeitbefundRepository.istSetzen`, qui écrit
  `state:ist` par `spiegelEintrag` : le miroir lu, le trou nommé, l'écriture
  qui passe quand même, le miroir complet sans faux rouge, AUS sans lecture,
  et un guetteur qui casse sans coûter ses heures. **Rouge dès qu'on retire**
  `zf06Wache` **de** `spiegelEintrag` : 4 cas tombent.

## Allumage

La clé ajoute une lecture serveur par écriture Ist : la mesurer avant d'ouvrir,
et n'ouvrir le **2e geste** (le refus par la porte) qu'après cette mesure.

## Retour arrière

Retirer la clé de `app_config.read_from`, ou la mettre à autre chose que `an`.
Aucune migration, aucune donnée.
