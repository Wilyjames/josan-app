# LOT GATE-SWEEP-0 — le balayage rejoué

Branche `lot-gate-sweep-0`, posée sur `fonte-train13` = `9092c96f`.
Rendu : `RAPPORTS/lot-gate-sweep-0/RENDU.md`.

## 25.10 — rejeu fait, cause trouvée

**Le compte ne bougeait pas parce que RIEN N'APPELAIT LE REJEU** : `course.mjs` n'est cité
par aucune chaîne, ni par la skill du train, ni par un script npm (mesuré, 0 ligne). La
chaîne refabrique le registre à chaque train, mais régénérer RELIT les mêmes preuves : la
colonne Prüfstand était gelée au 23.10 pendant que les trains 12 et 13 fondaient les
correctifs. Le détecteur de péremption qui aurait dû le dire est aveugle : il n'agit que si
la ligne de preuve porte une `empreinte`, et il y en a **0 sur 483**.

**Mesure.** 28 jours joués, 0 tombé, **65 min** ; registre régénéré 38/38, code de sortie nu 0.
**89 → 49 FAIL.** Décomposé : **32 vrais verts**, **21 cellules qui ont cessé d'être jugées**
(17 RÜCKWEG — le juge dit « je ne sais pas » au lieu de « défaut d'app »), **13 nouveaux**
dont 9 enfin jouables et **4 qui étaient PASS**. Colonne CODE inchangée à **0 rot**.

**Livré :** `src/__tests__/lauf4/gs0-la-garde-ecartee-ne-juge-rien.test.js` (5/5) — une garde
appelée depuis la liste qui l'écarte ne juge rien : `dokumentAblage.korrekturAnfordern` porte
deux verts de droit au registre sur une ligne (`ablage.js:955`) que `ohneWache` neutralise
(`torwache.js:65`). Joué : un `statistiker` sans le droit `dateien` obtient l'écriture.
Remède nommé, PAS posé — il déplace une frontière de droit (propriétaire `lib` = D1).

**Aucune ligne de produit modifiée.** Artefacts du rejeu commis (corpus complet et plus frais
que le socle ; la pose les jette d'un `git checkout` si elle préfère les refabriquer).

**Demandé à la coordination :** le pas de rejeu dans la chaîne, avant le §6, dans cet ordre —
`course.mjs` puis `gate-sweep.test.js`. Coût mesuré 65 min. Et `TABELLEN`/`VERROU`
(`banc-jourjeu.test.js:53`/`:75`) devraient honorer `K2_AUS` comme leurs trois voisins, sinon
le rejeu salit le dépôt quoi qu'on fasse.
