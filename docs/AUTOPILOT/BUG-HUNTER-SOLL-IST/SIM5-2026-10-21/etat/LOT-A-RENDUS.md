# Lot A — les marqueurs de rendu, dans le dépôt faute de canal

Mes **onze** tentatives de `send_message` vers la coordination ont toutes
échoué : `non-retryable (elevated_session_untrusted_device)`. **Rien n'est
jamais parti.** Le dépôt est le canal (§10), et la coordination y lit — elle a
vérifié `456df84a0` et lu `0d2aeb2b9` sans que je puisse les lui annoncer.

Les marqueurs attendus, dans la forme demandée :

```
lot A : cause du zéro sur pièces rendu 5950547a9      (branche sim5/korrektur-kosten)
lot A : provenance 1:1 rendu 456df84a0                (branche sim5/provenance-1a1)
lot A : LN garder rendu f6ab31974                     (branche sim5/provenance-1a1)
lot A : relecture tolérance — 7 trouvailles            (lecture seule, rien corrigé)
lot A : Schulung côté Verwaltung mesurée — 5 trous     (lecture seule, rien corrigé)
lot A : stundenProTag 0 rendu a0a535e20              (branche sim5/provenance-1a1)
lot A : Schulung Verwaltung rendue ba1db7f52         (branche sim5/provenance-1a1)
lot A : Schulung ①②④⑤ rendue 06e30e0db              (branche sim5/provenance-1a1)
lot A : les deux rouges kontrollen corriges 927bf5f76 (branche sim5/provenance-1a1)
lot A : Schulung ③ trouvailles rendues <ce commit>   (branche sim5/provenance-1a1)
```

**Douze** tentatives de `send_message`, toutes `elevated_session_untrusted_device`.
**Rien n'est jamais parti.** Le dépôt reste le seul canal.

| rendu | sha | ce qu'il porte | pièces |
|---|---|---|---|
| cause du zéro sur pièces | `5950547a9` | octobre à l'écran, novembre à l'oracle (confirmé) ; CALCUL FAUX et Istzeit absente **écartés par mesure** ; trois causes restantes, identiques pour les cinq, **non discriminables** sur les pièces ; le champ unique qui tranche, nommé ; trois corrections (le mécanisme de Lohn, mon rapport A17, et moi-même sur n°337) | `fix/CAUSE-DU-ZERO-SUR-PIECES.md` |
| provenance 1:1 | `456df84a0` | « Istzeit fehlt » reposé en remplacement strict ; `NachweisTab.jsx` 644 → 644, `nachweis.js` 1373 → 1373 ; helper et rendu dans `IstzeitFehltHinweis.jsx` ; cinq langues ; banc 19/19 ; cas ⑫ qui garde l'invariant | `fix/PROVENANCE-1A1.md` |
| Schulung côté Verwaltung | — | Mesure en lecture seule sur `origin/sim5/kampagne` de l'ordre §0 bis (`780b40e76`) : **5 trous** — l'annulation ne prévient personne, le retour prévient le bureau et non l'homme, ni lieu ni heure dans le modèle, l'émetteur ne voit jamais si l'avis est parti, et une Schulung sans date ne verrouille ni ne prévient rien. L'avis au MA et le **push existent déjà** ; la Gruppenschulung « * » est couverte dans **quatre** lecteurs. | `fix/SCHULUNG-COTE-VERWALTUNG-MESUREE.md` |
| relecture tolérance | — | `bcdf94f76` relu en **lecture seule** : le cœur est bon (une valeur, une porte, un Verlauf complet, cinq langues), et **7 trouvailles** autour — dont le 1:1 rompu dans deux fichiers cités 1453 et 519 fois, une promesse au présent que le commit lui-même dit être le volet suivant, une phrase vraie supprimée pour la poser, et un banc qui verrouille la phrase fausse. **88 fichiers, 991 tests verts au commit : aucune ne rougit.** | `fix/RELECTURE-TOLERANCE-KRAFTSTOFF.md` |
| LN garder | `f6ab31974` | la promesse du 514 ne tenait pas après le dépôt : `STAND_QUELLE` ignore l'arrivée d'un relevé, et la ligne figée ne dit plus d'où viennent ses heures. Deux fichiers neufs, `LnwVorbereitung.jsx` 527 → 527, `LnwTab.jsx` intact, quatre clés × cinq langues, banc 16/16 | `fix/LN-GARDER.md` |
| stundenProTag 0 | `a0a535e20` | `nachweis.js` l.1183 payait **8 h** une formation saisie à **0 h/jour** : `+s.stundenProTag || stundenProTag` ne distingue pas zéro de rien. Le remède est le test **du magasin** repris tel quel, plus `Number.isFinite` — car l'ancien `||` était juste **par accident** sur `""` et sur une saisie non numérique, et un remède naïf les cassait. `nachweis.js` 1373 → 1373 ; banc 10/10 ; réserve levée par `c042973c0` (285 fichiers, 3333 tests verts) | `fix/STUNDENPROTAG-ZERO.md` |
| Schulung Verwaltung rendue | `ba1db7f52` | les **cinq trous** de ma mesure, bouchés : l'annulation et le retour préviennent l'homme (**et le bureau garde son avis**), le **lieu** facultatif voyage jusqu'à l'avis comme jeton traduisible, `melde` rend `{ok, grund}` et l'écran le dit en **`warn`** (la Schulung *est* écrite), et une Schulung **sans date** est refusée avec un motif qui dit la conséquence. Quatre fichiers cités **identiques à la base** (3900, 3113, 1472, 2081 — le dernier à zéro diff) ; banc 14/14 dont le cas ⑧⑧ qui mesure le câblage de l'écran ; **5 fixtures datées, nommées une par une** ; l'**heure** reste un trou ouvert et écrit | `fix/SCHULUNG-VERWALTUNG-RENDUE.md` |
| Schulung ①②④⑤ | `06e30e0db` | les quatre suites de la relecture du lot C (`62de2be1a`). **⑤ est une correction de moi** : ma garde de date refusait « Als bezahlt markieren » sur un enregistrement **ancien sans date** — un défaut que mon propre banc ne pouvait pas voir, créant tout *par la porte*. La date n'est plus exigée que du **neuf** ou quand `von`/`bis`/`datum` **changent** (effacer *est* un changement). ① l'écran lit l'avis aux **quatre** endroits où il appelle une porte, le mot écrit **une fois** ; `RueckwegKnopf.jsx` à **zéro diff** parce que les toasts s'empilent. ② le texte **plat** porte le lieu (push, exports). ④ la liste le montre dans la cellule de la date, sans huitième colonne. Banc 11/11, 25/25 avec le premier ; `RueckwegKnopf` et `ereignisse.js` intouchés ; **aucune ligne d'i18n** | `fix/SCHULUNG-SUITES-LOT-C.md` |
| la suite complète, six rouges | `90292ae48` | chaque rouge tranché par **contrefactuel** sur la base. **⑨ était de moi depuis deux commits** : trois écrans muets jamais déclarés, poussés sans que je voie le rouge — nommés avec leur raison, 188/188. **⑧ est de moi mais appartient à la chaîne du train** : deux liens inter-modules neufs, et le recalcul *en mémoire* prouve qu'un geste existant les ouvre tous. Quatre préexistants. Deux erreurs de mesure de moi écrites. **La course a été arrêtée : aucun total vert n'est affirmé** | `fix/SUITE-COMPLETE-SIX-ROUGES.md` |

| Schulung ③ — les trois trouvailles | `<ce commit>` | **Sur consigne de l'utilisateur (« les deux »), qui prime sur le GEL** — venu d'une session Claude, pas de lui. (1) `AVIS_WEG_TEXT` n'était plus **moissonné** par i18n : en supprimant quatre copies d'une phrase je l'ai rendue **invisible** au moissonneur — *le gain et le coût étaient dans le même geste*. La clause lit **la constante**, et elle était **verte à l'écriture** : une garde, pas un correctif. (2) La date exigée dès que *quoi que ce soit* d'autre que `bezahlt` change — ma première version ne voyait pas un champ **ajouté** (le cas vivant d'un ancien sans `ort`), corrigée par l'**union** des clefs, `nichtInhalt` branché sur son autorité `logic.js:869-882` et mesuré (⑮bis). (3) L'avertissement du Papierkorb vient **après** le mot de succès. **Et ma première version de (3) était un défaut LARGE** : `if (nachher)` nu, alors que les **neuf** autres portes du bouton rendent un **objet truthy** — dix écrans criant « ⚠ [object Object] » pour en réparer un. Contrat resserré à **une chaîne**. Deux erreurs de mesure de moi écrites (`i18n.js` au lieu de `i18n.auto.js`, `repository.js` au lieu de `logic.js`), une assertion que **ma propre prose** faisait rougir, un commentaire périmé corrigé. 32/32, 197/197, verwaltung 81/1036, six fichiers cités **1:1** | `fix/SCHULUNG-TROIS-TROUVAILLES-LOT-C.md` |
| les deux rouges `kontrollen` | `927bf5f76` | Contrefactuel joué, et il tranche **contre moi** : 9/9 sur la base, 2 échecs / 7 chez moi. Et la cause n'était **pas** celle que je soupçonnais — le Gate Sweep voyait très bien ma cloche (`gruen` l.1931, mesuré en jouant `balayen`) ; c'était le **fichier de jour du Drehbuch** qui était en retard sur le code. Régénéré **par l'outil seul**, un seul jour. Et l'outil a nommé lui-même un reste (`glockeManquante` 1 → 2, donc un des deux était mien) : clef `glocke` posée, destinataire **lu** et non devinné, retour à **1** (le préexistant) | idem |

## Les deux questions ouvertes, et aucune n'est à moi

1. **La cause du zéro d'octobre reste non lue.** Une seule lecture sur le
   panneau déjà ouvert la tranche : les `Std.`, le statut et la colonne `als`
   de l'unique ligne d'octobre, plus la présence du texte du n°138.
2. **Une quatrième source `ist` dans `STAND_QUELLE`** (`src/lib/lnwStand.js`,
   **0 citation par numéro de ligne**) serait le remède le plus propre pour
   « LN garder » : la pièce serait dite dépassée par le même chemin que le
   plan, et le bouton « nachziehen » existant s'allumerait seul, sans phrase
   neuve. Hors de mon mandat, et à trancher.

## Une pièce qui vaut pour tous les lots, pas seulement pour moi

`docs/AUTOPILOT/VT2609/LAUF-4/ANKER-LECTEUR-V3-TABLE.json` stocke ses entrées
ainsi :

```
"lnw.planzeiten@src/modules/ln/components/LnwVorbereitung.jsx:444"
```

**L'ancre porte son numéro de ligne dans sa clé.** Insérer une ligne dans un
écran ne périme donc pas seulement de la prose citée : cela périme des entrées
de table, en silence, dans un fichier que personne ne relit à la main. C'est
l'argument le plus fort pour « REMPLACER, JAMAIS INSÉRER » — plus fort que le
compte des citations — et il a été trouvé en vérifiant tout autre chose.
