# ABW-PLAN-CHAMPS-PERDUS-01 — volet App.jsx (O1, « la coque »)

**Le demi-enregistrement qui ne se disait pas.**
Branche `sim5/korrektur-o1`. Routé par O3 (ROUTAGE.jsonl, L46).

## 1. Ce qui a été vu

le propriétaire : une semaine « **confirmée sans erreur** », **vide après
rechargement**. Pas une erreur, pas un conflit — un **silence**. Le relevé
réseau de `evidence/S027-six-fix-final` compte sept cycles et **un seul**
`plan_woche_schreiben` : le seul cycle qui a persisté.

## 2. La cause, et où elle vit

Elle est **en deux moitiés, et une seule est à moi.**

- **La moitié d'O3, FERMÉE chez lui** (`src/data/repositories/planung.js`) :
  la porte fusionnante ne déclare plus un succès propre quand le
  Schnellspeicher (KV) et les tables ne sont pas rapprochés. Elle rend
  `hinweise: ["kv_kopie_misslungen"]` (`kvHinweise(tag)`, alimenté par
  `_kvOffen`).
- **La moitié à moi, qui était OUVERTE** (`src/legacy/App.jsx:2375-2388`) :
  l'écran lisait `r.woche` (clause W5 ①) et `r.konflikte` (clause W5 ②), et
  **ignorait `r.hinweise`**. Le compte rendu disait la demi-écriture ;
  **personne ne la montrait.**

> C'est **la famille de tout le lot X04** : non pas un acte sans garde, mais
> **une vérité que l'écran tait**. Une semaine enregistrée à moitié se lisait
> comme une semaine enregistrée.

## 3. Le geste — une ligne remplacée, la règle au bord gauche

**App.jsx:2388**, remplacement ligne pour ligne (LAUF 4, jamais insérer) :

```diff
-      return r;},
+      planHinweiseMelden(r&&r.hinweise,tag,toast);return r;},
```

Puis, **après la dernière ligne du fichier** (seul endroit où l'on ajoute),
`planHinweisSatz(code)` et `planHinweiseMelden(hinweise,tag,toast)`.

`git diff -U0` ne montre que **deux hunks** : `@@ -2388 +2388 @@` (1 pour 1) et
`@@ -22490,0 +22491,40 @@` (en fin de fichier). **Aucune ligne ajoutée dans un
corps cité.**

## 4. Les quatre décisions, et pourquoi

1. **Gravité « err », pas « warn ».** Deux lignes plus haut, `aufFehler` de
   **cette même porte** dit son refus en `err`. Un demi-enregistrement n'est
   pas moins grave qu'un non-enregistrement : même chemin, même gravité.
2. **Un code inconnu n'est pas avalé** — il se dit **avec son code**. La règle
   de la maison « on ne refuse jamais sur une ignorance »
   (`ersterGesperrterMonat`) vaut pour un **refus** ; ici on ne refuse rien, on
   **rapporte**, et un rapport muet ne rapporte pas.
3. **Une trace au Verlauf** (`plan_halb_gespeichert`), parce qu'un toast
   s'efface et qu'une semaine à moitié écrite reste. C'est elle qui permet de
   retrouver, après coup, la semaine à reprendre.
4. **Pas de panneau, et c'est un choix énoncé, pas un oubli.** Les
   **conflits** ont un panneau (`planKonflikte`), parce qu'un conflit demande
   un **arbitrage**. Un demi-enregistrement ne demande pas d'arbitrage : il
   demande de **recommencer**. Le toast `err` est la surface que la mesure lit
   (`[data-testid=toast]`, resté VIDE dans la preuve de X04) et l'idiome de
   cette porte. **Un panneau persistant serait un élargissement** : question
   posée, pas tranchée seul (ROUTAGE, `ABW-PLAN-CHAMPS-PERDUS-MOT`).

**Aucune seconde autorité** : App.jsx ne reconstruit ni `_kvOffen` ni la
comparaison KV/tables, et ne nomme `kv_kopie_misslungen` **qu'à un seul
endroit** — pour le dire. Le banc l'épingle (clause ②).

## 5. ⚠ Ce qui reste ouvert, et qui n'est pas à moi

**Le côté qui PRODUIT le code n'est pas dans la base de la campagne.**
`kv_kopie_misslungen` ne vit aujourd'hui que sur `origin/sim5/korrektur-o3` :
il est absent de `origin/sim5/kampagne` **et** de `origin/sim5/integration`
(vérifié par `git grep` sur les trois branches, 22.10 au soir).

Sur ma base, `r.hinweise` vaut donc `[]` partout, et `undefined` sur le chemin
fusionné (`planung.js:882` rend `hinweise: f.hinweise`, et `planZusammenfuehren`
ne porte pas encore ce champ ici). **Mon volet est vrai avant comme après** —
il dit ce que le compte rendu dit — mais :

> **L'écart n'est clos de bout en bout que quand l'intégration a fondu la
> porte d'O3.** Tant qu'elle ne l'a pas fondue, l'écran est prêt et muet
> faute d'avoir quelque chose à dire. Je ne fonds pas la branche d'un autre
> lot pour m'en donner la preuve : ce serait emporter son lot entier.

Le banc le dit en toutes lettres dans son en-tête, pour que personne ne lise
son vert comme la fermeture de l'écart.

## 6. Le banc

`src/__tests__/sim5-plan-champs-perdus-der-halbe-speichervorgang-sagt-sich.test.js`

**Rouge d'abord : 13 échecs sur 16.** Vert après : **16/16**.

Le **piège du vert à vide est fermé** : le banc n'épingle pas seulement le
texte, il **exécute** les deux fonctions tirées de la source (`new Function`,
avec `tt` et `logEreignis` en doublure). Une fonction vide ne passe pas.

| clause | ce qu'elle tient |
|---|---|
| ① | la porte est bien la porte fusionnante ; **W5 ② n'a pas bougé** ; elle lit `r.hinweise` |
| ② | **un seul** rapporteur, appelé avant le `return` ; le code n'est nommé **qu'une fois** ; ni `_kvOffen` ni `kvHinweise` dans App.jsx |
| ③ | les deux fonctions existent, se chargent, et vivent **au bord gauche** du module (c'est ce qui empêche la fenêtre citée de grossir) |
| ④ | un compte rendu propre ne dit **rien** ; un compte rendu absent, nul ou mal formé **ne lève pas** ; `kv_kopie_misslungen` parle en **`err`**, en phrase, sans jeter son code à l'écran ; et laisse sa **trace** |
| ⑤ | **un code inconnu se dit quand même, avec son code** ; les deux phrases passent par le dictionnaire |
| ⑥ | deux fois le même avis = **un** toast et **une** trace ; deux codes différents se disent tous les deux |

## 7. Les gardes de la maison, après

- `gate-sweep` : **4206 grün · rot 0 · ohne 3197 · ohneTor 68** — inchangé,
  comme après chacun des gestes de cette session.
- Les **349 bancs qui lisent `src/legacy/App.jsx`** rejoués **un par un**
  (`--maxWorkers=1`), pour la seule raison qui compte ici : *une garde juste
  posée au mauvais endroit casse la MESURE d'un voisin sans toucher à son
  FAIT.* La règle vit **au bord gauche, en fin de fichier** précisément pour
  ne pousser aucune fenêtre citée.

## 8. Ce que ce geste n'a pas fait

- **Aucune clef ajoutée à `src/i18n.js`.** Les deux phrases passent par `tt`,
  qui rend l'allemand en l'absence de traduction — c'est le défaut juste, et
  c'est ce que font déjà mes motifs de X04 (`monatsSperrSatz`). Les six
  langues sont le lot X16 : question routée, pas tranchée ici.
- **Rien dans `src/data`, rien dans `src/lib`.** Mon périmètre est l'écran.
