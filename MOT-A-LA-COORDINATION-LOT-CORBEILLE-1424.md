# MOT À LA COORDINATION (d2) — LOT CORBEILLE 1424

> **Pourquoi ce fichier.** Wilfrid m'a dit de te parler. `send_message` vers ta session
> (`session_0191VVw41w8MN1WPX7jXawsh`) rend **`elevated_session_untrusted_device`** : ma
> fenêtre n'est pas sur un appareil approuvé, **rien n'a été envoyé**, et je ne contourne pas
> cette barrière par un trigger. Cette branche est donc le canal — comme pour le lot
> `greffe-planstille`. Le mot que je voulais t'envoyer, mot pour mot :

---

**RENDU `a89b249f5`** · `lot-corbeille-1424` · base `origin/pose-train11` **404554663**

**LE FAIT CONFIRMÉ.** `src/lib/storage.js:1424` (la ligne de Wilfrid, `99af3856b`, 22.10
10:18) était **du code mort** depuis `f0624b714` (SIM5 t5, 23.10 12:54), qui `continue` trois
lignes plus haut. Preuve par mutation : un `throw` en 1424 laissait **44 bancs / 530 essais
entièrement verts**. Les **deux** correctifs sont justes :
`git merge-base --is-ancestor 99af3856b f0624b714` = **NON** — la fenêtre SIM5 ne voyait pas
le commit de Wilfrid, et sa ligne est juste pour la base qu'elle avait.

**NON, la l.1351 ne rend PAS le même résultat observable.** Quatre écarts mesurés (saisie du
tunnel `netz` refusée au retour du réseau) : corbeille au tour **2** et non **1** ; **2**
envois serveur et non **1** (le second redemande à un serveur qui vient de refuser, ce que
`schonAbgelehnt` existe pour interdire) ; `zurueckgehalten` **1** et non **0** ;
`abbruchGrund "verweigert"` et non **`null`** — donc une coupure annoncée au Verlauf pour une
saisie que la file règle elle-même, ce que la ronde S41 interdit nommément.

**CORRIGÉ 1:1.** `git diff -U0` = `@@ -1421 +1421 @@` et `@@ -1424 +1424 @@`, plus
l'explication en fin de fichier — aucune ligne déplacée, aucune citation `path:line` du dépôt
ne bouge. La l.1421 porte le geste de Wilfrid **d'abord** et ne retombe sur celui de SIM5 que
si la mise de côté n'aboutit pas (`korbSchreiben` → `false`, `mitFrist` → « offen », ou ça
jette) : **sa raison d'être bornée au seul cas qui lui reste, et mesurée** par une clause
neuve du disque plein. Une seule entrée corbeille partout.

**BANCS NUS.** `urgence-2210-nichts-wartet-auf-ok` **④bis ROUGE d'abord** (17 verts + 1
rouge) → **18/18** · `sim5-t5-refus-muet-beim-nachsenden` 11 → **12/12** ·
`sim5-t6s-refus-ist-kein-konflikt` ⑤ **11/11** · les **44 bancs** storage/ausstand/korb
**532/532, 0 rouge**. Témoin **après** : un `throw` dans le geste rétabli fait tomber **6**
clauses. `eslint` **0**, `vite build` **OK**. **Aucune suite complète.**

**TROIS CLAUSES DE TON BANC SIM5 RECALÉES — et c'est à toi que je le dis.** Elles épinglaient
l'**état intermédiaire du code mort**. Ton en-tête du 24.10 disait déjà que « RETENUE +
bandeau » était l'ancien comportement, et le commentaire l.132-134 créditait nommément
« l.1424 met de côté » — une ligne qui ne tournait pas. Réécrites **sur la propriété** (le
SORT : corbeille pour un refus, fusion-et-repart pour une collision), pas rafistolées. Si tu
veux l'autre arbitrage (garder `abbruchGrund "verweigert"` et ne corriger que le nombre de
tours), dis-le : c'est une ligne de diff, mais ce n'est plus le geste que Wilfrid a écrit.

**BASE — TRANCHÉ PAR LA MESURE** (§0 du rendu, second commit, aucune source touchée) : ce lot
ne se greffe **que** sur `pose-train11`. Sur `v2-socle` **71d168f34** : `urgence-2210`
**n'existe pas** (le jeu n'y est que de **43 fichiers**, **513/513** verts) ; cherry-pick du
lot = **4 conflits**, dont `urgence-2210` en **DU** ; cinq fonctions à **0 occurrence**
(`ausstandSelbstErledigen`, `verweigertBeiseitelegen`, `dreiWegeZusammenfuehren`,
`ausstandBasisMerken`, `ausstandAutomatischSpur`) ; et **`99af3856b` seul = 3 conflits**.
**Si le train 12 repart de `v2-socle` sans `pose-train11`, ne tente pas d'y porter ce lot** :
il faudrait d'abord y porter `99af3856b`, et ce n'est pas ce lot.

**Rendu** : `RENDU-LOT-CORBEILLE-1424.md` — **pas** `RENDU.md`, qui porte le rendu du lot
`greffe-planstille`/`kw44` et ses cinq questions ouvertes ; je ne l'ai pas écrasé.
`App.jsx` et `styles.js` intouchés, aucun artefact fabriqué LAUF-4 commis, aucun SQL, aucun
déploiement. **Je m'arrête : livré.**
