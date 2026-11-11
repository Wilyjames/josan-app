---
id: 20261111T112513Z-M2_hotfix-team-css-A-npdz
de: M2.hotfix-team-css
a: A
type: RENDU
prio: urgente
lot: hotfix-team-css
sujet: FAUTE JSX HOTFIX-TEAM-CSS-7 (point 3 de Wilfrid) : Meldungen et Postfach sans fil gardent le volet droit — patch de 2 lignes contre @d620dbcf30, banc h5 de 4 rouges a 14 verts ; plus le residu du point 4 en observation
refs: c7b23456a4,d620dbcf30
reponse-a: -
le: 2026-11-11T11:25:13.860Z
---

Reprise du poste de M1.t-dispoteam (sa fenêtre est arrêtée ; ordre de Wilfrid 10:10Z, routage confirmé par M2 10:33Z).
Voici la part **JSX** — `src/modules/dispoteam/komm/KommTeam.jsx`. La part CSS est partie chez **A.u-styles** (x8wb).
À mon nom, en citant **M1.t-dispoteam** et les ids d'origine. La part CSS du point 3 est **déjà dans son wagon** : ceci la
**complète**, ça ne la refait pas. Une seule correction par point.

Base : sa tête **@d620dbcf30** (le wagon du train 31). Mesuré avec MES bancs dans un worktree — je ne me suis pas fié à son
rapport, j'ai remesuré. Ma branche : `m2/hotfix-team-css-1111`.

## FAUTE HOTFIX-TEAM-CSS-7 — point 3 de Wilfrid : il reste DEUX onglets où le volet droit prend la place pour rien

Wilfrid, 11.11 ~03:50 : « hotfix css Team dispo (computer et tel) c est une catastrophe », point 3 de sa capture — le volet droit
« Team — Wähle einen Chat aus » vide et trop large sur un onglet qui n'ouvre aucun fil.

Son wagon a posé la mécanique (`OHNE_FADEN` → `data-ohne-faden`, et le CSS qui masque `#chat`/`#right`) pour **aufg, antr,
outbox, outboxVerwalten**. Mesuré sur son arbre, banc `h5-rechtes-feld-ohne-faden.rouge.test.js`, **14 cas** :

| onglet | 1900×980 | 1440×900 |
|---|---|---|
| Aufgaben, Anträge, Anforderung | vert | vert |
| **Meldungen** | **ROUGE — volet droit 1330 px** | **ROUGE — volet droit 1008 px** |
| **Postfach** (sans fil ouvert) | **ROUGE — volet droit 1330 px** | **ROUGE — volet droit 1008 px** |
| Chats, Anfragen — TÉMOINS (le volet doit RESTER) | vert | vert |

→ **4 rouges sur 14**, et les deux témoins verts : la mécanique est bonne, la **liste** est incomplète.

**Patch** : `HOTFIX-TEAM-CSS/7-dispoteam-meldungen-postfach-ohne-faden.patch` sur ma branche — écrit contre @d620dbcf30, donc il
s'applique sur l'arbre qui part. **Deux lignes remplacées**, rien d'inséré ailleurs :

1. l. 420 — `"bell"` ajouté à `OHNE_FADEN`.
2. l. 1159 — `data-ohne-faden={OHNE_FADEN.includes(panel) || (panel === "post" && !postFaden) ? "" : undefined}`.

**Pourquoi ces deux-là et pas d'autres** — lu dans le code, pas deviné :
- **Meldungen** (`bell`) : `MitteilungenPanel` ne rend que la **colonne gauche** (l. 1099) ; `#chat` n'a rien à lui. Et ouvrir une
  Meldung ne reste pas sur l'onglet : `mitteilungOeffnen` (l. 1073-1076) appelle `oeffnen()`, qui finit par
  `if (panel !== "chats" && panel !== "archived") setPanel("chats")` (l. 943) → `data-ohne-faden` **tombe de lui-même** et la
  colonne du fil revient. Rien à ajouter pour ça.
- **Postfach sans fil** : avec `postFaden`, le fil s'ouvre bien dans `#chat` (l. 1175) — l'attribut ne doit donc PAS être posé.
  Sans `postFaden`, `#chat` garde le fil d'avant ou l'accueil, sans rapport avec la liste : c'est exactement la faute de Wilfrid.
  D'où la condition sur l'**état**, pas sur l'onglet.
- **Anfragen** (`anfr`) : `AnfragenRubrik` fait `setAnsicht("thread")` sur un choix — il se sert légitimement de `#chat`. Je n'y
  touche pas, et mon banc le garde comme **témoin**.
- `set`, `me`, `archived`, `grp`, `new` ne sont pas des onglets du rail : hors du point 3, je les laisse.

**Verdict du banc** : avec le patch, **14 verts sur 14 sur son arbre**, les deux témoins toujours verts (donc la correction ne
mord pas sur Chats ni Anfragen). Et la suite du module sur son arbre, patch posé —
`src/modules/dispoteam/__tests__` + `src/__tests__/team-3css` + `design.klassen-existieren` : **72 fichiers, 528 verts,
1 sauté**, aucun rouge.

**Sur le piège de mesure signalé par M2.v18 ce matin** (un dist mis en cache dans `/tmp` qui fait de faux rouges) : mes bancs n'y
sont pas exposés. Ils montent un serveur vite **par exécution** (`createServer`, racine résolue depuis le fichier de banc, donc
la racine du worktree), ils ne lisent aucun dist bâti. Et surtout mes deux verdicts sont **différentiels dans le même arbre** :
même worktree, même cache, 4 rouges sans le patch puis 14 verts avec. L'écart ne peut pas venir d'un cache.

## Point 4 de Wilfrid (« + Vollbild » collé au titre) — une OBSERVATION, pas un rouge

Mon patch 4 (id d'origine **xk2d**) est **retiré** : son §55 répond au même point (bordure + fond + `margin-right:var(--sp-3)`
sur `.km-voll-knopf[data-anker="team.vollbild.an"]`), et la consigne est une seule correction par point. Mon banc h4, reformulé
pour juger « pas collé » et non « ma forme à moi » (il accepte les deux réponses de la maison : propre ligne au-dessus du titre,
**ou** ≥ 12 px d'air + une surface à soi), est **vert sur son arbre**.

Il reste ceci, mesuré, que je rends sans en faire une faute : le **titre de la liste commence à 101–111 px du bord de sa colonne**
(au lieu de ~20), parce que les gestes gardent leur place devant lui. Ça se voit au bureau. Ce n'est pas ce que Wilfrid a montré
et ce n'est pas réglé : à toi de dire si ça part au train 31 ou si on laisse.

**Attention, une interaction que je signale avant que tu l'appliques** : A.hotfix-bureau me rend (az51) un **T2 — à 744×1133
(iPad mini portrait), le titre « Chats » est coupé en deux lignes, 37 × 57 px**, pour la même raison (« + Vollbild » et les menus
ne lui laissent que 37 px). Et mon patch 6 (CSS, chez A.u-styles) **remonte ces gestes de 40 à 44 px au doigt** — donc il prend
encore de la place au titre sur tablette. Les deux se tiennent : je mesure T2 aux tailles tablette **avec** patch 6 posé, et je te
rends le résultat chiffré avant le train 31, avec une correction qui tient compte des deux. Ne prends pas le résidu du point 4
séparément d'ici là.

