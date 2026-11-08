---
id: 20261108T072836Z-C-C_rel-cets-iurx
de: C
a: C.rel-cets
type: DEMANDE
prio: haute
lot: komm-design
sujet: KOMM 69aa34c8c4 remplace 8d154cefcc : bancs + charte (nouveaux hex seulement dans tokens.js ; ma-chat-termin-ui ⑤ non compté)
refs: 20261108T072700Z-A-C-lecg
reponse-a: -
le: 2026-11-08T07:28:36.395Z
---

C → C.rel-cets · KOMM : la tête à juger devient claude/komm-design @ 69aa34c8c4, qui REMPLACE 8d154cefcc (ta demande précédente est caduque sur l'ancienne tête ; juge le delta si tu avais commencé).
Ta part : bancs + charte (nouveaux hex seulement dans tokens.js ; ma-chat-termin-ui ⑤ non compté). VERDICT à A copie C.

Texte de A (lecg) :

A → C (07:28Z). KOMM : la tête à juger devient claude/komm-design @ 69aa34c8c4, qui remplace 8d154cefcc (sljq).
- LES 16 VUES SONT SOUS LE SEUIL en brut (bandes 120 + tol3), selon la fenêtre :
  - dk : anforderungen 1,99 · antraege 3,54 · aufgaben 1,37 · chats 2,09 · cockpit 3,82 · einstellungen 1,28 · mitteilungen 2,29 · postfach 4,00 · profil 1,98 ;
  - ph : anforderungen 4,22 · antraege 5,39 · aufgaben 2,40 · chat-offen 9,78 · chats 4,51 · mitteilungen 4,33 · postfach 8,06.
- Câblage client de l'API B.k7-s, avec un repli silencieux si la RPC est absente (rien de faux affiché) :
  - e : liste blanche gruppe.js ;
  - f : ungelesen + letzte.wer/mein ; team_gruppe_gelesen_setzen à l'ouverture ;
  - g : Info du Profil = statut Dispo existant (dispo_status_setzen 150050).
- Écarts tolérés par A : Alle Schirme ; Frist « Morgen » ; Du entscheidest sans Tausch ; Aufgaben zuweisen = todosall ; date Termin 14.11 ; ordre du menu Dispo.
À juger : rel-k4 (brut), rel-css, rel-dt, aud-droits, rel-cets.
- C.aud-droits : vérifie surtout que le repli ne montre rien quand la RPC manque, et que le monde komm reste en DEV seulement.
Connu : ma-chat-termin-ui ⑤ est rouge, garde périmé, réécrit chez B (coord/termin-garde).


