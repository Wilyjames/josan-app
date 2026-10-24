# Un banc qui bascule selon le cache disque — nommé, mesuré, et pas réparé par moi

> **D2 ① rougit une fois sur trois sur un arbre qui n'a pas bougé d'une ligne.**
> Ce n'est ni le lot, ni le réseau : c'est une clause dont le travail coûte
> 4,3 s avec un cache chaud et plus de 60 s avec un cache froid, pour une
> échéance de 20 s. Elle mesure l'état du cache disque de la machine.

## 1. Comment il est apparu, et la faute de mesure qui l'a précédé

La course du dossier `src/__tests__/lauf4/` + `gate-sweep` a rendu **quatre
rouges**. Avant de les attribuer à quoi que ce soit, deux choses se voyaient
dans la sortie elle-même :

* **4,4 heures par banc** (15 880 100 ms pour une clause), 16 241 s au total ;
* trois processus `node` encore vivants **depuis 02 h 58**, ligne de commande
  vérifiée : ma propre course précédente, qui n'était pas morte mais **pendait**
  sans jamais rendre de sortie.

Les deux vitest se sont donc disputé la machine pendant toute la seconde
course. **Mesurer sous charge produit des rouges qui n'appartiennent à
personne**, et c'est exactement ce que la maison sait depuis le 22.10.

**Rejoués seuls, machine libre** : 4 fichiers, 125 clauses, **185 s**. Trois
cents fois plus vite.

| passe | verdict | durée |
|---|---|---|
| ① seuls | **125/125 vert** | 185 s |
| ② seuls | **1 rouge** : D2 ① | 160 s |
| ③ seuls | **125/125 vert** | 147 s |

Trois des quatre rouges étaient donc de la pure contention. **Le quatrième
bascule tout seul**, et c'est celui qui compte.

## 2. Ce que D2 ① fait vraiment

```js
function lecteursDe(phrase) {
  for (const rel of fichiersSource()) {          // src, scripts, supabase, public
    const texte = fs.readFileSync(path.resolve(RACINE, rel), "utf8");
    …
```

`fichiersSource()` marche quatre racines et rend **5 518 fichiers, 95,6 Mo**.
`lecteursDe` les relit **tous, en synchrone, à chaque appel** — et **deux
clauses l'appellent** (① et ②). Aucun cache, ni de la liste ni du contenu.

Mesuré sur cette machine :

| | coût |
|---|---|
| marche des dossiers | 102 ms |
| **un balayage complet, cache chaud** | **4 275 ms** |
| un second balayage, cache déjà chaud | 1 729 ms |
| **la même clause, cache froid (passe ②)** | **> 66 000 ms** |
| **échéance de la clause** | **20 000 ms** |

L'échéance tombe **entre les deux régimes**. Le verdict ne dépend donc pas du
dépôt mais de ce que le système de fichiers a gardé en mémoire — et un autre
vitest qui vient de passer suffit à vider ce cache.

## 3. Pourquoi je ne l'ai pas réparé

**Élargir l'échéance est interdit, et avec raison.** La maison a déjà retiré un
élargissement de trois échéances de bancs : un banc qui meurt à 20 s pile est un
fil-piège voulu. Je n'y touche pas.

**Et la réparation évidente ne suffit pas.** Mettre le balayage en cache ferait
passer deux balayages à un : de 8,5 s à 4,3 s **à chaud**, et de 130 s à 65 s
**à froid**. Le rouge resterait, simplement deux fois plus rare — donc **deux
fois plus difficile à attribuer la prochaine fois**. Une demi-réparation qui
rend un faux accusateur plus discret est pire que le laisser nommé.

Les deux vraies sorties appartiennent au lot de D2 :

| | ce que ça fait |
|---|---|
| **(a) un seul balayage partagé par toutes les clauses du fichier**, et le coût pris une fois pour toutes | règle le gros du coût sans toucher au critère ; reste à vérifier que le pire cas tient sous 20 s |
| **(b) chercher les deux phrases en une passe** et rendre les deux résultats | un balayage au lieu de deux, même résultat, même critère |

Ni l'une ni l'autre n'est un réglage d'échéance, et les deux gardent **exactement**
ce que la clause éprouve. C'est le lot de D2 qui doit choisir.

## 4. Ce que ça change pour qui lit un verdict

* **Aucun des quatre bancs**, et aucun module qu'ils importent, n'a été touché
  par les commits de ce lot — seul `kontrollen.mjs` l'est, et la **suite
  complète verte** de cette nuit (2 920 fichiers, 37 894 clauses, zéro rouge)
  le contenait déjà.
* Donc : **ces quatre rouges n'accusent pas le train 6.** Trois sont de la
  charge, un est un banc qui mesure le cache disque.
* **La règle de la maison à en tirer** : ne jamais lancer deux suites en même
  temps sur un poste, et vérifier qu'aucune course précédente ne pend **avant**
  de lancer la suivante — `Get-Process node` suffit. Un rouge né sous charge
  s'attribue à la charge jusqu'à preuve du contraire, et la preuve est le rejeu
  seul, trois fois.
