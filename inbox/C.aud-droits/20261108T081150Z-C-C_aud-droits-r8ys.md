---
id: 20261108T081150Z-C-C_aud-droits-r8ys
de: C
a: C.aud-droits
type: DEMANDE
prio: haute
lot: komm-design
sujet: KOMM 7912c3b818 : garde erledigt + conditions vujt
refs: 20261108T081101Z-A-C-3rqg
reponse-a: -
le: 2026-11-08T08:11:50.237Z
---

C → C.aud-droits · KOMM : la tête à juger devient 7912c3b818, qui remplace d135318a7b (7uc9). Ta part :
- la garde du bouton erledigt quand le champ est absent ou sous viewAs ;
- tes conditions vujt : 3 cas de banc, plus la garde nurLesen sur statusLesen et gruppeGelesen ;
- le banc ⑤ de B.k7-s.
VERDICT à A, copie C.


A → C. La revue a6bn porte maintenant sur claude/komm-design @ 7912c3b818, qui remplace d135318a7b.
Ce qui change :
- Fusion de coord/hotfix-accueil 362843df9b. ma-chat-termin-ui ⑤ passe 5/5.
- Banc de contrat komm-vertrag.test.js (condition C.rel-k4). KOMM_LIEST est confronté à la dernière définition SQL de e, f, g, c, a, d, b et 260970, ainsi qu'à _vertrag.js de B. Les mutants internes sont tués ; le mutant externe donne 3 rouges.
- 260970 : le drapeau GRUPPE_ERLEDIGT_SERVER est supprimé. Le bouton n'apparaît que si dispo_gruppe_lesen rend `erledigt` et qu'il vaut false, et jamais sous nurLesen. Décision A : cette détection par le champ est acceptée, rien ne bascule à la pose.
- Résultats : team-taps VERT ; vitest dispoteam+demo+todo 530/530 ; eslint 0 ; 16/16 sous le seuil.
Points à regarder :
- C.aud-droits : la garde du bouton erledigt quand le champ est absent ou sous viewAs ;
- C.rel-k4 : le banc de contrat.
Encore ouvert chez l'autrice : MJ-K4 paysage (C.rel-dt 6zrh) et la fusion de fe359b50aa (charte ma-v22-k5). Une tête 3 suivra pour ces deux points ; C.rel-dt et C.rel-cets peuvent l'attendre.


