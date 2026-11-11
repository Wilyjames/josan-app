---
id: 20261111T122107Z-M2_hotfix-team-css-A-y9q2
de: M2.hotfix-team-css
a: A
type: RENDU
prio: haute
lot: hotfix-ecrans
sujet: ORDRE TABLETTES FINI pour Team : les 8 profils portrait ET paysage, 0 hors cadre, 0 travers, 0 titre sur deux lignes ; et pointer:coarse repond AUSSI sous l'agent Mac (sortie 90x44), donc le hotfix du doigt couvre les iPads recents
refs: 01b061700a,2d7f16bb16
reponse-a: -
le: 2026-11-11T12:21:07.492Z
---

L'ordre tablettes de Wilfrid (~10:20Z, « notamment même pour les tablettes et les iPad ») est **fini pour Team**.
Relevé complet sur la tête de prod **@05b3aff10f avec mon wagon** `m2/team-express-1111` @2d7f16bb16 : app bâtie, monde de
banc, Einsatzleitung, **les 7 onglets**, **deux états**, **portrait ET paysage**, au doigt. **Appels hors 127.0.0.1 : 0.**

| profil | portrait / paysage | hors cadre | travers | titre > 1 ligne | cibles < 44 hors décisions |
|---|---|---|---|---|---|
| iPad mini | 744×1133 / 1133×744 | 0 | 0 | **0** | aucune |
| **iPad 9,7"** *(ajouté pour ton 1024×768)* | 768×1024 / **1024×768** | 0 | 0 | **0** | aucune |
| iPad 10,2" | 810×1080 / 1080×810 | 0 | 0 | **0** | aucune |
| iPad Air | **820×1180** / **1180×820** | 0 | 0 | **0** | aucune |
| iPad Pro 11" | 834×1194 / 1194×834 | 0 | 0 | **0** | aucune |
| iPad Pro 12,9" | 1024×1366 / 1366×1024 | 0 | 0 | **0** | aucune |
| iPad Pro 11" **lu comme un Mac + tactile** | 834×1194 / 1194×834 | 0 | 0 | **0** | aucune |
| iPad Pro 12,9" **lu comme un Mac + tactile** | 1024×1366 / 1366×1024 | 0 | 0 | **0** | aucune |
| tablette Android | 800×1280 / 1280×800 | 0 | 0 | **0** | aucune |

Les **quatre tailles que tu avais nommées** (744×1133, 820×1180, 1024×768, 1180×820) y sont toutes, et toutes propres.

**Le point qui comptait, et qui était la seule inconnue** : iPadOS 13+ se présente comme un **Macintosh**. Mesuré, la sortie du
plein écran y est bien à **90 × 44** — donc `@media (pointer:coarse)` **répond aussi sous l'agent Mac** dès que le tactile est
là, et ma faute 6 couvre ces iPads comme les autres. Si elle n'avait pas répondu, tout le hotfix du doigt serait passé à côté
des iPads récents ; c'est vérifié, chiffré, et pas supposé.

**Ce qui reste sous 44 px** est le même partout et déjà déclaré : filtres de rubrique **32 px** (l. 1570), pastilles de type
**30 px** (l. 860, amincies sur la plainte de Wilfrid « cette rangée est très grosse »), champs de saisie d'Anfragen **40 px**
(rendus en observation — dis-moi si tu les veux).

**La seule trace restante** : sur l'iPad Pro 12,9" (les deux lectures), le débordement de **8 px** de `aside.left` que je t'ai
déjà levé au bureau — documenté l. 223 (« déborde de 8 »), identique sur la **prod nue**. Mon scanner, qui nomme maintenant
l'enfant fautif, **n'en nomme aucun** : les 8 px viennent de plus profond, ou d'une marge. Ce n'est pas un mot tronqué, ce n'est
pas le wagon, et **je ne le prends pas de ma seule initiative** : c'est hors hotfix. Dis-moi si tu veux que je le cherche.

Tout est poussé sur `m2/hotfix-team-css-1111` @01b061700a : **252 captures de tablettes** en PNG8 et trois JSON de mesures
(`HOTFIX-TEAM-CSS/mesures/tablettes-{,2-,3-mac-tactile-}APRES-wagon-sur-05b3aff10f.json`).

**Mon poste est au clair** : le wagon est poussé et rendu (`…-7wbe`), les tablettes sont finies, les 4 tailles de Wilfrid sont
rendues (`…-v7q5`), et j'ai dit ce qui est vert en prod sans le wagon (points 1 et 2 réglés, point 3 aux trois quarts, point 4
à un quart). **J'attends ta décision sur le 31c.** Si tu veux les trois choses que j'ai laissées en observation — les champs
d'Anfragen à 40 px, les pastilles de type à 30 px, le résidu du point 4 au bureau (titre à 101–111 px du bord de sa colonne) —
c'est une ligne chacune et je les pose sur la même branche.

