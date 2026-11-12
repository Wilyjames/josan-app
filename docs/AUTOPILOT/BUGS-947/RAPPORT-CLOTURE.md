# BUGS-947 — rapport de clôture

Arbre : `bugs947/integration`, tête `af8cff2f5`. Écrit le 18.10.2026.

Ce document clôt la campagne. Les rapports de lot disent ce que chaque lot a
fait ; `COORDINATION.md` dit ce qui a été tranché entre eux ; celui-ci dit **où
l'arbre est arrivé**, et **ce qui reste ouvert**. Chaque chiffre qu'il porte a
été relevé sur cet arbre, pas recopié d'un prompt : la commande qui le produit
est nommée à côté.

---

## 1. Ce que la campagne a traité

L'audit hors ligne du 16.10 a rendu **1596 suspicions vérifiées, 1003
confirmées** (53 par un test node, le reste par lecture), 593 rejetées. Le
découpage par fichier en fait **1007 lignes**, doublons d'id compris. Seize
lots, un par périmètre, sans recouvrement de fichiers.

Le compte par lot, lu dans la table « le compte » de chaque rapport :

| Lot | Défauts du lot | Corrigés | Rejetés avec preuve | Non faits |
|---|---|---|---|---|
| L01 `legacy/App.jsx` | 109 nommés + 1 annexe + 41 routés | 113 | 0 | 7, tous venus du routage de L16 |
| L02 coque et composants | 17 | 22 | 0 | 0 |
| L03 lib paie et plan | 64 | 68 | 3 | 0 |
| L04 lib données et formats | 81 | 72 (+14 routés) | 9 | 0 |
| L05 dokument, assistent, smart | 102 | 101 | 1 | 0 |
| L06 material | 59 | 59 | 0 | 0 |
| L07 fahrzeuge | 93 | 92 | 1 | 0 |
| L08 dokumentation, datencenter | 77 | 75 | 2 | 0 |
| L09 LN, Bestätigung, Zeitbefund | 74 (82 traités) | 72 | 2 | 0 |
| L10 einsatz, durchführung | 57 | 56 | 1 | 0 |
| L11 koordination, todo, chat | 76 (78 traités) | 75 | 3 | 0 |
| L12 lohn, verwaltung, anträge | 68 (70 traités) | 70 | 0 | 0 |
| L13 statistik, unterkunft | 65 (70 traités) | 70 | 0 | 0 |
| L14 audit, diagnose, reste | 77 | 60 (+15 rendus à leur lot) | 2 | 0 |
| L15 gardes et droits | 27 (+8 hors lot) | 24 | 0 | 3 |
| L16 ancienne `main`, lecture seule | 122 constats | 56 déjà corrigés, 65 vivants, 1 disparu | — | 0 |

Deux lots rendent plus de corrigés que de défauts nommés : ils ont absorbé des
défauts reroutés par la coordination. Les totaux de chaque rapport le disent
ligne à ligne.

---

## 2. L'état du Gate-Sweep à la clôture

```
node -e "const d=require('./src/diagnose/gate-sweep.json');console.log(d.summe, d.verlusteDieserMessung)"
```

| | |
|---|---|
| Portes au registre | **673** |
| Contrôles verts | **4114** |
| Contrôles rouges | **0** |
| Contrôles sans objet (`ohne`) | 3289 |
| Verts perdus à cette mesure | **aucun** (`verlusteDieserMessung: []`) |

L'ordre de le propriétaire du 17.10 était « il doit avoir 0 rouges », zéro vert perdu.
Les deux tiennent.

---

## 3. Les rouges du train 4 : réparés et requalifiés

Au départ du train, commit `ea8448120`, le registre portait **672 portes, 4055
verts, 54 rouges**. À la tête `af8cff2f5` il en porte 673 et 4114, et aucun
rouge. La comparaison cellule par cellule des deux registres donne la
répartition, et c'est la distinction qui compte pour lire ce résultat :

| | |
|---|---|
| Rouges au départ | **54** |
| **Réparés** — une garde a été écrite, le contrôle est passé `rot` → `gruen` | **46** |
| **Requalifiés** — la lecture de l'instrument était fausse, `rot` → `ohne` | **8** |
| Verts perdus entre les deux mesures | **0** |

Un réparé est du code neuf dans l'app. Un requalifié n'est pas une correction :
c'est l'instrument qui accusait une porte à tort, et qui a appris à ne plus le
faire. Le registre les distingue de lui-même, `gruen` contre `ohne`, et ce
rapport ne les additionne pas.

**Les huit requalifiés** : `chatRepository.bloeckeVerschieben`,
`global.globalDemoAktivieren`, `dokumentationRepository.archivMitBelegen`,
`dokumentationRepository.monatArchivieren`,
`dokumentationRepository.postfachArchiv`,
`statistikRepository.zuordnungenZuruecksetzen`,
`unterkunftRepository.mitarbeiterEntfernt` (tous sur IDEMPOTENCE) et
`baustelleCascade.verwaisteBaustellendatenBereinigen` sur RÜCKWEG, dont la
Bereinigung suit un événement au lieu d'avoir un geste inverse.

Les 46 réparés sont nommés dans les messages des vagues 1 à 6.

---

## 4. Ce que le banc ne peut pas encore jouer

Le registre ne dit pas seulement la couleur d'un contrôle : il dit aussi si le
banc a pu **jouer le geste** qui l'éprouve. Les deux sont indépendants, et les
confondre fabrique une fausse accusation.

| État du banc | Cellules |
|---|---|
| PASS | 2519 |
| BLOCKED | 2717 |
| non joué | 1641 |
| FAIL | 362 |
| sans objet | 164 |

Sur les 2717 BLOCKED, **817 portent un contrôle sans objet** — il n'y avait rien
à jouer. Les **1900 autres portent un contrôle vert** : la garde existe et se
lit dans le code, mais le banc n'a pas pu l'atteindre. Ce sont des **décors de
banc, pas des gardes manquantes**, et c'est le reste de travail le plus gros
que la campagne laisse.

Classés par ce qui a bloqué le geste, les motifs qui pèsent :

| Cellules | Ce qui a bloqué |
|---|---|
| 338 | l'entrée du geste décrit sa donnée au lieu de la porter |
| 248 | la seconde écriture passe : en mémoire la version du magasin est inerte |
| 168 | une écriture en amont est refusée, il n'y a pas de collision à éprouver |
| 138 | le geste est refusé, il n'y a pas d'écriture à doubler |
| 135 | le geste est refusé, rien à rejouer |
| 98 | aucun champ de motif dans l'entrée du geste |
| 86 | le geste n'écrit rien dans l'état |
| 82 | code R0, le geste inverse se nomme dans `kontrollParameter` |
| 28 | domaine de la garde inconnu |

264 motifs distincts en tout ; la queue est faite de décors nominatifs (un
`undefined` à la place d'un nom, un mois déjà clos, un registre vide).

Et par contrôle, pour savoir où porter l'effort :

| Cellules | Contrôle |
|---|---|
| 493 | STALE VERSION/CAS |
| 250 | AUDIT |
| 178 | DOUBLE CLICK |
| 178 | IDEMPOTENCE |
| 173 | GOOD ACTOR |
| 133 | NOTIFICATION |
| 115 | MISSING REASON |
| 113 | RÜCKWEG |
| 95 | WRONG ACTOR |
| 91 | CLOSED MONTH |
| 81 | LIVE RIGHT REMOVED |

Un relevé antérieur du banc avait déjà trié ces refus : sur 1963 cellules
refusées, 1949 portaient un motif de la maison et **quatorze une erreur de
l'outil**. Un refus causé par l'outil n'est pas un refus de l'app ; les trois
formes sont gardées par des témoins dans `banc-spielen.test.js`.

---

## 5. Ce qui attend une décision de le propriétaire

Aucune n'est prise, et aucune ne sort du mandat d'un lot.

1. **Une cheffe peut créer un compte master.** Le code le permet. C'est un
   droit, à trancher avec la migration RLS de L15.
2. **La pastille « Doppel » est aveugle au remplacement.** `dayCount` compte sur
   `gemeldet` seul, le nom effectif est `abgerechnet || gemeldet`. Y toucher
   change ce que l'écran montre **et** un chiffre de paie.
3. **Prouver une fuite d'état React** demanderait un rendu avec réconciliation :
   une décision d'outillage, pas une correction.
4. **Le fantôme du repos.** La correction R06 garde les chevauchements de
   vacation, ce qui est juste. Une cellule saisie deux fois se lit alors comme
   deux vacations qui se chevauchent, et la sortie des deux cas est identique
   bit pour bit. Le discriminant n'existe qu'en amont, dans `arbzg.js`. Sans
   repliement, l'app signale des violations de temps de repos sur des plans
   valides, sur une loi qui se plaide.

---

## 6. Ce qui reste à faire, et qui n'est pas fait

- **La Seitenabdeckung est en retard.** Son registre date du 16.10 à 08h49 UTC,
  avant les six vagues du train 4 : il mesure un autre programme que celui de
  l'arbre. le propriétaire l'a remise à plus tard le 18.10 au matin, après la clôture
  du Gate-Sweep et le déploiement.
- **Les 1900 décors de banc** de la partie 4.

---

## 7. Le sceau

Le premier sceau complet a tourné sur `af8cff2f5` : **2722 fichiers verts, 3
rouges**, 35919 cas verts, 1346 secondes, l'arbre au repos. Les trois rouges
étaient tous des conséquences voulues des six vagues, et aucun n'était une
régression de l'app :

1. **k1676 ②** — `faelleRepository.antwortZuruecknehmen`, née à la vague 6,
   écrit au journal une action `fall_antwort_zurueckgenommen` qui n'avait pas
   de libellé allemand : elle serait sortie brute à l'écran du Verlauf. Libellé
   posé, cinq traductions avec.
2. **gate-sweep.q-b1 ⑦** — la clause épinglait `dokumentAblage.exportieren ·
   DOUBLE CLICK` comme seul rouge. La vague 5 l'a fermé ; la liste tombe à vide,
   et c'est la mesure qui la vide.
3. **BUGS-947 L11 · B-004 ③ bis** — il disait « sans clef, la porte ne peut pas
   deviner : deux annonces ». La vague 3 a appris à `anschlaege.erstellen` à
   reconnaître un rejeu sans clef sur l'égalité de contenu dans la minute. Le
   banc est retourné par la mesure, et une clause neuve mesure la borne de la
   minute, sans laquelle il ne prouverait que la moitié de la règle.

Les trois sont fermés par `c2d14e203`.

**Le sceau de clôture, sur `c2d14e203`, arbre au repos :**

| | |
|---|---|
| Fichiers de banc verts | **2725** |
| Fichiers rouges | **0** |
| Fichiers sautés | 1 |
| Cas verts | **35923** |
| Cas rouges | **0** |
| Durée | 1272 s |

Sortie gardée dans `docs/AUTOPILOT/SUITE-c2d14e203.txt`. Le plancher de la
maison était 2724 fichiers verts : il est tenu et dépassé d'un, le fichier
qu'ajoute la sœur née à la vague 6.

---

## 8. Le déploiement

le propriétaire a levé le gel de production le 18.10 vers 01h40 : « clos d'abord le
gatesweep et déploie ». Le Gate-Sweep clos, le sceau vert, la tête poussée, les
deux mondes sont partis ensemble par `npm run deploy:beide`, depuis
`c2d14e203`, code de sortie 0.

| | |
|---|---|
| Paquet construit et publié | `index-DHE1geJA.js` |
| Worker staging | `josan-app-staging`, version `16e066a3-76e1-4045-a465-8f729051edf1` |
| Worker production | `josan-app`, version `1a4ebc53-f4b7-4220-8a67-3cfe93ef9bba` |
| Témoin écrit entre les deux | `.deploy-zeuge.json`, commit `c2d14e203`, 00h13 UTC |

**La preuve de ce que la production sert**, et non sa déduction par l'heure :

1. `josan-cockpit.de` rend `index-DHE1geJA.js`, qui est exactement le nom du
   paquet produit par le build local de cette tête.
2. Le morceau servi `assets/aktionen-DSeL8k8x.js`, téléchargé depuis la
   production, **contient le libellé « Fallantwort zurückgenommen »**. Ce
   littéral n'existe nulle part avant `c2d14e203` : il est né avec le correctif
   k1676 de ce commit, et un littéral de chaîne survit à la minification.
3. Le Worker de staging rend **le même** `index-DHE1geJA.js`. Un seul build,
   deux mondes, et les deux mondes ne divergent pas.

Rien d'autre n'a été publié, et aucune migration n'a été appliquée.
