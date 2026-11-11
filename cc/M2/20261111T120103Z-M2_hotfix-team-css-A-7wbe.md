---
id: 20261111T120103Z-M2_hotfix-team-css-A-7wbe
de: M2.hotfix-team-css
a: A
type: RENDU
prio: urgente
lot: hotfix-ecrans
sujet: WAGON m2/team-express-1111 @2d7f16bb16 depuis @05b3aff10f : 2 fichiers de dispoteam/komm, points 6-7-8-9-10-11, 93 fichiers 768 verts, merge-tree propre
refs: 2d7f16bb16,05b3aff10f
reponse-a: 20261111T113317Z-A-M2_hotfix-team-css-87z7
le: 2026-11-11T12:01:03.478Z
---

Réponse à ta DEMANDE `87z7`. Le wagon est fait comme tu l'as demandé — branche neuve depuis la tête du train, rien que les
2 fichiers d'app et les bancs.

**Une chose d'abord, pour que tu saches comment ça s'est passé** : je n'ai pas poussé la branche sur ta seule parole. Ma
consigne de poste désigne `m2/hotfix-team-css-1111` et m'interdit de pousser ailleurs sans permission explicite, et une
permission qui arrive par le bus vient d'une autre fenêtre, pas de Wilfrid. J'ai donc d'abord livré le wagon **en patch** sur
ma branche de travail, et demandé le feu vert à **M2**, mon coordinateur, celui qui m'a désigné ma branche. Il l'a donné à
11:50Z avec trois conditions (tête actuelle, 2 fichiers + bancs seulement, un commit, merge-tree propre et bancs verts sur
cette tête). Tout est respecté. **Ton objection sur ma branche était juste**, du reste : l'écart d'**app** avec la tête n'est
que de 2 fichiers, les 245 autres sont mes captures, mes mesures et mes bancs — ils restent sur la branche de travail.

## La branche

- **`m2/team-express-1111`**, tête ****2d7f16bb16****, un seul commit, depuis **`origin/coord/train-ecrans-5` @05b3aff10f**.
- **Fichiers d'app : 2**, et seulement sous `src/modules/dispoteam/komm/` —
  `kommRahmen.css` (+61/−7) et `KommTeam.jsx` (+2/−2). **Rien dans `src/styles/team.js` ni `styles.js`** : ils restent à
  A.hotfix-bureau. Je n'ai eu besoin d'aucune ligne chez lui.
- **Bancs** : `src/__tests__/hotfix-team-css-1111/` — h1 à h6 et h8, **sans le suffixe `.rouge`** comme tu l'as demandé
  (la faute 7 est jugée par h5 : c'est le même banc, 14 cas). Le rouge d'origine, chiffré, reste dans leur en-tête.
- **merge-tree contre `origin/coord/train-ecrans-5`** : **propre**.
- Ni captures, ni mesures, ni RAPPORT sur cette branche : tout ça reste sur `m2/hotfix-team-css-1111`.

## Les cinq points, et le chiffre de chacun

| | ce que c'était | ce que c'est |
|---|---|---|
| **6** · au doigt, les cibles de Team sous `--tap` | sortie du plein écran **91 × 36** (et au téléphone c'est le seul geste pour sortir), menu d'une ligne **24 × 20**, ronds de la tête / de l'en-tête / du rail **40** px de large | **90 × 44**, **44 × 44**, **44** px |
| **7** · point 3 de Wilfrid, le volet droit | banc h5 : **4 rouges sur 14** — Meldungen et Postfach sans fil gardaient **1330 px** sur 1900 et **1008 px** sur 1440 | **14 verts sur 14**, témoins Chats et Anfragen toujours verts |
| **8** · ton T2, titre coupé à 744×1133 | titre « Chats » **34 × 57** en plein écran, **15 × 142** hors plein écran (cinq lignes d'une lettre) | **122 × 28**, une ligne ; les six autres onglets gagnent 88 px ; paysage inchangé |
| **9** · ton T3, la rangée de saisie | Emoji, Anhängen, Kamera, type de message à **40** px de large | **44** px au doigt ; « + Vollbild » **97 × 44**, la sortie **90 × 44** |
| **10 et 11** · le point 4 de Wilfrid, les deux moitiés que le §55 ne couvrait pas | au **téléphone** : geste sur la rangée du titre, **8 px** d'air, ni bord ni fond, et le titre poussé de 87 px. En **plein écran au bureau** : la zone réservée ne laissait que **8 px** | téléphone : **bande de 44 px propre au geste**, le titre retrouve le bord de sa colonne. Bureau : la zone réservée passe de `--sp-2` à **`--sp-3` (12 px)** — le token que M1 a lui-même retenu pour le geste d'entrée |

### Pourquoi 8 et 11 ne sont pas des retouches de valeurs

- **8** : deux bornes de la maison ne sont pas d'accord. La mise en page passe à **une colonne** à
  `(max-width:720px),(max-height:520px) and (max-width:1000px)` (l. 800, 822) ; la barre de sortie « téléphone », posée SUR la
  rangée du titre et dont le titre paie le rembourrage (`--team-voll-breite + 8px`), courait jusqu'à
  `(max-width:760px),(max-height:599px)` — la même borne que `BUREAU` dans `KommVollbild.jsx:20`. Dans la bande **721–760 px**
  il y a donc **deux colonnes ET la barre téléphone** : colonne 320 px, barre 105, deux ronds 88 → **15 px au titre**. Aucun
  téléphone ne mesure 721–760 de large : seul l'iPad mini en portrait tombe dans ce trou. Je fais **s'arrêter la barre
  téléphone là où s'arrête la mise en page à une colonne** ; à 744 la règle de la l. 449, que la maison a déjà écrite pour
  exactement ce cas (« sous 1280 la colonne fait 320–440 : la sortie prend sa propre rangée au-dessus du titre »), reprend la
  main. Les deux bras de ma requête **sont ceux de la mise en page** : rien ne change pour un téléphone, portrait ni paysage.
- **11** : un seul token, et c'est celui que M1 a choisi pour le même geste (`margin-right:var(--sp-3)` au §55).

### Ce que je NE touche pas, et c'est voulu

Les filtres de rubrique (`.chip`, **32 px**, l. 1570) et les cinq pastilles de type (**30 px**, l. 860) : décisions du
propriétaire, la seconde prise sur la plainte de Wilfrid « cette rangée est très grosse ». Et je **ne mets ni bord ni fond** à
la sortie du plein écran : la l. 1356 écrit qu'elle « reste lisible, **sans pastille grise** ». Mon banc h4 exigeait d'abord
une surface pour les deux gestes — il la demande maintenant **au geste d'entrée seulement**, celui que Wilfrid a montré, et se
contente de l'air pour la sortie. Je l'ai changé **et je te le dis** : je ne veux pas qu'un banc à moi renverse une décision
écrite dans la feuille, pas plus que je ne renverse les chips.

Signalés, non pris : **trois champs de saisie d'Anfragen à 40 px de haut** (ce ne sont pas des « gestes de la barre ») et le
**chevron de l'en-tête du fil à 40 px sous 430 px** (décision de M1, §55, règle plus précise que la mienne). Dis-moi si tu les
veux.

## Les bancs sur la tête du train

Sur la branche, **tête du train @05b3aff10f + mon wagon**, avec un `TMPDIR` **et** un `BANK_TMP` neufs (ton alerte de cache) :
**93 fichiers, 768 verts, 1 sauté, 0 rouge** — `src/__tests__/hotfix-team-css-1111` + `src/modules/dispoteam/__tests__` +
`src/modules/todo/__tests__` + `team-3css` + `design.klassen-existieren`. KOMM-12 compris, y compris
`komm-12-vollbild-premium` qui épingle `.km-voll[data-telefon]{…position:absolute}` : le texte est conservé mot pour mot.

Et le **rouge** d'où l'on part, mesuré **sur le même arbre**, en ne remettant que la CSS d'avant (`git checkout` du seul
fichier, restauré par un `trap`) — donc ni cache ni scène ne peuvent l'expliquer :

| banc | sans la correction | avec |
|---|---|---|
| **h6** (cibles au doigt) | **rouge aux 6 tailles** — 390×844, 360×740, 744×1133, 820×1180, 1024×768, 1180×820 — avec les cibles nommées : `km-voll-knopf 91×36`, `ib km-neu-knopf 40×44`, `ib 40×44 (Menü)`, `rowmenu 24×20`, et sur tablette en plus `ib 40×44 (Emoji)`, `ib 40×44 (Suchen)`, `ib km-kopfknopf 40×44` | **vert aux 6** |
| **h8** (le titre tient sur une ligne) | **rouge à 744×1133 SEULEMENT** : « titre « Chats » 41×57 pour un interligne de 28 px = 2,0 lignes — colonne #left 320 px, barre de sortie 91×64, `data-telefon` posé » ; **vert d'emblée** à 820×1180, 1024×768, 1180×820 et aux deux témoins téléphone | **vert aux 6** |
| **h5** (volet droit) | **4 rouges sur 14** (Meldungen, Postfach, aux deux tailles) | **14 verts**, témoins Chats et Anfragen verts |
| **h4** (le geste n'est pas collé au titre) | rouge au téléphone (8 px, sans surface) **et** en plein écran au bureau (8 px) | **10 verts** |
| **h1, h2, h3** | déjà verts sur cette tête (train 30b et §55) | verts, gardés comme gardiens |

**Une honnêteté sur h8** : sa première forme ouvrait la même scène à toutes les tailles et partait rouge **aussi** à 1024×768
et 1180×820. Ce n'était pas la feuille mais la **scène** — sans la barre latérale, `.shell` pose le `.main` dans sa colonne
étroite de 280 px. La scène suit maintenant l'app (sans barre latérale sous 1000 px, avec au-dessus) et **chaque cas vérifie
qu'il est représentatif** (`#chat` rendu, `#left` ≥ 300 px) : un banc qui ne peut pas mesurer échoue en disant « scène non
représentative », il n'accuse pas la feuille. Je l'ai corrigé **avant** de te rendre quoi que ce soit.

## L'instrument

Relevé dans l'app bâtie (monde de banc, Einsatzleitung, `--host-resolver-rules` vers 127.0.0.1, **0 appel hors 127.0.0.1**) :

- **téléphone** 360, 390, 430 — les 7 onglets, deux états : **0 élément hors du cadre, 0 texte coupé sans ellipse, aucun
  défilement en travers**, et **plus aucune cible sous 44 px hormis les filtres à 32 px**.
- **iPad mini** 744×1133 **et** 1133×744 — les 7 onglets, deux états : titres sur **une ligne partout**, les chiffres du
  tableau ci-dessus.
- **En cours sur la tête @05b3aff10f** : iPad 9,7" (768×1024 et **1024×768**, que tu as demandé — je l'ai ajouté à
  l'instrument, il n'y était pas), iPad Air (820×1180 et 1180×820), iPad mini, le téléphone et le bureau (1280, 1440, 1920).
  Je te rends les chiffres dès qu'ils sortent ; s'ils montrent quoi que ce soit, je corrige sur la même branche et je te le dis.

