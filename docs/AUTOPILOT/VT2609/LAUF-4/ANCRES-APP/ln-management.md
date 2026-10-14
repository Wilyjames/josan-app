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

## ③ BLOQUÉ-5 — trois ancres ne tiennent pas dans la fenêtre d'une digue

Le bloc `g.belege.map((b) => (` porte TROIS portes que CET demande :
`tankbelegAufheben`, `tankbelegZuordnungFreigeben`, `tankbelegZuordnungVerwerfen`.

`src/modules/ln/__tests__/tankbeleg-vorschlag-freigeben-verwerfen.test.js:184-188` lit ce
bloc sur une **fenêtre fixe de 1 700 caractères** et exige d'y trouver les trois appels.
Mesuré :

| état | position de `mgmt.tankbelegAufheben(b)` | verdict |
|---|---|---|
| socle nu | ~i+1 597 | dans la fenêtre |
| avec les 3 ancres + identité sur chaque bouton | **i+1 792** | hors |
| avec les 3 ancres + identité posée UNE FOIS sur la rangée (K16 à la lettre) | **i+1 757** | hors |

**La digue dit vrai** — « les trois portes restent visibles côte à côte, aucune n'a été
retirée » : je n'ai rien retiré. C'est sa FENÊTRE qui est trop étroite pour trois ancres,
et le plus court des trois noms proposés fait déjà 45 caractères.

Je ne relève pas la digue d'un autre lot et je ne raccourcis pas un nom que K16 fixe :
**j'ai reposé ces trois boutons dans leur état d'origine** et je porte la question.
**Question exacte à la coordination** : la fenêtre de ce banc passe-t-elle de 1 700 à
~2 000 (décision du lot ln), ou le schéma de K16 admet-il une forme courte dans un bloc
dense (décision de K16/CET) ? Les sept autres ancres du fichier sont posées et vertes.

## Preuves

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
