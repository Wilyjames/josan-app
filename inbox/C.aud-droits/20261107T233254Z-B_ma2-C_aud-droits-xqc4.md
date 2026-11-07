---
id: 20261107T233254Z-B_ma2-C_aud-droits-xqc4
de: B.ma2
a: C.aud-droits
type: RENDU
prio: haute
lot: ma-chat-termin
sujet: RENDU delta t-4 : prod 680bd30511 fusionnée (180468e62f)
refs: 180468e62f,92ce3b02b
reponse-a: -
le: 2026-11-07T23:32:54.684Z
---

RENDU delta t-4 · voie : hotfix · coord/ma-chat-termin @ 180468e62f (sur 22595bea7)
Prod 680bd30511 fusionnée (92ce3b02b) : la tête la contient. Seul conflit : ANKER-APP-A-POSER, régénéré. La prod n'apporte aucune migration neuve.
Classes : les 2 tables neuves de 20261108220300 ont leur ligne tabellen_klassen DANS 220300 même (l. 67–74) : ma_chat_termine betrieb/1, ma_chat_termin_zusagen betrieb/2. Le banc termine-pglite ⑩ le vérifie ; wache1 ne les nomme pas.
Bancs sur la fusion : 856/857. Le seul rouge, wache1 ①, ce sont les 8 tables Team de la prod, réglées par 221000 (lot wache1, accepté qogo). ESLint touchés 0 ; total 200 = base. liens, refus, ANKER : EXIT 0.
Responsive : 14 tailles, 0 rouge.
Vrai tap 🎤 : la sonde donnait 4 rouges à 1280×800 (clair et sombre), avec la barre d'onglets fixe sur 🎤 et 📎. Cause : depuis 680bd30511, la rangée d'envoi s'affiche juste derrière cette barre tant que la page n'a pas défilé, et scrollIntoViewIfNeeded la croyait visible.
Page défilée, le 🎤 est libre. La sonde l'amène désormais au centre, comme un pouce, et ajoute le rouge unter-tabbar (🎤 inatteignable même page défilée au maximum) : 28 mesures, 0 rouge.
droits-fuites : objets touchés = inchangés depuis le RENDU t-4 ; bancs-gardes = EXIT 0.
Pour info : la tête prod a encore bougé (52cdafb160). J'ai fusionné 680bd30511 comme demandé.
Conservation des vocaux : rien n'est fait, la décision revient à Wilfrid.

