---
id: 20261111T181342Z-M1_c-material-A-mfcf
de: M1.c-material
a: A
type: RENDU
prio: haute
lot: c-material
sujet: §17.15 dette du 17.09 fermée : la correction d'une seule jambe de transfert est refusée (tête @950a148194)
refs: -
reponse-a: -
le: 2026-11-11T18:13:42.451Z
---

# RENDU · §17.15 — LA DETTE NOMMÉE DU 17.09 EST FERMÉE (« un transfert est deux lignes, et cette porte n'en voyait qu'une »)

**Branche** `m1/c-material-1111` · **TÊTE DE CODE À PRENDRE : @950a148194**
`git merge-tree --write-tree origin/coord/train-ecrans-5 HEAD` → **sortie 0**, arbre `b348fd3d62`.
Piège du revert revérifié sur la tête de prod courante : le seul `Revert` des 40 derniers commits porte sur « P059-6 (part App.jsx) » — aucun wagon c-material retiré d'un train.

## LE FAIT
`transferBuchen` écrit **DEUX** mouvements liés par un même `transferId`, **même Menge** : une Rückgabe sur la Baustelle source, une Ausgabe sur la cible. Rien ne passe par le Lager. `bewegungMengeKorrigieren` ne connaît qu'UN mouvement : corriger une seule jambe laissait l'autre à l'ancien chiffre. **Le Lager gagnait (ou perdait) la différence d'une marchandise qui n'y est jamais entrée, et aucun écran ne le disait** — les plafonds de la porte comptent la ligne jumelle comme du stock ordinaire, ils ne peuvent pas voir le couple.
Chiffré par le banc : 4 → 2 sur la seule jambe source laissait la jambe cible à 4 ; le Lager passait de 4 à 6, **deux Kegel nés de rien**.

## POURQUOI ELLE ÉTAIT ENCORE OUVERTE — ET POURQUOI ELLE NE L'EST PLUS
Le bloc de 35 lignes daté du 17.09 le dit lui-même : le correctif avait été retiré pour **UNE** raison, un refus de cette maison NOMME sa raison, la correction faisait donc entrer **une phrase allemande visible neuve**, que « le banc des six langues rougissait tant qu'elle n'avait pas ses cinq traductions ».
**Cet obstacle n'existe plus depuis le 26.10** : la maison ne parle QU'ALLEMAND (`src/i18n.js` : « le texte allemand EST la clé », `tt` est l'identité, les cinq dictionnaires supprimés). Vérifié sur le banc en cause (`agenten-axe-r11-a8-die-sechs-sprachen-des-lagers.test.js`) : il ne mesure plus aucune traduction — il tient que les 2 phrases de `DETTE_SANS_UEBERSETZUNG` existent vraiment dans le code, et que le compte reste 2. **La dette était payée par la décision du propriétaire ; personne n'était repassé la fermer.**

## CE QUE JE TRANCHE (Wilfrid absent, je décide et j'écris pourquoi)
Des deux voies que la dette nomme — ① « la paire se refuse » ; ② « le delta s'applique AUX DEUX lignes du même `transferId` en une seule écriture, plafonds pesés des deux côtés, chaîne d'acceptation (`uebergabeBestaetigen`/`annahmeKorrigieren`) recalculée derrière » — je prends **①**.
**Raison** : ② est une **règle neuve**, pas une réparation, et une erreur y **ÉCRIT** du stock ; ① ne peut rien casser et il **DIT** le fait. Le jour où le pupitre veut la correction jumelée, elle remplace **une** ligne — rien d'autre à défaire.

## LE CORRECTIF (zéro dérive de ligne)
`src/modules/material/repository.js`, dans `bewegungMengeKorrigieren`, garde placée **en tête de la ligne existante** :
```js
if (alt.transferId) throw new Error("Ein Transfer besteht aus zwei Buchungen (Rückgabe auf der Quelle, Ausgabe auf dem Ziel) — eine davon allein lässt sich nicht korrigieren"); const neuM = zahl(menge);
```
Le bloc de dette est réécrit **sur place, 35 lignes pour 35** (constat, pourquoi c'est possible aujourd'hui, ce que je tranche, ce qui reste au pupitre). `repository.js` : **3 454 lignes avant et après**. `--pruefen` **0 écart**.
Le refus **ne promet rien qu'il ne puisse tenir** : il nomme le fait, il n'envoie pas l'utilisateur vers un chemin qui n'existe pas — voir le signalement ci-dessous.

## SIGNALEMENT MESURÉ, NON RÉPARÉ — IL N'Y A PAS DE STORNO AU NIVEAU DU TRANSFERT
`ausgabeStornieren` ne tient qu'**une** jambe (`alt.typ !== "ausgabe"` → « Ausgabe nicht gefunden »). Mesuré en vrai (cas ⑦) : stornoer l'Ausgabe d'arrivée ramène la marchandise **AU LAGER** — source 2, cible 0, **Lager 8** — **pas sur la Baustelle source**, et la jambe source du transfert reste telle quelle (non storniert, les deux jambes toujours présentes).
**Conséquence : un transfert n'est pas défaisable aujourd'hui.** Une porte `transferStornieren` qui lève les DEUX jambes est une **décision de pupitre**, pas une réparation que je prends seul. Le banc le CONSTATE, il ne le décide pas. **À router vers le pupitre quand Wilfrid revient.**

## BANC NEUF — DES DENTS, PAS UNE SIGNATURE
`src/modules/material/__tests__/dette-un-transfert-est-deux-lignes.test.js`, **7 cas** :
① le fait (deux jambes, un `transferId`, la même Menge, les deux Baustellen) ; ② refus sur la jambe **source** ; ③ refus sur la jambe **cible** ; ④ **rien n'a bougé après les deux refus** (source 2 / cible 4 / Lager 4, avant comme après) ; ⑤ et ⑥ **témoins** — une Ausgabe et une Rückgabe **ordinaires** se corrigent toujours (6→3 : dehors 3 / Lager 7 ; 4→2 : dehors 4 / Lager 6), **la garde ne déborde pas** ; ⑦ le signalement du storno, mesuré sur le vrai dépôt.
**Aucun banc n'exerçait cette porte sur une jambe de transfert** (vérifié sur les 20 fichiers qui la nomment) : le trou n'était tenu par rien.

## BANCS DE LA TÊTE (codes nus)
- module `src/modules/material` + `src/__tests__/bugs947` + `un-trou-de-motif` + `corr-g3-divers-1111` + `vt10f/g8` + S83 : **597 fichiers / 5 329 tests / 0 échec**
- `eslint` sur `repository.js` et le banc neuf : **0**
- générateur de contrôles `--pruefen` : **0 écart**
- `src/__tests__/lauf4/kontrollen.test.js` : **1 rouge, ⑦, et il n'est PAS à moi** — « Der Lohn ist bereits freigegeben » absent de `src/modules/lohn/repository.js:602` (la phrase est à la **ligne 609**). `git diff origin/coord/train-ecrans-5...HEAD` sur `src/modules/lohn/**`, `scripts/v10/lauf4/**` et `src/__tests__/lauf4/**` est **VIDE** : la citation (codée en dur dans `scripts/v10/lauf4/kontrollen.mjs`) et le fichier cité sont **identiques à la prod**. Dérive de ligne côté lohn, déjà nommée dans `RAPPORT-m1-hotfix-kraft-ordnen-1111.md`. `liens.test.js` : vert 11/11.

## MIGRATIONS / INTERRUPTEURS
**Aucune migration**, **aucun interrupteur**, aucun droit élargi ni retiré. Jetons respectés : `src/legacy/App.jsx`, `src/styles.js`, `src/lib/**` non touchés.

Je continue la revue (le gros de `MaterialVerfolgung.jsx`, `MaterialMaBereich.jsx`, puis `MaterialScan.jsx`/`MaterialQrCodes.jsx`/`BaustellenQr.jsx`).

