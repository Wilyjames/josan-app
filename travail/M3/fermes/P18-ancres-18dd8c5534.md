# P3 P18 — les bancs d'ancre des fichiers posés, sur l'arbre figé 18dd8c5534
M3.ma-a, 16:51Z. **Lecture seule : rien joué de neuf, rien corrigé.** Tout ci-dessous se rejoue par `git` et `grep` sur 18dd8c5534.

## 1. Les commits de pose de P18, et ce qu'ils touchent

| sha | heure | ce qu'il touche |
|---|---|---|
| `02e54cf5e4` | 12:55:47 | l'item lui-même (M3.plan-b) : 21 fichiers d'app + ~40 bancs, dont **tout `src/__tests__/ma-erreichbarkeit/`** et la fixture `t36/fixtures/maplan-e1.json` |
| `d56bfef1cc` | 12:55:53 | **`src/legacy/App.jsx`** (22 lignes, remplacements) — ASM-40, vague 3 |
| `6528c7044b` | 12:55:53 | **`src/lib/backup.js`** (l.355, `state:wa_ohne` dans ZUSATZ_BACKUP_KEYS) — ASM-40 |
| `ceb8b7fa64` | 14:00:50 | **`src/modules/ma/MaPlan.jsx`** (4 lignes : 36, 206, 233, 242) — ASM-40, « P18 suite » |
| `cf9fc2ef3e` | 14:09:05 | fusion du gel ; touche aussi `t36/fixtures/stammdaten-e1.json`. **Son message dit lui-même : « maplan-e1.json : gardé le côté candidat (aufloesung de P18), sha à régénérer par le porteur ».** |

Donc **trois fichiers d'app posés** : App.jsx, backup.js, MaPlan.jsx.

## 2. Première bonne nouvelle : les ancres de NOMBRE DE LIGNES sont toutes saines

| fichier | gel fe28c08b14 | candidat 18dd8c5534 |
|---|---|---|
| src/legacy/App.jsx | 22520 | **22520** |
| src/lib/backup.js | 2307 | **2307** |
| src/modules/ma/MaPlan.jsx | 789 | **789** |

Les poses sont des remplacements purs. Toute la famille « App.jsx reste à 22520 lignes » (au moins 18 bancs : ma-c2-einreichen ⑥, team-ziel-abteilung, k1-material-ausgabe-rueckgabe-kw, mq2-\*, k3-ln-mittel-\*, gesendet-ansicht, e5-ma-aenderung-und-tieflink…) **ne peut pas tomber à cause de P18**, et de fait aucune n'est tombée dans les paquets joués.

## 3. Les trois sortes d'ancres, et laquelle casse

| sorte | ce qu'elle fige | tenue face à P18 |
|---|---|---|
| **nombre de lignes** (22520, 2307, 789) | la taille du fichier | **sûre** — remplacements purs (§2) |
| **sha du texte** (fixtures t36) | le contenu, octet pour octet | **casse dès qu'un octet bouge** → c'est le rouge `e1-maplan` |
| **chaîne exacte** (`toContain("…")`) | une ligne précise, mot pour mot | **casse si la ligne est réécrite** → c'est le rouge `n462 ⑧` |

Mes deux rouges neufs sont un de chaque des deux dernières sortes. **Ce n'est pas une coïncidence : ce sont les deux seules sortes d'ancre qu'une pose peut casser**, et P18 a posé dans trois fichiers.

## 4. La famille t36 : entièrement jouée, un seul rouge

Les 7 bancs de `src/__tests__/t36/` sont **tous dans le paquet n°7**, que j'ai joué :

| banc | résultat |
|---|---|
| e1-maplan-gleicher-text | **ROUGE** (sha `d1e7fb81…` contre `683d756e…`) |
| e1-msgs-gleicher-text | vert |
| e1-stammdaten-gleicher-text | vert |
| e2-maplan-gleiches-dom | vert |
| e2-msgs-gleiches-dom | vert |
| e2-stammdaten-gleiches-dom | vert |
| importe-aufgeloest | vert |

`cf9fc2ef3e` a aussi touché `stammdaten-e1.json`, mais **`e1-stammdaten` est vert** : cette fixture-là est cohérente. Seul MaPlan reste à trancher.

## 5. Couverture : 885 bancs citent les trois fichiers posés

| paquet | bancs citant les 3 fichiers | dont ancres figées (lignes / sha / comptes) | état du paquet |
|---|---|---|---|
| 1 | 131 | 16 | ASM-40, fait |
| 2 | 77 | 12 | ASM-40, fait |
| **3** | **46** | **14** | **ASM-40, joué SOUS OOM — 4 rouges à rejouer** |
| **4** | **38** | **2** | **ASM-40, rejeu en cours** |
| **5** | **19** | **6** | **ma-b, en cours** |
| 6 | 67 | 9 | ma-b, fait · 0 neuf |
| 7 | 23 | 12 | ma-a, fait · **1 rouge neuf (e1-maplan)** |
| 8 | 67 | 6 | app37, fait · 0 rouge |
| 9 | 99 | 4 | ma-a, fait · **1 rouge neuf (n462 ⑧)** |
| 10 | 35 | 1 | ma-b, fait · 1 rouge neuf (hors P18) |
| 11 | 47 | 5 | ma-a, fait · 0 |
| 12 | 42 | 4 | ma-b, fait · 0 |
| 13 | 33 | 6 | ma-a, fait · 0 |
| 14 | 53 | 21 | ma-b, fait · 0 |
| 15 | 40 | 3 | ma-a, fait · 0 |
| 16 | 49 | 4 | ma-b, fait · 2 rouges neufs (hors P18) |
| 17 | 19 | 0 | ma-a, fait · 0 |

**117 des 125 ancres figées sont dans des paquets déjà joués et verts**, les deux rouges exceptés.

## 6. CE QUI RESTE EXPOSÉ — trois points, par ordre d'urgence

**① Les 10 bancs propres de P18 (`ma-erreichbarkeit/`) sont TOUS dans le paquet n°5, et n°5 tourne en ce moment.**
`d1-nicht-gesendet` · `d3-ma-schicht-nach-maid` · `d5-push-einladung` · `lot-letzte-erinnerung-anzeige` · `m3-zellname-schluessel` · `tour10-t9-majeurs` · `tour2a-d1-d3` · `tour3-r1-r2-r6` · `tour4-p1-p3-p4` · `tour5-b1-m1-m4` — 5 d'entre eux portent une ancre figée.
Ce sont les bancs écrits PAR l'item, sur les fichiers posés par l'item : c'est l'endroit le plus probable d'un désaccord pose/banc. **Le verdict de P18 dépend de ce paquet.** Et n°5 est joué avec le filtre v2, qui laisse passer 11 bancs navigateur : si ce paquet doit être refait, les ancres de P18 ne sont pas encore prouvées.

**② Le paquet n°3 a été joué SOUS OOM et porte 14 ancres figées de P18.** Un rouge d'OOM ne se distingue pas d'un vrai rouge, et un vert d'OOM ne prouve rien. Tant que le rejeu d'ASM-40 n'est pas rendu, **ces 14 ancres sont sans verdict** — c'est le plus gros trou de la couverture P18.

**③ Le paquet n°4 porte `src/__tests__/lauf4/anc-pose-ma-antrag-status.test.js`** — un banc dont le nom même dit « ancre de pose ». Il est dans le rejeu en cours d'ASM-40. À regarder en premier à la sortie.

## 7. Ce que je n'affirme pas

Mon filtre d'ancres (nombre de lignes, sha, comptes de motifs) **ne voit pas la sorte « chaîne exacte »** : `n462 ⑧` cite bien App.jsx mais n'entre pas dans les 125, il est dans les 885. Les 103 bancs des paquets 3, 4 et 5 qui citent les fichiers posés peuvent donc contenir d'autres `toContain` d'une ligne réécrite par les 22 lignes de `d56bfef1cc`. **Je ne peux pas les trancher sans jouer ces paquets, et je n'ai rien joué.**

Rien corrigé, rien régénéré, aucune fixture touchée.

---

# ANNEXE — LA LISTE EXACTE DES BANCS À REJOUER POUR CLORE P18
M3.ma-a, 16:54Z, sur demande de M3. **Rien exécuté : liste seule.** Portée : paquets 3, 4 et 5, les seuls sans verdict fiable.

## Méthode (reproductible)

J'ai comparé, pour les trois fichiers posés, la version du gel `fe28c08b14` et celle du candidat `18dd8c5534`, puis extrait de CHAQUE banc des paquets 3, 4 et 5 (1500 fichiers) **tout littéral de 20 caractères ou plus** (`"…"`, `'…'`, `\`…\``). Un banc est en risque si l'un de ses littéraux est présent dans UNE SEULE des deux versions : il fige alors une ligne que la pose a réécrite.

## Résultat 1 — aucun banc des paquets 3 et 4 ne fige une ligne réécrite par P18

**Zéro.** Sur les 1000 fichiers des paquets 3 et 4, aucun littéral ne bascule entre le gel et le candidat. **Cela referme l'essentiel de l'alerte ② de mon §6** : les 14 ancres du paquet 3 et les 2 du paquet 4 ne peuvent pas tomber à cause de P18.

En détail, par sorte d'ancre :

| paquet | banc | sorte d'ancre | verdict par lecture |
|---|---|---|---|
| 3 | ext26/duplizieren-hotfix-3541 · ext26/duplizieren-nach-speichern · ext26/listen-wache-restfunde-pglite · ext28/d2-ansichten · h2bis/h2bis-6-warteschlange-diagnose · h2bis/h2bis-tour6 · h2bis/h2bis-tour8 · k1sig/signatur-hinweise · hotfix-flotte-1111/treffpunkt-schalter | nombre de lignes App.jsx (22520) | **SÛRS** — App.jsx fait 22520 au gel comme au candidat |
| 4 | lauf4/**anc-pose-ma-antrag-status** · lenteur-0611/l1-ecrans-a-la-demande | nombre de lignes App.jsx | **SÛRS** — même raison. (Le nom « anc-pose » m'avait inquiété : c'est une ancre de nombre de lignes, la sorte inoffensive.) |
| 3 | chef-uniques-1112/t43-lupe-reicht-profil-durch | compte de motifs : `<GlobalSearch ` dans App.jsx, attendu 1 | **SÛR** — compté : 1 au gel, 1 au candidat |
| 3 | k4/g7-fehler-klartext | compte de motifs : `setToasts(t=>[...t,` dans App.jsx, attendu 1 | **SÛR** — compté : 1 au gel, 1 au candidat |
| 3 | daten/fileindex-loeschwege | compte de motifs : `await dateiEntfernen(` attendu 8 | **À REJOUER** — ce banc ne lit pas App.jsx mais **toutes les sources** (`quellen()` parcourt l'arbre) : je ne peux pas le trancher en lisant App.jsx seul |
| 3 | droits-fuites/b2-tour2-appelants · k4/k4-plus-inventar | non classées — prises par mon filtre sur un `.split("\\n").length` générique | **À REJOUER** par prudence |

## Résultat 2 — tout le risque P18 restant tient dans le paquet n°5

Les 5 seuls bancs dont un littéral bascule sont **tous dans le paquet n°5**, et tous dans `src/__tests__/ma-erreichbarkeit/` — les bancs propres de l'item :

| banc | sens du basculement | lecture |
|---|---|---|
| `lot-letzte-erinnerung-anzeige.test.jsx` | 2 littéraux **apparus** au candidat | le banc a été mis à jour AVEC la pose ✓ |
| `m3-zellname-schluessel.test.js` | 2 littéraux apparus | idem ✓ |
| `tour3-r1-r2-r6.test.js` | 1 littéral apparu | idem ✓ |
| `tour4-p1-p3-p4.test.jsx` | 2 littéraux apparus | idem ✓ |
| `d3-ma-schicht-nach-maid.test.js` | 1 littéral **disparu** du candidat | **FAUX POSITIF, vérifié** : `\`all.filter(e=>gleicherName(e.name,name))\`` est dans un COMMENTAIRE d'en-tête (lignes 2-8), pas dans une assertion. Rien à craindre. |

**Donc : aucun banc des paquets 3, 4 ou 5 n'affirme une ligne que la pose a supprimée.** Les quatre bancs qui bougent affirment la forme NOUVELLE — c'est-à-dire que l'item a bien mis ses bancs à jour en même temps que ses lignes, ce que le rouge MaPlan n'a justement pas eu.

## LA LISTE À REJOUER — 13 bancs, pas 103

Pour clore P18 il suffit de rejouer, sur `18dd8c5534` :

**Les 10 bancs propres de P18 (paquet 5)** — déjà en cours dans le relancement propre de ma-b :
```
src/__tests__/ma-erreichbarkeit/d1-nicht-gesendet.test.js
src/__tests__/ma-erreichbarkeit/d3-ma-schicht-nach-maid.test.js
src/__tests__/ma-erreichbarkeit/d5-push-einladung.test.js
src/__tests__/ma-erreichbarkeit/lot-letzte-erinnerung-anzeige.test.jsx
src/__tests__/ma-erreichbarkeit/m3-zellname-schluessel.test.js
src/__tests__/ma-erreichbarkeit/tour10-t9-majeurs.test.js
src/__tests__/ma-erreichbarkeit/tour2a-d1-d3.test.jsx
src/__tests__/ma-erreichbarkeit/tour3-r1-r2-r6.test.js
src/__tests__/ma-erreichbarkeit/tour4-p1-p3-p4.test.jsx
src/__tests__/ma-erreichbarkeit/tour5-b1-m1-m4.test.jsx
```

**Les 3 que je n'ai pas pu trancher par lecture (paquet 3, celui de l'OOM)** :
```
src/__tests__/daten/fileindex-loeschwege.test.js
src/__tests__/droits-fuites/b2-tour2-appelants.test.js
src/__tests__/k4/k4-plus-inventar.test.js
```

Les 90 autres bancs des paquets 3-4-5 qui citent les fichiers posés n'ont **rien** qui dépende d'une ligne de P18 : inutile de les rejouer pour P18 (le rejeu du paquet 3 reste nécessaire pour l'OOM lui-même, mais c'est un autre sujet).

## Limite que j'assume

Mon critère ne voit que les littéraux de 20 caractères ou plus. Un banc qui figerait un fragment plus court d'une ligne posée m'échapperait. J'ai pris 20 pour écarter le bruit (`"urlaub"`, `"genehmigt"`…) ; en dessous, le recoupement devient ininterprétable. Rien d'autre n'a été exécuté, rien corrigé, aucune fixture touchée.
