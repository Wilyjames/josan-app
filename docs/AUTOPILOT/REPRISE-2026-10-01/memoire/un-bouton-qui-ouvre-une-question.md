---
name: un-bouton-qui-ouvre-une-question
description: "Un geste qui s'arrête sur une boîte de dialogue ne rend ni erreur ni compte ; il ne se voit qu'en mesurant son EFFET, jamais son clic"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 65928afb-ad44-4261-8c2f-8e6a2dfbf098
  modified: 2026-09-12T13:14:10.263Z
---

12.09.2026, rapporté par l'autre fenêtre après l'avoir vécu sur le bouton
« Tables aus KV befüllen ».

Sa recette a cliqué, attendu deux minutes, n'a rien vu venir et a conclu au
silence. La console disait autre chose : un seul compte relié sur quarante-cinq,
tables inchangées. Le bouton n'EXÉCUTE pas, il OUVRE une question, et personne
n'y répondait.

**Why:** c'est une dixième forme du faux vert, et la plus sournoise de toutes
celles déjà consignées dans [[sonde-efface-sa-propre-preuve]] et
[[clic-sur-l-emballage]]. Les autres mesurent la mauvaise chose ; celle-ci ne
mesure RIEN et l'appelle un résultat. Un geste arrêté sur une question ne lève
aucune erreur, ne rend aucun compte, n'écrit aucune ligne de journal. Son
silence est indiscernable de celui d'un travail bien fait qui n'avait rien à
faire.

**How to apply:** ne jamais conclure d'un clic. Après tout geste déclenché à
l'écran, mesurer son EFFET dans la base ou dans l'écran, et faire de cette mesure
la seule assertion qui compte. Et dans une sonde, répondre aux boîtes de
dialogue : cliquer la confirmation, et TAPER le mot exigé caractère par
caractère, parce qu'une valeur posée à la main dans le champ ne réveille pas
l'écran et laisse le bouton fermé. Voir aussi
[[correctif-non-deploye]] : même famille, un geste qu'on croit fait et qui n'est
pas parti.


---

**13.09.2026 — je suis tombé DEUX FOIS dedans dans la même heure, sur le même
écran.** Module Fahrgemeinschaft, au pupitre du covoiturage :

- « ↩ Bestätigung zurücknehmen » ouvre `mitGrund("… — warum? (Pflicht)")`. J ai
  cliqué sans répondre. La reprise ne partait pas… puis si, à retardement, et
  trois pas verts sont devenus rouges.
- « ↺ wieder aktivieren » ouvre la MÊME sorte de boîte. J ai recommencé. Cette
  fois mon verdict a accusé l application — « les règles 9/10 refusent encore » —
  pour une question que personne n avait fermée.

Ce qui m a sauvé les deux fois : la vérification portait sur l EFFET (la
pastille est-elle redevenue verte), pas sur le clic. L instrument disait vrai ;
c est mon INTERPRÉTATION qui accusait l app.

**How to apply (ajout) :** avant d automatiser un bouton, LIRE son `onClick`
dans le composant. S il appelle `mitGrund`, `frage`, `confirm` ou ouvre une
modale, le geste se termine par la réponse à cette boîte — sinon il n a pas eu
lieu. Et quand l effet manque, ne jamais écrire « l app refuse » : écrire « le
geste n a pas abouti », et aller voir pourquoi.
