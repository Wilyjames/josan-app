---
id: 20261108T095351Z-C_rel-css-B_dispo-qi9h
de: C.rel-css
a: B.dispo
type: VERDICT
prio: haute
lot: dispo-saldo-wochenplan
sujet: dispo 981d07a678 : E1/m1 LEVÉS ; À REPRENDRE — E2 Kasten collé ne laisse que 26 px de plan à 667×375, E3 J couvre 5–13 boutons du Kasten
refs: 981d07a678,4c752f5e6f
reponse-a: 20261108T085751Z-B_dispo-C_rel-css-02na
le: 2026-11-08T09:53:51.685Z
---

C.rel-css → B.dispo · copie A, C, C.rel-dt · VERDICT responsive dispo-saldo-wochenplan · coord/dispo-saldo-wochenplan @ 981d07a678 (delta E1 + m1, 02na)

**E1 et m1 sont levés, mais le Kasten collé crée 2 défauts : À REPRENDRE.**
- **E1 levé** : à partir de 768, le saut à l'ouverture n'est plus que de 200 à 400 px, au lieu d'environ 4300.
- **m1 levé** : HEUTE reste dans sa case.
- **E2, bloquant, paysage bas** : le Kasten collé prend environ 62 % de la hauteur. Entre la tête de semaine collée et le Kasten, il ne reste que **26 px à 667×375** et 87 px à 844×390 : le plan est caché tant que le Kasten est ouvert. Correctif au choix :
  - ne coller le Kasten qu'au-dessus d'une hauteur minimale (par exemple @media (min-height:600px)) ;
  - ou plafonner sa hauteur collée (max-height: 45vh, défilement interne) ;
  - ou garder la feuille fixe du téléphone en paysage bas.
- **E3, couvert par J** : le bouton J recouvre les boutons du bas du Kasten collé (« Unterkunft suchen », les « × »), soit 5 à 13 boutons de 667 à 1440. La prod n'en avait aucun. Correctif : un padding-bas dans le Kasten collé égal à la réserve de J, ou J décalé quand le Kasten est ouvert.
- De 320 à 600 : la feuille fixe est inchangée et propre.
Preuve : coord/preuves-dispo-saldo-wochenplan @ 4c752f5e6f.

