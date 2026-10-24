# RENDU — t10-fakt-citations

**TÊTE : `f72b375b5`** · base `cfe6d1d63` (train 9, tête posée) · un commit, un
seul fichier : `scripts/v10/lauf4/kontrollen.mjs`. Aucune source de produit,
aucun artefact fabriqué.

## SUR QUELLE TÊTE J'AI RECALÉ — à lire avant la clause ⑦

**J'ai mesuré sur `cfe6d1d63` SEUL**, et sur rien d'autre. Chaque ligne citée a
été relue dans l'arbre de `cfe6d1d63` : la ligne retenue est celle qui PORTE le
libellé, jamais une ligne déduite d'un décalage.

L'avertissement de COORDINATION-CLOUD est fondé, et le voici **mesuré**. Si la
tête posée fond `cfe6d1d63` AVEC la lignée de production `f058d4bc4`, mon
recalage ne vaut que pour le côté `cfe6d1d63` : les fichiers cités DIFFÈRENT
entre les deux lignées (`git diff --numstat cfe6d1d63 f058d4bc4`) —

| fichier cité | cfe6d1d63 → f058d4bc4 |
|---|---|
| `src/modules/unterkunft/repository.js` | 33+ / 108− |
| `src/data/repositories/auditMappe.js` | 8+ / 36− |
| `src/modules/statistik/repository.js` | 3+ / 34− |
| `src/modules/material/repository.js` | 3+ / 25− |
| `src/modules/lohn/klaerung.js` | 2+ / 20− |
| `src/modules/datencenter/registerRepository.js` | 1+ / 20− |
| `src/lib/backup.js` | **identique** |

**Donc : six fichiers sur sept sont différents d'une lignée à l'autre.** Pour
chacun, une tête de fonte porte la numérotation du côté que la fonte a retenu.
Mes 34 citations sont justes pour le côté `cfe6d1d63` ; elles ne peuvent pas
l'être simultanément pour l'autre côté là où les deux diffèrent. **Si la clause
⑦ tombe rouge sur la tête posée, commencer par ces six fichiers**, et comparer la
numérotation retenue par la fonte à celle de `cfe6d1d63`.

Je n'ai pas pu mesurer sur `5ab6564b2` : la référence n'est pas accessible depuis
cette fenêtre (`couldn't find remote ref`). Je ne prétends donc rien sur elle.

## CE QUI EST LIVRÉ

### 1. Trente-quatre citations recalées, par le CONTENU

Relevé : l'audit de toutes les citations `motif` + `quelle` de la table FAKTEN
contre les sources de `cfe6d1d63` en donne **36 périmées sur 8 fichiers**. Deux
sont `src/lib/torwache.js:78` et `:80`, que la clause ⑦ traite elle-même par un
gabarit (`kontrollen.test.js:363`) : **laissées intactes**. Restent **34
citations sur 7 fichiers**, toutes recalées.

*(Le message du commit `f72b375b5` écrit « 34 périmées dans 8 fichiers » : le
compte de 34 et celui de 8 ne vont pas ensemble — 36 sur 8 fichiers, dont 34 sur
7 après retrait des deux torwache. Le présent RENDU fait foi.)*

Méthode, par ordre de certitude :
- **21** sans ambiguïté : une seule ligne du fichier porte le libellé.
- **9** désambiguïsées par le décalage constant établi par leurs sœurs du même
  fichier — `statistik` +31, `lohn/klaerung` +18, `material` +22 — **et**
  revérifiées au contenu sur la ligne retenue.
- **4** tranchées à l'œil, parce qu'un libellé court se répète :
  - `src/data/repositories/auditMappe.js:177` → **182** et `:329` → **357** — les
    candidats 64 et 74 sont le DICTIONNAIRE des refus (`AM_REFUS`,
    `auditMappe.js:62-78`), pas le lieu du refus ; une fiche cite le geste, donc
    le site d'appel.
  - `src/modules/datencenter/registerRepository.js:475` → **494** —
    `vorschlagVerwerfen` est déclarée `registerRepository.js:493` ; les candidats
    271 et 430 appartiennent à deux autres fonctions.
  - `src/lib/backup.js:1359` → **1386** — libellé introuvable d'un seul tenant :
    la phrase est concaténée sur trois lignes (`backup.js:1386-1388`) ; `:1386`
    porte la tranche « journal archivé », `:1392` la sœur « fenêtre vive ». La
    fiche cite la première.

`src/modules/unterkunft/repository.js` porte **trois** décalages (+52, +72, +98) :
plusieurs tranches, comme l'annonce son diff.

### 2. Deux blocs `doppel` mesurés

Le balayage du 24.10 a fait passer leur contrôle DOUBLE CLICK à `gruen` ; les
deux fiches EXISTAIENT (`kontrollen.mjs:1840` et `:1936`) — ce qui manquait est le
bloc `doppel` DANS la fiche, et le générateur le nomme sans tomber
(`kontrollen.mjs:843-845`).

- `materialRepository.qrEinzelKategorieSetzen` — `doppel.quelle`
  `src/modules/material/repository.js:1776`. Clef d'émetteur (`clientRequestId`)
  relue dans le journal privé `audit`, qui EST le magasin de cette porte : second
  départ rendu sans écrire (`:1776-1778`). Sans clef, K1690 tient (banc A13) : le
  réglage reste unique (`:1788`), la seconde ligne du journal privé est NOMMÉE
  `unveraendert` (`:1801`), pas cachée.
- `statistikRepository.rechnungZeitraumZuruecksetzen` — `doppel.quelle`
  `src/modules/statistik/repository.js:533`. Cette porte ne DÉTIENT pas la donnée
  (`state:finanzen` est écrit par l'écran) : son seul effet de monde est sa ligne
  de Verlauf, donc le magasin relu est le Verlauf lui-même, sur la FENÊTRE DU JOUR
  (`:535-537`). La clef se lit APRÈS le droit, le motif et les deux mois clos
  (`:506-510`) : elle ne transforme jamais un refus en acceptation. Un rejeu le
  LENDEMAIN est un acte neuf. La cloche était déjà gardée par son id déterministe
  (`:559`, train 4).

L'allowlist `KONTROLL_FAKTEN_BEKANNT` n'a **pas** été touchée : un manque réparé
ne se déclare pas connu.

## BANC NOMMÉ, ET SES CHIFFRES (sur `cfe6d1d63`)

```
node scripts/v10/lauf4/kontrollen.mjs
npx vitest run src/__tests__/lauf4/kontrollen-motif.test.js \
               src/__tests__/lauf4/kontrollen.test.js
```

| | AVANT | APRÈS |
|---|---|---|
| générateur (code de sortie) | **0** | **0** |
| gestes / jours | 3241 / 16 | 3241 / 16 |
| fautes de schéma | 0 | 0 |
| `kontrollFaktenFehlen` | **6** | **4** (les 4 restants sont les connus de l'allowlist) |
| vitest (code de sortie) | **1** | **0** |
| essais | **2 rouges / 14** | **14 / 14** |
| audit des citations engendrées | **2898 vérifiées, 20 brisées** | **2898 vérifiées, 0 brisée** |

Les deux rouges d'avant, mot pour mot :
- clause ② bis — « controle(s) vert(s) NEUF(s) sans leur bloc de faits :
  `materialRepository.qrEinzelKategorieSetzen#DOUBLE CLICK` (fiche sans bloc
  doppel), `statistikRepository.rechnungZeitraumZuruecksetzen#DOUBLE CLICK`
  (fiche sans bloc doppel) »
- clause ⑦ — « `Korrektur eines erfassten Betrags braucht einen Grund — er bleibt
  im Verlauf.` absent de `src/modules/statistik/repository.js:558` » (le libellé
  se lit à `:589` ; `:558` de cette tête est un COMMENTAIRE)

Les 9 `*.kontrolle.json` régénérés par la chaîne sont restés **hors du commit**.

## CE QUI RESTE DOUTEUX — nommé, non poursuivi

- **Les deux `src/lib/torwache.js:78` et `:80`** : signalés périmés par mon audit,
  mais la clause ⑦ les traite par un gabarit fixe, et la consigne interdit de
  toucher `torwache.js:68-93`. **Non touchés, non vérifiés.**
- **La numérotation de l'autre lignée** : voir le tableau en tête. Six fichiers
  sur sept diffèrent ; je n'ai mesuré que le côté `cfe6d1d63`.

## LA CAUSE, puisqu'elle a resservi six fois le 24.10

FAKTEN cite ses sources par **numéro de ligne absolu**. Le même défaut a rougi
sur la lignée du hotfix (kraftstoff, puis unterkunft), ici sur sept fichiers à la
fois, puis encore sur `sim5-t6u-cascade-16` ⑨ et `n462` ⑪. Le recalage marche et
ne se termine jamais. La sortie est un pas de recalage **PAR CONTENU** : chercher
le libellé, en déduire la ligne, et **ROUGIR** quand le libellé est ambigu ou
introuvable. C'est exactement la méthode appliquée à la main ici, et les quatre
cas tranchés à l'œil montrent où elle doit refuser plutôt que choisir.
