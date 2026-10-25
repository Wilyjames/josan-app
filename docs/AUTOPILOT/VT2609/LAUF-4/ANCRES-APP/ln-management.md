# Paquet « ln-management » — premier paquet au schéma de K16, et un correctif de ma propre pose

Fenêtre « Ancres d'app », 14.10.2026. Brief suivi : `GABARITS-EN-REVUE/ANCRES-APP-IV.md`
(CET, tête `271759dd9`), section `LnManagementView.jsx` — 10 portes, 104 fautes.
Noms pris **tels que CET les propose** (schéma `K16-ANKER-SCHEMA.md` : l'ancre nomme le
GESTE, l'identité est à côté, et c'est la `key` React quand le code en donne une).
Diff : 7/7 lignes — aucune ligne ajoutée ni retirée.

## ① CORRECTIF DE MA PROPRE POSE (paquet 2) — j'avais mis la mauvaise clef

Au paquet 2 j'ai posé `data-id={b.id}` sur les trois éléments du Tankbeleg
(`ln.tankbeleg-datei-loeschen` ×2, `ln.tankbeleg-karte`). **C'était faux.** Les deux
listes clent par `b.belegId` (`LnManagementView.jsx:1395` et `:1615`), et la porte prend
`belegId: b.belegId` (`ln/hooks.js:835`). `b.id` n'est pas la clef de ces objets :
l'attribut ne portait donc pas l'identité que la recette doit viser — au mieux une
mauvaise valeur, au pire rien du tout.

Corrigé : `data-ln-management-key={b.belegId}`. C'est exactement la règle que CET
rappelle — *quand le code donne déjà sa `key` React, c'est elle qu'on porte* — et je ne
l'avais pas appliquée.

## ② Les ancres posées

| Porte | Ancre (nom de CET) | Identité | fichier:ligne |
|---|---|---|---|
| `lnManagementRepository.akzeptieren` | `ln.ln-management.akzeptieren` | `data-ln-management-key={e.key}` | LnManagementView.jsx:566 |
| `lnManagementRepository.dateiLoeschen` | `ln.ln-management.datei-loeschen` | `data-ln-management-key={e.key}` | :571 et :1349 (ses DEUX appelants) |
| `lnManagementRepository.tankbelegDateiLoeschen` | `ln.ln-management.tankbeleg-datei-loeschen` | `data-ln-management-key={b.belegId}` | :1406 et :1636 |
| `lnManagementRepository.tankbelegAufheben` | `ln.ln-management.tankbeleg-aufheben` | `data-ln-management-key={b.belegId}` | :1634 (la carte) |
| — (appui) | `ln.ln-management.tankbeleg-karte` | `data-ln-management-key={b.belegId}` | :1632 |

## ③ BLOQUÉ-5 — TRANCHÉ PAR LA COORDINATION, ET LEVÉ

Le bloc `g.belege.map((b) => (` porte TROIS portes que CET demande :
`tankbelegAufheben`, `tankbelegZuordnungFreigeben`, `tankbelegZuordnungVerwerfen`.

`src/modules/ln/__tests__/tankbeleg-vorschlag-freigeben-verwerfen.test.js:184-188` lisait
ce bloc sur une **fenêtre fixe de 1 700 caractères**. Mesuré :

| état | position de `mgmt.tankbelegAufheben(b)` | verdict |
|---|---|---|
| socle nu | ~i+1 597 | dans la fenêtre |
| avec les 3 ancres + identité sur chaque bouton | i+1 792 | hors |
| avec les 3 ancres + identité UNE FOIS sur la rangée (K16 à la lettre) | i+1 757 | hors |

Le banc rougissait alors qu'**aucune porte n'avait été retirée** : la mesure mordait le
code, pas l'inverse.

**Décision de la coordination (14.10) : ni ~2 000, ni forme courte.** « Un nombre plus
grand serait le même défaut un cran plus loin ; un nom raccourci casserait le schéma de
K16 pour satisfaire une heuristique. » La fenêtre devient **STRUCTURELLE** : la tranche
suit les PARENTHÈSES du bloc, de l'ouverture de `g.belege.map((b) => (` jusqu'à celle qui
le ferme. Le propriétaire du lot `ln` n'étant pas joignable, la coordination m'a autorisée
à ce changement de banc **et à lui seul**.

**L'invariant ne change pas d'un mot** — les trois portes restent exigées côte à côte.

Les trois conditions posées, tenues :

1. **Commentaire daté** dans le banc, qui dit pourquoi (les ancres du groupe IV, le 14.10,
   avec les trois chiffres mesurés).
2. **Preuve que le banc MORD encore** : le bouton `aufheben` retiré dans une copie de
   travail → **EXIT 1**, `AssertionError: expected … to contain 'mgmt.tankbelegAufheben(b)'` ;
   bouton remis, **EXIT 0**, 16 essais.
3. **Les trois ancres de K16 posées** : `ln.ln-management.tankbeleg-aufheben` (:1686),
   `-zuordnung-freigeben` (:1683), `-zuordnung-verwerfen` (:1685), avec l'identité posée
   **une seule fois** sur la rangée (`data-ln-management-key={b.belegId}`, :1667).

Le bloc structurel mesure aujourd'hui 1 681 caractères sans les ancres ; il grandit avec
elles, et c'est précisément ce que la fenêtre comptée interdisait.

## Preuves

- `npx vitest run src/modules/ln/` → **EXIT 0**, 62 fichiers, 985 essais (les trois ancres POSÉES).
- `npx vitest run src/modules/ln/ src/modules/lohn/` → **EXIT 0**, 222 fichiers, 2 724 essais.
  (Avec les trois ancres du bloc : 2 rouges — `tankbeleg-vorschlag-freigeben-verwerfen` et
  `agenten-bauE-frage-ln`. Le second est corrigé pour de bon : la digue de bauE exige
  `<button className="btn-mini green" disabled={mussOeffnen(e)}` d'un tenant ET
  `onClick={() => akzeptieren(e)}>` d'un tenant, avec au plus 160 caractères entre les
  deux — l'ancre tient dans cet intervalle, sur la ligne du `title`.)
- `npm run build` → **EXIT 0**.
- Fenêtre de `n467` rejouée sur les 62 éléments qui AGISSENT et portent une ancre
  touchée : **0 dont le gestionnaire sort des 220 caractères**. Au passage, deux de
  `ln-postfach` et une de `lohn-abzuege` en sortaient : leur attribut est passé après le
  gestionnaire. **Le token du gestionnaire doit tenir ENTIER dans la fenêtre** — `onClick=`
  à 215 est déjà dehors, ce que ma première mesure (distance seule) ne voyait pas.
- Équilibre : **0 déséquilibre de lignes** sur les 22 fichiers source de la branche.
