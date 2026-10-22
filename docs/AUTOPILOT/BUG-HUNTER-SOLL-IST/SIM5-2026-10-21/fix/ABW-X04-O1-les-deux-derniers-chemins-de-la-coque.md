# ABW-X04 — les deux derniers chemins de la coque

**Lot** O1 « la coque » · **branche** `sim5/korrektur-o1` · 22.10.2026
**Fichier** `src/legacy/App.jsx` — **deux remplacements 1:1** (`:5075`, `:17360`),
**22593 lignes inchangées**
**Banc** `src/__tests__/sim5-x04-der-tausch-und-die-re-marke-fragen-denselben-riegel.test.js`
— **rouge 7/10, vert 10/10**

## 1. Pourquoi deux et pas quatre

Le recensement du 22.10 au matin annonçait **quatre** chemins restants. En
lisant les sources pour écrire le banc, **deux n'étaient pas des écarts** — et
c'était mon propre dire qu'il fallait corriger :

* `App.jsx:12201` (`PlanKonflikte.onWahl`) **n'écrit pas** :
  `planungRepository.planKonfliktWahlSetzen`
  (`src/data/repositories/planung.js:900`) écrit, et l'écran **recopie** dans sa
  copie locale la semaine que la porte lui **rend** (`r.woche`) ;
* `App.jsx:12254` (`ErsatzKette.onWoche`) non plus :
  `ErsatzKetteHost.jsx:141-144` n'appelle `onWoche` qu'**après** l'`await` de
  `kettenRepository`.

Y poser un refus ne protégerait rien et ferait **mentir l'écran** sur ce que le
magasin porte — un défaut pire que celui qu'on cherche. La garde appartient aux
**portes**, et aucune n'est mon périmètre : routées avec leur recette
(`ABW-X04-KONFLIKTWAHL`, `ABW-X04-ERSATZKETTE`), et le chemin du mot existe déjà
de bout en bout dans les deux cas.

## 2. Geste H — le Tausch de la Disposition écrit DEUX fois

`tauschAnwenden` écrit la confirmation (`bestaetigungRepository.antwort`) **puis**
le plan (`updateWeek` → `tauschImPlan`). Aucune des deux ne demandait le mois.

**La garde se pose donc avant la première.** Posée entre les deux, la
confirmation resterait et le plan ne suivrait pas : un homme marqué
« bestätigt » sur une Schicht qu'il n'a pas reprise. Le banc tient cet ordre
(clause ③) et pas seulement la présence de la garde.

Deux détails qui ne sont pas des détails :

* **le mois se lit dans le plan** — la semaine que `data.weeks` porte à l'index
  déjà résolu, et le `tag` de la référence — et jamais dans un champ de l'objet
  reçu, qui peut manquer : une garde qui s'évapore n'en est pas une (clause ⑤) ;
* **le refus lève**, comme les trois autres refus de cette fonction. Un `return`
  muet serait la doctrine B que cette campagne poursuit (clause ④).

L'autorité est celle du Wochenplan, par `zentralerMonatsStopp` → `ersterGesperrterMonat`.
Le banc interdit toute lecture directe de `abschlussRepository.istGeschlossen` ici.

## 3. Geste I — un acte, deux écritures, deux verrous

Le même acte de facturation écrit deux choses sur un Kasten :

* `propagateNr` pose le numéro **en écartant** les semaines décomptées
  (`abschluss[w.tag].abgerechnet`) ;
* `reSync` recalcule le drapeau RE des jours (`D.re`) et **ne demandait rien**.

« Une garde qui surveille un nom se contourne » — la famille même de ce lot.
**Aucune règle nouvelle n'est posée** : `reSync` lit le verrou que sa sœur lit
déjà, et le banc **compare les deux motifs au mot près** (clause ⑦) — si l'un
change de forme, les deux sont à relire.

Et **jamais de refus sur une ignorance** : une semaine introuvable, ou sans
entrée de clôture, laisse le recalcul passer (clauses ⑨, ⑩).

## 4. LAUF 4 — mon premier jet était faux

Il **ajoutait** des lignes : `git diff -U0` disait `-5075,0 +5076,15`. Toutes
les citations `App.jsx:<n>` au-delà auraient glissé — `12201`, `15020`,
`17360`, `20945`, `22537`. Je ne l'ai vu qu'en **lisant le diff**, pas en
écrivant le patch : c'est la vérification qui a tenu, pas mon attention.

Refait en **deux remplacements 1:1**, note comprise sur la même ligne.
`git diff -U0` ne montre plus que `@@ -5075 +5075 @@` et `@@ -17360 +17360 @@`,
et le fichier garde ses **22593 lignes**.

## 5. Mesures

* banc X04 : **rouge 7/10 → vert 10/10** ;
* Gate Sweep : **4206 grün · rot 0 · ohne 3197 · ohneTor 68** — inchangé ;
* esbuild passe sur les trois fichiers modifiés de la soirée ;
* **133 voisins ciblés** en cours de jeu au moment de ce commit.
