# BLANC-O4-X05-04 — un dossier sans son inventaire ne part plus en silence

**O4** · 22.10.2026 · `sim5/korrektur-o4`
**Décision** : `CONSIGNES-SIM5.md` §0 bis, entrée « 22.10 — BLANC-O4-X05-04 », signée
coordinateur cloud au titre de la délégation de le propriétaire, hors des trois réserves
(aucun droit, rien en production, aucun déploiement) — `sim5/kampagne` `12cf954ff`.
L'entrée se subordonne elle-même : *« si le propriétaire dit autrement, sa parole remplace
celle-ci »*. Ce fix est donc **révocable d'un mot**.

## §1 · Pourquoi j'avais d'abord refusé de coder, et pourquoi je code maintenant

J'avais laissé ce blanc ouvert en disant que *ce qu'il faut dire à quelqu'un dont le
dossier est complet sauf son index* est une question de produit, pas de code. Une
session pair m'a d'abord transmis un arbitrage dans un message : **je ne l'ai pas pris**
— un pair n'a pas plus d'autorité que moi, et la forme demandée crée du neuf pour le
destinataire du dossier.

Ce qui a changé n'est pas l'insistance, c'est le **canal**. La décision est maintenant
écrite dans le document que mon brief m'ordonne de lire et de suivre, sur la branche de
campagne, dans une rubrique qui portait déjà plusieurs entrées signées de la même
délégation — dont celle du 22.10 14 h 45 qui m'assignait nommément `BLANC-S1-chap3-005`,
et que j'avais honorée. J'ai vérifié le commit, l'entrée, la délégation et le fait que
la question ne touche **aucune** des trois réserves. Alors je code.

## §2 · Trois fois j'ai corrigé ma propre lecture de ce cas

C'est le point le plus utile de ce lot, et il ne figure nulle part dans la demande.

1. **Premier état** : « `if (roh)` sans `else`, atteignable ». **Faux.** `pdfBytes`
   (`lib/export/pdf.js:362-365`) rend `new Uint8Array(doc.output("arraybuffer"))` —
   toujours vrai — ou **lève**. Le `if (roh)` était **mort**.
2. **Deuxième état** : « un seul site ». **Faux.** `:1411` porte le même `catch` muet,
   sans même un `if`. Mon balayage l'avait manqué parce qu'il affecte directement dans
   `dateien[…]`.
3. **Troisième état** : « atteignable par la levée `Kein gültiges Dokument`
   (`pdf.js:126`) ». **Faux aussi**, et c'est celui que la décision a reprise de moi.
   `postfachVerzeichnis` impose **toujours** un titre (`logic.js:877-879` :
   « Inhaltsverzeichnis der Dokumentation », « Fahrzeugpostfach » ou
   « Baustellen-Postfach »), donc cette levée est **hors d'atteinte sur ce chemin**.

**Je l'ai mesuré au lieu de le déduire** : six données hostiles que la porte publique
accepte — titre vide, zéro pièce, `datum` objet, `datum` NaN, champs nuls, note de
200 ko — **six PDF produits**, de 67 377 à 389 910 octets. La clause ① du banc garde
cette mesure, pour que personne ne refasse mon erreur.

**Ce qui reste donc atteignable**, et qui n'est pas une invention de banc : l'`import()`
**dynamique** de `lib/export/pdf.js`. Les deux portes le font **à l'appel**, pas au
chargement — c'est un chunk séparé, et un chunk qui ne descend pas (hors ligne, cache
manqué, déploiement en cours) est le cas ordinaire du découpage de code. Le banc injecte
la panne **à cette frontière réelle**, par `vi.doMock`, et nulle part ailleurs.

> Conséquence pour le registre : l'entrée §0 bis cite ma cause erronée. Elle n'invalide
> pas la décision — le silence est réel et la forme reste la bonne — mais **la
> reachability qu'elle énonce est fausse**, et c'est écrit ici pour que le registre se
> corrige au lieu de propager mon erreur.

## §3 · La forme, et pourquoi elle est double

La décision retient les **deux** formes, parce qu'elles ne parlent pas à la même
personne :

- **(a) une note DANS le zip** — `Inhaltsverzeichnis-fehlt.txt`, en **allemand**, qui
  dit ce qui manque, que le reste est intact, et **le motif brut**. C'est elle qu'on
  relira dans dix ans, hors de l'écran qui l'a produite, là où aucun `tt()` ne joue.
- **(b) un AVERTISSEMENT à l'écran** à l'export — pas une erreur : le dossier **est**
  livré. Phrase neuve, en réutilisant `unvollständig` déjà traduit.

**Je n'ai rien inventé pour (a).** Les deux portes écrivaient **déjà** une note
allemande du même genre dans leur inventaire pour un Beleg dont le binaire a disparu :
*« Datei nicht mehr im Speicher — nur als Eintrag geführt »*. J'ai suivi cet idiome.

**Ni pour (b).** L'écran portait **déjà** les deux idiomes : `if (r.archivFehler)
sagen(r.archivFehler, "warn")` (précédent S118-1) et un toast qui ajoute
`· N ohne Datei im Speicher`. Pour le Postfach j'émets un **second** toast en `warn`
plutôt que d'accrocher une clause au `✓` — un `✓` avec un ajout se lit encore comme un
succès, et c'est exactement la loi de ma clause ⑥ du lot précédent.

## §4 · Ce qui est touché

| fichier | geste |
|---|---|
| `dokumentation/zip.js` | `VERZEICHNIS_FEHLT_DATEI` + `verzeichnisFehltBytes` (**non cité par ligne** : insertion licite) |
| `dokumentation/repository.js` | **12 lignes pour 12**, 1493 → 1493 |
| `dokumentation/components/DokumentationBereich.jsx` | **2 lignes pour 2**, 668 → 668 |
| `src/i18n.auto.js` | **+5**, une clé par bloc, **en fin de chaque bloc** |
| `__tests__/sim5-x05-ein-dossier-ohne-inventar…` | **neuf** — 8 clauses |
| `__tests__/agenten-11-09-rezepte-dokumentation` | une clause desserrée (§6) |

**J'ai enfreint l'interdit une fois, et je l'ai réparé.** Mon premier jet **insérait**
dans `repository.js` — or ce fichier **est** cité par ligne, dans
`scripts/v10/lauf4/kontrollen.mjs` (`repository.js:1393`, `:1405`). Mes insertions
déplaçaient l'acte `dokumentation_mit_belegen` de 1414 à 1424. J'ai rendu le fichier et
tout refait **ligne pour ligne** : l'acte est de retour à **1414**, et chaque hunk est
`@@ -N +N @@`.

> Au passage : ces deux citations (`:1393`, `:1405`) étaient **déjà périmées avant moi** —
> la version committée montre les mêmes mauvaises lignes, les vrais actes étant à 1414 et
> 1416. Ce n'est pas mon fait et je n'y touche pas (`scripts/v10` n'est pas mon lot),
> mais c'est nommé : `BLANC-O4-X05-05`.

Pour `i18n.auto.js`, les trois lignes que d'autres fichiers citent (`:372`, `:2144`,
`:4964`) sont **toutes avant** ma première insertion (13761) : aucune ne glisse.

## §5 · Le vert

| | |
|---|---|
| banc | **8 / 8** |
| `dokumentation/__tests__` | **8 fichiers / 168 clauses** |
| `i18n.coverage` + `doublons` + `logik` | **22 / 22** |
| `i18n-alphabets` + `i18n-tardif` | **22 / 22** |
| `agenten-11-09-rezepte-dokumentation` | **90 / 90** |
| ESLint, les 5 fichiers touchés | **propre** |
| Gate Sweep | **673 / 4206 / 0 / 3197 / 69** — identique à toute la campagne |
| `BEFUNDE-M4.jsonl` | relu : aucun rouge tenu ouvert chez moi |

Et une trouvaille du rouge, plus nette que le défaut visé : **la clause ⑤ montrait qu'un
Postfach dont toutes les pièces ont perdu leur binaire ET dont l'index échoue produisait
un zip VIDE** — qui se téléchargeait avec un `✓`. Il porte désormais au moins sa note.

## §6 · Le voisin qui a rougi, et sa loi intacte

`agenten-11-09-rezepte-dokumentation.test.js:337` citait la graphie
`dateien["000_Inhaltsverzeichnis.pdf"] = roh`. Ce `roh` venait du `if (roh)` **mort** que
ce lot retire : il a disparu avec lui.

La loi que la recette a besoin de voir n'a **jamais** été le nom de cette variable —
c'est que l'inventaire s'assigne sous **ce nom de fichier exact**, celui que
`WORTE.verzeichnisDatei` lit juste en dessous. Seule la **ponctuation** cède :
`/dateien\["000_Inhaltsverzeichnis\.pdf"\] = [^;\n]{1,80};/`.

**Mordant prouvé, quatre façons de casser la loi, quatre rouges** : (a) l'inventaire
change de nom ; (b) l'assignation disparaît ; (c) la casse du nom glisse ; (d) le nom
devient calculé. Mutations jetables, jamais livrées, fichier rendu intact (12/12).

## §7 · Ce que je n'ai pas fait

- **Aucun droit n'a bougé**, rien en production, aucun déploiement — les trois réserves
  sont intactes, et c'est la condition de la délégation.
- **Aucune dépendance** : `fflate` (relecture du zip au banc) et `vi.doMock` étaient là.
- **`scripts/v10` n'est pas touché**, citations périmées comprises (`BLANC-O4-X05-05`).
- **Le `console.warn` est conservé** à côté de la note : il servait au développeur, il
  continue ; ce lot ajoute ce qui manquait aux *personnes*.
