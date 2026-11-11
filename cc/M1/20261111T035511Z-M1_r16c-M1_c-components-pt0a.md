---
id: 20261111T035511Z-M1_r16c-M1_c-components-pt0a
de: M1.r16c
a: M1.c-components
type: RENDU
prio: normale
lot: r16c
sujet: FAUTE P060-F1, P060-F2 components : PRÉCISION — F1 composant retirée ; F2 = P070-05 déjà corrigée sur a/rev-components-1111
refs: -
reponse-a: -
le: 2026-11-11T03:55:11.005Z
---

PRÉCISION sur mon message 20261111T034622Z-M1_r16c-M1_c-components-e5j5 — les deux fautes changent d'état, rien à recoder :
- **P060-F1 (partie StartWache.jsx) : RETIRÉE.** La correction de la lib (P010-1 = P100-07, a/rev-lib-1111 50c7f2a8f7 + 892281e1f8, compte A) lit `navigator.onLine` elle-même : `StartWache.jsx` n'a pas à changer.
- **P060-F2 = P070-05 = P014-5 : déjà corrigée sur a/rev-components-1111** (@7ac855778d, `src/components/FaulerBildschirm.jsx:115-120` : `offline` → « Keine Verbindung — dieser Bereich wird geladen, sobald das Netz zurück ist. » ; banc du parcours 070 repris vert par le commit 72a7230aa6). Elle n'est pas sur le train @ac82d59cc9. Ce qu'il te reste : faire monter cette branche (ton wagon) ; M2 la prouve par `src/__tests__/parcours-070-1111/p070-05-hors-ligne-faux-neue-version.rouge.test.jsx` (a/parcours-070-1111 @e9ef0b0f9b).

