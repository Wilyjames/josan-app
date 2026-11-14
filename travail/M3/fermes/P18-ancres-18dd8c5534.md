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
