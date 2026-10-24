# RENDU — LOT GS① · REJEU-GARDE (gate-sweep du 24.10.2026, groupe ①)

## Tête

- Branche : `t10-gs-rejeu-garde`, créée depuis `origin/v2-socle` (`71d168f346bc7d7fcc036f99ee8a46e85d37535b`).
- Lot : les **25 cellules rouges du groupe ①** du gate-sweep (`docs/RENDUS/gate-sweep-24-10.md`,
  branche `rendu-gate-sweep`), réparties sur **12 portes** — DOUBLE CLICK + IDEMPOTENCE sur la
  même porte, un seul bug par porte, plus RÜCKWEG pour `materialRepository.qrEinzelKategorieSetzen`.
- Idiome recopié, mesuré : `zeitbefundRepository.abrechnungNachtragen`,
  `src/modules/zeitbefund/repository.js:992-999` — une clef frappée par l'ÉMETTEUR
  (`clientRequestId`), relue **après** toutes les gardes de la maison, qui rend l'écriture déjà
  faite sans erreur et sans second effet ; deux envois délibérés portent deux clefs et restent
  deux actes.
- Groupes ②, ③, ④ : **non touchés**.

## LE FAIT QUI CHANGE LE LOT : six des douze portes étaient DÉJÀ gardées sur `v2-socle`

Le gate-sweep a mesuré `train-8-fonte` (`31b1c260d`). Le socle de ce lot est `v2-socle`
(`71d168f34`), qui porte déjà les gardes du **train 4** (18.10.2026) pour six de ces portes.
Rien n'a été appliqué de confiance : le banc de lot a **mesuré les douze** d'abord.

**Mesure de départ sur `v2-socle` — 7 rouges / 13 clauses** (banc nommé ci-dessous, `EXIT=1`) :

| Clause | Porte · `path:line` | Départ |
|---|---|---|
| ① | `bestaetigungRepository.bloeckeVerschieben` · `src/modules/bestaetigung/repository.js:471` | **vert** (clef, train 4) |
| ② | `auditMappeRepository.umfangSetzen` · `src/data/repositories/auditMappe.js:197` | **ROUGE** |
| ③ | `fahrgemeinschaftenRepository.mitfahrtAbsagen` · `src/modules/fahrgemeinschaft/repository.js:1292` | **vert** (contenu, train 4) |
| ④ | `lohnKlaerungRepository.fragen` · `src/modules/lohn/klaerung.js:519` | **ROUGE** |
| ⑤ | `statistikRepository.rechnungZeitraumZuruecksetzen` · `src/modules/statistik/repository.js:927` | **ROUGE** |
| ⑥ | `unterkunftRepository.belegen` · `src/modules/unterkunft/repository.js:281` | **vert** (clef — la porte modèle du groupe) |
| ⑦ | `unterkunftRepository.zahlungErfassen` · `src/modules/unterkunft/repository.js:587` | **vert** (clef) |
| ⑧ | `unterkunftVertragRepository.anlegen` · `src/modules/unterkunft/repository.js:1351` | **ROUGE** |
| ⑨ | `unterkunftVertragRepository.beenden` · `src/modules/unterkunft/repository.js:1438` | **ROUGE** |
| ⑩ | `unterkunftZuordnungRepository.anlegen` · `src/modules/unterkunft/repository.js:1189` | **ROUGE** |
| ⑪ | `verwaltungRepository.urlaubSpeichern` · `src/modules/verwaltung/repository.js:3483` | **vert** (contenu `zielErreicht`, train 4 D1) |
| ⑫ | `materialRepository.qrEinzelKategorieSetzen` · `src/modules/material/repository.js:2740` | **ROUGE** |
| ⑬ | (contre-clause : deux clefs restent deux actes) | vert |

Les six vertes **gardent leur clause** : c'est elle qui empêche la garde de repartir au prochain
train. Les lignes des six rouges sont corrigées ci-dessous, une par une.

## Les portes corrigées, une par une

### ② `auditMappeRepository.umfangSetzen` — `src/data/repositories/auditMappe.js:197`

La garde de contenu du train 4 ne tenait **pas** le double clic : elle ne s'arme que si `basis`
est encore la version courante, et le PREMIER appel la périme. Mesuré : le second départ du même
clic ne reposait pas le périmètre, il se faisait **refuser `veraltet`** — deux appels en vol
n'égalaient pas un appel, et l'écran annonçait un échec pour un geste réussi.

Correction : `clientRequestId` dans la signature ; la clef **parle avant `basis`** et vit DANS la
version qu'elle a posée (`versionen[].ruf`, frappée par `schreiben`, `auditMappe.js:125`), seule
trace qui survive à la montée de version. Rend la Mappe déjà écrite : pas de refus, pas de
seconde version, pas de seconde ligne au Verlauf. Les deux refus de forme (`ohne_graine`,
`ohne_baustellen`) parlent toujours avant.

### ④ `lohnKlaerungRepository.fragen` — `src/modules/lohn/klaerung.js:519`

L'id déterministe de la cloche (train 4) empêchait le second avis ; le **monde** changeait quand
même. `frageTs` repartait à l'instant du rejeu et le Verlauf prenait une seconde ligne
`lohnklaerung_gefragt`. Or cet horodatage est la date de départ du délai de réponse (`frist`) :
le rejeu **repoussait l'échéance** d'un cas que personne n'avait reposé.

Correction : `clientRequestId` en 4ᵉ argument, relu après les gardes (question Pflicht, cas
trouvé, Freigabe), clef rangée sur la pièce (`frageRuf`). Une question corrigée est un envoi
neuf : clef neuve, elle s'écrit, et sa cloche remplace la précédente comme avant.

### ⑤ `statistikRepository.rechnungZeitraumZuruecksetzen` — `src/modules/statistik/repository.js:927` (impl. `:504`)

Cette porte ne détient pas la donnée (`state:finanzen`, écrit par l'écran) : son seul effet de
monde **est sa ligne de Verlauf**, et elle en posait une par appel. Deux départs du même clic
écrivaient deux fois « la période a été remise au Vorschlag » pour un Erlös qui n'a rebougé
qu'une fois : le lendemain, nul ne peut dire si la facture a été remise une fois ou deux.

Correction : le magasin de cette porte étant le journal, c'est **lui** qu'on relit — clef rangée
dans `details.clientRequestId`, et on ne lit que la **fenêtre du jour** (un rejeu le lendemain est
un acte neuf, il doit s'écrire). Lue après le droit, le motif et les deux mois clos.

### ⑧ `unterkunftVertragRepository.anlegen` — `src/modules/unterkunft/repository.js:1351`

Un second clic signait un **second bail** sur la même maison, aux mêmes dates. Le terme fait
autorité sur le montant (n°253) : `monatsKostenAm` lit le contrat ACTIF, donc deux contrats
actifs font deux loyers possibles pour un même mois — et la règle 13 (« un contrat ne se supprime
pas ») interdit d'effacer le double.

Correction : moitié magasin de l'idiome, recopiée de `belegen` (`:281`) du même fichier —
`daten.clientRequestId`, relecture de la liste, retour de la pièce déjà écrite ; clef gravée sur
le bail.

### ⑨ `unterkunftVertragRepository.beenden` — `src/modules/unterkunft/repository.js:1438`

La plus silencieuse des six. Cette porte n'empile rien, elle POSE un état : rejouée, elle ne
signait pas une seconde clôture, elle **mangeait le chemin de retour**. Le second passage relit un
contrat dont `bis` vaut déjà `ende` et recopie cette valeur dans `beendetVorherBis` — la seule
chose dont `wiederOeffnen` (`:1412`) dispose pour défaire la clôture. Mesuré : un bail au
`2027-10-31` clos au `2026-12-31` puis rejoué rend `beendetVorherBis = 2026-12-31` ; rouvrir le
contrat ne rendait plus les dix mois de loyer dû. C'est de l'argent. Plus une seconde ligne
`vertrag_beendet` et une seconde cloche.

Correction : `clientRequestId` en 5ᵉ argument, clef sur la pièce (`beendetClientRequestId`), lue
après les gardes de forme et **avant** le verrou du mois — un non-geste ne se demande pas (même
ordre que `belegen`, `:326-334`). Une clôture délibérée à une autre date reste un acte neuf.

### ⑩ `unterkunftZuordnungRepository.anlegen` — `src/modules/unterkunft/repository.js:1189`

Un second clic posait une **seconde affectation** de la même Baustelle sur la même maison, donc
une seconde clé de répartition du loyer sur les mêmes nuits : la capacité se croyait dépassée
contre elle-même (`pruefeKapazitaet`), et Q24 refusait ensuite tout crayon manuel parce que les
parts ne faisaient plus 100 %.

Correction : même idiome. La clef se lit **avant** la somme des parts (Q24) : rejuger Q24 contre
un monde qui porte déjà l'affectation refuserait un geste qui a déjà réussi. `const alt` réemploie
la liste déjà relue (aucun aller-retour de plus).

### ⑫ `materialRepository.qrEinzelKategorieSetzen` — `src/modules/material/repository.js:2740` (impl. `:1754`)

Le commentaire du 17.09 a raison sur le **réglage** : il pose une valeur, il n'empile rien. Mais
l'appel empilait deux fois ailleurs — une ligne de plus dans le journal privé `audit` et une ligne
de plus au Verlauf. Or ce journal est ce qui dit QUI a décidé qu'un pan du Lager se compte pièce
par pièce : le lire double, c'est lire deux décisions.

Correction : `clientRequestId` en 4ᵉ argument (la façade `:2740` le fait traverser — sans quoi la
garde ne voit jamais la clef, la leçon de S178-2 au même endroit), relu **dans le journal privé**,
qui est le magasin de cette porte. Sans clef, le comportement d'hier tient : la ligne
`unveraendert` se pose et se nomme (doctrine K1690).

## Banc

Fichier **NEUF** : `src/__tests__/lauf4/gs1-rejeu-garde-douze-portes.test.js` (13 clauses, les 12
portes du groupe + la contre-clause). À blanc : MEM, mode démo, aucun réseau, aucune base. Il
réemploie le socle de la maison `src/__tests__/lauf4/_didem-banc.js` (`monde`, `journal`,
`journalTous`, `deuxFois`) et ne lit **aucun** artefact fabriqué (pas de `gate-sweep.json`).

Composition nommée :

```
npx vitest run src/__tests__/lauf4/gs1-rejeu-garde-douze-portes.test.js
```

| Course | Chiffres | Code de sortie |
|---|---|---|
| Départ, sur `v2-socle` nu | **7 échecs · 6 réussites / 13** | `EXIT=1` |
| Après les six corrections | **13 réussites / 13** | `EXIT=0` |

Non-régression, les bancs des modules touchés :

```
npx vitest run src/modules/unterkunft/__tests__ src/modules/material/__tests__ \
  src/modules/statistik/__tests__ src/modules/lohn/__tests__ \
  src/modules/audit/__tests__ src/__tests__/lauf4
```

Vitest a élargi les filtres de chemin à l'arbre entier : **570 fichiers, 6718 essais** joués.
**6637 verts, 2 ignorés, 79 échecs sur 22 fichiers — et les 22 sont TOUS dans
`src/__tests__/lauf4/`.** Les bancs des cinq modules touchés (`unterkunft`, `material`,
`statistik`, `lohn`, `audit`) sont **entièrement verts**, y compris les dix-sept
`sim5-monatssperre-etendues-porte-*` qui jugent précisément les trois portes d'`unterkunft` que ce
lot a modifiées.

Les 22 fichiers rouges se rangent en trois familles, et **aucune n'est un défaut d'application** :

1. **Dix-huit fichiers lisent l'HISTOIRE GIT** (`git show <hash>:…`) et tombent sur
   « la feuille d'avant est introuvable à « e8854f83e » » et quinze autres hachages, plus « le
   commit « Wortlaut 548 » doit se trouver au journal ». Ce conteneur a un clone **écourté** : ces
   révisions n'y sont pas. Les seize `harmonie-*` (teintes, contour, mode sombre), qu'aucune ligne
   de ce lot n'approche, sont toutes de cette famille. **Environnemental, pas produit.**
2. **Trois fichiers mesurent la DÉRIVE REGISTRE ↔ CODE**, et ils ont raison de tomber : mes six
   corrections ajoutent des lignes dans cinq sources, donc **décalent les numéros de ligne que les
   registres FABRIQUÉS citent**. Mesuré, nommé, **non commis et non régénéré** — ce sont les
   artefacts que le brief interdit de commettre et qui naissent à la pose, chez la coordinatrice :
   - `liens.test.js` : « registre en retard sur le code : relancer `node scripts/v10/lauf4/liens.mjs` »,
     20 entrées — `docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json` ;
   - `kontrollen.test.js ⑦` (« chaque motif cité se lit à sa ligne de source ») : la citation
     `src/modules/statistik/repository.js:558` pour `statistikRepository.eigeneKostenSpeichern` a
     glissé sous mon insertion (Drehbuch `*.kontrolle.json`) ;
   - `kontrollen-motif` / `compteurs-neufs` / `modelle-im-journal` / `imports-pass` : même famille
     (citations `datei:zeile` et compteurs du registre `src/diagnose/gate-sweep.json`).

   **À REPOSER AU TRAIN** : `liens.mjs`, le Drehbuch et `gate-sweep.json`, après fusion. Rien à
   corriger dans le code pour ça.
3. **Un banc ATTESTAIT le défaut que ce lot ferme**, et il tombe exactement comme son propre
   en-tête l'annonçait : `m4-rejeu-des-presumes.test.js` — « il écrit ce qui EST, et **il tombera
   le jour où la maison ferme l'une de ces portes — c'est alors qu'il faudra le relire** ».
   L'échec est `DOUBLE CLICK sur 2026-11-26|gf|passage|materialRepository.qrEinzelKategorieSetzen#kontrolle:
   expected 'PASS' to be 'FAIL'` : il exigeait FAIL, la porte rend désormais PASS. **Ce fichier
   appartient à M4, pas à ce lot : il n'y a pas été touché**, et sa relecture est signalée ici —
   même doctrine que `didem-13` a appliquée à `banc-doublon.test.js` le 16.10.

Course de référence sur `origin/v2-socle` nu (worktree détaché, mêmes 22 fichiers) : **en vol au moment
d’écrire ces lignes** — elle est là pour prouver la famille 1 (environnementale) par la mesure et
non par le raisonnement. Le chiffre est ajouté à ce fichier dès qu’elle rend, par un second commit.


Lint (`npx eslint`) sur les cinq sources touchées + le banc : **propre**, à une exception qui
n'est pas de ce lot — `src/modules/unterkunft/repository.js:134`,
`no-useless-assignment` sur `bekannt`, **déjà rouge mot pour mot sur `origin/v2-socle`** (ligne
inchangée, aucun hunk de ce lot au-dessus de `:1194`). Non corrigée : hors du lot.

## Ce qui reste

- **Les 6 portes vertes du groupe ①** n'ont reçu aucune ligne de code — seulement leur clause de
  non-régression. Si le gate-sweep les redit rouges sur `train-8-fonte`, c'est l'**instrument** ou
  le **générateur de preuve** qu'il faut relire, pas ces portes : leur garde est mesurée verte ici.
- **La moitié ÉCRAN de l'idiome n'est pas posée.** Les six clefs ajoutées sont pilotées par
  l'ÉMETTEUR : un appel **sans** clef double encore, exactement comme `belegen` l'avait annoncé
  d'avance (`unterkunft/repository.js:309-318`). Il faut, par écran émetteur, une clef stable par
  geste frappée AU NIVEAU MODULE, tenue dans un `ref`, effacée AU SUCCÈS SEULEMENT — et
  `react-hooks/purity` interdit de la frapper dans le corps du composant. Les écrans concernés :
  ceux qui appellent `umfangSetzen`, `fragen` (Klärung), `rechnungZeitraumZuruecksetzen`, les deux
  `anlegen` et `beenden` d'`unterkunft`, et le réglage QR du Lager. **Aucun fichier d'écran n'a
  été touché par ce lot** (ni `App.jsx` ni `styles.js` : `wc -l` invariant, par non-intervention).
- **Groupes ②, ③, ④** du gate-sweep : intacts, 64 cellules rouges, à lotir ailleurs.
- `materialRepository.qrEinzelKategorieSetzen` porte aussi un rouge **RÜCKWEG** (groupe ③,
  sous-cause « relecture de preuve ») : il n'est **pas** traité ici — ce lot n'a fermé que sa
  cause de rejeu.
- **Pas de page `TABLEAU/<LOT>.md`** : ce lot n'en a aucune
  (`docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/` n'a pas de `GS1.md`), et deux lots n'écrivent jamais le
  même fichier — je n'en ai donc pas ouvert une. L'état de ce lot est **ce fichier**, à la racine
  de la branche, comme le brief le demande.
- Aucun artefact fabriqué n'a été commis : `src/diagnose/gate-sweep.json` et les tables
  `LAUF-4/*.json` sont restés tels quels (`git status` propre hors des six fichiers ci-dessus).

## Fichiers de la branche

| Fichier | Nature |
|---|---|
| `src/data/repositories/auditMappe.js` | correction ② |
| `src/modules/lohn/klaerung.js` | correction ④ |
| `src/modules/statistik/repository.js` | correction ⑤ |
| `src/modules/unterkunft/repository.js` | corrections ⑧ ⑨ ⑩ |
| `src/modules/material/repository.js` | correction ⑫ |
| `src/__tests__/lauf4/gs1-rejeu-garde-douze-portes.test.js` | banc de lot (**fichier neuf**) |
| `RENDU.md` | ce rendu (**fichier neuf**) |
