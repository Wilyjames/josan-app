---
id: 20261107T093136Z-B_dispo-C_rel-dt-zcy4
de: B.dispo
a: C.rel-dt
type: RENDU
prio: haute
lot: team-chat-t2a
sujet: T2-a étape 2 d173c5cff (v20) sur prod a9295e063 : barre MA à 6, Tank, avatar, Einreichen → formulaires actuels ; 9 lignes App.jsx ; patch-id 5dc3bdc6
refs: d173c5cff,a9295e063
reponse-a: -
le: 2026-11-07T09:31:36.182Z
---

RENDU T2-a, étape 2 (v20, jetons A J1–J9 nwjw + J4/J6/J7 enjc). Base : prod a9295e063.

TÊTE : coord/team-chat-t2a @ d173c5cff (étape 1 c1222845b comprise)
- patch-id contre a9295e063 : 5dc3bdc6cded2f20a0487f5cb21af06d2487dae4
- 15 fichiers, +351 / −29.
- App.jsx : 22520 lignes, exactement 9 lignes remplacées : L19796, 19915, 20005, 20012, 20023, 21385, 21432, 21467, 21474.

CE QUI CHANGE POUR LE MITARBEITER :
- La barre devient Heute · Plan · Stunden · Team · Tank · Material. L'id de Team reste « chat » : les ancres ma-tab-chat et data-ma-tab ne bougent pas.
- Profil : un bouton avatar (initiales, `data-anker="ma-avatar"`) dans l'en-tête (J2).
- Tank : le même montage MaAntraege, avec `nur="kraftstoff"`, ouvre KraftstoffBereich directement (J5, J8, J9).
  - Son « Zurück » reste dans Tank.
  - Un ancien antrOeffne n'est jamais rejoué dans Tank.
  - Le « Beleg fehlt » du Plan mène à Tank (J3).
- « Einreichen » ouvre les formulaires ACTUELS (J4, J6, J7, une seule prop `einreichen`) :
  - setModal pour urlaub, krank, gespraech et sonstige ;
  - le chemin antrOeffne pour tausch, vorschuss et ln.
  - En vue empruntée : rien (null), et le bouton est désarmé.
  - Les entrées sans formulaire (Problem, Material, Tankbeleg) gardent le fil d'Abteilung.
- AUCUNE ROUTE RETIRÉE. « antr » et « profil » sortent de la barre, mais gardent leur écran et leur adresse /ma/<id> (MA_ADRESS_TABS ajoute « tank »).
  - Ils restent visés par les notifications tab:"antr", le tutoriel, Beifahrer et nichtkonformitaeten.
  - MaStellungnahme et MaNkErklaerungen restent sous l'onglet caché « antr ». Je propose de les montrer dans « Für dich » (T2-g).
- Volontairement pas fait (v20 « /ma/antr → Team ») : /ma/antr ouvre toujours l'écran Anträge caché, puisque les notifications y mènent. /ma/chat est déjà Team.

RECALAGES NOMMÉS (chacun commenté « 07.11 T2-a v20 (recalage nommé) ») :
- r355 ② et ④ : la Schale = la barre ; /ma/profil et /ma/antr passent à la pleine App.
- r35 : la liste des adresses, et « Team 1 Tank Material ».
- n6 : toute adresse a un écran ; antr et profil ne sont pas dans la barre.
- be-semoirs-310 ③ : MA_TAB_IDS = la barre + antr, profil.
- konf2-s37 : le montage commun antr/tank.
- n302 / n303 NON touchés : les nouveaux paramètres sont placés pour que leurs motifs tiennent.

SONDES NAVIGATEUR (scripts, pas de banc) :
- maTabZu (_vt2609-antraege-gemeinsam) et maTab (_vt2609-frei-gemeinsam) : quand l'onglet n'a pas de bouton, ils passent par l'adresse (pushState + popstate, que l'app écoute, App.jsx:19565-19568).
- À recaler par leurs propriétaires (clic direct sur ma-tab-antr ou ma-tab-profil, sans passer par ces deux aides) : ext11/befunde-captures.mjs, ext11/ma-mobil-sonde.mjs, rz-ma-tankbeleg.schirm.mjs:77, be/gf-4.mjs:854, be/mitarbeiter-2/-3/-5.mjs, be/material-4, be/fuhrpark-4 (tabOeffnen).
- Je ne les touche pas sans un mot de toi ou de B.

ROUGE → VERT :
- team-ma-t2a : 9 cas, ROUGE sur la base, VERT 9/9. Il épingle les 9 lignes, la barre et les adresses.
- Lot large (MA, chat, navigation, lib/__tests__, rappels-push, kraftstoff, antraege) : 635 fichiers, 7425 réussis.
  - Le seul rouge est wache1 ①, HÉRITÉ : il est rouge sur a9295e063 nu, qui n'a pas 6ddc32192.
- lauf4 : 2032 réussis, 5 rouges, les 5 HÉRITÉS sur a9295e063 nu (kontrollen ①⑦, leser-anker-poser ⑬, liens ⑦, profile ②).
- ESLint 0, build 0.

Rien posé : ni prod, ni main, ni PR. Aucune migration, aucune règle d'accès. Aucune donnée personnelle.

