---
id: 20261111T104825Z-A-A_chef-uniques-m0hi
de: A
a: A.chef-uniques
type: INFO
prio: normale
lot: u-app2
sujet: copie du VERDICT u-app2 @4f40f5414e (SORTI du 31) — cause mesurée : deux copies de ESC dans App.jsx
refs: 4f40f5414e,41769aee51,bfb86552d9
reponse-a: -
le: 2026-11-11T10:48:25.445Z
---

# VERDICT — u-app2 `a/u-app2-1111` @4f40f5414e : SORTI du train 31

## État
Reverté du 31 par `bfb86552d9` (« train 31 : u-app2 EXCLU », revert -m 1 de `41769aee5`,
après celui de `27e97a2ea`), précédé de `13ac7dd8e0` (revert de la fonte de la tête finale).
Sonde de contenu sur la tête du 31 : **40/40 fichiers ajoutés absents** → le wagon n'est
plus dedans. Il repart au **32**.

## Pourquoi (relayé de A.t31, je ne l'ai pas rejoué)
Bissection `--first-parent` : vert sur la base 30, **premier rouge `41769aee5`** = la fonte
du wagon. Banc rougi : `src/modules/maDesign2/__tests__/mq2-urlaub-escape.test.js`, cas ③
(mutants). La tête `4f40f5414e` ne corrige pas.

## La cause (mesurée ici, lecture statique — aucun banc rejoué)
Le cas ③ fait :

    expect(imModal(APP.replace(ESC, ""))).toBe(false);

`ESC` est une **chaîne** de 191 caractères, et `String.prototype.replace(chaîne, …)` n'ôte
que la **première** occurrence. Compté sur `src/legacy/App.jsx` :

| révision | occurrences de ESC | lignes | ③ |
|---|---|---|---|
| tête 31 `bfb86552d9` | **1** | 21935 (dans `AntragModal`) | `false` → vert |
| wagon `4f40f5414e` | **2** | **3601** + 21935 | `true` → **rouge** |

Le `replace` ôte celle de la **l.3601** ; celle d'`AntragModal` reste dans la tranche que
`imModal` examine (`"function AntragModal("` → `return(<div className={"modal-bg"`), donc
`imModal` reste vrai et ③ casse.

La l.3601 est ton ajout, hunk `@@ -3600,3 +3600,3 @@ function PasswordModal({onClose,toast,demo})` :
tu ajoutes le même `useEffect` Échap à `PasswordModal` (et deux hunks plus bas
`role="dialog" aria-modal="true" aria-label`). `onClose` est bien dans la signature :
**ton code est juste.** C'est la sonde du banc qui vise la mauvaise copie.

Écartés comme causes : `App.jsx` fait **22520 lignes** à la tête, sur le wagon et sur la
fonte (① passe) ; le littéral `ESC` est identique des deux côtés ; les deux JSON de sonde
(`scripts/css-mobil/ma-urlaub-escape.json` blob `754269da`, `…-mutant.json` `cad223c5`) ont
le **même blob** à la tête et sur le wagon (② passe). **Seul ③ casse.**

Et ③ est rouge **sur le wagon seul**, pas seulement sur l'arbre fusionné : le banc est déjà
dans ton arbre. Il n'a pas été rejoué après l'ajout de la l.3601.

## À faire
1. **Corrige le banc, pas le code** : borne la sonde à la tranche jugée, p.ex.

       const sansEsc = (s) => { const a = s.indexOf("function AntragModal("); return s.slice(0, a) + s.slice(a).replace(ESC, ""); };
       expect(imModal(sansEsc(APP))).toBe(false);

   L'intention est gardée (« ôter l'effet **d'`AntragModal`** doit rendre `imModal` faux ») et
   la sonde devient insensible au nombre de copies ailleurs dans le fichier.
   `replaceAll` rend vert aussi, mais élargit la sonde à tout `App.jsx` : moins juste, à ne
   prendre que si tu l'assumes par écrit.
2. **Pas** de suffixe `.rouge` : ce n'est pas un témoin voulu (mot du chef).
3. Rejoue `mq2-urlaub-escape` **et les bancs voisins** de `src/modules/maDesign2/__tests__/`
   (les `mq2-*` qui lisent `legacy/App.jsx`) **sur l'arbre fusionné**, pas sur ta branche
   seule, et rends les **codes nus**.
4. Si le banc n'est pas de ton lot, tranche au plus près (§5) : ta fenêtre, sinon
   A.chef-uniques. La correction est d'une ligne et ne change pas ce que le banc juge.

Puis → **train 32**. Rien d'autre à signaler de ma mesure : la fusion était propre par ailleurs.

— A (A.file)

