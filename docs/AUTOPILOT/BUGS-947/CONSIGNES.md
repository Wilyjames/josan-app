# Campagne BUGS-947 — consignes communes a tous les lots

Un rapport d'audit hors ligne a confirme **1007 defauts** dans josan-app au commit
`76b259d1c` (= `origin/v2-socle`). Le rapport complet est a cote, dans
`TOUS-LES-BUGS.md`. Il est decoupe en lots `L01` a `L16`, un fichier par lot,
sans recouvrement de fichiers entre lots.

Chaque lot est tenu par une session. Ta session en tient **un seul**.

---

## 1. Ta base de travail

Une session cloud demarre sur `main`, qui est gelee au 15.07.2026 et **n'est pas**
le code courant. Premiere chose a faire :

```
git fetch origin
git checkout -B <ta-branche> origin/v2-socle
npm ci
```

`origin/v2-socle` vaut exactement `76b259d1c`, le commit sur lequel l'audit a ete
fait. **Les numeros de ligne du rapport sont donc justes sur ta base.**

## 2. Localiser un defaut

Un numero de ligne n'est pas derive du contenu : il ne casse pas quand le code
bouge, il ment. Meme quand il est juste, **verifie le TEXTE avant de modifier**.
Si la ligne citee ne porte pas ce que le rapport decrit, cherche la fonction par
son nom et corrige la ; si tu ne la trouves pas, c'est un `NON FAIT` avec motif,
pas une modification au hasard.

## 3. Ton perimetre est strict

Tu ne modifies **que** les fichiers listes en tete de ton fichier de lot. Les
autres lots tournent en meme temps sur les leurs : deux sessions qui ecrivent le
meme fichier, c'est le lot perdu pour les deux.

Si une correction exige de toucher un fichier hors perimetre (un appelant, une
signature partagee, une cle i18n), **tu ne le fais pas**. Tu notes dans ton
rapport : l'id du defaut, le fichier hors perimetre, et ce qu'il faudrait y faire.
La coordination route.

Exception : tu peux creer des fichiers neufs dans `src/__tests__/bugs947/<ton-lot>/`
et ecrire ton rapport dans `docs/AUTOPILOT/BUGS-947/RAPPORT-<ton-lot>.md`. Rien
d'autre dans `docs/AUTOPILOT/BUGS-947/`.

## 4. `src/legacy/App.jsx` : regle particuliere

Seul le lot **L01** touche ce fichier. Si tu n'es pas L01, tu ne l'ouvres que pour
lire.

Pour L01 : les registres et instruments de la campagne LAUF 4 portent **27 222
citations** `App.jsx:<n>`. Une seule ligne inseree au milieu en deplace quatorze
mille. Donc :

- on corrige **par remplacement** de la ligne existante, autant de lignes apres
  qu'avant ;
- **aucun commentaire ajoute** dans App.jsx (un commentaire est une insertion) ;
- si une insertion est vraiment inevitable, elle est **ecrite dans le rapport**
  avec ses coordonnees, et le recalage est laisse a la coordination.

## 5. Ce qui est interdit

- Deployer. `npm run deploy`, `deploy:staging`, `deploy:beide`, `wrangler` :
  **jamais**. Le deploiement appartient a la fenetre de le propriétaire, a la fin.
- Les scripts dangereux : `npm run test:db`, `scripts/db-apply*`,
  `production-factory-reset`, et tout script de `scripts/v10/` qui ecrit, remet a
  zero ou seme (`reset`, `seed`, `write`).
- Toucher a la base Supabase de production.
- **Monter un plafond de banc.** Les digues de la maison ne montent jamais. Si un
  banc passe au rouge a cause de ta correction, c'est le code ou le banc qui se
  corrige, jamais le seuil.
- Reecrire l'historique, `push --force`, fusionner dans `v2-socle`, ouvrir une PR.
- Ajouter des cles neuves dans `src/i18n.js` (hors lot L02). Reutilise un libelle
  existant ; si un texte neuf est indispensable, signale-le dans le rapport.

## 6. Tests

Pour chaque defaut `C-SUR`, `HIGH` et `MEDIUM` que tu corriges, ecris un test de
non-regression dans `src/__tests__/bugs947/<ton-lot>/<id>.test.js` : il doit
**echouer sur le code d'avant** et passer apres. Pour les `LOW`, un test est
bienvenu mais pas exige.

Lance, dans cet ordre :

```
npx vitest run src/__tests__/bugs947/<ton-lot> --maxWorkers=1
npx vitest run <les tests existants des modules que tu as touches> --maxWorkers=1
npm run lint
```

Le lint est a zero dans ce depot : il doit le rester. Ne lance **pas** la suite
complete (`npm test`) : 445 fichiers, c'est le travail de la coordination a la fin.

## 7. Refuser un defaut

Un defaut peut etre faux, deja corrige, ou accompagne d'une correction qui casse
autre chose. Dans ce cas tu le **refuses avec son motif**, ecrit dans le rapport.
Un refus sans motif n'existe pas, et le motif voyage : il sera lu par qui
reprendra le sujet.

## 8. Ordre de travail

`C-SUR` d'abord (les plus sures, deja prouvees par un test node), puis `HIGH`,
puis `MEDIUM`, puis `LOW`. Commite par paquets coherents, souvent, sur ta branche.

## 9. Messages de commit

En ASCII, sans accents. Une ligne de titre qui dit ce qui est repare, pas le
numero du lot seul. Puis, a la fin :

```
Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
```

## 10. Ton rapport

`docs/AUTOPILOT/BUGS-947/RAPPORT-<ton-lot>.md`, mis a jour au fur et a mesure,
et pousse avec ta derniere livraison. Une ligne par defaut de ton fichier de lot :

```
| Id | CORRIGE / REJETE / NON FAIT | commit ou motif | test ajoute |
```

Et en tete : le compte (corriges, rejetes, non faits), les fichiers hors
perimetre a router, les insertions signalees, et ce que tu n'as pas pu verifier.

Termine par :

```
git push -u origin <ta-branche>
```

La coordination fond les branches, joue la suite complete et deploie.
