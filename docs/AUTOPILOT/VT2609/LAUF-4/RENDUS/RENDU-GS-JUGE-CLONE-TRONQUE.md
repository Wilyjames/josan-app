# GS · le juge de la porte 3 répondait « non » quand il voulait dire « je ne sais pas »

**Branche** `gs-juge-clone-tronque`, posée sur `origin/v2-socle` = `71d168f346bc7d7fcc036f99ee8a46e85d37535b`
**Tête du lot** à lire dans le journal du commit.
**Source touchée, une seule** : `scripts/v10/lauf4/harmonie/p5-juger-les-mesures.mjs`
(md5 avant `8160f04e3c52b6d6da155a81d14e1c44`, identique sur le socle et sur `coordination-cloud`).

## Le défaut, et par où il est arrivé

`estAncetre(a, b)` — `p5-juger-les-mesures.mjs:90-93` dans la version posée :

```js
function estAncetre(a, b) {
  if (!a || !b) return null;
  try { execSync(`git merge-base --is-ancestor ${a} ${b}`, { cwd: W, stdio: "ignore" }); return true; } catch { return false; }
}
```

L'auteur avait prévu l'état « je ne sais pas » : `null` quand un argument manque. **Mais le `catch`
écrase tout échec en `false`.** Or sur un clone tronqué — ce que sont les fenêtres de nuage, y
compris celle qui écrit ces lignes — la commande échoue pour manque d'histoire, et le juge lit ce
`false` comme un « non » établi.

**Mesure des codes de sortie, 25.10.2026, sur ce dépôt (`shallow` : HEAD à 371 commits, « racines »
toutes datées du 23.10) :**

| question | sortie |
|---|---|
| `--is-ancestor <hors profondeur> origin/v2-socle` | **1** |
| `--is-ancestor <vrai non-ancêtre> origin/v2-socle` | **1** |
| `--is-ancestor origin/v2-socle origin/v2-socle` | 0 |
| `--is-ancestor deadbeef12 origin/v2-socle` | 128 |

**Les deux premiers cas sont indiscernables par le code de sortie.** Seul `128` se reconnaît. Ce
n'est donc pas l'erreur de git qu'il faut lire, c'est **la profondeur du dépôt**, et elle se lit
AVANT la question.

## Ce que ça faisait dire au juge

Chemin complet, tracé :

    clone tronqué → estAncetre rend false → `=== false` (l.109) → sortie_perimee TRUE
      → l.122-125 : « LE GÉNÉRATEUR EST À JOUR, SA SORTIE NON … demande donc de le REGENERER,
        pas de relire le code »
      → l.241 : alimente le constat ANCRE_HORS_REGISTRE dont le `quefaire` dit « régénérer »

Et par l'autre branche, `juge_plus_recent` (l.111), c'est ce que la mesure a attrapé en vrai.

**C'est la faute que l'en-tête du fichier interdit en propre** (« Condamner une fenêtre pour un
dossier incomplet serait une faute de juge ») et que sa propre règle nommait déjà sans que ce
chemin l'applique : **« QUAND GIT EST MUET, LE CHAMP LE DIT AU LIEU DE MENTIR »** (l.131).

## La correction

Trois états rendus, et un seul ajout de lecture :

- `true` **sur sortie 0 — fiable même tronqué** : une histoire coupée ne peut produire qu'un faux
  NON, jamais un faux OUI. On ne doute donc que des refus, et on ne perd rien ;
- `null` sur sortie 1 **si le dépôt est tronqué** (`git rev-parse --is-shallow-repository`, lu une
  fois et mémoïsé) ;
- `null` sur 128 ou tout autre mutisme de git ;
- `false` sur sortie 1 dans un dépôt complet.

Et le propagateur de la l.109 cesse d'écraser `null` : `estAncetre(...) === false` rendait `false`
pour un `null` (donc « pas périmé », une affirmation) ; il rend désormais `null` (« indécidable »).
Les deux phrases « indecidable hors du depot » nomment maintenant aussi l'histoire tronquée.

`estAncetre` et `depotTronque` sont exportés — pour qu'une mesure puisse les atteindre.

## Preuves

**① Le témoin avant/après, sur ce clone tronqué, même commande :**

```
AVANT  le REGISTRE est plus recent que ce juge : si un constat surprend, c est la table qui a
       bouge sous lui — relire le critere avant d accuser une ligne.
APRÈS  indecidable : hors du depot, ou histoire tronquee (clone shallow) — git ne peut pas
       distinguer un refus d un manque.
```

Le juge donnait une instruction **fausse et avec aplomb** : relire son propre critère plutôt que
de croire un constat, sur la foi d'une comparaison que git n'avait pas pu faire.

`sortie_perimee` reste `false` des deux côtés — ce cas-là se résolvait (sortie 0). **La correction
ne change que ce qui était indécidable, et rien d'autre.**

**② L'auto-contrôle du fichier : `node … --controle` → 19 cas sur 19, exit 0.** C'est l'instrument
de la maison pour ce fichier, et il couvre les 19 fautes connues du juge.

## Ce que ce lot NE fait pas, et pourquoi — à reprendre par quelqu'un

**Aucun banc n'est livré, et ce n'est pas un oubli : ce module ne peut pas être importé.** Ses
l.482-501 s'exécutent au chargement et appellent `process.exit`. Tout `import` depuis un banc
lance le juge entier et tue le processus — c'est pourquoi il n'existe aucun banc pour lui, et
pourquoi sa seule mesure est `--controle`.

Garder le CLI derrière `if (import.meta.url === pathToFileURL(process.argv[1]).href)` est le geste
qui le rendrait mesurable, **mais il change la façon dont le fichier est appelé** : c'est un lot à
part, à poser quand on sait qui l'invoque et comment. Je ne l'ai pas pris cette nuit pour ne pas
mêler une correction mesurée à un changement d'appel non mesuré.

**Reste nommé, avec sa date :** « rendre `p5-juger-les-mesures.mjs` importable (CLI gardé) » —
mesuré le 25.10.2026 sur `origin/v2-socle` `71d168f34`.

## Portée à vérifier ailleurs

`git merge-base --is-ancestor` n'apparaît qu'**une fois** dans tout `scripts/` (ce fichier). Mais
la porte C1 de la pose pose la même question : **si elle la pose depuis une fenêtre à clone
tronqué, son verdict d'ascendance est faux de la même façon.** Ce n'est pas mesurable d'ici — je ne
vois pas l'arbre de la pose. Transmis à POSE : à vérifier avant le train, par
`git rev-parse --is-shallow-repository` dans l'arbre qui exécute C1.
