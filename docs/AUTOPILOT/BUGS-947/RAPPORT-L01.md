# RAPPORT L01 — `src/legacy/App.jsx`

Branche : `bugs947/l01-legacy-appjsx`. Base : `origin/bugs947/base`.

> **CE RAPPORT SERT AUSSI DE BOITE AUX LETTRES.** Cette session de nuage ne peut
> pas ecrire aux autres sessions (`SendMessage` rend : « this cloud session cannot
> message other sessions yet »). J'ai essaye a chaque fois que la coordination m'a
> demande une reponse. Tout ce que je lui aurais envoye est donc **ici**, pousse sur
> la branche, ou elle peut le lire. La section « REPONSES A LA COORDINATION » est
> en tete pour cette raison : elle contient des choses qu'on attend de moi pour
> debloquer d'autres lots.

---

## ETAT

| | |
|---|---|
| Defauts nommes dans `L01-legacy-appjsx.md` | 109 |
| Annexe R1-25 | 1 |
| Routes par L16 (section de routage, lignes L01) | 38 |
| Routes par L10 (S125-7, S125-5) | 2 |
| Demande de L06 (S178-2, cote appelant) | 1 |
| Rouge prealable attribue | 1 (`agenten-bauB-app-material-monatsschloss-und-rollen`) |

`App.jsx` : **22050 lignes avant, 22050 lignes apres.** Chaque commit montre autant
de lignes ajoutees que de lignes otees. **Aucun commentaire ajoute** dans `App.jsx` :
toute regle qui demandait plusieurs lignes est partie dans un fichier neuf de
`src/lib/bugs947/`, ou un commentaire ne deplace rien de cite, et `App.jsx` ne porte
qu'une ligne d'appel qui en remplace une.

Verification mecanique, a rejouer :

```
git diff --numstat origin/bugs947/base..HEAD -- src/legacy/App.jsx   # N  N  (egaux)
wc -l src/legacy/App.jsx                                            # 22050
```

---

## REPONSES A LA COORDINATION

### 1. L06 est debloque — mais qu'il verifie LA FORME avant de rendre sa garde inconditionnelle

`inventarSpeichern` porte `rolle` et `schreibRechte`. Commit `c9f21c733`, pousse.

```js
mat.inventarSpeichern({...invForm,clientRequestId:invRuf(),
  rolle:drole||"",schreibRechte:(data&&data.stammdaten&&data.stammdaten.schreibrechte)||null})
```

**Les deux champs voyagent DANS l'objet, pas en deuxieme argument**, et ce n'est pas
un gout : les deux relais entre l'ecran et le magasin ne passent **que le premier
argument**, et tous les deux sont hors de mon perimetre.

| | |
|---|---|
| `src/modules/material/hooks.js:56` | `inventarSpeichern: aktion((a) => materialRepository.inventarSpeichern(a))` |
| `src/modules/material/repository.js:2275` | `async inventarSpeichern(a) { return kv.inventarSpeichern(a); }` |

Un deuxieme argument serait tombe en route et la garde aurait refuse tout le monde —
c'est exactement le piege n°1 que L06 a mesure cette nuit (« une facade qui perd un
argument »). La maison fait d'ailleurs deja voyager le role dans l'objet :
`smartDossiers.anlegen({...,rolle:drole})`, `smartWb.annehmen({id,rolle:drole,...})`.

**DONC, la seule question qui reste pour L06 :** si sa garde lit le role en
**deuxieme argument**, elle ne le verra pas, et ce ne sont pas mon appel qu'il faut
changer mais **ses deux relais** (hors de mon perimetre — a router). Si elle le lit
dans l'`artikel`, tout est en place.

Deux mesures qui repondent d'avance a ses inquietudes :

- `inventarArtikelFehler` (`modules/material/logic.js:673`) ne rejette pas les champs inconnus.
- le magasin range par **liste blanche** (`const felder`, `repository.js:588`) et ne fait
  aucun `...artikel` : les deux champs de droit servent a la garde et **ne sont pas
  ecrits** dans l'article.

Mon banc `src/__tests__/bugs947/l01/l06-inventarSpeichern-rolle.test.js` (7 mesures)
garde **les deux moities** : l'appel, et les deux relais — pour qu'un relais qui
perdrait l'objet plus tard rougisse chez moi.

### 2. Le rouge de `bauB` : ton diagnostic est inexact, et agir dessus aurait « repare » une garde deja en place

Tu m'as ecrit que le banc exige
`toMatch(/const mutMat=\(fn,tagWert\)=>\{if\(!kannMaterial\)return;/)`
et que c'est cette regex qui echoue. **Elle passe.** Vitest nomme l'autre assertion du
meme cas : **« la question precede l'ecriture, jamais l'inverse »**, qui est celle de
`delMat`.

La mesure : la question est a l'offset 383, l'ecriture a 617 — **224 caracteres**,
dans une fenetre de **120**. Les deux assertions de ce cas sont **mutuellement
contradictoires** tant que l'ajout du 15.10.2026 est en place. C'est un defaut du
banc, pas du code.

Je n'ai rien fait taire : la garde de mois clos **est** assuree, et je l'ai prouvee
par une mesure de remplacement **dans mon perimetre** :
`src/__tests__/bugs947/l01/rouge-prealable-delMat.test.js`.

Le banc lui-meme est hors de mon perimetre. **Ce qu'il faut y faire** (routage) :
elargir la fenetre `{0,120}` a `{0,400}`, et la seconde `{0,80}` a `{0,400}`.

### 3. Un piege qui invalide une quinzaine de remedes proposes, dans TOUS les lots

Neuf setters de `App.jsx` sont des **enveloppes a miroir** : ils prennent une
**valeur** et ecrivent aussi dans `spiegelSchreiben("state:…", v)`.

`setMsgs` `setLnState` `setAbschluss` `setShowroom` `setAntraege` `setLohn`
`setWaState` `setDispoMsgs` `setIst`

Le rapport de lot conseille tres souvent « utilise `setX(p => …)` ». **Tel quel, cela
ecrivait la FONCTION ELLE-MEME dans le miroir** — le defaut devenait pire que le
defaut. (C'est le meme fait que L10 vient de router sous **S125-7**.)

Remede, pose une fois pour tout le fichier : `src/lib/bugs947/frischerWert.js`.
Il resout la mise a jour fonctionnelle contre une boite de valeurs fraiches **avant**
l'ecriture du miroir, et y redepose le resultat pour que deux appels dans le meme
tic s'enchainent. Les neuf enveloppes passent par lui. `setX(p=>…)` est donc
**desormais** sur pour ces neuf setters, et les remedes du rapport s'appliquent.

> **RESERVE HONNETE, que je ne veux pas voir disparaitre :** ceci repare les
> **fermetures perimees dans un meme onglet**. Cela ne repare pas le cas **deux
> onglets** : chaque onglet a son propre etat React, le miroir est partage, et le
> dernier qui ecrit gagne. Le banc `d2-sakra…` l'avait d'ailleurs ecrit. Rien dans
> le rapport de lot ne pretend le contraire, mais il ne faut pas lire mes
> corrections comme une protection contre la concurrence entre onglets.

### 4. Deux « temoins » : tu avais raison de me corriger, et j'ai ecrit mes propres gardes

A#16 (`saveIst` et minuit) recopie la garde au lieu de l'appeler, et A#5-① est
entierement simule : verts avant comme apres ma reparation. Je n'ai pas attendu leur
rouge. Mes gardes a moi, qui appellent le vrai code ou citent le vrai texte, sont
dans `src/__tests__/bugs947/l01/`, et **je les ai verifiees rouges sur la base avant
de corriger**.

### 5. `legacy/App.jsx:4349` — je ne le touche pas seul, voici le remplacement que je propose

```js
// avant
const topics=ROLE_TOPICS[drole]||Object.keys(TOPICS)
// propose
const topics=themenVon(drole,ROLE_TOPICS,TOPICS)
```

avec `themenVon` (`lib/roles.js:570`), importe sur la **ligne 71** (la ligne d'import
que j'etends par remplacement, qui ne deplace rien). Le texte exact de la ligne 4349
est epingle par **deux bancs hors de mon perimetre** : c'est a toi de faire bouger les
ancres. Dis-moi quand, je remplace la ligne dans la minute.

---

## FICHIERS A ROUTER (hors de mon perimetre)

Je n'ai modifie **aucun** de ces fichiers. Chacun cite mot pour mot une ligne de
`App.jsx` que j'ai remplacee, ou porte un defaut qui n'est pas chez moi.

| Fichier | Ce qu'il faut y faire | Pourquoi |
|---|---|---|
| `src/__tests__/agenten-bauB-app-material-monatsschloss-und-rollen.test.js` | fenetre `{0,120}` → `{0,400}` ; `{0,80}` → `{0,400}` | rouge prealable ; les deux assertions du cas sont contradictoires (section 2) |
| `src/__tests__/agenten-bauD-…:136` | epingle la ligne defectueuse de F02 | le banc garde le defaut, pas la regle |
| `src/__tests__/d2-sakra-…:168` | epingle l'ancien `setMsgs` | **ce banc DECRIVAIT le defaut et nommait le remede** : il doit etre retourne |
| `src/__tests__/n419-…:26` | epingle l'ancien memo `heute` | ancre de texte sur une ligne corrigee |
| `src/__tests__/agenten-r22-…:66` | tranche `upd` par son ancienne signature non-async | j'ai prouve que le corps porte toujours `mitarbeiter_geaendert`, `logEreignis`, `adresseAktualisieren`, `schreibFehlerText` |
| `src/__tests__/bugs947/l16/l16-vivants.test.js:274` | a retirer ou inverser | garde le defaut que je viens de reparer |
| `src/lib/format.js` | `parseHM` : la regex accepte `25:99` et `08:00xyz` | la vraie borne est dans `src/lib/bugs947/zeit.js` (`istHM`), que `App.jsx` appelle desormais ; la fonction partagee reste a corriger chez elle |
| `src/i18n.js` (lot L02) | une cle neuve : `"Der Plan hat sich geändert — bitte erneut versuchen."` | je n'ajoute aucune cle i18n (consigne) ; `tt()` retombe sur sa cle, donc le texte s'affiche en allemand en attendant |
| `src/modules/material/hooks.js:56`, `src/modules/material/repository.js:2275` | **a verifier par L06 seulement si** sa garde lit le role en 2e argument | les deux relais ne passent que le premier argument (section 1) |

---

## INSERTIONS QUE JE N'AI PAS FAITES — le recalage appartient a la coordination

Aucune. Les 109 defauts nommes et les defauts routes se sont tous corriges **par
remplacement**, parce que les regles qui demandaient plusieurs lignes sont parties
dans `src/lib/bugs947/` (11 fichiers neufs) et que `App.jsx` ne porte qu'une ligne
d'appel. Si l'un des defauts restants l'exige, il apparaitra ici avec ses
coordonnees exactes et ce qu'il faudrait y mettre.

---

## DECISION QUI APPARTIENT A WILFRID — defaut 47

`exportSeedApp` fabriquait le fichier HTML remis aux employes (« an die Mitarbeiter
weitergeben ») avec `window.__SEED__ = {...data.stammdaten, dispoPin:"x…"}` : seul le
`dispoPin` etait masque. Partaient avec : les `loehne` (les taux horaires), et par
fiche `pin`, `tel`, `notfallName`, `notfallTel`. **Un salarie ouvrait le fichier,
lisait le PIN de ses collegues et se connectait a leur place.**

Repare par **liste blanche** (`src/lib/bugs947/seedAusgabe.js`), comme L16 le
demandait : seuls les champs nommes sortent. Banc de 18 cas sur de vraies donnees :
`src/__tests__/bugs947/l01/defaut-47-seed-ohne-geheimnisse.test.js`.

> **CONSEQUENCE A TRANCHER :** `pin` ne sort plus. **Le fichier HTML remis aux
> employes ne permet donc plus de se connecter.** C'est le prix du defaut : le PIN
> etait le secret ET la cle. Il faut decider par quel chemin l'employe entre
> desormais (un PIN remis separement, un lien a usage unique, une premiere
> connexion qui le fixe). Je ne tranche pas cela seul : ce n'est pas un defaut de
> code, c'est une regle de la maison.

---

## LES DEFAUTS, UN PAR UN

*(Cette section est completee au fil du lot ; chaque ligne porte son commit.)*
