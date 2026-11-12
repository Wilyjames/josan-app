# ABW-X14-ACCOUNT-02 — CORRIGÉ

**Ligne** : O2 les règles · **Verdict** : CORRIGÉ · **Reproduit** : oui, rouge d'abord.
**Décision appliquée** : le propriétaire, 21.10.2026 au soir, lecture **(c)** — « `josan:anzeige`
se cloisonne **par compte, sur l'appareil**. Chacun retrouve SON choix sur CE poste ;
le compte suivant n'hérite plus de rien. » `josan:navigation` suit la même règle
(CONSIGNES §0 bis, décisions du 21.10 au soir n°2 et du 22.10 au matin n°7).

Le dossier d'O1 (`fix/ABW-X12-PERSIST-01.md` §5, `fix/ABW-X14-ACCOUNT-02.md`) posait
les trois réponses possibles et recommandait (c). le propriétaire a tranché (c). Ce fix
l'exécute.

## 1. Reproduit — le rouge, pour la bonne raison

Banc : `src/__tests__/sim5-x12-die-sprache-eines-bueroprofils-wohnt-am-geraet.test.js`,
copié d'`origin/sim5/korrektur-o1` et étendu de huit clauses (⑦ à ⑭). Les six
clauses d'O1 (① à ⑥) sont **gardées intactes** : elles prouvent que Wortlaut 207 et
208 tiennent toujours, et aucune n'a été affaiblie.

Sortie : `evidence/ABW-X14-ACCOUNT-02/fix/rouge.txt` — **5 rouges, 9 verts**, pris sur
`src/lib/ui-schrift.js` **remis à HEAD** (copie de fichier, l'index git n'est pas
touché : d'autres fenêtres le partagent).

Le rouge central, mot pour mot ce que S5 a vu à l'écran du staging :

```
⑦ LE FAIT MESURÉ PAR S5 : le compte SUIVANT n'hérite de rien
AssertionError: B n'a rien choisi ici : il ne récupère ni la langue ni le thème de A:
  expected { theme: 'dark', lang: 'ro' } to deeply equal {}
```

Les quatre autres : ⑧ le choix de A lui est repris quand B écrit ; ⑩ le repli du menu
de A est celui de B ; ⑪ rien ne porte le nom d'un propriétaire ; ⑫ la valeur non
cloisonnée est héritée.

**Pourquoi ⑨ (`josan:navigation`) est déjà verte dans le rouge, et ce n'est pas une
assertion complaisante.** `merkSpeicher()` vit entier dans le module neuf : il ne
dépend pas de `ui-schrift.js`, donc il fonctionne dès que le module existe. Le rouge
ci-dessus mesure précisément ce que le câblage de `ui-schrift.js` répare, et rien de
plus. Le premier rouge de ce lot, pris avec le module posé mais **inerte** (aucun
fichier câblé), rendait bien **6 rouges sur 14** — ⑨ comprise.

## 2. La cause

Trois clefs de l'appareil, une seule case chacune, **sans nom de propriétaire** :

| Lieu | Ce qu'il fait |
|---|---|
| `src/lib/ui-schrift.js:186, 235, 244, 271, 284, 290, 353, 358` | cinq accès directs à `josan:anzeige` — thème, taille, police, **langue**, repli du menu |
| `src/lib/navigation/merkliste.js:82, 88` | deux accès directs à `josan:navigation` — récents et favoris |
| `src/AuthGate.jsx:857-961` (`signOut`) | n'efface ni l'une ni l'autre, **délibérément** |

Ce n'est pas un oubli, et O1 a raison de le dire : `src/lib/geraete-schluessel.js:8-13`
— « les effacer, ce n'est pas vider un cache, c'est **perdre le choix de quelqu'un** —
et pour la langue, c'est le lui reprendre sans le lui dire. » Effacer à la
déconnexion aurait échangé un défaut contre un autre, plus large.

**La cause exacte est donc l'absence d'un nom sur la case, pas l'absence d'un
effacement.** Une case qui ne dit pas à qui elle est se donne au premier venu.

## 3. Le correctif — le plus petit qui ferme la cause

**Un module neuf, `src/lib/geraete-konto.js`, et rien d'autre dans la maison.**
Il est la seule autorité du cloisonnement : « trois autorités pour un fait », c'est
le défaut du 13.09 que `geraete-schluessel.js` existe pour empêcher.

**Aucune clef nouvelle, aucune forme nouvelle pour les lecteurs.** Le cloisonnement
vit **dans** la clef, sous deux champs réservés (`#konto`, `#konten`) qu'aucun
réglage ne peut porter ; les champs du compte en place restent au **premier niveau**,
là où tous les lecteurs les cherchent déjà. `modules/schale/gruppen.js`, `lib/menue.js`,
`navigation/merkliste.js` et la liste des préfixes de la diagnose lisent exactement
ce qu'ils lisaient. Une clef nouvelle aurait été dénoncée « außerhalb des Schemas » —
la récidive de 2026-09-13.

**On ne reprend son choix à personne.** Le réglage de celui qui part n'est pas
effacé : il est **garé** sous son nom et lui revient dès qu'il revient. C'est mot
pour mot la doctrine de `ausstand:fremd` (`lib/storage.js:842-862`, 03.09.2026),
écrite pour un téléphone de chantier qui passe de main en main : « un changement de
compte ne perd rien et ne mélange rien ».

**L'identité vient d'une seule source**, `kontoAktuell()` (`lib/storage.js:880`), qui
lit `window.storage.kontoId()`. La maison l'a déjà écrit (`storage.js:876-879`) :
« une seconde lecture de l'identité finirait par dire un autre compte. »

**Hors navigateur, rien.** Sans `window` — un banc, un rendu hors ligne — il n'y a ni
poste ni compte : le module rend la clef telle quelle et **n'écrit pas un champ de
plus**. C'est ce qui tient verts, sans y toucher, `JOSAN-V2-R18`, `D5`, `S187-2` et
`N4`, qui affirment la forme brute de la clef.

### Fichiers

| Fichier | Geste |
|---|---|
| `src/lib/geraete-konto.js` | **neuf**, 242 lignes — l'alignement, le garage, la migration, et `merkSpeicher()` |
| `src/lib/ui-schrift.js` | les cinq accès directs passent par `anzeigeStand` / `anzeigeSchreiben` ; **+32 / −40**, le fichier raccourcit de 8 lignes |
| `src/__tests__/sim5-x12-…-wohnt-am-geraet.test.js` | le banc d'O1, +8 clauses (14 au total) |

`src/lib/navigation/merkliste.js` : **pas touché**, et c'est voulu (§5).

### ⚠ Les trois citations du LAUF 4 tiennent, à la ligne près

`HERITAGE-LAUF-4.json` cite `src/lib/ui-schrift.js` **:95, :126 et :334**
(symbole `fsVariablen`). Mon premier jet ajoutait une ligne d'`import` en tête : les
trois citations glissaient d'un rang — exactement le défaut que les CONSIGNES
nomment (« dix lignes ajoutées dans `verwaltung/repository.js` ont décalé les
citations et fait cinq rouges »).

Je n'ai **pas** recalé les artefacts du LAUF 4 : ils ne sont pas mon périmètre. J'ai
remis le fichier en face de ses citations — l'`import` absorbé sur une ligne
existante, et huit lignes de prose rendues à `lokaleAnzeigeSchreiben` (ce qu'elle
devient sous le cloisonnement) pour replacer `mitLokalerAnzeige`. Vérifié après
coup :

```
 95 | export function fsVariablen(prozent) {
126 | export function schriftAnwenden(wurzel, u) {
334 | export function mitLokalerAnzeige(u) {
```

Les huit lignes nettes qui manquent sont toutes **sous** la ligne 334 : aucune
citation ne les enjambe. Vérifié par les bancs, après coup :
`src/__tests__/lauf4/heritage.test.js`, `liens.test.js` et `imports-pass.test.js`,
**28/28 verts**.

## 4. La migration de l'existant

Décision de la coordination, 22.10 : « la valeur non cloisonnée trouvée au premier
chargement est **adoptée** par le compte **connecté à ce moment** — c'est lui qui
l'a choisie, sa session survit à la mise à jour — puis la clef ancienne disparaît ;
**sans session, elle est abandonnée**. »

Trois états se distinguent, et le troisième est celui qui a demandé du soin :

- `#konto` **absent** = jamais cloisonnée, l'existant d'avant ce jour ;
- `#konto` **= un identifiant** = elle est à lui ;
- `#konto` **= `null`** = elle a été **abandonnée**, personne ne la revendique, et le
  prochain compte n'en hérite pas. `null` n'est pas « absent » — c'est l'idiome que
  `lokalesMenue` emploie déjà (`ui-schrift.js:266-268`).

### Le piège qu'il a fallu écarter : une session qui se rétablit n'est pas une absence de session

`src/main.jsx:126` lit `lokaleAnzeige()` **au démarrage**, pour poser la langue avant
le premier écran — et à cet instant Supabase n'a pas encore rendu son compte :
`kontoId()` répond `null` alors que **quelqu'un est connecté**. Abandonner là aurait
repris son choix au propriétaire légitime, sans le lui dire : exactement le dommage
que la décision veut éviter, et retourné contre elle.

Le module ne tranche donc **pas** tant qu'un jeton `sb-<ref>-auth-token` est sur le
poste (`sitzungAmGeraet`). À la porte, sans jeton, il note l'abandon ; session en
cours de rétablissement, il attend. Clause ⑬ du banc.

## 5. Ce que je n'ai PAS fait, et pourquoi — `josan:navigation` est posé, pas branché

Le cloisonnement de `josan:navigation` **est écrit et vert** (`merkSpeicher()`,
clause ⑨). Il n'est pas branché depuis `merkliste.js`, et ce refus est délibéré.

`src/lib/navigation/__tests__/n4-merkliste.test.js:88` affirme :

```js
expect(MERK).not.toMatch(/logEreignis\(|import /);
```

`merkliste.js` **n'importe rien**, et c'est la garantie structurelle qu'il ne peut
pas écrire au Verlauf — « un passage sur un écran n'est pas un acte, et l'écrire
ferait de la navigation une surveillance » (`merkliste.js:7-10`). Mon premier
correctif y ajoutait un `import` : le banc l'a attrapé, et il a eu raison.

Je n'ai **ni affaibli ni contourné** cette garde (un `import{…}` sans espace serait
passé : c'est précisément ce qu'on ne fait pas). `merkliste.js` reçoit déjà son
magasin **en paramètre** — c'est là que le cloisonnement appartient. Je lui fournis
donc le magasin de ce compte, et je route les **trois lignes d'appel** à O1, à qui
`App.jsx` appartient : `ROUTAGE.jsonl`, avec la recette exacte (remplacement ligne
pour ligne, LAUF 4).

Seconde couture routée à O1 : `modules/schale/gruppen.js:60, 77, 98` lit et écrit
`josan:anzeige` en direct. Il **préserve** les deux champs réservés (l.98 réécrit
`{...basis, grp}`), donc rien ne fuit et rien n'est perdu ; il n'aligne simplement
pas, ce qui ouvre une fenêtre étroite au tout premier rendu suivant une connexion.
Le repli du menu ne porte ni droit ni argent : non bloquant. Recette exacte jointe.

## 6. Rejeu

| Banc | Avant | Après |
|---|---|---|
| `sim5-x12-…-wohnt-am-geraet` (14 clauses) | **5 rouges**, 9 verts | **14 verts** |
| les 9 voisins du domaine + les bancs de citations LAUF-4 (`heritage`, `liens`) | verts | **verts** (11 fichiers, 130 au total) |
| `src/lib/__tests__` + `src/modules/schale/__tests__` entiers | — | **264 fichiers, 3847 verts** |
| `gate-sweep.mjs` (673 portes) | 4206 verts, **0 rouge** | 4206 verts, **0 rouge**, inchangé |
| `src/__tests__/gate-sweep.test.js` | — | **38 verts** |

Sorties : `evidence/ABW-X14-ACCOUNT-02/fix/rouge.txt` et `vert.txt`.

**Aucune porte de repository n'est touchée** — le correctif vit dans `src/lib`, et le
registre `src/diagnose/gate-sweep.json` n'a pas bougé d'un octet (`git status` vide).

> ⚠ **Un rouge de l'atelier, pas du code, et je ne l'ai pas masqué.**
> `gate-sweep.test.js` a rendu `Test timed out in 20000ms` pendant qu'une suite de
> 264 fichiers tournait en parallèle. Rejoué seul, au calme : **38 verts en 82 s**.
> C'est la famille que les CONSIGNES nomment déjà pour le lot 555 (« un dépassement
> de 20 s sous charge qui passait en 883 ms au calme »). **Le timeout n'a pas été
> haussé**, et aucune assertion n'a bougé.

## 7. Ce qui ne change pas, et qu'il faut lire avant de croire que la règle a changé

**Wortlaut 207 et 208 tiennent entiers.** Rien ne monte au serveur : le thème, la
taille, la police et la langue restent des décisions de **ce poste**, et
`ohneAnzeige` les retire toujours de ce qui part au magasin partagé (clause ②,
intacte). On n'a **pas** fait voyager la langue d'un appareil à l'autre ; on a
seulement arrêté qu'elle traverse les **personnes**.

**La langue d'un salarié reste celle de son dossier.** `App.jsx:3089` n'a **pas** été
touché, et n'avait pas à l'être : son `ui.lang` vient de `mitLokalerAnzeige`, donc de
`lokaleAnzeige()`, donc d'une lecture désormais alignée. Clause ⑤ du banc, intacte.
Un salarié sans valeur propre part de `stammdaten.sprache`, jamais du choix du
précédent.

**Et le `#konten` ne grossit pas sans fin** : huit comptes garés au plus, le moins
récemment revu sort (`MAX_GEPARKTE_KONTEN`). Un quota plein coûterait le geste en
cours.
